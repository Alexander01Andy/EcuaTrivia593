// Cada número es una viñeta, de izquierda a derecha y empezando en cero.
// Se conserva el orden del banco original, verificado por tests/partida.mjs.
const photos = (sheet, cells) => cells.map(cell => ({sheet, cell}))
const series = (sheet, start, count) => photos(sheet, Array.from({length:count}, (_,i) => start+i))
const travel = series('viajes', 0, 36)
const nature = series('fauna', 0, 36)
const food = series('cocina', 0, 40)
const history = series('memoria', 0, 36)
const stage = series('popular', 0, 36)
const sport = series('deporte', 0, 36)
const scene = series('escenas', 0, 36)

const local = series('rincones', 0, 36)
food[4] = local[24]
food[20] = local[25]

const disciplines = {
  'Velocidad en atletismo':6, 'Ciclismo de ruta':7,
  Ciclismo:7, Halterofilia:8, Fútbol:9, Tenis:10, Boxeo:11,
  'Lucha libre olímpica':12, BMX:13, 'Artes marciales mixtas':14,
  Montañismo:15, Natación:16, 'Natación en aguas abiertas':17,
  Atletismo:6
}
const locations = {
  Isabela:24, 'San Cristóbal':25, 'Santa Cruz':26, Baltra:27, Floreana:28,
  Chimborazo:29, Cotopaxi:30, Guayas:31, Napo:32, Paute:33, Cuenca:0,
  Guayaquil:9, Quito:18, Manta:34, Salinas:35, Loja:11, Ibarra:10, Machala:6,
  Riobamba:4, Ambato:22
}
const regions = { Costa:travel[7], Amazonía:travel[32], Sierra:travel[29], Insular:travel[25], Galápagos:travel[25] }

