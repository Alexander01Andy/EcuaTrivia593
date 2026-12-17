#!/bin/bash
# Prueba sin certificados, sin secretos de Apple y sin distribución.
set -euo pipefail
cd "$(dirname "$0")"
xcodebuild -version
plutil -lint ios/App/App/Info.plist ios/App/App/PrivacyInfo.xcprivacy
xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Debug \
  -derivedDataPath "$PWD/ios/DerivedData" -destination 'generic/platform=iOS Simulator' \
  -sdk iphonesimulator CODE_SIGNING_ALLOWED=NO ONLY_ACTIVE_ARCH=YES ARCHS="$(uname -m)" -quiet build
app="$PWD/ios/DerivedData/Build/Products/Debug-iphonesimulator/App.app"
test -f "$app/public/data/preguntas.json"
test -f "$app/PrivacyInfo.xcprivacy"
device="$(xcrun simctl list devices available -j | python3 -c '
import json,sys
all=[d for key,devices in json.load(sys.stdin)["devices"].items() if ".iOS-" in key for d in devices if d["name"].startswith("iPhone")]
print(next((d for d in all if "Pro Max" in d["name"]),all[0])["udid"])')"
xcrun simctl bootstatus "$device" -b
xcrun simctl install "$device" "$app"
xcrun simctl launch "$device" io.github.alexander01andy.ecuatrivia593
sleep 12
mkdir -p capturas
xcrun simctl io "$device" screenshot capturas/inicio.png
xcrun simctl terminate "$device" io.github.alexander01andy.ecuatrivia593
