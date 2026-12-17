const assert=require('node:assert/strict')
const { chromium,webkit,devices }=require('playwright')
const base=process.env.GAME_URL || 'http://127.0.0.1:3000/EcuaTrivia593/'
const rows=require('../data/preguntas.json').concat(require('../data/ampliacion.js').extras)
const correct=Object.fromEntries(rows.map(row=>[row[1],row[2]]))
const {categories}=require('../js/partida.js')
const {survivalTime}=require('../js/desafios.js')
assert.equal(survivalTime(10),18)
assert.equal(survivalTime(200),8)
async function test(browser,engine){
  const p=await browser.newPage({...devices['iPhone 13'],viewport:{width:390,height:844},reducedMotion:'reduce'})
  const errors=[]
  p.setDefaultTimeout(15000)
  p.on('pageerror',err=>errors.push(err.message))
  await p.route('**/*',r=>{
    if(r.request().method()==='POST') {
      errors.push('Envío inesperado')
      return r.abort()
    }
    return r.continue()
  })
  await p.addInitScript(()=>{
    if(!localStorage.ecua593) localStorage.ecua593=JSON.stringify({voice:true,coins:75})
    window.spoken=[]
    if(window.speechSynthesis) speechSynthesis.speak=x=>spoken.push(x.text)
  })
  const tap=sel=>p.tap(sel)
  const data=()=>p.evaluate(()=>JSON.parse(localStorage.ecua593))
  const snap=async (sel,name)=>{
    if(!process.env.CAPTURES)return
    await p.waitForTimeout(300)
    await p.locator(sel).screenshot({path:process.env.CAPTURES+'/'+name+'-'+engine+'.png',scale:'css'})
  }
  await p.goto(base)
  await p.waitForSelector('#survival:enabled')
  await snap('#playStyles','Retos')
  await tap('#profile')
  assert.equal(await p.locator('#voice').count(),0)
  await tap('#collection summary')
  await tap('#exclusive input[value="11"]')
  assert.ok(await p.isDisabled('#settings .gold'))
  await tap('#exclusive input[value="9"]')
  await snap('#exclusive','Coleccion')
  await tap('#settings .gold')
  assert.equal((await data()).coins,0)
  await p.reload()
  await tap('#profile')
  assert.ok(await p.isChecked('#exclusive input[value="9"]'))
  await tap('#settings .gold')
  assert.equal((await data()).coins,0)
  await tap('#survival')
  await tap('#modePlay')
  assert.equal(await p.locator('#challengeBar .alive').count(),3)
  await snap('#game','Vidas')
  const before=await data()
  const run=await p.evaluate(correct=>{
    const get=id=>document.getElementById(id)
    const result={topics:[]}
    for(let i=0;i<13;i++){
      if (i<10) result.topics.push(get('category').textContent)
      if(i===10)result.time=get('timebar').max
      const answer=correct[get('question').textContent]
      ;[...get('answers').children].find(b=>(b.value===answer)===(i<10)).click()
      if (i===4) result.cheer=get('feedback').textContent
      if (i===12) result.end=get('next').textContent
      get('next').click()
    }
    return result
  },correct)
  assert.equal(new Set(run.topics).size,7)
  assert.equal(run.time,18)
  assert.match(run.cheer,/5 seguidas/)
  assert.equal(run.end,'Ver resultados')
  assert.equal((await data()).survivalBest,10)
  assert.deepEqual(await data(),{...before,survivalBest:10})
  assert.ok(await p.isHidden('#duelActions'))
  await tap('#reviewButton')
  assert.equal(await p.locator('#reviewList li').count(),13)
  await tap('#review .close')
  await tap('#replay')
  assert.equal(await p.locator('#challengeBar .alive').count(),3)
  await tap('#exit')
  await tap('#quit')
  await tap('#roulette')
  await tap('#spinCategory')
  await p.waitForFunction(()=>document.querySelector('#spinCategory').textContent.includes('Jugar'))
  const name=(await p.textContent('#categoryPrize')).split(' · ')[0]
  assert.ok(categories.includes(name))
  const offset=await p.evaluate(index=>{
    const disc=document.getElementById('selectorDisc')
    const item=disc.children[index].getBoundingClientRect()
    const box=disc.getBoundingClientRect()
    return [Math.abs(item.x+item.width/2-box.x-box.width/2),item.y<box.y+box.height/3]
  },categories.indexOf(name))
  assert.ok(offset[0]<3 && offset[1],JSON.stringify(offset))
  await snap('#categoryDialog','Ruleta')
  await tap('#spinCategory')
  assert.equal(await p.textContent('#category'),name)
  const hits=await p.evaluate(({correct,name})=>{
    const get=id=>document.getElementById(id)
    let matches=0
    for(let i=0;i<10;i++){
      if(get('category').textContent===name)matches++
      const answer=correct[get('question').textContent]
      ;[...get('answers').children].find(b=>b.value===answer).click()
      get('next').click()
    }
    return matches
  },{correct,name})
  assert.equal((await data()).coins,50+5*hits)
  assert.ok(await p.isVisible('#duelActions'))
  await tap('#replay')
  await tap('#categoryDialog .close')
  await tap('#back')
  assert.match(await p.textContent('#personalBest'),/10 aciertos/)
  assert.deepEqual(await p.evaluate(()=>spoken),[])
  const teams=await p.evaluate(async()=>{
    const {leagueStandings}=await import('./js/ligas.js?v=14')
    return leagueStandings({week:'w',rows:[
      {period:'w',kind:'migrantes',member:'ES',points:5},
      {period:'w',kind:'migrantes',member:'US',points:10},
      {period:'w',kind:'provincias',member:'Azuay',points:15},
      {period:'w',kind:'provincias',member:'Loja',points:10}
    ]},'week','provincias').map(t=>[t.member,t.position])
  })
  assert.deepEqual(teams,[['Azuay',1],['Exterior',1],['Loja',3]])
  assert.deepEqual(errors,[])
  console.log(engine,'Sin locución, colección, vidas, segunda ronda, racha, ruleta, premios y ligas con empates correctos.')
}
;(async()=>{
  for(const [engine,type] of Object.entries({chromium,webkit})){
    const browser=await type.launch({executablePath:process.env[engine.toUpperCase()]||undefined})
    try {await test(browser,engine)} finally {await browser.close()}
  }
})().catch(err=>{console.error(err);process.exitCode=1})
