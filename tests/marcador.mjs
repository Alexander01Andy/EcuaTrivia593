import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import worker from '../marcador/index.js'

const db = new DatabaseSync(':memory:')
db.exec(readFileSync(new URL('../marcador/drizzle/0000_regiones.sql', import.meta.url), 'utf8'))
const env = { DB: {
  prepare(sql) {
    const statement = db.prepare(sql)
    return {
      bind: (...params) => ({ run: () => statement.run(...params) }),
      all: () => ({results:statement.all()})
    }
  }
} }
const origin = 'https://alexander01andy.github.io'
function request(body, site = origin) {
  return worker.fetch(new Request('https://example.org/regiones', {
    method: body ? 'POST' : 'GET',
    headers: { Origin:site, 'Content-Type':'application/json' },
    body: JSON.stringify(body)
  }), env)
}

assert.deepEqual((await (await request()).json()).totals,{})
for (const data of [{region:'Costa',correct:11},{region:'Guayas',correct:1},
  {region:'Sierra',correct:-1},{region:'Exterior',correct:3.5},{region:'Costa',correct:3,alias:'Andy'}]) {
  assert.equal((await request(data)).status,400)
}
assert.equal((await request({region:'Sierra', correct:8},'https://example.org')).status,403)
await Promise.all([request({region:'Sierra',correct:8}),request({region:'Sierra',correct:0}),request({region:'Costa',correct:7})])
const response = await request()
assert.equal(response.headers.get('Access-Control-Allow-Origin'),origin)
assert.deepEqual((await response.json()).totals,{Sierra:{games:2,hits:8},Costa:{games:1,hits:7}})
db.close()
console.log('Marcador compartido probado con SQLite.')