export function picturesFor(rows) {
  const pictures = []
  function assign(index, prompt, reveal = prompt, options) {
    // Solo se ilustran las opciones cuando las cuatro tienen la misma presentación.
    const values = rows[index].slice(2, 6)
    const choices = options && values.every(value => options[value])
      ? Object.fromEntries(values.map(value => [value, options[value]])) : undefined
    pictures[index] = {prompt, reveal, choices}
  }
  function lookup(images, start) {
    return Object.fromEntries(images.map((image, i) => [rows[start + 2*i][2], image]))
  }
  const capitals = {...lookup(travel.slice(0,24),19), Manta:travel[34], Chone:local[21], Jipijapa:local[22]}
  const places = Object.fromEntries(Object.entries(locations).map(([name,i]) => [name,travel[i]]))
  const disciplinesArt = Object.fromEntries(Object.entries(disciplines).map(([name,i]) => [name,sport[i]]))
  Object.assign(disciplinesArt, {
    Maratón:local[30], 'Marcha atlética':local[31], Triatlón:local[32],
    'Tiro deportivo':local[33], Judo:local[34], 'Atletismo de fondo':local[35]
  })
  const animals = {...lookup(nature,365), Cóndor:nature[0]}
  const dishes = lookup(food,236)

  assign(0,history[0])
  assign(1,history[1])
  assign(2,history[3],history[2])
  assign(3,scene[3],travel[18],capitals)
  assign(4,scene[1],travel[31])
  assign(5,scene[0])
  assign(6,scene[2],travel[13],capitals)
  assign(7,scene[35],travel[5],capitals)
  assign(8,stage[18])
  assign(9,history[5],history[4],capitals)
  assign(10,scene[19],food[0])
  assign(11,food[1])
  assign(12,food[2])
  assign(13,sport[2],sport[18])
  assign(14,sport[4],sport[7],disciplinesArt)
  assign(15,sport[3],sport[8],disciplinesArt)
  assign(16,travel[25],nature[9])
  assign(17,scene[12],nature[12],animals)
  assign(18,scene[14],travel[32],regions)

  // Capitales, provincias, regiones y localidades.
  for (let i=0;i<24;i++) {
    assign(19+2*i,scene[i%6],travel[i],capitals)
    assign(20+2*i,travel[i])
    assign(67+i,scene[(i+3)%6],regions[rows[67+i][2]],regions)
  }
  const towns = [travel[34],travel[35],...local.slice(0,21),travel[26]]
  towns.forEach((image,i) => assign(91+i,scene[(i+1)%6],image))

  // Acontecimientos, personajes y literatura. En los pares inversos se
  // reserva el objeto más revelador (piano, imprenta, etc.) para el final.
  const events = [0,1,4,5,3,6,1,16,0,8,7,22,4,5,6,9,10,0,1,12,13,14,2,12,13,14,2,3,17,3]
  events.forEach((cell,i) => assign(115+i,history[cell]))
  assign(124,history[8],history[15])
  assign(127,travel[0])
  assign(128,travel[18])
  assign(143,travel[19])
  assign(144,travel[20])
  const people = [14,6,16,0,11,25,12,19,13,14,27,18,21,17,20,22,0,3,23,5]
  people.forEach((cell,i) => {
    assign(145+2*i,history[[3,4,5,16,22,28][i%6]],history[cell])
    assign(146+2*i,history[cell])
  })
  const books = [24,26,35,31,30,27,29,25,34,31,32,24,33,30,35,34,28,33,29,30]
  books.forEach((cell,i) => {
    assign(185+2*i,history[cell])
    assign(186+2*i,history[[27,28,25,33,34][i%5]],history[cell])
  })
  const festivals = [35,33,31,30,32,35,31,33,35,34]
  festivals.forEach((cell,i) => assign(225+i,scene[cell]))

  // La ilustración del plato o de la especie nunca distingue la opción correcta.
  food.forEach((dish,i) => {
    assign(235+2*i,scene[[19,18,20,22,24,25,21,23,27,29][i%10]],dish)
    assign(236+2*i,scene[[22,20,19,24,25,27,23,21][i%8]],dish,dishes)
  })
  for (const i of [19,25,26,27,31]) assign(235+2*i,scene[26],food[i])
  for (const i of [5,20,21,22,23,24,32]) assign(235+2*i,scene[28],food[i])
  const awards = [0,1,2,3,4,5,19,20,21,22,23,34,35]
  assign(235+2*25,local[27],food[25])
  assign(235+2*16,local[28],food[16])
  for (let n=315;n<=353;n++) {
    assign(n,sport[awards[n%awards.length]],disciplinesArt[rows[n][2]],disciplinesArt)
  }
  for (let n=354;n<=363;n++) assign(n,sport[n-330])
  const habitats = [10,11,7,6,16,7,16,7,12,8,8,12,14,8,11,15,11,6,12,6,11,15,6,8,9,9,9,9,15,11,16,12,14,15,11,6]
  nature.forEach((image,i) => {
    assign(364+2*i,i === 10 ? scene[17] : scene[habitats[i]],image)
    const ocean = i >= 8 && i <= 13 || i >= 23 && i <= 27
    const habitat = ocean ? (i >= 25 ? local[29] : local[23]) : scene[[12,14,6,11,16,13][i%6]]
    assign(365+2*i,habitat,image,animals)
  })

  // Televisión, películas, música y expresiones ecuatorianas.
  const media = [0,13,2,3,12,1,2,3,5,0,8,10,7,11,4,17,14,20,15,5,13,17,16,9,11]
  media.forEach((cell,i) => {
    assign(436+2*i,stage[[0,1,3,5,4,7,8,10,11,6][i%10]],stage[cell])
    assign(437+2*i,stage[[5,2,1,3,0,4,10,9,6,7][i%10]],stage[cell])
  })
  const music = [18,19,20,21,22,23,24,25,26,27,28,29,25,18,20]
  music.forEach((cell,i) => {
    assign(486+2*i,stage[[26,19,21,27,28,18][i%6]],stage[cell])
    assign(487+2*i,stage[[18,19,26,21,28,27][i%6]],stage[cell])
  })
  for (let n=516;n<=551;n+=2) {
    const image = places[rows[n+1][2]]
    assign(n,scene[(n/2)%6],image)
    assign(n+1,scene[(n/2+3)%6],image,places)
  }
  const achievements = [18,7,8,18,10,9,12,8,8,18,16,6]
  achievements.forEach((cell,i) => {
    assign(552+2*i,sport[awards[i]],sport[cell])
    assign(553+2*i,sport[cell])
  })
  for (let n=576;n<600;n++) assign(n,stage[30+(n%6)],stage[30+((n+3)%6)])
  return pictures
}
