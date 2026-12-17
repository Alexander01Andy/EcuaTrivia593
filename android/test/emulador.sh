#!/usr/bin/env bash
# El código 75 indica que se cerró el emulador. Los errores del juego no se reintentan.
set -euo pipefail
export ANDROID_AVD_HOME="$OUT/avd"
adb start-server
emulator -avd juego -wipe-data -no-window -no-snapshot -no-boot-anim -no-audio -memory 3072 -cores 2 -gpu "$1" -feature -Vulkan -camera-back none -camera-front none < /dev/null > "$OUT/emulator.log" 2>&1 &
pid=$!
trap 'if kill -0 "$pid" 2>/dev/null; then timeout 6 adb emu kill || true; fi' EXIT
for attempt in {1..70}; do
  kill -0 "$pid" || { tail -60 "$OUT/emulator.log"; exit 1; }
  if timeout 5 adb shell getprop sys.boot_completed | grep -q 1; then break; fi
  if [[ "$attempt" == 70 ]]; then exit 1; fi
  sleep 3
done
adb shell input keyevent KEYCODE_WAKEUP
adb shell wm dismiss-keyguard
adb shell settings put global window_animation_scale 0
adb shell settings put global transition_animation_scale 0
adb shell settings put global animator_duration_scale 0
adb shell svc wifi disable
adb shell svc data disable
adb install "$OUT/app.apk"
adb install "$OUT/test.apk"
pkg=io.github.alexander01andy.ecuatrivia593
mkdir -p capturas
free -hm
df -h /home
adb logcat -T 1 -s AndroidRuntime:E chromium:E ActivityTaskManager:I GameTest:I > "$OUT/game.log" &
timeout 210 adb shell am instrument -w "$pkg.test/.GameTest" | tee "$OUT/resultados.txt" || true
if ! kill -0 "$pid" || ! timeout 5 adb get-state | grep -qx device; then
  timeout 5 adb emu kill || true
  if kill -0 "$pid" 2>/dev/null; then kill "$pid" || true; fi
  wait "$pid" || echo "El emulador terminó con código $?"
  tail -15 "$OUT/game.log"
  exit 75
fi
adb pull "/sdcard/Android/data/$pkg/files/." capturas/
grep -q ECUATRIVIA_OK "$OUT/resultados.txt"
test "$(find capturas -name '*.png' | wc -l)" = 8
