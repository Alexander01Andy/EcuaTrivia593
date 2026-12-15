// Reglas compartidas entre el navegador y el marcador. Ecuador continental usa UTC−5.
const dayMs = 86400000
export function calendar(now = Date.now()) {
  const local = new Date(now - 5 * 3600000)
  const day = local.toISOString().slice(0, 10)
  const monday = Date.parse(day) - ((local.getUTCDay() + 6) % 7) * dayMs
  const date = offset => new Date(monday + offset * dayMs).toISOString().slice(0, 10)
  return { day, week: date(0), previous: date(-7), sunday: date(6) }
}

export function cupPoints({ correct, fast, bestRun }) {
  return correct * 100 + fast * 50 + (bestRun >= 3 ? 100 : 0) +
    (bestRun >= 5 ? 250 : 0) + (correct === 10 ? 500 : 0)
}
