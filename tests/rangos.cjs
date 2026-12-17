const assert = require('node:assert/strict')
const { chromium, webkit, devices } = require('playwright')
const bank = require('../data/preguntas.json').concat(require('../data/ampliacion.js').extras)
const base = process.env.GAME_URL || 'http://127.0.0.1:3000/EcuaTrivia593/'

async function test(browser) {
  const page = await browser.newPage({...devices['iPhone 13'], reducedMotion:'reduce'})
  page.setDefaultTimeout(12000)
  const errors = []
  page.on('pageerror',err=>errors.push(err.message))
  page.on('request',req=>{if(req.method()==='POST') errors.push('Envío inesperado')})
  await page.goto(base)
  const text = selector=>page.textContent(selector)
  async function capture(file,selector) {
    if (!process.env.CAPTURES) return
    const node=page.locator(selector)
    await node.screenshot({path:process.env.CAPTURES+'/'+file+'.png',scale:'css'})
  }
  await page.waitForSelector('#play:enabled')
  assert.equal(await text('#rank'),'Sapo')
  await page.tap('#ranksButton')
  assert.equal(await page.locator('#rankList li').count(),8)
  assert.match(await text('#rankProgress'),/Pilas/)
  await capture('Rangos','#ranksDialog')
  await page.tap('#ranksDialog .gold')
  await page.evaluate(()=>localStorage.setItem('ecua593',JSON.stringify({xp:4999})))
  await page.reload()
  await page.tap('#play')
  for(let i=0;i<10;i++){
    const prompt=await text('#question')
    const correct=bank.find(row=>row[1]===prompt)[2]
    const buttons=page.locator('#answers button')
    const values=await buttons.evaluateAll(all=>all.map(b=>b.value))
    await buttons.nth(values.indexOf(correct)).tap()
    if(i===0) {
      assert.match(await text('#feedback b'),/^¡Eres un duro, mi pana! \+\d+ pts$/)
      assert.equal(await page.locator(".cheerLogo").evaluate(el=>getComputedStyle(el).animationName),"none")
      await page.waitForSelector('#scene .visible')
      await capture('Acierto','#game')
    }
    await page.tap('#next')
  }
  assert.equal(await text('#resultRank'),'¡Nuevo rango! Pilas')
  await page.tap('#back')
  assert.equal(await text('#rank'),'Pilas')
  await page.evaluate(()=>localStorage.setItem('ecua593',JSON.stringify({xp:75000})))
  await page.setViewportSize({width:320,height:568})
  await page.reload()
  await page.waitForSelector('#play:enabled')
  assert.equal(await text('#rank'),'Leyenda del Ecuador')
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320)
  await page.tap('#ranksButton')
  assert.match(await text('#rankList [aria-current]'),/Leyenda del Ecuador/)
  assert.match(await text('#rankProgress'),/Rey del 593/)
  assert.deepEqual(errors,[])
  console.log('Frase, ascenso, ocho rangos y experiencia previa correctos.')
}

;(async()=>{
  const engine=process.env.WEBKIT ? webkit : chromium
  const browser=await engine.launch({executablePath:process.env.WEBKIT || process.env.CHROMIUM || undefined})
  try { await test(browser) } finally { await browser.close() }
})().catch(err=>{console.error(err);process.exitCode=1})
