const assert = require('node:assert/strict')
const { chromium, webkit, devices } = require('playwright')
const bank = require('../data/preguntas.json').concat(require('../data/ampliacion.js').extras)
const base = process.env.GAME_URL || 'http://127.0.0.1:3000/EcuaTrivia593/'

async function test(browser,engine) {
  const page = await browser.newPage({...devices['iPhone 13'],reducedMotion:'no-preference'})
  page.setDefaultTimeout(15000)
  const errors = []
  page.on('pageerror',err=>errors.push(err.message))
  page.on('request',req=>{if(req.method()==='POST') errors.push('Envío inesperado')})
  page.on('response',res=>{if(res.status()>=400) errors.push([res.status(),res.url()])})
  await page.goto(base)
  await page.waitForSelector('#play:enabled')
  await page.tap('#ranksButton')
  assert.deepEqual(await page.locator('#rankList li').evaluateAll(nodes=>nodes.slice(0,4).map(n=>n.lastChild.textContent)),['Sapo','Pilas','Sabiondo','Avión'])
  await page.tap('#ranksDialog .close')
  await page.tap('#play')
  await page.evaluate(()=>{
    window.effects=[]
    document.addEventListener('animationstart',e=>effects.push(e.animationName))
  })
  const prompt = await page.textContent('#question')
  const correct = bank.find(q=>q[1]===prompt)[2]
  const buttons = page.locator('#answers button')
  const values = await buttons.evaluateAll(nodes=>nodes.map(b=>b.value))
  await buttons.nth(values.indexOf(correct)).tap()
  await page.waitForFunction(()=>effects.includes('cheerPop') && effects.includes('cheerShine') && effects.includes('confettiPop'))
  await page.waitForTimeout(1000)
  assert.equal(await page.textContent('.cheerLogo'),'¡Eres un duro, mi pana!')
  assert.match(await page.textContent('.celebration .bonus'),/\+\d+ pts/)
  const capture=async (id,selector)=>{
    if (process.env.CAPTURES) await page.locator(selector).screenshot({path:process.env.CAPTURES+'/'+id+'-'+engine+'.png',scale:'css'})
  }
  await capture('Flash','#game')
  for(const [width,height] of [[320,568],[375,667],[430,932],[1280,900]]){
    await page.setViewportSize({width,height})
    const bounds=await page.evaluate(()=>{
      const box=sel=>document.querySelector(sel).getBoundingClientRect()
      const logo=box('.cheerLogo')
      return [document.documentElement.scrollWidth<=innerWidth,logo.top>=box('#answers').bottom,
        logo.bottom<box('#next').top,Array.from(document.querySelectorAll('.cheerLogo span')).every(n=>{
          const rect=n.getBoundingClientRect()
          return rect.left>logo.left && rect.right<logo.right && rect.height>15
        })]
    })
    assert.ok(bounds.every(Boolean),engine+' '+width+' '+bounds)
    if(width===320) await capture('Insignia','.celebration')
  }
  await page.tap('#next')
  assert.equal(await page.locator('.cheerLogo').count(),0)
  await page.tap('#answers button:first-child')
  assert.equal(await page.locator('.cheerLogo').count(),0)
  assert.deepEqual(errors,[])
  console.log(engine,'Animación, frase, puntos, rangos y dimensiones de 320 a 1280 correctos.')
}
;(async()=>{
  for (const [engine,type] of Object.entries({chromium,webkit})) {
    const browser=await type.launch({executablePath:process.env[engine.toUpperCase()] || undefined})
    try { await test(browser,engine) } finally { await browser.close() }
  }
})().catch(err=>{console.error(err);process.exitCode=1})
