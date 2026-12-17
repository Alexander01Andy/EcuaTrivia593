const assert=require('node:assert/strict')
const { chromium,webkit,devices }=require('playwright')
const {readFileSync}=require('node:fs')
const base=process.env.GAME_URL || 'http://127.0.0.1:3000/EcuaTrivia593/'
async function test(browser,engine){
  const context=await browser.newContext({...devices['iPhone 13'],reducedMotion:'reduce'})
  const p=await context.newPage()
  const errors=[]
  p.setDefaultTimeout(15000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])})
  p.on('request',req=>{if(req.method()==='POST' || req.url().includes('facebook.net')) errors.push('Solicitud inesperada')})
  await p.goto(base)
  await p.waitForSelector('#bell:enabled')
  assert.equal(await p.textContent('#noticeCount'),'2')
  await p.tap('#bell')
  await p.waitForSelector('#noticeList button')
  assert.equal(await p.locator('#noticeList button').count(),2)
  if (process.env.CAPTURES) await p.locator('#notifications').screenshot({path:process.env.CAPTURES+'/Avisos-'+engine+'.png',scale:'css'})
  for(const [width,height] of [[320,568],[390,844],[1280,900]]){
    await p.setViewportSize({width,height})
    assert.equal(await p.locator('#notifications').evaluate(el=>el.scrollWidth<=el.clientWidth),true)
  }
  await p.setViewportSize({width:390,height:844})
  await p.fill('#noticeTime','21:42')
  await p.locator('#noticeTime').blur()
  if(engine==='chromium'){
    const [download]=await Promise.all([p.waitForEvent('download'),p.tap('#addCalendar')])
    const file=readFileSync(await download.path(),'utf8')
    assert.match(file,/T214200/)
    assert.match(file,/RRULE:FREQ=DAILY/)
    assert.match(file,/BEGIN:VALARM/)
  }
  await p.tap('#noticeList .wheel')
  await p.tap('#spin')
  await p.waitForFunction(()=>document.querySelector('#spinResult').textContent.includes('Ganaste'))
  await p.tap('#wheelDialog .close')
  await p.waitForFunction(()=>document.querySelector('#noticeCount').textContent==='1')
  await p.reload()
  await p.tap('#bell')
  assert.equal(await p.inputValue('#noticeTime'),'21:42')
  await p.tap('#noticeList .daily')
  assert.equal(await p.textContent('#mode'),'Reto diario')
  await p.tap('#exit')
  await p.tap('#quit')
  await p.evaluate(async()=>{
    const {calendar}=await import('./js/copa.js')
    const data=JSON.parse(localStorage.ecua593)
    const day=calendar().day
    Object.assign(data.adventure,{day,last:calendar(Date.now()-86400000).day,streak:3,spin:0})
    localStorage.ecua593=JSON.stringify(data)
  })
  await p.reload()
  await p.tap('#bell')
  await p.tap('#noticeList .streak')
  assert.equal(await p.textContent('#mode'),'Copa Nacional')
  await p.evaluate(()=>{
    const data=JSON.parse(localStorage.ecua593)
    Object.assign(data.adventure,{last:data.adventure.day,games:1,opened:0})
    localStorage.ecua593=JSON.stringify(data)
  })
  await p.reload()
  await p.tap('#bell')
  await p.tap('#noticeList .chests')
  await p.tap('#missions button:enabled')
  assert.match(await p.textContent('#chestResult'),/Ganaste/)
  await p.tap('#chests .close')
  if(engine==='chromium'){
    await context.grantPermissions(['notifications'],{origin:new URL(base).origin})
    await p.tap('#bell')
    await p.tap('#notifyToggle')
    await p.waitForSelector('#notifyToggle[aria-pressed=true]')
    const notifications=await p.evaluate(async()=>{
      const reg=await navigator.serviceWorker.ready
      const list=await reg.getNotifications()
      const result=list.map(n=>n.body)
      for (const n of list)n.close()
      return result
    })
    assert.equal(notifications.length,1)
    assert.match(notifications[0],/21:42/)
    const now=new Date(Date.now()+2*86400000)
    await p.clock.setFixedTime(now)
    const time=await p.evaluate(()=>new Date().toTimeString().slice(0,5))
    await p.fill('#noticeTime',time)
    await p.locator('#noticeTime').blur()
    await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')))
    // Espera el resultado de la consulta asíncrona antes de decidir si llegó.
    let body
    for (let attempt=0;attempt<50 && !body;attempt++){
      body=await p.evaluate(async()=>{
        const list=await (await navigator.serviceWorker.ready).getNotifications()
        const current=list.find(n=>n.body.includes('reto diario'))
        if (!current) return null
        current.close()
        return current.body
      })
      if (!body) await p.waitForTimeout(100)
    }
    assert.match(body,/reto diario/)
    assert.match(body,/ruleta/)
    await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')))
    await p.waitForTimeout(300)
    assert.equal(await p.evaluate(async()=> (await (await navigator.serviceWorker.ready).getNotifications()).length),0)
    await p.tap('#notifyToggle')
    assert.equal(await p.getAttribute('#notifyToggle','aria-pressed'),'false')
  }
  assert.deepEqual(errors,[])
  console.log(engine,'Campana, pendientes, accesos, hora y preferencias correctos.')
  await context.close()
}
;(async()=>{
  for(const [engine,type] of Object.entries({chromium,webkit})){
    const browser=await type.launch({executablePath:process.env[engine.toUpperCase()] || undefined})
    try {await test(browser,engine)} finally {await browser.close()}
  }
})().catch(err=>{console.error(err);process.exitCode=1})
