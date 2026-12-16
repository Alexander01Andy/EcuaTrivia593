import assert from 'node:assert/strict'
import worker from '../marcador/index.js'
import { testDatabase } from './db.mjs'
import { writeCode,duelLifetime } from '../js/clave-duelo.js'

const {db,DB}=testDatabase()
const origin='https://alexander01andy.github.io'
const send=(path,body,site=origin)=>worker.fetch(new Request('https://example.org/duelos'+path,
  {method:'POST',headers:{Origin:site,'Content-Type':'application/json'},body:JSON.stringify(body)}),{DB})
const secret='0'.repeat(32)
const link=await writeCode(secret)
const result={created:Date.now(),link,receipt:'a'.repeat(32),correct:6,points:800}
const inbox=async key=>(await (await send('/avisos',{keys:[key]})).json()).results
assert.equal((await send('',result,'https://example.org')).status,403)
assert.equal((await send('',{...result,alias:'Prueba'})).status,400)
assert.equal((await send('',{...result,points:2350})).status,400)
assert.equal((await send('',{...result,created:Date.now()-duelLifetime})).status,410)
assert.deepEqual(await inbox(secret),[])
assert.equal((await send('',result)).status,204)
assert.equal((await send('',result)).status,204)
assert.equal((await send('',{...result,points:750})).status,409)
assert.equal((await inbox(secret)).length,1)
assert.equal((await inbox(secret))[0].points,800)
assert.deepEqual(await inbox(link),[])
assert.deepEqual(await inbox('b'.repeat(32)),[])
assert.equal((await send('',{...result,receipt:'c'.repeat(32)})).status,204)
assert.equal((await inbox(secret)).length,2)
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM regional_scores').get().n,0)
db.exec('UPDATE duel_replies SET expires=0')
assert.deepEqual(await inbox(secret),[])
db.close()
console.log('Duelos sin puntos públicos, respuestas privadas, caducidad y reintentos correctos.')
