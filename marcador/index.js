// Se ejecuta en el servidor. Solo se conservan los dos acumulados de cada región.
const origin = 'https://alexander01andy.github.io'
const names = ['Costa', 'Sierra', 'Amazonía', 'Insular', 'Exterior']
const headers = {
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '3600',
  'Cache-Control': 'no-store'
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    if (pathname === '/') return Response.redirect(origin + '/EcuaTrivia593/', 302)
    if (pathname !== '/regiones') return new Response(null, { status: 404 })
    const fail = status => new Response(null, { status, headers })
    if (request.method === 'OPTIONS') return fail(204)
    if (request.method === 'POST') {
      if (request.headers.get('Origin') !== origin) return fail(403)
      if (request.headers.get('Content-Type') !== 'application/json') return fail(415)
      if (Number(request.headers.get('Content-Length')) > 128) return fail(413)
      const data = await request.json().catch(() => null)
      if (!data || !names.includes(data.region) || Object.keys(data).length !== 2 ||
          !Number.isInteger(data.correct) || data.correct < 0 || data.correct > 10) return fail(400)
      await env.DB.prepare(`
        INSERT INTO regional_scores (region, games, hits) VALUES (?, 1, ?)
        ON CONFLICT(region) DO UPDATE SET games = games + 1, hits = hits + excluded.hits
      `).bind(data.region, data.correct).run()
    } else if (request.method !== 'GET') return fail(405)
    const { results } = await env.DB.prepare('SELECT region, games, hits FROM regional_scores').all()
    const totals = Object.fromEntries(results.map(({ region, games, hits }) => [region, { games, hits }]))
    return Response.json({ totals }, { headers })
  }
}
