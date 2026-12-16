import { duelCode, duelLifetime, duelLimit, writeCode } from '../js/clave-duelo.js'
import { calendar, cupPoints } from '../js/copa.js'

import { countries } from '../js/paises.js'
import { regionOf } from '../js/regiones.js'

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
  const extra = 'team' in result || 'pana' in result
  if (Object.keys(result).length !== (extra ? 8 : 6) || (daily !== null && daily !== day)) return false
  if (extra) {
    if (typeof result.pana !== 'string' || !/^[0-9a-f]{10}$/.test(result.pana)) return false
    if (result.region === 'Exterior' ? !countries.includes(result.team) :
      result.region !== regionOf(result.team) || result.team === 'Ecuatorianos en el extranjero') return false
  }
  if (typeof id !== 'string' || !/^[0-9a-f]{32}$/.test(id)) return false
  // Los fallos dividen los aciertos en un máximo de 11 - correct rachas.
  return Number.isInteger(fast) && fast >= 0 && fast <= correct &&
    Number.isInteger(bestRun) && bestRun <= correct && bestRun * (11 - correct) >= correct
}

async function submit(db, result, week, month, now) {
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
  if (result.pana) {
    const group = region === 'Exterior' ? 'migrantes' : 'provincias'
    for (const period of [week, month]) {
      for (const [kind,member] of [[group,result.team],['fama',result.pana]]) {
        statements.push(db.prepare(`INSERT INTO league_scores (period,kind,member,games,points)
          VALUES (?,?,?,1,?) ON CONFLICT(period,kind,member) DO UPDATE SET
          games=games+1, points=points+excluded.points`).bind(period,kind,member,points))
      }
    }
  }
  await db.batch(statements)
}

// Quien recibe una invitación puede devolver su resultado, pero no leer el buzón.
async function duels(request,db,pathname,now) {
  const empty=status=>new Response(null,{status,headers})
  if (request.method!=='POST') return empty(405)
  if (request.headers.get('Origin')!==origin) return empty(403)
  if (request.headers.get('Content-Type')!=='application/json') return empty(415)
  if (Number(request.headers.get('Content-Length'))>1024) return empty(413)
  const data=await request.json().catch(()=>null)
  if (!data || typeof data!=='object' || Array.isArray(data)) return empty(400)
  const isCode=s=>typeof s==='string' && duelCode.test(s)
  if (pathname==='/duelos/avisos') {
    const {keys}=data
    if (Object.keys(data).length!==1 || !Array.isArray(keys) || !keys.length ||
        keys.length>duelLimit || !keys.every(isCode)) return empty(400)
    const links=await Promise.all(keys.map(writeCode))
    const [rows]=await db.batch([db.prepare(
      'SELECT link,receipt,points,correct,finished FROM duel_replies WHERE expires>? AND link IN ('+
      links.map(()=>'?').join(',')+') ORDER BY finished DESC'
    ).bind(now,...links)])
    return Response.json({results:rows.results},{headers})
  }
  const {link,receipt,points,correct,created}=data
  if (Object.keys(data).length!==5 || !isCode(link) || !isCode(receipt) ||
      !Number.isSafeInteger(created) || created>now+300000 ||
      !Number.isInteger(correct) || correct<0 || correct>10 ||
      !Number.isInteger(points) || points%50!==0 || points<correct*100 ||
      points>cupPoints({correct,fast:correct,bestRun:correct})) return empty(400)
  if (created+duelLifetime<=now) return empty(410)
  const [, , saved]=await db.batch([
    db.prepare('DELETE FROM duel_replies WHERE expires<=?').bind(now),
    db.prepare(`INSERT OR IGNORE INTO duel_replies (link,receipt,points,correct,finished,expires)
      SELECT ?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM duel_replies WHERE link=?)<20`)
      .bind(link,receipt,points,correct,now,created+duelLifetime,link),
    db.prepare('SELECT points,correct FROM duel_replies WHERE link=? AND receipt=?').bind(link,receipt)
  ])
  const previous=saved.results[0]
  if (!previous) return empty(429)
  if (previous.points!==points || previous.correct!==correct) return empty(409)
  return empty(204)
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    if (pathname === '/') return Response.redirect(origin + '/EcuaTrivia593/', 302)
    if (!['/regiones','/ligas','/duelos','/duelos/avisos'].includes(pathname)) return new Response(null, { status: 404 })
    const empty = status => new Response(null, { status, headers })
    const now = Date.now()
    const { day, week, previous } = calendar(now)
    if (request.method === 'OPTIONS') return empty(204)
    if (pathname.startsWith('/duelos')) return duels(request,env.DB,pathname,now)
    const month = day.slice(0,7)
    if (pathname === '/ligas') {
      if (request.method !== 'GET') return empty(405)
      const [table] = await env.DB.batch([env.DB.prepare(`SELECT * FROM (
        SELECT period,kind,member,games,points,
        RANK() OVER (PARTITION BY period,kind ORDER BY points DESC) AS position
        FROM league_scores WHERE period IN (?,?)
      ) WHERE kind != 'fama' OR position <= 10
      ORDER BY period,kind,position,member`).bind(week,month)])
      return Response.json({week,month,rows:table.results},{headers})
    }
    if (request.method === 'POST') {
      if (request.headers.get('Origin') !== origin) return empty(403)
      if (request.headers.get('Content-Type') !== 'application/json') return empty(415)
      if (Number(request.headers.get('Content-Length')) > 256) return empty(413)
      const data = await request.json().catch(() => null)
      if (!valid(data, day)) return empty(400)
      try {
        await submit(env.DB, data, week, month, now)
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
