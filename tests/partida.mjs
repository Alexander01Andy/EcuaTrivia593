import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { prepareBank, newRound, places, readProfile } from '../js/partida.js'

import { readTotals, record, regionOf, standings } from '../js/regiones.js'

const data = JSON.parse(readFileSync(new URL('../data/preguntas.json', import.meta.url)))
const digest = createHash('sha256').update(JSON.stringify(data)).digest('hex')
assert.equal(digest, '9141f5ed0d25bb07b41a350b820838442963bd0d5e820ea49b08a6e0660dafad')
const pools = prepareBank(data)
assert.deepEqual(pools.map(p => p.length), [73,136,53,83,76,75,104])
assert.equal(new Set(places).size, 25)
for (const province of places) assert.equal(readProfile({ province }).province, province)
assert.equal(readProfile({ xp: 1304 }).xp, 1304)
assert.equal(readProfile({ coins: 0 }).coins, 0)
assert.equal(readProfile({ coins: -12 }).coins, 50)
for (let i = 0; i < 10000; i++) {
  const first = i % 8 === 7 ? undefined : i % 8
  const queue = newRound(pools, first)
  assert.equal(queue.length, 10)
  assert.equal(new Set(queue.map(q => q.question)).size, 10)
  assert.equal(new Set(queue.map(q => q.id)).size, 7)
  if (first !== undefined) assert.equal(queue[0].id, first)
}
console.log('Banco original intacto, 25 ubicaciones y 10 000 partidas correctas.')
const groups = places.map(regionOf)
assert.deepEqual([...new Set(groups)].sort(), ['Amazonía','Costa','Exterior','Insular','Sierra'])
assert.equal(regionOf('Galápagos'),'Insular')
assert.equal(regionOf('Santo Domingo de los Tsáchilas'),'Costa')
assert.equal(regionOf('Orellana'),'Amazonía')
assert.equal(regionOf('Pichincha'),'Sierra')
assert.equal(regionOf(places.at(-1)),'Exterior')
const totals = readTotals({ Costa:{ hits:300, games:1 } })
assert.equal(standings(totals).filter(r=>r.leader).length,0)
record(totals, null, 10)
record(totals, 'Exterior', 11)
record(totals, 'Sierra', 0)
assert.equal(standings(totals)[0].percent,0)
record(totals, 'Sierra', 10)
record(totals, 'Insular', 5)
assert.equal(standings(totals).filter(r=>r.leader).length,2)
record(totals, 'Costa', 6)
assert.equal(standings(totals)[0].name,'Costa')
assert.equal(standings(totals)[0].percent,60)
assert.deepEqual(readProfile({totals}).totals,totals)
console.log('Regiones, empates y porcentajes correctos.')
