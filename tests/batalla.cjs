const assert = require('node:assert/strict')
const { chromium,webkit,devices } = require('playwright')
const base = process.env.GAME_URL || 'http://127.0.0.1:3000/EcuaTrivia593/'
const bank = require('../data/preguntas.json').concat(require('../data/ampliacion.js').extras)
const answers = Object.fromEntries(bank.map(row=>[row[1],row[2]]))
async function check(browser,engine) {
  const page=await browser.newPage({...devices['iPhone 13'],reducedMotion:'reduce'})
  const errors=[]
  page.setDefaultTimeout(13000)
  page.on('pageerror',err=>errors.push(err.message))
  await page.route('**/*',r=>{
    if(r.request().method()==='POST') {
      errors.push('Envío inesperado')
      return r.abort()
    }
    return r.continue()
  })
  const tap=sel=>page.tap(sel)
  const text=sel=>page.textContent(sel)
  async function capture(sel,name){
    if(process.env.CAPTURES) await page.locator(sel).screenshot({path:process.env.CAPTURES+'/'+name+'-'+engine+'.png',scale:'css'})
  }
  await page.goto(base+'#batalla')
  await page.waitForSelector('#battleDialog[open]')
  assert.ok(await page.isHidden('#battlePlay'))
  await tap('#battleTeam')
  await page.selectOption('#location','Ecuatorianos en el extranjero')
  await tap('#settings .gold')
  await page.waitForSelector('#battlePlay')
  assert.equal(await text('#battleTeam'),'Exterior')
  await tap('#battlePlay')
  assert.match(await text('#challengeBar'),/Exterior/)
  async function play(miss=false) {
    const {categories,moods}=await page.evaluate(({answers,miss})=>{
      const get=id=>document.getElementById(id)
      const categories=[],moods=[]
      for(let i=0;i<10;i++){
        categories.push(get('category').textContent)
        const answer=answers[get('question').textContent]
        ;[...get('answers').children].find(b=>(b.value===answer)!==(miss && i===0)).click()
        moods.push(get('feedback').querySelector('.mascot')?.className)
        get('next').click()
      }
      return {categories,moods}
    },{answers,miss})
    assert.equal(new Set(categories).size,7)
    assert.match(moods[0],miss?/miss/:/hit/)
    assert.match(moods[3],/combo/)
  }
  await play()
  assert.match(await text('#battleResult'),/Subiste a Plata/)
  assert.match(await page.getAttribute('#whatsapp','href'),/batalla/)
  await page.evaluate(()=>{
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{window.copied=t}}})
  })
  await tap('#opinion')
  assert.ok(await page.isDisabled('#copyOpinion'))
  await tap('#stars button:nth-child(4)')
  await page.fill('#comment','¡Qué bacán! Más música & desafíos.')
  const message='EcuaTrivia 593 · Batalla de provincias\n4/5 estrellas\n¡Qué bacán! Más música & desafíos.'
  assert.equal(new URL(await page.getAttribute('#sendOpinion','href')).searchParams.get('text'),message)
  await capture('#opinionDialog','Opinion')
  await tap('#copyOpinion')
  assert.equal(await page.evaluate(()=>window.copied),message)
  await tap('#opinionDialog .close')
  await page.waitForFunction(()=>document.getElementById('comment').value==='')
  assert.equal(await page.getAttribute('#sendOpinion','href'),null)
  await tap('#replay')
  await play(true)
  assert.match(await text('#battleResult'),/Subiste a Oro/)
  await tap('#battleResult')
  assert.equal(await page.locator('#cabinetList li').count(),1)
  await capture('#battleDialog','Batalla')
  await tap('#cabinet summary')
  assert.match(await text('#cabinetList li'),/Oro · Exterior/)
  await tap('#battleDialog .close')
  await tap('#back')
  await capture('#battle','Liga')
  await page.reload()
  await page.waitForSelector('#battleDialog[open]')
  assert.match(await text('#battleGoal'),/Oro/)
  await tap('#battleTeam')
  await page.selectOption('#location','Santo Domingo de los Tsáchilas')
  await tap('#settings .gold')
  await page.waitForFunction(()=>document.querySelector('#battlePoints').textContent.startsWith('0 pts'))
  for (const [width,height] of [[320,568],[390,844],[844,390],[1280,900]]) {
    await page.setViewportSize({width,height})
    assert.ok(await page.evaluate(()=>document.querySelector('#battleTitle').getBoundingClientRect().right+6 <= document.querySelector('#battleDialog .close').getBoundingClientRect().left))
    assert.ok(await page.evaluate(()=>['battleDialog','battle','battleTeam'].every(id=>{
      const el=document.getElementById(id)
      return el.scrollWidth<=el.clientWidth+1
    })))
  }
  await tap('#battleDialog .close')
  await page.click('#play')
  await play()
  assert.ok(await page.isHidden('#battleResult'))
  assert.deepEqual(errors,[])
  console.log(engine,'Batalla, reacciones, ascensos, medallas, cambio de equipo, persistencia y cuatro tamaños correctos.')
}
;(async()=>{
  for (const [engine,type] of Object.entries({chromium,webkit})) {
    const b=await type.launch({executablePath:process.env[engine.toUpperCase()]||undefined})
    try { await check(b,engine) } finally { await b.close() }
  }
})().catch(err=>{console.error(err);process.exitCode=1})
