import assert from 'node:assert/strict'
globalThis.location = new URL('http://localhost/')
const { recordBattle,nationalGoal } = await import('../js/batalla.js')
const results=[]
const add=(points,t='Napo',w='2026-01-05')=>recordBattle(results,t,points,w)
assert.equal(add(499).promoted,false)
assert.equal(add(1).promoted,true)
assert.equal(add(999).promoted,false)
assert.equal(add(1).promoted,true)
assert.equal(add(1500).promoted,true)
assert.equal(add(2350).promoted,false)
assert.equal(add(50,'Exterior').points,50)
assert.equal(add(200,'Napo','2026-01-12').points,200)
assert.equal(results.length,3)
const rows=[{member:'Loja',points:300,position:1},{member:'El Oro',points:300,position:1},{member:'Manabí',points:250,position:3}]
assert.match(nationalGoal(rows,'Loja'),/Empate/)
assert.match(nationalGoal(rows,'Manabí'),/Faltan 50 pts/)
assert.match(nationalGoal(rows,'Napo'),/aún no figura/)
console.log('Umbrales, cambios de semana y equipo, empates y distancias correctos.')
