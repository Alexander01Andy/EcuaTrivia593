#!/usr/bin/env bash
# Compila un AAB sin firma con las herramientas oficiales de Android.
set -euo pipefail
cd "$(dirname "$0")/.."
: "${ANDROID_JAR:?Indica la ruta de android.jar (API 36)}"
: "${BUILD_TOOLS:?Indica la carpeta de build-tools 36}"
: "${BUNDLETOOL:?Indica el archivo bundletool-all.jar}"
out="${OUT:-$PWD/android/build}"
mkdir -p "$out"
work=$(mktemp -d "$out/temp-XXXXXX")
mkdir -p "$work"/{classes,res/drawable-nodpi,base/{dex,manifest,assets/game}}
cp -R android/res/. "$work/res/"
cp assets/condor-512.png "$work/res/drawable-nodpi/condor.png"
cp -R assets css js data index.html privacidad.html soporte.html avisos-sw.js juego.webmanifest "$work/base/assets/game/"
"$BUILD_TOOLS/aapt2" compile --dir "$work/res" -o "$work/res.zip"
"$BUILD_TOOLS/aapt2" link --proto-format -I "$ANDROID_JAR" --manifest android/AndroidManifest.xml -o "$work/apk.zip" "$work/res.zip"
unzip -q "$work/apk.zip" -d "$work/base"
mv "$work/base/AndroidManifest.xml" "$work/base/manifest/"
if [[ -n "${ECJ:-}" ]]; then compiler=(java -jar "$ECJ" -1.8 -proc:none); else compiler=(javac --release 8); fi
"${compiler[@]}" -encoding UTF-8 -classpath "$ANDROID_JAR" -d "$work/classes" android/GameActivity.java
java -cp "$BUILD_TOOLS/lib/d8.jar" com.android.tools.r8.D8 --min-api 26 --lib "$ANDROID_JAR" --output "$work/base/dex" "$work"/classes/io/github/alexander01andy/ecuatrivia593/*.class
(cd "$work/base" && zip -qr ../base.zip .)
java -jar "$BUNDLETOOL" build-bundle --modules="$work/base.zip" --output="$work/EcuaTrivia593.aab"
java -jar "$BUNDLETOOL" validate --bundle="$work/EcuaTrivia593.aab" > "$out/validacion.txt"
cp "$work/EcuaTrivia593.aab" "$out/EcuaTrivia593-sin-firma.aab"
echo "AAB validado en $out"
