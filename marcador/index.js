import { calendar, cupPoints } from '../js/copa.js'

const origin = 'https://alexander01andy.github.io'
const names = ['Costa', 'Sierra', 'Amazonía', 'Insular', 'Exterior']
const headers = {
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '3600',
  'Cache-Control': 'no-store'
}

function valid(result, day) {
  if (!result || !names.includes(result.region)) return false
  const { correct, fast, bestRun, id, daily } = result
  if (!Number.isInteger(correct) || correct < 0 || correct > 10) return false
  // Las pestañas abiertas antes de la actualización solo envían región y aciertos.
  if (Object.keys(result).length === 2) return true
  if (Object.keys(result).length !== 6 || (daily !== null && daily !== day)) return false
  if (typeof id !== 'string' || !/^[0-9a-f]{32}$/.test(id)) return false
  // Los fallos dividen los aciertos en un máximo de 11 - correct rachas.
  return Number.isInteger(fast) && fast >= 0 && fast <= correct &&
    Number.isInteger(bestRun) && bestRun <= correct && bestRun * (11 - correct) >= correct
}

async function submit(db, result, week, now) {
  const { id, region, correct } = result
  const points = id ? cupPoints(result) : 100 * correct
  const statements = []
  if (id) {
    // Un envío repetido cancela la transacción completa. El recibo no identifica al jugador.
    statements.push(db.prepare('DELETE FROM score_receipts WHERE expires < ?').bind(now),
      db.prepare('INSERT INTO score_receipts (id, expires) VALUES (?, ?)').bind(id, now + 172800000))
  }
  statements.push(
    db.prepare(`INSERT INTO regional_scores (region, games, hits, bonus) VALUES (?, 1, ?, ?)
      ON CONFLICT(region) DO UPDATE SET games = games + 1,
      hits = hits + excluded.hits, bonus = bonus + excluded.bonus`)
      .bind(region, correct, points - correct * 100),
    db.prepare(`INSERT INTO weekly_scores (week, region, games, hits, points) VALUES (?, ?, 1, ?, ?)
      ON CONFLICT(week, region) DO UPDATE SET games = games + 1,
      hits = hits + excluded.hits, points = points + excluded.points`)
      .bind(week, region, correct, points)
  )
  await db.batch(statements)
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    if (pathname === '/') return Response.redirect(origin + '/EcuaTrivia593/', 302)
    if (pathname !== '/regiones') return new Response(null, { status: 404 })
    const empty = status => new Response(null, { status, headers })
    const now = Date.now()
    const { day, week, previous } = calendar(now)
    if (request.method === 'OPTIONS') return empty(204)
    if (request.method === 'POST') {
      if (request.headers.get('Origin') !== origin) return empty(403)
      if (request.headers.get('Content-Type') !== 'application/json') return empty(415)
      if (Number(request.headers.get('Content-Length')) > 256) return empty(413)
      const data = await request.json().catch(() => null)
      if (!valid(data, day)) return empty(400)
      try {
        await submit(env.DB, data, week, now)
      } catch (error) {
        if (String(error).includes('UNIQUE constraint failed: score_receipts.id')) return empty(409)
        throw error
      }
    } else if (request.method !== 'GET') return empty(405)
    const [all, recent] = await env.DB.batch([
      env.DB.prepare('SELECT region, games, hits, hits * 100 + bonus AS points FROM regional_scores'),
      env.DB.prepare('SELECT * FROM weekly_scores WHERE week IN (?, ?)').bind(week, previous)
    ])
    const totals = rows => Object.fromEntries(rows.map(({ region, games, hits, points }) =>
      [region, { games, hits, points }]))
    const forWeek = key => totals(recent.results.filter(row => row.week === key))
    return Response.json({
      totals: totals(all.results), day, week, weekly: forWeek(week), previous: forWeek(previous)
    }, { headers })
  }
}
