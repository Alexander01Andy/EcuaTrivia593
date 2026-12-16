import assert from 'node:assert/strict'
import worker from '../marcador/index.js'
import { testDatabase } from './db.mjs'
import { calendar } from '../js/copa.js'
const {db,DB}=testDatabase()
const headers={Origin:'https://alexander01andy.github.io','Content-Type':'application/json'}
const submit = data => worker.fetch(new Request('https://example.org/regiones',{method:'POST',headers,body:JSON.stringify(data)}),{DB})
const read=async()=> (await worker.fetch(new Request('https://example.org/ligas'),{DB})).json()
const data = {id:'a'.repeat(32),correct:6,fast:3,bestRun:4,daily:calendar().day,region:'Costa',team:'Guayas',pana:'abcd123456'}
assert.deepEqual((await read()).rows,[])
for (const bad of [{team:'Azuay'},{region:'Exterior',team:'EC'},{pana:'x'},{team:'ES'},{alias:'hola'}]) {
  assert.equal((await submit({...data,...bad})).status,400)
}
assert.equal((await submit(data)).status,200)
assert.equal((await submit(data)).status,409)
assert.equal((await submit({...data,id:'b'.repeat(32),region:'Exterior',team:'ES',pana:'abcd123457'})).status,200)
const board=await read()
assert.equal(board.rows.length,8)
assert.ok(board.rows.every(r=>r.position===1 && r.points===850))
assert.equal(board.rows.filter(r=>r.kind==='migrantes' && r.member==='ES').length,2)
assert.equal((await submit({...data,id:'c'.repeat(32)})).status,200)
const later=await read()
assert.equal(later.rows.filter(r=>r.kind==='fama' && r.position===1 && r.points===1700).length,2)
db.close()
console.log('Ligas voluntarias, semana, mes, clasificación individual y reenvíos correctos.')
