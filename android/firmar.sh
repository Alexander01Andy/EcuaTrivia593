#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
umask 077
key="$HOME/EcuaTrivia593-subida.p12"
for tool in keytool jarsigner; do
  command -v "$tool" >/dev/null || { echo "Instala un JDK 17 o posterior."; exit 1; }
done
test -f EcuaTrivia593-sin-firma.aab || { echo "Extrae el ZIP completo."; exit 1; }
if [[ ! -e "$key" ]]; then
  keytool -genkeypair -keystore "$key" -storetype PKCS12 -alias subida -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=EcuaTrivia 593"
fi
jarsigner -keystore "$key" -signedjar EcuaTrivia593-Play.aab EcuaTrivia593-sin-firma.aab subida
jarsigner -verify EcuaTrivia593-Play.aab
echo "Sube EcuaTrivia593-Play.aab. Conserva una copia privada de $key y su contraseña."
