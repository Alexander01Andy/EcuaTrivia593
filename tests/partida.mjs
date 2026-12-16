import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { prepareBank, newRound, dailyRound, places, readProfile } from '../js/partida.js'

import { readTotals, record, regionOf, standings, rollWeek } from '../js/regiones.js'

import { calendar, cupPoints } from '../js/copa.js'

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

const sunday = calendar(Date.parse('2026-01-05T04:59:59Z'))
const monday = calendar(Date.parse('2026-01-05T05:00:00Z'))
assert.equal(sunday.day,'2026-01-04')
assert.equal(sunday.week,'2025-12-29')
assert.equal(monday.previous,sunday.week)
assert.equal(monday.day,monday.week)
const daily = dailyRound(pools,sunday.day)
assert.deepEqual(daily,dailyRound(pools,sunday.day))
assert.notDeepEqual(daily,dailyRound(pools,monday.day))
assert.equal(new Set(daily.map(q=>q.question)).size,10)
assert.equal(new Set(daily.map(q=>q.id)).size,7)
assert.equal(cupPoints({correct:2,fast:1,bestRun:2}),250)
assert.equal(cupPoints({correct:6,fast:0,bestRun:3}),700)
assert.equal(cupPoints({correct:6,fast:0,bestRun:5}),950)
assert.equal(cupPoints({correct:10,fast:10,bestRun:10}),2350)
const player = readProfile({week:sunday.week,weekly:totals})
rollWeek(player,monday)
assert.deepEqual(player.previous,totals)
assert.deepEqual(player.weekly,readTotals())
assert.equal(standings(player.previous,'points')[0].name,'Sierra')
console.log('Reto diario, bonos y medianoche de Ecuador continental correctos.')

const seen = new Set()
let illustratedChoices = 0
for (const {pictures,answers} of pools.flat()) {
  const {prompt,reveal,choices} = pictures
  for (const {sheet,cell} of [prompt,reveal,...Object.values(choices ?? {})]) {
    assert.ok(Number.isInteger(cell) && cell >= 0 && cell < (sheet === 'cocina' ? 40 : 36))
    seen.add(sheet + '/' + cell)
  }
  if (choices) {
    illustratedChoices++
    assert.deepEqual(Object.keys(choices).sort(),[...answers].sort())
    assert.equal(new Set(Object.values(choices)).size,4)
  }
}
assert.equal(illustratedChoices,189)
assert.equal(seen.size,289)
console.log('600 preguntas con 289 ilustraciones y 189 juegos de cuatro opciones ilustradas.')

const {rankFor,reaction} = await import('../js/rangos.js')
for(const [min,max,title] of [
  [1,5,'Guagua sapo'], [6,10,'Pana pilas'], [11,20,'Ñaño sabiondo'],
  [21,30,'Chulla avión'], [31,50,'Orgullo nacional'], [51,75,'Maestro tricolor'],
  [76,99,'Leyenda del Ecuador'], [100,125,'Rey del 593 👑']
]) {
  for(let i=min;i<=max;i++) assert.equal(rankFor(i).title,title)
}
assert.equal(reaction(true,1),'¡Eres un duro, mi pana!')
assert.equal(reaction(true,5),reaction(true,1))
console.log('Rangos del nivel 1 al 125 y primera frase de acierto correctos.')
