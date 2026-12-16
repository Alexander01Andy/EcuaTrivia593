import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { shuffle, prepareBank, dailyRound, places, readProfile } from '../js/partida.js'
import { themed, duelHash, parseDuel } from '../js/modalidades.js'
import { paths } from '../data/mapa.js'
import { visual } from '../data/visual.js'
import { football } from '../data/tri.js'
import { completeGame, spin, today, unlock, missions, restoreProgress } from '../js/premios.js'
import { calendar } from '../js/copa.js'

const bank=prepareBank(JSON.parse(readFileSync(new URL('../data/preguntas.json',import.meta.url))))
assert.deepEqual(Object.keys(paths).sort(),places.slice(0,24).sort())
assert.equal(football.length,23)
assert.equal(visual.length,35)
assert.equal(new Set([...bank.flat(),...football,...visual].map(q=>q.code)).size,658)
assert.deepEqual(bank.map((_,id)=>visual.filter(q=>q.id===id).length),Array(7).fill(5))
for (const item of visual) {
  assert.equal(new Set(item.answers).size,4)
  assert.ok(item.answers.includes(item.correct))
  assert.ok(item.clue.length>20 && item.detail.length>20)
  const {cell,sheet}=item.pictures.prompt
  assert.ok(cell>=0 && cell<(sheet==='cocina'?40:36))
}
for (const item of football) {
  assert.equal(new Set(item.answers).size,4)
  assert.ok(item.answers.includes(item.correct))
  assert.ok(item.detail.length>20)
}
function compare(queue) {
  assert.equal(new Set(queue.map(q=>q.id)).size,7)
  assert.equal(new Set(queue.map(q=>q.question)).size,10)
  const hash=duelHash(queue,2350)
  const duel=parseDuel(hash,bank)
  assert.equal(duel.target,2350)
  assert.deepEqual(duel.queue,queue)
  assert.equal(duelHash(duel.queue,2350),hash)
  assert.equal(parseDuel(hash.replace('2350','2400'),bank),null)
}
for(let i=0;i<240;i++) {
  for (const kind of ['tri','culture','tour','visual','study']) {
    const queue=themed(bank,kind,i%24).map(q=>({...q,original:q.answers,answers:shuffle(q.answers)}))
    if (kind==='tour') assert.ok(queue[0].question.includes(places[i%24]))
    compare(queue)
  }
}
compare(dailyRound(bank,calendar().day))
assert.equal(parseDuel('#pana=0-'+'000'.repeat(10),bank),null)
assert.equal(parseDuel('#pana=0-'+'zzz'.repeat(10),bank),null)
const player=readProfile()
const p=player.adventure
const match={kind:'tour',correct:4,bestRun:4,provinceIndex:3}
assert.equal(spin(player,()=>0.15),'hint')
assert.equal(spin(player),null)
assert.equal(unlock(player,0),null)
assert.equal(completeGame(p,match),false)
assert.equal(unlock(player,0),5)
assert.equal(unlock(player,0),null)
assert.equal(completeGame(p,{...match,correct:6}),true)
assert.equal(completeGame(p,{...match,correct:6}),false)
assert.equal(unlock(player,1,()=>0.65),'secondTry')
assert.equal(unlock(player,2,()=>0),10)
assert.ok(missions(p).every(m=>m.opened))
assert.equal(player.coins,65)
const recovered=restoreProgress(JSON.parse(JSON.stringify(p)))
assert.deepEqual(recovered,p)
completeGame(recovered,match,calendar(Date.now()+86400000).day)
assert.equal(recovered.streak,2)
assert.equal(recovered.spin,null)
assert.equal(recovered.opened,0)
today(recovered,calendar(Date.now()+3*86400000).day)
assert.equal(recovered.streak,0)
assert.deepEqual(recovered.stamps,[3])
assert.equal(recovered.hint,1)
assert.equal(recovered.secondTry,1)
console.log('1200 partidas especiales, duelos, premios, rachas y 24 provincias correctos.')
