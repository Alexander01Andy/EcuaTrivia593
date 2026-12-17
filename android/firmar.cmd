@echo off
setlocal
cd /d "%~dp0"
if exist "%ProgramFiles%\Android\Android Studio\jbr\bin\jarsigner.exe" set "PATH=%ProgramFiles%\Android\Android Studio\jbr\bin;%PATH%"
where jarsigner >nul 2>nul || goto sinjava
where keytool >nul 2>nul || goto sinjava
if not exist "EcuaTrivia593-sin-firma.aab" goto falta
set "KEY=%USERPROFILE%\EcuaTrivia593-subida.p12"
if not exist "%KEY%" (
  echo Guarda una copia privada de la clave y su contrasena. No las compartas.
  keytool -genkeypair -keystore "%KEY%" -storetype PKCS12 -alias subida -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=EcuaTrivia 593"
  if errorlevel 1 goto error
)
jarsigner -keystore "%KEY%" -signedjar "EcuaTrivia593-Play.aab" "EcuaTrivia593-sin-firma.aab" subida
if errorlevel 1 goto error
jarsigner -verify "EcuaTrivia593-Play.aab"
if errorlevel 1 goto error
echo Sube EcuaTrivia593-Play.aab a Play Console. Tu clave privada esta en %KEY%
pause
exit /b 0
:sinjava
echo Instala un JDK 17 o superior y vuelve a ejecutar este archivo.
goto error
:falta
echo Extrae todo el ZIP antes de firmar.
:error
echo No subas el archivo hasta que termine la firma correctamente.
pause
exit /b 1
