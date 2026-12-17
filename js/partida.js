import { extras, extraArt } from '../data/ampliacion.js'
import { distinct, deal } from './sorteo.js'
import { restoreProgress } from './premios.js'
import { picturesFor } from '../data/ilustraciones.js'
import { readTotals } from './regiones.js'

export const categories = ['Historia', 'Geografía', 'Cultura', 'Gastronomía', 'Deportes', 'Naturaleza', 'Pop ecuatoriano']
export const places = [
  'Azuay', 'Bolívar', 'Cañar', 'Carchi', 'Chimborazo', 'Cotopaxi', 'El Oro', 'Esmeraldas',
  'Galápagos', 'Guayas', 'Imbabura', 'Loja', 'Los Ríos', 'Manabí', 'Morona Santiago', 'Napo',
  'Orellana', 'Pastaza', 'Pichincha', 'Santa Elena', 'Santo Domingo de los Tsáchilas',
  'Sucumbíos', 'Tungurahua', 'Zamora Chinchipe', 'Ecuatorianos en el extranjero'
]

export function shuffle(items, random = Math.random) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function prepareBank(rows) {
  if (rows.length !== 600) throw new Error('Banco incompleto')
  const pictures = picturesFor(rows)
  const pools = categories.map(() => [])
  const prompts = new Set()
  const byDetail = new Map()
  const added = categories.map(()=>0)
  if (extras.length !== 100) throw new Error('Ampliación incompleta')
  for (const [index, [id, question, correct, b, c, d, detail]] of [...rows,...extras].entries()) {
    const answers = [correct, b, c, d]
    if (!pools[id] || prompts.has(question) || new Set(answers).size !== 4 ||
        ![question, ...answers, detail].every(value => typeof value === 'string' && value.trim())) {
      throw new Error('Pregunta inválida')
    }
    prompts.add(question)
    const code = index < 600 ? index : index + 200
    const pair = byDetail.get(detail) ?? code
    byDetail.set(detail,pair)
    const art = pictures[index] ?? extraArt(id,added[id]++)
    pools[id].push({id,question,correct,answers,original:answers,code,pair,detail,pictures:art})
  }
  if (pools.some(pool => pool.length < 2)) throw new Error('Banco incompleto')
  return pools
}

export function newRound(pools, first, random = Math.random, seen) {
  // Una por categoría y tres adicionales de categorías distintas, sin reemplazo.
  const ids = [...pools.keys()]
  const draws = pools.map(pool => distinct(shuffle(pool, random),seen))
  const order = shuffle([...ids, ...shuffle(ids, random).slice(0, 3)], random)
  if (first !== undefined) order.unshift(...order.splice(order.indexOf(first), 1))
  return deal(draws,order)
}

// Una semilla por fecha para que todos reciban las mismas preguntas y opciones.
export function dailyRound(pools, day) {
  let seed = Number(day.replaceAll('-', ''))
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  return newRound(pools, undefined, random).map(item =>
    ({ ...item, answers: shuffle(item.answers, random) }))
}

export function readProfile(data) {
  const unlocked = [...new Set((Array.isArray(data?.unlocked)?data.unlocked:[]).filter(n=>[9,10,11].includes(n)))]
  const count = (value, fallback = 0) => Number.isSafeInteger(value) && value >= 0 ? value : fallback
  return {
    alias: typeof data?.alias === 'string' ? data.alias.trim().slice(0, 24) : '',
    province: places.includes(data?.province) ? data.province : 'Guayas',
    unlocked,
    avatar: unlocked.includes(data?.avatar) ? data.avatar : Math.min(count(data?.avatar), 8),
    xp: count(data?.xp),
    coins: count(data?.coins, 50),
    best: Math.min(count(data?.best), 10),
    played: count(data?.played),
    sound: data?.sound !== false,
    music: data?.music === true,
    adventure: restoreProgress(data?.adventure),
    survivalBest: count(data?.survivalBest),
    leagues: data?.leagues === true,
    country: typeof data?.country === 'string' ? data.country : '',
    pana: /^[a-f0-9]{10}$/.test(data?.pana) ? data.pana : '',
    contribute: data?.contribute === true,
    regionChosen: data?.regionChosen === true && places.includes(data.province),
    points: count(data?.points),
    totals: readTotals(data?.totals),
    week: data?.week,
    weekly: readTotals(data?.weekly),
    previous: readTotals(data?.previous)
  }
}
