#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
dir="$OUT/instrumentacion"
mkdir -p "$dir"/{dex,classes}
"$BUILD_TOOLS/aapt2" link -I "$ANDROID_JAR" --manifest AndroidManifest.xml -o "$dir/prueba.apk"
if [[ -n "${ECJ:-}" ]]; then compiler=(java -jar "$ECJ" -1.8 -proc:none); else compiler=(javac --release 8); fi
"${compiler[@]}" -encoding UTF-8 -classpath "$ANDROID_JAR" -d "$dir/classes" GameTest.java
java -cp "$BUILD_TOOLS/lib/d8.jar" com.android.tools.r8.D8 --min-api 26 --lib "$ANDROID_JAR" --output "$dir/dex" "$dir"/classes/io/github/alexander01andy/ecuatrivia593/test/*.class
(cd "$dir/dex" && zip -q ../prueba.apk classes.dex)
