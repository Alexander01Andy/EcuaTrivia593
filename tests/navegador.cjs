const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const rows = require('../data/preguntas.json')
const base = process.env.GAME_URL || 'http://127.0.0.1:3000/EcuaTrivia593/'
const errors = []

async function test(browser) {
  console.log('Chromium', browser.version())
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 } })
  page.setDefaultTimeout(5000)
  const click = selector => page.locator(selector).click()
  const text = selector => page.locator(selector).textContent()
  const profile = () => page.evaluate(() => JSON.parse(localStorage.getItem('ecua593')))
  const capture = async name => {
    if (process.env.CAPTURES) {
      await page.waitForTimeout(300)
      await page.screenshot({path: process.env.CAPTURES + '/' + name + '.png', fullPage:true})
    }
  }
  const fits = async () => {
    const size = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth])
    assert.equal(size[0], size[1], 'Desbordamiento en ' + size[1])
  }
  const monitor = p => {
    p.on('pageerror', e => errors.push(e.message))
    p.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
    p.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
  }
  monitor(page)
  await page.goto(base)
  await page.waitForSelector('#play:enabled')
  assert.equal(await page.evaluate(() => {
    const ids = [...document.querySelectorAll('[id]')].map(e => e.id)
    return ids.length === new Set(ids).size
  }), true)
  const timeout = await browser.newPage()
  monitor(timeout)
  await timeout.goto(base)
  await timeout.click('#play')
  await page.evaluate(() => localStorage.setItem('ecua593', JSON.stringify({alias:'Andy',province:'Azuay',xp:950})))
  await page.reload()
  await page.waitForSelector('#play:enabled')
  assert.equal(await text('#alias'), 'Andy')
  assert.equal(await text('#province'), 'Azuay')
  assert.equal(await text('#xp'), '950 / 1000 XP')
  await click('#sound')
  assert.equal((await profile()).sound,false)
  await click('#sound')
  assert.equal((await profile()).sound,true)
  await click('#wallet')
  await click('#info .round')
  await click('#rules')
  await click('#info .gold')
  await click('#profile')
  await page.fill('#nickname','Sin guardar')
  await click('#editor .close')
  assert.equal(await text('#alias'),'Andy')

  const cards = page.locator('#categories button')
  assert.equal(await cards.count(),7)
  const names = await cards.allTextContents()
  for(let i=0;i<7;i++) {
    await cards.nth(i).click()
    assert.equal(await text('#category'), names[i])
    await click('#exit')
    if(i===0) {
      await page.waitForTimeout(1100)
      await click('#leave .gold')
      assert.equal(await text('#timer'),'20 s')
      await click('#exit')
    }
    await click('#quit')
  }
  assert.equal((await profile()).played,0)
  console.log('Ayuda, sonido, pausa, salida y siete inicios correctos.')
  for(const width of [1440,1120,960,900,768,650,511,490,412,390,360,320]) {
    await page.setViewportSize({width,height:780})
    await fits()
    assert.equal(await page.locator('#categories button').evaluateAll(elements => elements.every(e=>e.scrollWidth<=e.clientWidth+1)),true, 'Tarjeta demasiado estrecha en ' + width)
  }
  await page.setViewportSize({width:390,height:844})
  await click('#profile')
  await capture('perfil')
  const places = await page.locator('#location option').allTextContents()
  assert.equal(new Set(places).size,25)
  assert.equal(places.at(-1),'Ecuatorianos en el extranjero')
  assert.equal(await page.locator('#avatars input').count(),9)
  for(const [i, place] of places.entries()) {
    if(i) await click('#profile')
    await page.fill('#nickname','Jugadora')
    await page.selectOption('#location',place)
    await page.locator('#avatars input').nth(i%9).check()
    await click('#settings .gold')
    const data = await profile()
    assert.equal(data.avatar,i%9)
    assert.equal(data.province,place)
    assert.equal(await text('#province'),place)
    await fits()
  }
  await page.reload()
  await page.waitForSelector('#play:enabled')
  assert.equal(await text('#alias'),'Jugadora')
  assert.equal(await text('#province'),places.at(-1))
  console.log('25 ubicaciones, 9 avatares, persistencia y 12 anchos correctos.')

  async function complete(perfect) {
    const questions = new Set(), topics = new Set()
    for(let i=0;i<10;i++) {
      assert.equal(await text('#counter'),'Pregunta ' + (i+1) + ' de 10')
      const prompt = await text('#question')
      const [, , correct] = rows.find(row=>row[1]===prompt)
      topics.add(await text('#category'))
      questions.add(prompt)
      await fits()
      const buttons = page.locator('#answers button')
      assert.equal(await buttons.count(),4)
      if(perfect && i<3) {
        await click('#hint')
        assert.equal(await page.locator('#answers button:enabled').count(),2)
        assert.equal(await text('#coins'),String(50-15*(i+1)))
      }
      if(perfect && i===3) assert.equal(await page.isDisabled('#hint'),true)
      if(i===4) await capture(perfect?'movil':'escritorio')
      const values = await buttons.evaluateAll(elements => elements.map(e=>e.value))
      const index = values.findIndex(v=>(v===correct)===perfect)
      await buttons.nth(index).click()
      assert.equal(await page.locator('#answers button:disabled').count(),4)
      assert.equal(await page.locator('.right').getAttribute('value'),correct)
      assert.equal(await page.locator('.wrong').count(),perfect?0:1)
      if(i===2) await capture(perfect?'acierto':'error')
      await click('#next')
    }
    assert.equal(questions.size,10)
    assert.equal(topics.size,7)
    assert.equal(await page.isVisible('#result'),true)
    await fits()
  }

  await click('#play')
  await click('#rules')
  await page.keyboard.press('Escape')
  await complete(true)
  await capture('resultado')
  assert.match(await text('#score'),/^10 de 10/)
  const success = await profile()
  assert.equal(success.coins,55)
  assert.equal(success.best,10)
  assert.equal(success.played,1)
  assert.ok(success.xp >= 1950 && success.xp <= 2950)
  await page.context().grantPermissions(['clipboard-write','clipboard-read'])
  await click('#share')
  await page.waitForFunction(()=>document.querySelector('#shared').textContent==='Resultado copiado')
  assert.match(await page.evaluate(()=>navigator.clipboard.readText()), /10\/10 aciertos/)
  await page.setViewportSize({width:1280,height:840})
  await click('#replay')
  await complete(false)
  assert.match(await text('#score'),/^0 de 10/)
  await click('#back')
  assert.equal(await text('#best'),'10/10')
  assert.equal(await text('#played'),'2')
  assert.equal((await profile()).xp, success.xp)
  assert.equal(await text('#level'),'Nivel ' + (1 + Math.floor(success.xp/1000)))
  await timeout.waitForSelector('#next:visible',{timeout:22000})
  assert.match(await timeout.textContent('#feedback'),/Se acabó el tiempo/)
  assert.equal(await timeout.locator('.right').count(),1)
  await timeout.close()
  console.log('Dos partidas completas, comodín, premios, compartir y tiempo agotado correctos.')

  // Simular una respuesta vacía evita depender de un corte de red externo.
  await page.route('**/preguntas.json', route=>route.fulfill({ json: [] }),{times:1})
  await page.reload()
  await click('#retry')
  await page.waitForSelector('#play:enabled')
  await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('Bloqueado')}}))
  await page.reload()
  await page.waitForSelector('#warning:visible')
  await click('#play')
  await page.waitForSelector('#question')
  const touch = await browser.newPage({
    isMobile: true, hasTouch: true, viewport: {width: 320,height: 600}, reducedMotion:'reduce'
  })
  monitor(touch)
  await touch.addInitScript(()=>localStorage.setItem('ecua593', JSON.stringify({
    alias:'Exploradora de Galápagos', province:'Santo Domingo de los Tsáchilas', coins:12000
  })))
  await touch.goto(base)
  await touch.tap('#profile')
  await touch.locator('#avatars input').last().tap()
  await touch.tap('#settings .gold')
  await touch.tap('#categories button:last-child')
  assert.equal(await touch.textContent('#category'),'Pop ecuatoriano')
  await touch.tap('#answers button:nth-child(4)')
  await touch.tap('#next')
  assert.equal(await touch.textContent('#counter'),'Pregunta 2 de 10')
  await touch.tap('#exit')
  await touch.tap('#quit')
  assert.equal(await touch.evaluate(()=>document.documentElement.scrollWidth),320)
  await touch.close()
  console.log('Interacción táctil y movimiento reducido correctos.')
  assert.deepEqual(errors,[])
  console.log('Recuperación sin almacenamiento y reintento correctos. Sin errores de consola, página ni HTTP.')
}

;(async()=>{
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM || undefined})
  try { await test(browser) } finally { await browser.close() }
})().catch(error=>{console.error(error,errors);process.exitCode=1})
