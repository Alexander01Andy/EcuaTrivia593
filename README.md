# EcuaTrivia 593

Juego de preguntas sobre Ecuador para [GitHub Pages](https://alexander01andy.github.io/EcuaTrivia593/). Todos los recursos se sirven desde el propio repositorio. Se puede jugar sin compilación, cuentas ni servicios de pago. La Copa Nacional usa un marcador compartido opcional.

## Jugar

Pulsa **¡Jugar ahora!** para comenzar al azar o elige la tarjeta de la primera categoría. Cada ronda incluye una pregunta de cada una de las siete categorías y tres adicionales de categorías distintas. Se mezclan las diez preguntas y sus opciones sin repetir enunciados. Si elegiste una categoría, su primera pregunta pasa al inicio.

Cada pregunta dura 20 segundos. Los aciertos otorgan 100 XP más 5 XP por segundo restante y 5 monedas. Las recompensas se acreditan al terminar la partida y cada 1000 XP se sube un nivel. El saldo inicial es de 50 monedas. El máximo es de 200 XP por acierto, incluso con tiempo extra.

Toca el avatar para editar el alias, elegir entre nueve avatares y seleccionar una de las 24 provincias o la opción de ecuatorianos en el extranjero. La clave local `ecua593` conserva también los perfiles de la versión anterior. Los datos se guardan por navegador y origen, sin sincronización entre dispositivos.

## Rangos del jugador

Toca el nombre de tu rango en el inicio para ver los ocho títulos y los XP que te faltan para el siguiente. El juego calcula el rango con tu experiencia guardada. Si alcanzas un rango nuevo, lo verás en los resultados. El nivel sigue aumentando después del 100.

| Nivel | Rango |
| --- | --- |
| 1–5 | Guagua sapo |
| 6–10 | Pana pilas |
| 11–20 | Ñaño sabiondo |
| 21–30 | Chulla avión |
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

Cada una de las 600 preguntas tiene una escena de contexto. Si la imagen específica pudiera revelar la solución, el juego la reserva para después de responder. En 189 preguntas, las cuatro opciones tienen miniaturas que se barajan junto con el texto. Toca **Repasar las 10 respuestas** al terminar para revisar aciertos, errores y explicaciones con imágenes.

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

El [reto diario](https://alexander01andy.github.io/EcuaTrivia593/#reto) usa la fecha de Ecuador continental para elegir las mismas diez preguntas y opciones para todos. Solo el primer reto terminado del día por navegador recibe premios y puede sumar al marcador. Las repeticiones son prácticas con comodines gratuitos y sin recompensas. La clave local `ecua593.reto` conserva la fecha, un identificador aleatorio, el estado del reto y su primera puntuación. Sin almacenamiento, la protección local dura hasta recargar la página.

Al final de cada partida, WhatsApp prepara el resultado y el enlace. Facebook abre el enlace para compartirlo e intenta copiar la puntuación para que puedas pegarla. La publicación siempre queda en manos del jugador. Los enlaces abren el juego web en GitHub Pages.

## Estructura

- `index.html` contiene las pantallas y diálogos.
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

Abre [el juego local](http://127.0.0.1:3000/). En otra terminal, con Node.js 22.13 o posterior, ejecuta las comprobaciones. Playwright y Chromium se usan solo en las pruebas.

```sh
node tests/partida.mjs
npm install --no-save --package-lock=false playwright
npx playwright install chromium webkit
export GAME_URL=http://127.0.0.1:3000/
node tests/navegador.cjs
node tests/comodines.cjs
node tests/rangos.cjs
node tests/ilustraciones.cjs
node tests/avatares.cjs
```

La primera prueba compara la huella SHA-256 de los datos con el banco original y simula 10 000 partidas. La segunda usa Chromium y comprueba los controles, el perfil, las recompensas, el temporizador, la recuperación de errores y los tamaños de pantalla. Las pruebas de ilustraciones recorren las preguntas y soluciones en cuatro anchos, además de simular un fallo de carga de los dibujos. Las pruebas de avatares usan los perfiles móviles de Playwright en WebKit y Chromium para comprobar la forma circular del selector, la interacción táctil y la persistencia. Se puede indicar un ejecutable con `CHROMIUM` o `WEBKIT` y un directorio existente para las capturas con `CAPTURES`.

## Publicación

La rama de publicación es `main`. Al integrar los cambios, GitHub Pages sirve los archivos de la raíz en `/EcuaTrivia593/`. Las rutas de recursos son relativas. No se necesitan cambios de dominio ni de proveedor.

## Música

La nota musical activa o pausa la pieza instrumental original de 38,4 segundos. El altavoz controla los efectos por separado. La música se pausa al ocultar la pestaña. Al volver a entrar, se respeta la preferencia al iniciar una partida.

## Marcador compartido opcional

La versión publicada en GitHub Pages consulta el [marcador regional](https://ecua593-marcador.ratedlemon128.chatgpt.site/regiones) de Sites al abrir el inicio y cada minuto mientras está visible. El servicio ejecuta `marcador/index.js` con una base D1 vinculada como `DB` y las migraciones ordenadas de `marcador/drizzle/`. Las actualizaciones del servidor se despliegan por separado. En otras direcciones el juego funciona con estadísticas locales.

La participación es voluntaria. Al terminar se envían la región, los aciertos, cuántos fueron rápidos, la mejor racha, la fecha del reto si corresponde y un código aleatorio de la partida. El servicio calcula los puntos, guarda agregados regionales y rechaza códigos repetidos. Los códigos caducan a las 48 horas y se eliminan al procesar nuevos envíos. El alias, el avatar y la provincia se quedan en el navegador. Si falla la conexión, el juego indica que muestra datos del dispositivo. No se reenvían resultados antiguos. Los resultados se calculan en el navegador, por lo que este marcador es recreativo y no permite certificar una competición con premios.

Para verificar la API y dos jugadores independientes sin enviar resultados a un servicio real, usa Node.js 24 y Playwright.

```sh
node tests/marcador.mjs
node tests/compartido.cjs
```
