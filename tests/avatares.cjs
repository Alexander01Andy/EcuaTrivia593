const assert = require('node:assert/strict')
const { webkit, chromium, devices } = require('playwright')
const base = process.env.GAME_URL || 'http://127.0.0.1:3000/EcuaTrivia593/'
async function test(browser,engine) {
  const page = await browser.newPage({...devices['iPhone 13'], reducedMotion:'reduce'})
  page.setDefaultTimeout(7500)
  const errors = []
  page.on('pageerror',err=>errors.push(err.message))
  await page.goto(base)
  await page.waitForSelector('#play:enabled')
  await page.tap('#profile')
  await page.selectOption('#location','Ecuatorianos en el extranjero')
  // Reproducir la altura del formulario de la versión pública en las pruebas locales.
  await page.evaluate(()=>document.querySelector('#participation').hidden=false)
  const avatars = page.locator('#avatars input')
  assert.equal(await avatars.count(),9)
  for(const [width,height] of [[320,568],[375,667],[393,852],[430,932],[844,390],[390,844]]){
    await page.setViewportSize({width,height})
    const sizes=await page.locator('#avatars .avatar').evaluateAll(all=>all.map(el=>{
      const {width,height}=el.getBoundingClientRect()
      return [width,height,getComputedStyle(el).backgroundPosition]
    }))
    assert.ok(sizes.every(([w,h])=>Math.abs(w-h)<0.2 && w>=44),JSON.stringify(sizes))
    assert.equal(new Set(sizes.map(s=>s[2])).size,9)
    assert.equal(await page.evaluate(()=>document.querySelector('#editor').scrollWidth<=document.querySelector('#editor').clientWidth),true)
  }
  for(const index of [0,1,2,3,4,5,6,8,7]){
    await avatars.nth(index).tap()
    assert.equal(await avatars.nth(index).isChecked(),true)
  }
  if(process.env.CAPTURES) await page.screenshot({path:process.env.CAPTURES+'/perfil-'+engine+'.png',scale:'css'})
  await page.tap('#settings .gold')
  await page.reload()
  await page.tap('#profile')
  assert.equal(await avatars.nth(7).isChecked(),true)
  await page.tap('#editor .close')
  await page.tap('#daily')
  await page.waitForSelector('#scene .visible')
  await page.tap('#answers button:first-child')
  await page.tap('#next')
  assert.equal(await page.textContent('#counter'),'Pregunta 2 de 10')
  assert.deepEqual(errors,[])
  console.log(engine,'9 avatares circulares, seis tamaños, selección táctil, persistencia y preguntas correctos.')
}
;(async()=>{
  for (const [engine,type] of Object.entries({webkit,chromium})) {
    const browser = await type.launch({executablePath:process.env[engine.toUpperCase()] || undefined})
    try { await test(browser,engine) } finally { await browser.close() }
  }
})().catch(err=>{console.error(err);process.exitCode=1})
