import { readTotals } from './regiones.js'

export const categories = ['Historia', 'Geografía', 'Cultura', 'Gastronomía', 'Deportes', 'Naturaleza', 'Pop ecuatoriano']
export const places = [
  'Azuay', 'Bolívar', 'Cañar', 'Carchi', 'Chimborazo', 'Cotopaxi', 'El Oro', 'Esmeraldas',
  'Galápagos', 'Guayas', 'Imbabura', 'Loja', 'Los Ríos', 'Manabí', 'Morona Santiago', 'Napo',
  'Orellana', 'Pastaza', 'Pichincha', 'Santa Elena', 'Santo Domingo de los Tsáchilas',
  'Sucumbíos', 'Tungurahua', 'Zamora Chinchipe', 'Ecuatorianos en el extranjero'
]

export function shuffle(items) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function prepareBank(rows) {
  const pools = categories.map(() => [])
  const prompts = new Set()
  for (const [id, question, correct, b, c, d, detail] of rows) {
    const answers = [correct, b, c, d]
    if (!pools[id] || prompts.has(question) || new Set(answers).size !== 4 ||
        ![question, ...answers, detail].every(value => typeof value === 'string' && value.trim())) {
      throw new Error('Pregunta inválida')
    }
    prompts.add(question)
    pools[id].push({ id, question, correct, answers, detail })
  }
  if (rows.length !== 600 || pools.some(pool => pool.length < 2)) throw new Error('Banco incompleto')
  return pools
}

export function newRound(pools, first) {
  // Una por categoría y tres adicionales de categorías distintas, sin reemplazo.
  const ids = [...pools.keys()]
  const draws = pools.map(pool => shuffle(pool))
  const order = shuffle([...ids, ...shuffle(ids).slice(0, 3)])
  if (first !== undefined) order.unshift(...order.splice(order.indexOf(first), 1))
  return order.map(id => draws[id].pop())
}

export function readProfile(data) {
  const count = (value, fallback = 0) => Number.isSafeInteger(value) && value >= 0 ? value : fallback
  return {
    alias: typeof data?.alias === 'string' ? data.alias.trim().slice(0, 24) : '',
    province: places.includes(data?.province) ? data.province : 'Guayas',
    avatar: Math.min(count(data?.avatar), 8),
    xp: count(data?.xp),
    coins: count(data?.coins, 50),
    best: Math.min(count(data?.best), 10),
    played: count(data?.played),
    sound: data?.sound !== false,
    music: data?.music === true,
    contribute: data?.contribute === true,
    regionChosen: data?.regionChosen === true && places.includes(data.province),
    totals: readTotals(data?.totals)
  }
}
