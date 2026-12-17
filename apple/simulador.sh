#!/bin/bash
# Prueba sin certificados, sin secretos de Apple y sin distribución.
set -euo pipefail
cd "$(dirname "$0")"
app="$PWD/ios/DerivedData/Build/Products/Debug-iphonesimulator/App.app"
if [[ "${1:-}" != run ]]; then
xcodebuild -version
plutil -lint ios/App/App/Info.plist ios/App/App/PrivacyInfo.xcprivacy
xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Debug \
  -derivedDataPath "$PWD/ios/DerivedData" -destination 'generic/platform=iOS Simulator' \
  -sdk iphonesimulator ONLY_ACTIVE_ARCH=YES ARCHS="$(uname -m)" -quiet build
test -f "$app/public/data/preguntas.json"
test -f "$app/PrivacyInfo.xcprivacy"
if [[ "${1:-}" == build ]]; then exit 0; fi
fi
device="$(xcrun simctl list devices available -j | python3 -c '
import json,sys
all=[d for key,devices in json.load(sys.stdin)["devices"].items() if ".iOS-26-" in key for d in devices if d["name"].startswith("iPhone")]
assert all, "Se necesita un simulador con iOS 26"
print(next((d for d in all if "17 Pro Max" in d["name"]),all[0])["udid"])')"
xcrun simctl bootstatus "$device" -b
id=io.github.alexander01andy.ecuatrivia593
# Requiere un simulador sin instalaciones anteriores. Nunca se borra un perfil existente.
if xcrun simctl get_app_container "$device" "$id" app >/dev/null 2>&1; then
  echo 'Usa un simulador nuevo sin el juego instalado.'
  exit 1
fi
xcrun simctl install "$device" "$app"
xcrun simctl status_bar "$device" override --time 9:41 --batteryState charged --batteryLevel 100 || true
mkdir -p capturas
docs="$(xcrun simctl get_app_container "$device" "$id" data)/Documents"
xcrun simctl launch "$device" "$id" --prueba-ecua
for n in {1..150}; do
  if [[ -f "$docs/fallo" ]]; then break; fi
  if [[ -f "$docs/captura" ]]; then
    name="$(cat "$docs/captura")"
    if [[ "$name" =~ ^0[1-8]-[a-z]+$ && ! -e "$docs/$name.ok" ]]; then
      xcrun simctl io "$device" screenshot "capturas/$name.png"
      touch "$docs/$name.ok"
    fi
  fi
  if [[ -f "$docs/fin" ]]; then break; fi
  sleep 1
done
if [[ ! -f "$docs/fin" || ! -f capturas/08-resultado.png ]]; then
  cat "$docs/estado" "$docs/fallo" || true
  xcrun simctl io "$device" screenshot capturas/diagnostico.png
  exit 1
fi
xcrun simctl terminate "$device" "$id"
echo "Verificados en iPhone Simulator los modos, 10 preguntas de 7 categorías, progreso y enlace de duelo."
