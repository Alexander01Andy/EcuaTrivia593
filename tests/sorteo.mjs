import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { prepareBank,newRound,dailyRound } from '../js/partida.js'
import { family,historyOfGames } from '../js/sorteo.js'
import { themed } from '../js/modalidades.js'
import { visual } from '../data/visual.js'
import { football } from '../data/tri.js'
const rows=JSON.parse(readFileSync(new URL('../data/preguntas.json',import.meta.url)))
const bank=prepareBank(rows)
const all=[...bank.flat(),...football,...visual]
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'')
assert.equal(new Set(all.map(q=>normalize(q.question))).size,758)
assert.equal(new Set(all.map(q=>q.code)).size,758)
for(const q of all) assert.equal(new Set(q.answers.map(normalize)).size,4)
assert.equal(rows.length-new Set(rows.map(q=>normalize(q[6]))).size,222)
const cache=new Map()
globalThis.localStorage={getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v)}
const recent=bank.map(pool=>new Set(pool.map(family)))
for(let i=0;i<1000;i++) {
  const history=historyOfGames()
  const queue=newRound(bank,i%7,Math.random,history.order())
  assert.equal(new Set(queue.map(family)).size,10)
  assert.equal(new Set(queue.map(q=>q.id)).size,7)
  for(const item of queue) {
    const id=family(item)
    const seen=history.order()
    const oldest=Math.min(...[...recent[item.id]].map(key=>seen.get(key)||0))
    assert.equal(seen.get(id)||0,oldest)
    history.remember(item)
  }
  for(const kind of ['tri','culture','visual','tour','study']) {
    const round=themed(bank,kind,i%24,history.order())
    assert.equal(new Set(round.map(family)).size,10)
  }
}
assert.deepEqual(dailyRound(bank,'2026-03-04'),dailyRound(bank,'2026-03-04'))
console.log('758 enunciados únicos, 222 pares originales agrupados, 1000 rondas seguidas sin repetir temas antes de agotar su categoría y 5000 rondas especiales verificadas.')
