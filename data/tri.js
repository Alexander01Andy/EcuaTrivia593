// Cada partido especial también recorre las siete categorías.
const rows = [
 [0,'¿En qué año debutó Ecuador en un Mundial masculino?','2002','1994','1998','2006',0],
 [0,'¿A qué selección venció Ecuador en su primera victoria mundialista masculina?','Croacia','Italia','México','Polonia',35],
 [0,'¿En qué Mundial llegó Ecuador por primera vez a octavos de final?','Alemania 2006','Brasil 2014','Catar 2022','Corea y Japón 2002',2],
 [1,'¿En qué ciudad está el estadio Rodrigo Paz Delgado?','Quito','Cuenca','Guayaquil','Manta',26],
 [1,'¿Qué dos países organizaron el Mundial del debut de la Tri masculina?','Corea del Sur y Japón','México y EE. UU.','Argentina y Uruguay','España y Portugal',1],
 [1,'¿Qué país recibió a la Tri en el partido inaugural del Mundial de 2022?','Catar','Rusia','Alemania','Brasil',26],
 [2,'¿Qué apodo recibe la selección ecuatoriana de fútbol?','La Tri','La Celeste','La Roja','La Vinotinto',21],
 [2,'¿Qué color predomina en la camiseta titular tradicional de la Tri?','Amarillo','Azul','Rojo','Verde',25],
 [2,'¿Qué tres colores lleva la bandera que agita la hinchada de Ecuador?','Amarillo, azul y rojo','Azul, blanco y rojo','Verde, blanco y rojo','Rojo, blanco y azul',1],
 [3,'En la previa del partido, ¿qué pides si quieres rodajas finas y crujientes de plátano?','Chifles','Humitas','Quimbolitos','Mote pillo',24],
 [3,'La hinchada pide bolones para desayunar. ¿Qué se maja para prepararlos?','Plátano verde','Arroz','Trigo','Camote',24],
 [3,'En una reunión para ver a la Tri, ¿qué bebida serrana combina tradicionalmente canela y aguardiente?','Canelazo','Colada morada','Chicha de yuca','Jugo de naranjilla',21],
 [4,'¿Quién marcó el primer gol de Ecuador en un Mundial masculino?','Agustín Delgado','Enner Valencia','Iván Kaviedes','Édison Méndez',9],
 [4,'¿Qué jugador anotó los dos goles contra Catar en 2022?','Enner Valencia','Felipe Caicedo','Gonzalo Plata','Moisés Caicedo',33],
 [4,'¿Quién dirigió a Ecuador en el Mundial masculino de 2006?','Luis Fernando Suárez','Hernán Darío Gómez','Gustavo Alfaro','Reinaldo Rueda',25],
 [4,'¿Qué selección eliminó a Ecuador en octavos del Mundial masculino de 2006?','Inglaterra','Brasil','Alemania','Portugal',27],
 [4,'¿Qué apodo recibió Agustín Delgado?','El Tin','El Toño','El Chucho','El Pichón',5],
 [5,'¿Qué ave corona el escudo nacional que luce la hinchada?','Cóndor andino','Águila calva','Guacamayo','Piquero de patas azules',21],
 [5,'¿Qué montaña aparece en el escudo de la bandera ecuatoriana?','Chimborazo','Cotopaxi','Cayambe','Antisana',21],
 [5,'Al jugar en la altura de Quito, ¿qué disminuye respecto al nivel del mar?','La presión atmosférica','La fuerza de la luz solar','La duración de cada minuto','La cantidad de jugadores',27],
 [6,'Si tu pana dice «¡Qué golazo!», ¿qué acaba de celebrar?','Un gol espectacular','Un saque de banda','Una falta','Un empate sin goles',9],
 [6,'Tu pana dice «¡De ley vamos al estadio!». ¿Qué expresa?','Seguridad','Duda','Enojo','Despedida',24],
 [6,'En la tribuna te dicen «¡Ponte pilas!». ¿Qué te piden?','Que prestes atención','Que cambies de asiento','Que compres baterías','Que te vayas',21]
]
const facts = [
  'Ecuador debutó ante Italia en junio de 2002.',
  'Édison Méndez marcó el único gol del partido ante Croacia.',
  'En Alemania 2006, Ecuador venció a Polonia y Costa Rica en la fase de grupos.',
  'El estadio de Liga de Quito está en el sector de Ponceano, al norte de la capital.',
  'Corea del Sur y Japón organizaron juntos la Copa Mundial de 2002.',
  'Ecuador venció al anfitrión por 2 a 0 en el estadio Al Bayt.',
  'El apodo viene de los tres colores de la bandera ecuatoriana.',
  'El amarillo ocupa también la mitad superior de la bandera de Ecuador.',
  'La bandera lleva una franja amarilla de doble altura sobre las franjas azul y roja.',
  'Para hacer chifles se corta el plátano en láminas delgadas y se fríe.',
  'El verde majado se mezcla a menudo con queso o chicharrón.',
  'El canelazo se sirve caliente y también tiene variantes sin alcohol.',
  'Agustín Delgado anotó de cabeza frente a México en 2002.',
  'Enner Valencia convirtió un penal y luego marcó de cabeza ante Catar.',
  'El técnico colombiano Luis Fernando Suárez llevó a Ecuador a octavos de final.',
  'Un gol de tiro libre de David Beckham decidió el partido contra Inglaterra.',
  'Al delantero ecuatoriano se lo conoce como el Tin Delgado.',
  'El cóndor andino se representa con las alas desplegadas sobre el escudo.',
  'El Chimborazo aparece nevado en el paisaje del escudo nacional.',
  'A mayor altura baja la presión del aire y llega menos oxígeno en cada respiración.',
  'En «golazo», la terminación «-azo» destaca la calidad del gol.',
  '«De ley» se usa para afirmar que algo ocurrirá con seguridad.',
  '«Ponte pilas» invita a estar alerta y reaccionar con rapidez.'
]
export const football = rows.map(([id,question,correct,b,c,d,cell],i) => {
  const prompt = {sheet:'deporte',cell}
  return {code:600+i,id,question,correct,answers:[correct,b,c,d],detail:facts[i],
    pictures:{prompt,reveal:i===7?{sheet:'deporte',cell:5}:i===8?{sheet:'deporte',cell:4}:prompt}}
})
