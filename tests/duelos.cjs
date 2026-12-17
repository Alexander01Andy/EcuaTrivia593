const assert=require('node:assert/strict')
const { chromium,webkit,devices }=require('playwright')
const { resolve }=require('node:path')
const rows=require('../data/preguntas.json').concat(require('../data/ampliacion.js').extras)
const base='https://alexander01andy.github.io/EcuaTrivia593/'
const service='https://ecua593-marcador.ratedlemon128.chatgpt.site'
const live=process.env.DUEL_SELF_TEST==='1'
async function test(browser,engine){
  const {default:worker}=await import('../marcador/index.js')
  const {testDatabase}=await import('./db.mjs')
  const {db,DB}=testDatabase()
  const errors=[],sent=[]
  let failOnce=!live
  async function open(url){
    const p=await browser.newPage({...devices['iPhone 13'],reducedMotion:'reduce'})
    p.setDefaultTimeout(18000)
    p.on('pageerror',err=>errors.push(err.message))
    await p.route('**/*',async route=>{
      const req=route.request()
      const url=req.url()
      if(url.startsWith(base)) {
        if(live)return route.continue()
        const path=url.slice(base.length).split('?')[0] || 'index.html'
        return route.fulfill({path:resolve(__dirname,'..',path)})
      }
      if(!url.startsWith(service+'/')) return route.abort()
      if(req.method()==='POST' && !url.startsWith(service+'/duelos')){
        errors.push('Envío inesperado a la Copa')
        return route.abort()
      }
      if(url===service+'/duelos' && req.method()==='POST'){
        sent.push(req.postDataJSON())
        if(failOnce){failOnce=false;return route.abort()}
      }
      if(live)return route.continue()
      const res=await worker.fetch(new Request(url,{method:req.method(),headers:req.headers(),body:req.postData()||undefined}),{DB})
      return route.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:await res.text()})
    })
    await p.goto(url)
    await p.waitForSelector('#play:enabled')
    return p
  }
  async function finish(p,hits){
    const questions=[]
    for(let i=0;i<10;i++){
      const q=await p.textContent('#question')
      const a=rows.find(row=>row[1]===q)[2]
      const buttons=p.locator('#answers button')
      const choices=await buttons.evaluateAll(items=>items.map(b=>b.value))
      questions.push([q,choices])
      await buttons.nth((choices.indexOf(a)+(i>=hits?1:0))%4).tap()
      await p.tap('#next')
    }
    await p.waitForSelector('#result')
    return questions
  }
  const owner=await open(base)
  if(live){
    await owner.context().grantPermissions(['notifications'],{origin:new URL(base).origin})
    await owner.tap('#bell')
    await owner.tap('#notifyToggle')
    await owner.waitForSelector('#notifyToggle[aria-pressed=true]')
    await owner.check('#instantDuel')
    await owner.tap('#notifications .close')
  }
  await owner.tap('#play')
  const questions=await finish(owner,10)
  await owner.waitForSelector('#watchOptions')
  await owner.fill('#duelLabel','Amistoso')
  const href=async()=>new URL(await owner.getAttribute('#invite','href')).searchParams.get('text').split(' ').at(-1)
  await owner.uncheck('#watchDuel')
  assert.ok(!(await href()).includes('&aviso='))
  await owner.check('#watchDuel')
  await owner.tap('#copyDuel')
  const link=await href()
  assert.match(link,/&aviso=[a-f0-9]{32}\.\d+$/)
  const privateKey=await owner.evaluate(()=>JSON.parse(localStorage['ecua593.duelos']).sent[0].key)
  assert.ok(!link.includes(privateKey))
  assert.ok(!link.includes('Amistoso'))
  await owner.tap('#back')
  const friend=await open(link)
  assert.equal(await friend.textContent('#modePlay'),'Jugar y avisar')
  const profile=await friend.evaluate(()=>localStorage.ecua593)
  if(!live){
    await friend.tap('#playPrivately')
    assert.deepEqual(await finish(friend,4),questions)
    assert.equal(sent.length,0)
    await friend.reload()
  }
  await friend.tap('#modePlay')
  assert.deepEqual(await finish(friend,6),questions)
  if(!live){
    await friend.waitForSelector('#retryDuel')
    await friend.tap('#retryDuel')
  }
  await friend.waitForFunction(()=>document.querySelector('#duelDelivery').textContent.includes('campana'))
  if(!live)assert.equal(sent[0].receipt,sent[1].receipt)
  assert.deepEqual(Object.keys(sent[0]).sort(),['correct','created','link','points','receipt'])
  assert.equal(await friend.evaluate(()=>localStorage.ecua593),profile)
  await owner.bringToFront()
  await owner.tap('#bell')
  await owner.waitForSelector('#duelInbox li.unread')
  assert.equal(await owner.locator('#duelInbox li').count(),1)
  assert.match(await owner.textContent('#duelInbox'),/Ganaste el duelo/)
  assert.match(await owner.textContent('#duelInbox'),/6\/10 aciertos/)
  assert.match(await owner.textContent('#duelInbox'),/Amistoso/)
  if(process.env.CAPTURES)await owner.locator('#notifications').screenshot({path:process.env.CAPTURES+'/Duelos-'+engine+'.png',scale:'css'})
  if(live){
    await owner.waitForFunction(async()=>{
      const reg=await navigator.serviceWorker.ready
      const alerts=await reg.getNotifications({tag:'ecua593-duelos'})
      return alerts.length===1 && alerts[0].body.includes('terminó el reto')
    })
    await owner.evaluate(async()=>{
      for(const entry of await (await navigator.serviceWorker.ready).getNotifications()) entry.close()
    })
  }
  await owner.tap('#readDuels')
  await owner.reload()
  await owner.tap('#bell')
  await owner.waitForSelector('#duelInbox li')
  assert.equal(await owner.locator('#duelInbox li.unread').count(),0)
  assert.equal(await owner.isVisible('#duelToast'),false)
  await friend.reload()
  await friend.waitForSelector('#modeDialog')
  assert.match(await friend.textContent('#duelConsent'),/primer resultado/)
  assert.equal(await friend.isVisible('#playPrivately'),false)
  assert.deepEqual(errors,[])
  db.close()
  console.log(engine,live?'Publicado':'Local','Aviso entre navegadores, consentimiento, privacidad, lectura, intentos y Copa correctos.')
}
;(async()=>{
  for(const [engine,type] of Object.entries(live || process.env.ONLY_CHROMIUM?{chromium}:{chromium,webkit})){
    const browser=await type.launch({executablePath:process.env[engine.toUpperCase()] || undefined})
    try {await test(browser,engine)} finally {await browser.close()}
  }
})().catch(err=>{console.error(err);process.exitCode=1})
