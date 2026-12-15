import { readTotals } from './regiones.js'

// Solo se activa al configurar el servicio público para GitHub Pages.
export const endpoint = 'https://ecua593-marcador.ratedlemon128.chatgpt.site/regiones'

export async function fetchScores(result) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 6500)
  try {
    const response = await fetch(endpoint, {
      method: result ? 'POST' : 'GET',
      headers: result ? { 'Content-Type': 'application/json' } : {},
      body: result ? JSON.stringify(result) : undefined,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: controller.signal
    })
    if (!response.ok) throw new Error('Marcador no disponible')
    const { totals, week, weekly, previous } = await response.json()
    if (!totals || typeof totals !== 'object' || Array.isArray(totals)) throw new Error('Respuesta inválida')
    if (!week || !weekly || !previous) throw new Error('Marcador desactualizado')
    return { totals: readTotals(totals), week, weekly: readTotals(weekly), previous: readTotals(previous) }
  } finally {
    clearTimeout(timer)
  }
}
