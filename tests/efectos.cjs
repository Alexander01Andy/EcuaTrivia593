const assert=require('node:assert/strict')
const {chromium,webkit,devices}=require('playwright')
const base=process.env.GAME_URL || 'http://127.0.0.1:3000/EcuaTrivia593/'
const {family}=require('../js/sorteo.js')
const bank=require('../js/partida.js').prepareBank(require('../data/preguntas.json')).flat()
const facts=Object.fromEntries(bank.map(q=>[q.question,{key:family(q),answer:q.correct}]))
async function test(browser,engine){
  const p=await browser.newPage({...devices['iPhone 13'],viewport:{width:390,height:844},reducedMotion:'no-preference'})
  const errors=[]
  p.setDefaultTimeout(15000)
  p.on('pageerror',err=>errors.push(err.message))
  await p.route('**/*',route=>{
    if(route.request().method()==='POST') {
      errors.push('Envío inesperado')
      return route.abort()
    }
    return route.continue()
  })
  await p.addInitScript(()=>{
    window.voices=0
    const make=AudioContext.prototype.createOscillator
    AudioContext.prototype.createOscillator=function(...args){window.voices++;return make.apply(this,args)}
  })
  await p.goto(base)
  await p.waitForSelector('#play:enabled')
  const peaks=await p.evaluate(async()=>{
    const {instrument}=await import('./js/efectos.js')
    const peaks=[]
    for(const style of ['chime','miss','tick','page']){
      const ctx=new OfflineAudioContext(1,44100,44100)
      instrument(ctx,[523,659,784],style)
      const buffer=await ctx.startRendering()
      peaks.push(buffer.getChannelData(0).reduce((m,v)=>Math.max(m,Math.abs(v)),0))
    }
    return peaks
  })
  assert.ok(peaks.every(v=>v>.015 && v<.95),peaks)
  await p.tap('#music')
  await p.waitForFunction(()=>document.querySelector('#theme').currentTime>.08)
  await p.tap('#play')
  await p.waitForFunction(()=>document.querySelector('#theme').src.endsWith('vuelta.mp3') && document.querySelector('#theme').currentTime>.08)
  await p.waitForSelector('#scene .visible')
  assert.equal(await p.locator('#scene .visible').evaluate(el=>getComputedStyle(el,'::before').animationName),'focusScene')
  const q=facts[await p.textContent('#question')]
  await p.evaluate(answer=>[...document.querySelectorAll('#answers button')].find(el=>el.value===answer).click(),q.answer)
  assert.ok(await p.locator('#topic.hit .sparks i').count()===18)
  assert.ok(await p.evaluate(()=>window.voices>6))
  await p.tap('#sound')
  const voices=await p.evaluate(()=>window.voices)
  await p.tap('#next')
  await p.evaluate(answer=>[...document.querySelectorAll('#answers button')].find(el=>el.value!==answer).click(),facts[await p.textContent('#question')].answer)
  assert.ok(await p.isVisible('#topic.miss'))
  assert.equal(await p.evaluate(()=>window.voices),voices)
  await p.tap('#music')
  await p.reload()
  await p.waitForSelector('#play:enabled')
  const keys=await p.evaluate(async facts=>{
    const ids=[]
    const get=id=>document.getElementById(id)
    for(let i=0;i<5;i++){
      get('play').click()
      for(let j=0;j<10;j++){
        const info=facts[get('question').textContent]
        ids.push(info.key)
        ;[...get('answers').children].find(el=>el.value===info.answer).click()
        get('next').click()
      }
      get('back').click()
    }
    return ids
  },facts)
  assert.equal(new Set([...keys,q.key]).size,51)
  assert.equal(await p.evaluate(()=>window.voices),0)
  assert.deepEqual(errors,[])
  console.log(engine,'5 partidas tras recargar, audio, música, silencio y animaciones correctos. Picos',peaks.map(v=>v.toFixed(3)))
}
;(async()=>{
  for(const [engine,type] of Object.entries({chromium,webkit})){
    const browser=await type.launch({executablePath:process.env[engine.toUpperCase()]||undefined})
    try { await test(browser,engine) } finally { await browser.close() }
  }
})().catch(err=>{console.error(err);process.exitCode=1})
