export const ranks = [
  { start: 1, title: 'Sapo' },
  { start: 6, title: 'Pilas' },
  { start: 11, title: 'Sabiondo' },
  { start: 21, title: 'Avión' },
  { start: 31, title: 'Orgullo nacional' },
  { start: 51, title: 'Maestro tricolor' },
  { start: 76, title: 'Leyenda del Ecuador' },
  { start: 100, title: 'Rey del 593 👑' }
]

export function rankFor(level) {
  return ranks.find((rank,i) => !ranks[i+1] || level < ranks[i+1].start)
}

const cheers = [
  '¡Eres un duro, mi pana!',
  '¡Qué bestia, sí sabes!',
  '¡Eso, mi pana!',
  '¡De ley eres ecuatoriano!'
]
const encouragement = ['¡Chuta! Casi, casi.', '¡Ponte pilas, ñaño!', '¡Tranqui, todavía se puede!']

export function reaction(right, count) {
  const phrases = right ? cheers : encouragement
  return phrases[(count-1) % phrases.length]
}
