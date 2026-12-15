import { calendar } from './copa.js'

const storageKey = 'ecua593.reto'
let fallback

export function roundId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, '0')).join('')
}

export function challenge() {
  const { day } = calendar()
  let saved
  try { saved = JSON.parse(localStorage.getItem(storageKey)) } catch { /* sesión privada */ }
  if (saved?.day === day && /^[a-f0-9]{32}$/.test(saved.id) &&
      (saved.complete === false || (saved.complete === true && Number.isSafeInteger(saved.points)))) return saved
  if (fallback?.day === day) return fallback
  return save({ day, id: roundId(), complete: false })
}

function save(data) {
  fallback = data
  try { localStorage.setItem(storageKey, JSON.stringify(data)) } catch { /* solo en memoria */ }
  return data
}

export function finishChallenge(daily, points) {
  const current = challenge()
  if (daily.day !== current.day || current.complete) return false
  save({ ...current, complete: true, points })
  return true
}
