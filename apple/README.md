# EcuaTrivia 593 para iPhone

Versión 1.2.0, compilación 1. El proyecto apunta a iPhone en vertical con iOS 16.4 o posterior. El identificador propuesto es `io.github.alexander01andy.ecuatrivia593`. No se ha reservado con Apple. Se mantiene la misma fuente de preguntas y recursos que utilizan la web y Android.

## Si tienes Windows y un iPhone

1. Abre [la prueba de iPhone en GitHub](https://github.com/Alexander01Andy/EcuaTrivia593/actions/workflows/iphone.yml). En la rama principal puedes pulsar **Run workflow**. Puedes elegir Intel o AppleSilicon según la disponibilidad de los equipos. El proceso usa un Mac estándar de GitHub Actions solo si el repositorio es público y sus permisos se limitan a lectura. [Información de precios](https://docs.github.com/en/actions/concepts/billing-and-usage).
2. Al terminar, revisa los pasos de Xcode y descarga el archivo de capturas en **Artifacts → EcuaTrivia-iPhone**. Se conserva siete días. Una ejecución correcta significa que el juego pasó la prueba del simulador. Este proceso no instala una aplicación en tu teléfono.
3. Mientras tanto puedes abrir [la web](https://alexander01andy.github.io/EcuaTrivia593/) en Safari y añadirla a la pantalla de inicio. El navegador y la app instalada llevan progresos independientes.
4. Si decides publicar, revisa la [inscripción oficial](https://developer.apple.com/help/account/membership/enrolling-in-the-app/). Desde el iPhone usa la app **Apple Developer → Account → Enroll Now** si está disponible en tu región. Comprueba los datos del titular, el precio local y las condiciones de renovación antes de aceptar. La membresía estándar tiene un precio de referencia de [99 USD anuales](https://developer.apple.com/get-started/).
5. Una vez inscrito, registra el identificador de aplicación en Certificates, Identifiers & Profiles. En [App Store Connect](https://appstoreconnect.apple.com/) selecciona **Mis apps → + → Nueva app**, iOS, EcuaTrivia 593, español, el mismo identificador y un SKU interno como `ECUA593-IOS-001`. Comprueba la disponibilidad del nombre. Para una cuenta individual revisa cómo aparecerá el nombre del vendedor.
6. Hace falta compilar y firmar una versión de distribución con el equipo de Apple del titular. El flujo de prueba del repositorio no tiene permisos de firma. Con acceso temporal a un Mac sigue los pasos siguientes. Si continúas desde Windows, se debe configurar un proceso de firma separado en un Mac remoto con acceso restringido. No envíes contraseñas, códigos de verificación, archivos .p8, perfiles o certificados privados por chat ni los subas al repositorio.
7. Tras subir la versión firmada y completar las declaraciones que pida Apple, usa [TestFlight](https://developer.apple.com/testflight/) para distribuir la beta. Para probar con Zoila como invitada externa, crea un grupo externo y completa la revisión beta que solicite Apple. La revisión de App Store es independiente.

## Compilación con Xcode

Usa Xcode 26 o posterior con los SDK y simuladores instalados. [Requisitos de Apple](https://developer.apple.com/support/upcoming-requirements/). Instala Node 24. Desde la raíz del repositorio ejecuta en Terminal, PowerShell o Git Bash los tres primeros comandos. La apertura del proyecto y la compilación local requieren macOS.

```sh
cd apple
npm ci --ignore-scripts --no-audit --no-fund
npm run build
open ios/App/App.xcodeproj
```

El esquema es **App** y el gestor de dependencias es Swift Package Manager. Cada vez que cambien las preguntas, JavaScript o los recursos, repite `npm run build` antes de abrir Xcode. Los directorios generados `web` e `ios/App/App/public` se pueden regenerar. El contenido jugable se incluye en el paquete. No hay un servidor remoto que actualice el código del juego instalado.

- Para pruebas locales elige un simulador, o selecciona **Signing & Capabilities → Team** para probar en un iPhone propio. El registro gratuito de Apple permite pruebas directas con Xcode sujetas a sus límites.
- Para probar automáticamente desde un Mac de desarrollo con simulador vacío ejecuta `bash simulador.sh`. El script no elimina ninguna instalación existente. El recorrido automatizado se compila solo en Debug para el simulador y se activa mediante el parámetro de prueba.
- Para ejecutar la prueba adicional en WebKit instala Playwright y WebKit con `npm install --no-save --package-lock=false playwright`, `npx playwright install webkit` y luego `npm test`. La prueba simula el puente nativo, no publica resultados ni solicita permisos reales.
- Con la membresía activa, selecciona el equipo de distribución, verifica el identificador y elige **Any iOS Device → Product → Archive → Validate App → Distribute App → App Store Connect**. Sube el número de compilación en cada envío. Revisa el informe de privacidad de Xcode antes de distribuir.

## Antes de solicitar revisión

Revisa la [ficha](../tienda/App-Store.txt) y usa solo capturas reales representativas del juego. Comprueba las [dimensiones vigentes](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/). El icono está en `ios/App/App/Assets.xcassets/AppIcon.appiconset`. Revisa la clasificación de edad y los derechos de ilustraciones, música y tipografías. Comprueba que [soporte](https://alexander01andy.github.io/EcuaTrivia593/soporte.html) y [privacidad](https://alexander01andy.github.io/EcuaTrivia593/privacidad.html) sean públicos y añade los datos de contacto reales del titular en App Store Connect.

No se necesita inicio de sesión. El progreso está en el dispositivo y no hay sincronización de cuentas. El consentimiento de Copa y ligas es voluntario. Las ligas usan identificadores de jugador y el equipo elegido manualmente. El marcador recibe región, resultados y códigos de partidas y duelos según la configuración. No se usa GPS. Revisa con el titular las categorías de privacidad, la residencia declarada, lo que conserva el proveedor del marcador y los [requisitos de revisión](https://developer.apple.com/app-store/review/guidelines/). No declares que no se recoge ningún dato sin completar esta revisión.

En un iPhone físico verifica el funcionamiento en modo avión, música e interruptor de silencio, vibración, teclado y áreas seguras, reinicio de la app, aviso diario con pantalla bloqueada, cambio de hora, cancelación, permisos denegados, menú de compartir, enlaces de duelo, consentimiento y actualización del marcador. No hay compras, anuncios ni SDK de rastreo. No hay pagos ni publicación automática en este proyecto.
