import assert from 'node:assert/strict'
import { due, pendientes, reminderFile, localDay } from '../js/recordatorio.js'
import { restoreProgress, today, completeGame } from '../js/premios.js'

const current={day:'2026-12-17',complete:false}
const p=today(restoreProgress({}),current.day)
const types=()=>pendientes(p,current).map(i=>i.id)
assert.deepEqual(types(),['daily','tile-wheel'])
completeGame(p,{correct:10,bestRun:10},current.day)
assert.deepEqual(types(),['daily','tile-chests','tile-wheel'])
current.complete=true
p.spin=0
p.opened=7
assert.deepEqual(types(),[])
current.day='2026-12-18'
today(p,current.day)
current.complete=false
assert.deepEqual(types(),['play','daily','tile-wheel'])
completeGame(p,{correct:2,bestRun:2},current.day)
assert.deepEqual(types(),['daily','tile-chests','tile-wheel'])
today(p,'2026-12-20')
assert.equal(p.streak,0)
const now=new Date(2026,11,31,20,45,33)
assert.equal(due('20:45','',now),true)
assert.equal(due('20:45',localDay(now),now),false)
assert.equal(due('20:46','',now),false)
assert.throws(()=>reminderFile('24:50',now))
const file=reminderFile('18:05',now)
assert.match(file,/DTSTART:20270101T180500\r\n/)
assert.match(file,/RRULE:FREQ=DAILY\r\n/)
assert.match(file,/ACTION:DISPLAY\r\n/)
assert.ok(file.split('\r\n').every(line=>Buffer.byteLength(line)<=75))
assert.ok(file.includes('https://alexander01andy.github.io/EcuaTrivia593/#reto'))
console.log('Racha, cofres, ruleta, reto y cambio de año del recordatorio correctos.')
