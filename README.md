# EcuaTrivia 593

Juego de preguntas sobre Ecuador para [GitHub Pages](https://alexander01andy.github.io/EcuaTrivia593/). Todos los recursos se sirven desde el propio repositorio. Se puede jugar sin compilación, cuentas ni servicios de pago. La Copa Nacional usa un marcador compartido opcional.

## Jugar

Pulsa **¡Jugar ahora!** para comenzar al azar o elige la tarjeta de la primera categoría. Cada ronda normal incluye una pregunta de cada una de las siete categorías y tres adicionales de categorías distintas. Se mezclan las diez preguntas y sus opciones sin repetir enunciados. Si elegiste una categoría, su primera pregunta pasa al inicio.

En la partida normal cada pregunta dura 20 segundos. Los aciertos otorgan 100 XP más 5 XP por segundo restante y 5 monedas. Las recompensas se acreditan al terminar la partida y cada 1000 XP se sube un nivel. El saldo inicial es de 50 monedas. El máximo es de 200 XP por acierto, incluso con tiempo extra.

Toca el avatar para editar el alias, elegir entre nueve avatares gratuitos y seleccionar una de las 24 provincias o la opción de ecuatorianos en el extranjero. En la colección del perfil puedes desbloquear al Jaguar por 75 monedas, al Delfín rosado por 100 y al Cóndor 593 por 150. Se descuentan monedas del juego solo al guardar el perfil. La clave local `ecua593` conserva también los perfiles de la versión anterior. Los datos se guardan por navegador y origen, sin sincronización entre dispositivos.

## Banco y rotación de temas

Hay 758 enunciados. El banco general reúne las 600 filas originales de `data/preguntas.json` y 100 nuevas en `data/ampliacion.js`. Las categorías reciben 14 preguntas nuevas cada una excepto Cultura y Deportes, que reciben 15 cada una. La Tri aporta 23 y Ojo de águila otras 35 en sus modos respectivos.

En el banco original hay 222 pares con explicaciones idénticas. El sorteo agrupa esos pares y otras formulaciones equivalentes identificadas en `js/sorteo.js`. Una ronda nueva elige como máximo una pregunta de cada grupo. El historial local `ecua593.historial` recuerda solo los grupos mostrados, también si se abandona una ronda. Se eligen primero los grupos pendientes de cada categoría y luego los menos recientes. Las modalidades con pocos temas pueden volver a mostrar uno antes que el banco completo. El reto diario depende de la fecha, los duelos reproducen el enlace y la ruta provincial siempre arranca con la capital elegida.

## Modos de juego desde el inicio

- [**Batalla de provincias**](https://alexander01andy.github.io/EcuaTrivia593/#batalla) permite elegir una provincia o el Exterior. Cada partida tiene diez preguntas de las siete categorías. Solo en este modo se acumulan puntos para medallas personales semanales. Con 500 puntos ganas Bronce, con 1500 Plata y con 3000 Oro. Se conserva la mejor medalla de cada equipo y semana en este dispositivo. El lunes a las 00:00 de Ecuador continental comienza otra semana.
- La clasificación nacional suma todas las partidas puntuables de los participantes que activaron la Copa y las ligas. El panel de Batalla muestra la posición del equipo y la distancia al siguiente puesto. Se puede jugar sin enviar resultados y sin conexión al marcador. Las medallas se guardan por separado en `ecua593.batalla`.

- [**El último en pie**](https://alexander01andy.github.io/EcuaTrivia593/#survival) empieza con tres vidas. Pierdes una al fallar o dejar que se acabe el tiempo. Cada ronda de diez preguntas reduce el reloj en dos segundos, desde 20 hasta un mínimo de 8. Cada acierto vale 100 puntos. Guarda tu récord personal de aciertos sin dar monedas, XP ni puntos para la Copa.
- [**Ruleta del Ecuador**](https://alexander01andy.github.io/EcuaTrivia593/#roulette) sortea la primera categoría. Cada acierto en ella vale 10 monedas. Las otras seis categorías siguen presentes y cada acierto en ellas vale 5 monedas.

- [**Ojo de águila**](https://alexander01andy.github.io/EcuaTrivia593/#visual) añade 35 preguntas ilustradas en `data/visual.js`. Cada ronda elige diez de las siete categorías. La pista escrita se abre sola si la ilustración falla o tarda más de 2,5 segundos en llegar. Las partidas dan premios y permiten retar a un pana con las mismas imágenes y opciones.
- [**Sin apuro**](https://alexander01andy.github.io/EcuaTrivia593/#study) elige diez preguntas del banco original. Se puede practicar sin reloj, con 50/50 o 2 intentos gratis y repaso final. No concede recompensas, modifica estadísticas ni crea duelos.

El diseño toma como referencia las capturas públicas de [Preguntados](https://apps.apple.com/ec/app/id651510680), [Kahoot!](https://apps.apple.com/ec/app/id1131203560) y [GeoGuessr](https://apps.apple.com/ec/app/id1049876497). Las imágenes de EcuaTrivia proceden del propio juego.

## Aventuras

- **Ruleta diaria** regala un giro al día con monedas o una carga de 50/50 o 2 intentos. El premio se guarda al girar. Las cargas se usan antes de cobrar monedas.
- **Misiones** guarda tres cofres diarios. Termina una partida, acumula diez aciertos y encadena cuatro respuestas correctas. El primer cofre da cinco monedas por día de racha, hasta 35. Los otros dos sortean premios. El día cambia a las 00:00 de Ecuador continental.
- **Reta a tu pana** prepara un enlace al terminar. Puedes copiarlo o abrir WhatsApp. El fragmento del enlace contiene los identificadores de las preguntas, el orden de las opciones y el puntaje. Quien lo recibe puede comparar resultados y retar de vuelta. El duelo es amistoso, con comodines gratis, sin recompensas ni puntos para la Copa. El enlace se puede modificar y la comparación es recreativa.
- **Recorre Ecuador** permite elegir una de las 24 provincias en el mapa o en la lista. Su capital abre la ronda. Con cinco aciertos ganas el sello y descubres un lugar turístico. El mapa simplificado usa datos de [Natural Earth](https://www.naturalearthdata.com/) de dominio público, con Galápagos en un recuadro. Las imágenes son ilustraciones de referencia de cada provincia.
- **La Tri** tiene 23 preguntas adicionales de fútbol, historia y cultura de la hinchada, separadas del banco original. **Modo ñaño** pone a prueba tus conocimientos de fiestas, comidas y expresiones ecuatorianas. Ambos incluyen diez preguntas de siete categorías.
- **Batalla de provincias**, **Orgullo migrante** y **Salón de la Fama** muestran las ligas semanales y mensuales en la versión publicada. La tabla de provincias suma los puntos de los países de residencia en un equipo Exterior. Destaca con medallas los tres primeros puestos y compara la posición del equipo con su última clasificación consultada en el mismo periodo. Activa la Copa y las ligas en el perfil. Para el exterior, elige también el país de residencia.

La primera respuesta correcta se celebra con una insignia animada de «¡Eres un duro, mi pana!». El cóndor reacciona al acertar, al fallar y al agotar el tiempo. Cada cinco aciertos seguidos hay una celebración especial con un efecto musical. Las frases solo aparecen en pantalla, sin locución. El juego respeta la preferencia del dispositivo por el movimiento reducido.

## Rangos del jugador

Toca el nombre de tu rango en el inicio para ver los ocho títulos y los XP que te faltan para el siguiente. El juego calcula el rango con tu experiencia guardada. Si alcanzas un rango nuevo, lo verás en los resultados. El nivel sigue aumentando después del 100.

| Nivel | Rango |
| --- | --- |
| 1–5 | Sapo |
| 6–10 | Pilas |
| 11–20 | Sabiondo |
| 21–30 | Avión |
| 31–50 | Orgullo nacional |
| 51–75 | Maestro tricolor |
| 76–99 | Leyenda del Ecuador |
| 100 en adelante | Rey del 593 👑 |

## Comodines

Antes de responder, puedes tocar **Comodines** para abrir la ayuda y pausar el reloj. Elige como máximo un comodín por pregunta. El gasto se guarda en el momento de usarlo.

| Comodín | Coste | Efecto |
| --- | --- | --- |
| 50/50 | 15 monedas | Descarta dos respuestas incorrectas. |
| +10 s | Gratis | Añade diez segundos una vez por partida. |
| 2 intentos | 20 monedas | Si fallas, elige otra respuesta antes de que se agote el tiempo. |

Al acertar en el segundo intento se conserva la racha y se acredita un solo acierto sin bono de rapidez. La práctica del reto diario permite probar las ayudas sin gastar monedas.

## Preguntas ilustradas

Cada una de las 700 preguntas del banco general tiene una escena de contexto. Si la imagen específica pudiera revelar la solución, el juego la reserva para después de responder. En 189 preguntas, las cuatro opciones se muestran como tarjetas en una cuadrícula de dos columnas. Toca la lupa para ampliar las ilustraciones. El tiempo sigue corriendo y al agotarse se cierra la ampliación. Toca **Repasar las 10 respuestas** al terminar para revisar aciertos, errores y explicaciones con imágenes.

Se usan 289 ilustraciones temáticas entre las distintas preguntas. Son interpretaciones artísticas generadas para el juego y pueden compartir motivos. El texto y la explicación del banco original siguen siendo la referencia. Las ocho láminas WebP se cargan según se necesitan y se reutilizan. Si alguna no carga, las opciones siguen disponibles como texto.

## Copa Nacional y reto diario

En el inicio, el banner de **Copa Nacional** muestra los tres primeros puestos por puntos, incluidos los empates. Usa **Esta semana** o **Histórico** y toca **Ver clasificación** para abrir la tabla completa del periodo elegido. El banner de **Reto diario** indica cuánto falta para la renovación a medianoche de Ecuador continental y muestra tu primera puntuación del día cuando terminas. Las dos ilustraciones se cargan desde `assets/campeonatos.webp`.

Guarda tu provincia y marca «Participar en la Copa Nacional» en el perfil para representar a Costa, Sierra, Amazonía, Insular o Exterior. Las partidas anteriores a la elección quedan fuera. Toca **Copa Nacional** para consultar los puntos y el porcentaje de aciertos de cada región, tanto históricos como de esta semana. La precisión se calcula sobre todas las preguntas de las partidas terminadas.

| Logro | Puntos |
| --- | ---: |
| Cada acierto | 100 |
| Cada acierto en menos de 5 segundos | +50 |
| Primera racha de 3 | +100 |
| Primera racha de 5 | +250 |
| Diez aciertos | +500 |

El máximo es de 2350 puntos por partida. Los aciertos del marcador anterior valen 100 puntos cada uno en el histórico. El campeonato semanal se decide por puntos, admite empates y empieza cada lunes a las 00:00 de Ecuador continental (UTC−5). La tabla muestra también a quienes ganaron la semana anterior.

El [reto diario](https://alexander01andy.github.io/EcuaTrivia593/#reto) usa la fecha de Ecuador continental para elegir las mismas diez preguntas y opciones para todos. Solo el primer reto terminado del día por navegador recibe premios y puede sumar al marcador. Las repeticiones son prácticas con comodines gratuitos y sin recompensas. En la colección del perfil puedes desbloquear al Jaguar por 75 monedas, al Delfín rosado por 100 y al Cóndor 593 por 150. Se descuentan monedas del juego solo al guardar el perfil. La clave local `ecua593.reto` conserva la fecha, un identificador aleatorio, el estado del reto y su primera puntuación. Sin almacenamiento, la protección local dura hasta recargar la página.

El botón **¿Qué te pareció el juego?** permite valorar la partida y escribir una opinión. El jugador puede copiar el texto o abrir un borrador de WhatsApp para la persona que lo invitó. Se descarta el comentario al cerrar la ventana y no se envía al marcador.

Al final de cada partida, WhatsApp prepara el resultado y el enlace. Facebook abre el enlace para compartirlo e intenta copiar la puntuación para que puedas pegarla. La publicación siempre queda en manos del jugador. Los enlaces abren el juego web en GitHub Pages.

## Estructura

- `index.html` contiene las pantallas y diálogos.
- `js/aventuras.js` y `css/aventuras.css` presentan las nueve tarjetas, el mapa y las recompensas.
- `js/modalidades.js` arma las rondas temáticas y los duelos con `data/tri.js` y el banco de preguntas.
- `data/mapa.js` define las provincias. `js/premios.js` gestiona misiones, rachas y premios locales.
- `js/ligas.js` y `js/paises.js` gestionan las ligas y los países.
- `css/juego.css` contiene el diseño adaptable y las animaciones.
- `data/ilustraciones.js` asigna viñetas de `assets/preguntas/` a las filas del banco original. Si cambia el orden del banco hay que actualizar estas asignaciones y revisar las pruebas.
- `js/galeria.js` carga las ilustraciones y crea el repaso de la partida.
- `js/partida.js` valida el banco, prepara las partidas y lee los perfiles.
- `js/copa.js` define las fechas y los puntos del navegador y del servidor.
- `js/reto.js` gestiona la participación diaria y `js/compartir.js` crea las invitaciones.
- `js/regiones.js`, `js/torneo.js` y `js/marcador.js` calculan, muestran y sincronizan la clasificación.
- `js/rangos.js` contiene los títulos de nivel y las frases de acierto y ánimo.
- `js/comodines.js` gestiona los tres comodines y su disponibilidad.
- `js/juego.js` gestiona la interfaz, el temporizador, el sonido y el progreso.
- `data/preguntas.json` conserva las 600 filas de la revisión `307928c`. Cada fila contiene el índice de categoría de 0 a 6, el enunciado, la respuesta correcta, tres distractores y la explicación.
- `assets/` contiene las ilustraciones y las fuentes con sus licencias OFL. La interfaz usa Nunito.
- El logo del encabezado es `assets/ecua-trivia-593.webp`. Los iconos del cóndor se usan en la pestaña del navegador y en los accesos directos. La vista previa al compartir el enlace usa `assets/portada-593.jpg` (1200 × 628).

## Desarrollo y pruebas

Con Python 3, sirve el directorio desde la raíz del repositorio. Usa HTTP para que el navegador pueda leer los módulos y el archivo JSON.

```sh
python3 -m http.server 3000 --bind 127.0.0.1
```

Abre [el juego local](http://127.0.0.1:3000/). En otra terminal, con Node.js 22.13 o posterior, ejecuta las comprobaciones. Playwright, Chromium y WebKit se usan solo en las pruebas.

```sh
node tests/partida.mjs
node tests/sorteo.mjs
node tests/efectos.cjs
node tests/aventuras.mjs
npm install --no-save --package-lock=false playwright
npx playwright install chromium webkit
export GAME_URL=http://127.0.0.1:3000/
node tests/navegador.cjs
node tests/comodines.cjs
node tests/rangos.cjs
node tests/ilustraciones.cjs
node tests/visuales.cjs
node tests/avatares.cjs
node tests/aventuras.cjs
node tests/interacciones.cjs
node tests/insignia.cjs
node tests/desafios.cjs
node tests/batalla.mjs
node tests/batalla.cjs
```

La primera prueba compara la huella SHA-256 de los datos con el banco original y simula 10 000 partidas. La prueba de aventuras comprueba 1200 rondas temáticas, las invitaciones, las rachas y los premios. La prueba de navegador usa Chromium y comprueba los controles, el perfil, las recompensas, el temporizador, la recuperación de errores y los tamaños de pantalla. Las pruebas de ilustraciones recorren las preguntas y soluciones en cuatro anchos, además de simular un fallo de carga de los dibujos. Las pruebas de avatares usan los perfiles móviles de Playwright en WebKit y Chromium para comprobar la forma circular del selector, la interacción táctil y la persistencia. Se puede indicar un ejecutable con `CHROMIUM` o `WEBKIT` y un directorio existente para las capturas con `CAPTURES`.

## Publicación

La rama de publicación es `main`. Al integrar los cambios, GitHub Pages sirve los archivos de la raíz en `/EcuaTrivia593/`. Las rutas de recursos son relativas. No se necesitan cambios de dominio ni de proveedor.

## Música

La nota musical alterna entre silencio y música de fondo. Al jugar, la melodía del inicio da paso a «Vuelta al Ecuador», una pieza instrumental original de 112 pulsos por minuto con percusión y sonidos sintetizados de cuerda, viento y marimba. El altavoz controla los efectos por separado. La música se pausa al ocultar la pestaña. Al volver a entrar, se respeta la preferencia al iniciar una partida.

## Marcador compartido opcional

La versión publicada en GitHub Pages consulta el [marcador regional](https://ecua593-marcador.ratedlemon128.chatgpt.site/regiones) de Sites al abrir el inicio y cada minuto mientras está visible. El servicio ejecuta `marcador/index.js` con una base D1 vinculada como `DB` y las migraciones ordenadas de `marcador/drizzle/`. Las actualizaciones del servidor se despliegan por separado. En otras direcciones el juego funciona con estadísticas locales.

La participación es voluntaria. Al terminar se envían la región, los aciertos, cuántos fueron rápidos, la mejor racha, la fecha del reto si corresponde y un código aleatorio de la partida. El servicio calcula los puntos, guarda agregados regionales y rechaza códigos repetidos. Los códigos caducan a las 48 horas y se eliminan al procesar nuevos envíos. El alias y el avatar se quedan en el navegador. La provincia se conserva en el dispositivo salvo si también se activan las ligas. Si falla la conexión, el juego indica que muestra datos del dispositivo. No se reenvían resultados antiguos. Los resultados se calculan en el navegador, por lo que este marcador es recreativo y no permite certificar una competición con premios.

Las ligas requieren una segunda autorización. Envían la provincia o el código de país y un código aleatorio de jugador que persiste en ese navegador. El servicio guarda por periodo el número de partidas y los puntos por equipo y por código en tablas separadas. Los datos agregados permanecen guardados sin fecha de caducidad. La ruta pública `/ligas` devuelve los equipos y los diez primeros puestos individuales, con empates, de la semana y mes actuales. Desactivar la opción detiene futuros envíos a las ligas. Los resultados regionales anteriores se mantienen y no se asignan retroactivamente a las ligas.

Para verificar la API y dos jugadores independientes sin enviar resultados a un servicio real, usa Node.js 24 y Playwright.

```sh
node tests/marcador.mjs
node tests/ligas.mjs
node tests/compartido.cjs
```

## Avisos y calendario

La campana agrupa los retos, cofres, giros gratis y rachas en riesgo. La hora inicial sugerida es 19:00 del dispositivo. Puedes cambiarla sin activar ninguna notificación. El calendario usa un archivo iCalendar con una repetición diaria y una alarma. Para modificar o quitar una serie ya importada, edítala en Calendario. Se repite aunque hayas jugado.

Los avisos del navegador son opcionales, con un mensaje inicial de confirmación. Requieren permiso, una página segura, soporte de notificaciones y el inicio del juego abierto a la hora seleccionada. El navegador puede suspender pestañas en segundo plano. No hay un servidor de notificaciones push. La hora y la preferencia del dispositivo se guardan en `ecua593.avisos`. El trabajador de servicio `avisos-sw.js` permite abrir la campana desde el aviso y no intercepta las solicitudes de red.

## Resultados de retos entre amigos

Tras una partida, deja «Avísame cuando termine mi pana» marcado y copia el enlace del duelo o usa «Retar por WhatsApp». Puedes ponerle un nombre privado a ese enlace. Si lo compartes con un grupo, todas sus respuestas llevarán ese nombre. El invitado elige «Jugar y avisar» para devolver el resultado al llegar a la pantalla final, o «Jugar sin avisar» para mantenerse en privado. Los enlaces anteriores se pueden seguir jugando sin avisos.

La campana muestra el ganador, ambos puntajes y los aciertos del invitado. El remitente puede marcar los resultados como leídos y consultar hasta 20 enlaces recientes en el navegador desde el que los compartió. Cada enlace admite 20 respuestas durante 7 días desde su creación. No se requiere cuenta. Si activas los avisos del navegador, puedes pedir además una notificación al llegar una respuesta. El juego revisa el buzón al abrir el inicio o la campana y cada 30 segundos si la pestaña está visible y no hay partida en curso. Con la aplicación cerrada los resultados se consultarán al volver.

La clave de lectura de cada reto se guarda en `ecua593.duelos`. Solo su huella viaja en el enlace. El marcador recibe la clave por HTTPS para consultar el buzón y guarda la huella, un recibo aleatorio, los puntos, los aciertos y las fechas de entrega y vencimiento. No se envían el nombre del reto, el perfil ni el alias. La ruta `POST /duelos` admite reintentos sin duplicar la misma entrega, y `POST /duelos/avisos` devuelve las respuestas vigentes. La migración `0003_duelos.sql` es independiente de las tablas de la Copa. Los registros vencidos se limpian en las siguientes entregas.

## Vinculación opcional con Facebook

La vinculación local está desactivada hasta registrar una aplicación de Meta con Facebook Login para web. El botón de compartir resultados sigue disponible. El proyecto no almacena claves de acceso de Meta. Estos son los pasos de configuración.

1. Indica el nombre **EcuaTrivia 593** y elige el caso de uso de autenticación con Facebook Login.
2. Configura la web `https://alexander01andy.github.io/EcuaTrivia593/` y el dominio `alexander01andy.github.io` para el SDK de JavaScript. Activa el inicio de sesión con el SDK y revisa los dominios permitidos.
3. Revisa la información de [privacidad](https://alexander01andy.github.io/EcuaTrivia593/privacidad.html) y [eliminación](https://alexander01andy.github.io/EcuaTrivia593/privacidad.html#eliminar) antes de usarla en Meta. Configura el correo de contacto y completa las verificaciones que muestre tu panel.
4. Introduce solo el ID público en `js/facebook-config.js`. Nunca publiques el secreto de la aplicación. Prueba con un usuario de prueba autorizado antes de habilitar el acceso público en Meta.
5. En el perfil, carga Facebook, pulsa «Continuar con Facebook» y concede el permiso de perfil público. El juego comprueba el identificador de la cuenta y muestra el nombre de pila temporalmente. Solo conserva una huella local de la cuenta en `ecua593.facebook`. Esto no autentica solicitudes al marcador ni sincroniza el progreso entre dispositivos.

Para comprobar la bandeja y el flujo de cuenta, ejecuta estas pruebas.

```sh
node tests/avisos.mjs
node tests/duelos.mjs
node tests/duelos.cjs
node tests/avisos.cjs
node tests/facebook.cjs
```

La última prueba usa respuestas simuladas del SDK y no sustituye la comprobación con una app registrada.

## Android

La aplicación incluye los recursos del juego dentro del paquete y conserva el marcador opcional en línea. La interfaz Android utiliza WebView del sistema, sin puente de JavaScript nativo. Requiere Android 8 o posterior y una versión actualizada de WebView. El APK de prueba y la versión de Google Play deben tener firmas separadas.

Para generar una versión en Linux se necesitan JDK 17 o posterior, Android SDK Platform 36, Build Tools 36, bundletool, zip y unzip. Configura `ANDROID_JAR`, `BUILD_TOOLS` y `BUNDLETOOL` con las rutas de android.jar, la carpeta de herramientas y el archivo bundletool-all.jar. Si defines `ECJ` se usa el compilador de Eclipse en vez de javac. Ejecuta `bash android/build.sh`. El paquete se escribe sin firma en `android/build/` o en `OUT`. La [guía de publicación](android/LEEME.txt) explica cómo firmar una copia en privado. Nunca guardes las claves de subida en GitHub.

La [prueba de Android 16](.github/workflows/google-play.yml) se puede ejecutar desde **Actions → Probar EcuaTrivia para Google Play → Run workflow** en el repositorio público. Genera un APK desde el AAB y lo instala con una clave temporal. Desactiva los datos y el wifi, recorre los modos, comprueba el guardado de una ronda de diez preguntas con siete categorías y abre la ayuda local. El módulo de prueba y su certificado quedan fuera del AAB de publicación.

La carpeta [tienda/google-play](tienda/google-play/) contiene la plantilla de la guía incluida en el ZIP de lanzamiento, un borrador de invitación para las pruebas cerradas y los puntos que debe revisar el titular de la cuenta. Si pasan las pruebas, descarga **EcuaTrivia593-Google-Play** desde la sección **Artifacts** de la ejecución durante los siguientes siete días. Extrae el ZIP, abre `EMPIEZA-AQUI.html` y firma en tu computadora. Para reconstruir esa carpeta en Linux ejecuta `python3 android/paquete.py android/build capturas descarga` después de compilar y extraer las ocho capturas en `capturas/`. Antes de preparar una actualización cambia la versión y el código en el manifiesto, la guía y la ficha.

La web usa un manifiesto con apertura independiente cuando el navegador admite instalarla. Si cambias el dominio, actualiza primero el origen admitido en el marcador, los enlaces públicos y las rutas de Android. Conserva el origen de GitHub Pages para los usuarios de versiones anteriores.

## iPhone y App Store

El proyecto de iPhone se encuentra en [apple/](apple/README.md). La prueba de Xcode incluye el banco de preguntas local, una ronda en el simulador y capturas. No requiere certificados. La distribución y la firma se gestionan por separado. La [ficha propuesta](tienda/App-Store.txt), el [soporte](https://alexander01andy.github.io/EcuaTrivia593/soporte.html) y la [política de privacidad](https://alexander01andy.github.io/EcuaTrivia593/privacidad.html) acompañan a la versión de iPhone.
