# EcuaTrivia 593

Juego de preguntas sobre Ecuador para [GitHub Pages](https://alexander01andy.github.io/EcuaTrivia593/). Todos los recursos se sirven desde el propio repositorio. El juego no requiere compilación, cuentas, API externas ni servicios de pago.

## Jugar

Pulsa **¡Jugar ahora!** para comenzar al azar o elige la tarjeta de la primera categoría. Cada ronda incluye una pregunta de cada una de las siete categorías y tres adicionales de categorías distintas. Se mezclan las diez preguntas y sus opciones sin repetir enunciados. Si elegiste una categoría, su primera pregunta pasa al inicio.

Cada pregunta dura 20 segundos. Los aciertos otorgan 100 XP más 5 XP por segundo restante y 5 monedas. Las recompensas se acreditan al terminar la partida y cada 1000 XP se sube un nivel. El saldo inicial es de 50 monedas. El comodín 50/50 cuesta 15 monedas y descarta dos respuestas incorrectas. El gasto se guarda en el momento de usarlo.

Toca el avatar para editar el alias, elegir entre nueve avatares y seleccionar una de las 24 provincias o la opción de ecuatorianos en el extranjero. La clave local `ecua593` conserva también los perfiles de la versión anterior. Los datos se guardan por navegador y origen, sin sincronización entre dispositivos.

## Estructura

- `index.html` contiene las pantallas y diálogos.
- `css/juego.css` contiene el diseño adaptable y las animaciones.
- `js/partida.js` valida el banco, prepara las partidas y lee los perfiles.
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
npx playwright install chromium
GAME_URL=http://127.0.0.1:3000/ node tests/navegador.cjs
```

La primera prueba compara la huella SHA-256 de los datos con el banco original y simula 10 000 partidas. La segunda usa Chromium y comprueba los controles, el perfil, las recompensas, el temporizador, la recuperación de errores y los tamaños de pantalla. Se puede indicar un ejecutable con `CHROMIUM` y un directorio existente para las capturas con `CAPTURES`.

## Publicación

La rama de publicación es `main`. Al integrar los cambios, GitHub Pages sirve los archivos de la raíz en `/EcuaTrivia593/`. Las rutas de recursos son relativas. No se necesitan cambios de dominio ni de proveedor.

## Música y aciertos por región

La nota musical activa o pausa la pieza instrumental original de 38,4 segundos. El altavoz controla los efectos por separado. La música se pausa al ocultar la pestaña. Al volver a entrar, se respeta la preferencia al iniciar una partida.

Guarda la provincia y marca «Participar en el marcador público» en el perfil para representar a Costa, Sierra, Amazonía, Insular o Exterior. No se asignan las partidas anteriores ni se contabiliza la provincia predeterminada hasta que se confirme el perfil. El marcador ordena por aciertos totales divididos por preguntas totales de partidas finalizadas. Se muestran los empates y la cantidad de partidas, y las regiones sin datos quedan al final.

### Marcador compartido opcional

La versión publicada en GitHub Pages consulta el [marcador regional](https://ecua593-marcador.ratedlemon128.chatgpt.site/regiones) de Sites al abrir el inicio y cada minuto mientras está visible. El servicio ejecuta `marcador/index.js` con una base D1 vinculada como `DB` y la migración de `marcador/drizzle/`. Las actualizaciones del servidor se despliegan por separado. En otras direcciones el juego funciona con estadísticas locales.

La participación es voluntaria. Solo se envían la región y el número de aciertos de una partida terminada. La base guarda los totales por región, sin perfiles. Si falla la conexión, el juego indica que muestra datos del dispositivo. No se reenvían resultados antiguos. Los resultados se calculan en el navegador, por lo que este marcador es recreativo y no permite certificar una competición con premios.

Para verificar la API y dos jugadores independientes sin enviar resultados a un servicio real, usa Node.js 24 y Playwright.

```sh
node tests/marcador.mjs
node tests/compartido.cjs
```
