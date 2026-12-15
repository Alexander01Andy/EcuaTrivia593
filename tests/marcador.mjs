import assert from 'node:assert/strict'
import worker from '../marcador/index.js'
import { testDatabase } from './db.mjs'
import { calendar } from '../js/copa.js'

const { DB, db } = testDatabase(db => db.exec("INSERT INTO regional_scores VALUES ('Exterior',4,12)"))
const env = { DB }
const origin = 'https://alexander01andy.github.io'
function request(body, site = origin) {
  return worker.fetch(new Request('https://example.org/regiones', {
    method: body ? 'POST' : 'GET',
    headers: { Origin:site, 'Content-Type':'application/json' },
    body: JSON.stringify(body)
  }), env)
}

assert.deepEqual((await (await request()).json()).totals.Exterior,{games:4,hits:12,points:1200})
for (const data of [{region:'Costa',correct:11},{region:'Guayas',correct:1},
  {region:'Sierra',correct:-1},{region:'Exterior',correct:3.5},{region:'Costa',correct:3,alias:'Andy'}]) {
  assert.equal((await request(data)).status,400)
}
assert.equal((await request({region:'Sierra', correct:8},'https://example.org')).status,403)
await Promise.all([request({region:'Sierra',correct:8}),request({region:'Sierra',correct:0}),request({region:'Costa',correct:7})])
const response = await request()
assert.equal(response.headers.get('Access-Control-Allow-Origin'),origin)
const before = await response.json()
assert.deepEqual(before.weekly,{Sierra:{games:2,hits:8,points:800},Costa:{games:1,hits:7,points:700}})
assert.equal(before.totals.Exterior.points,1200)
const perfect = {region:'Sierra',correct:10,fast:10,bestRun:10,id:'a'.repeat(32),daily:calendar().day}
for(const bad of [{fast:11},{bestRun:9},{correct:0},{id:''},{daily:'2001-02-02'},{alias:'extra'}]){
  assert.equal((await request({...perfect,...bad})).status,400)
}
assert.equal((await request(perfect)).status,200)
assert.equal((await request(perfect)).status,409)
const after = await (await request()).json()
assert.deepEqual(after.weekly.Sierra,{games:3,hits:18,points:3150})
assert.deepEqual(after.weekly.Sierra,after.totals.Sierra)
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM score_receipts').get().n,1)
const realNow = Date.now
Date.now = () => realNow()+7*86400000
const nextWeek = await (await request()).json()
assert.deepEqual(nextWeek.weekly,{})
assert.deepEqual(nextWeek.previous,after.weekly)
assert.deepEqual(nextWeek.totals,after.totals)
Date.now = realNow
db.close()
console.log('Migración, campeonato, puntos, cambio de semana y duplicados correctos.')
