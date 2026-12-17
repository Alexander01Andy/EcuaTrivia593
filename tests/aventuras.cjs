const assert=require('node:assert/strict')
const { chromium, webkit, devices }=require('playwright')
const base=process.env.GAME_URL || 'http://127.0.0.1:3000/EcuaTrivia593/'
const answers=new Map(require('../data/preguntas.json').concat(require('../data/ampliacion.js').extras).map(row=>[row[1],row[2]]))
const profile=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('ecua593')))

async function play(page,correctCount=10) {
  const match=[]
  for(let i=0;i<10;i++) {
    const prompt=await page.textContent('#question')
    const choices=await page.locator('#answers button').evaluateAll(nodes=>nodes.map(el=>el.value))
    assert.ok(answers.has(prompt),prompt)
    match.push([prompt,choices,await page.textContent('#category')])
    const answer=choices.indexOf(answers.get(prompt))
    assert.notEqual(answer,-1)
    await page.tap('#answers button:nth-child('+((answer+Number(i>=correctCount))%4+1)+')')
    if(!i) assert.match(await page.textContent('#feedback'),/¡Eres un duro, mi pana!/)
    await page.tap('#next')
  }
  await page.waitForSelector('#result')
  assert.equal(new Set(match.map(row=>row[2])).size,7)
  return match
}

async function test(browser,engine) {
  const errors=[]
  async function open(url) {
    const page=await browser.newPage({...devices['iPhone 13'],reducedMotion:'reduce'})
    page.setDefaultTimeout(12000)
    page.on('pageerror',err=>errors.push(err.message))
    page.on('response',res=>{if(res.status()>=400) errors.push([res.status(),res.url()])})
    await page.route('**/*',route=>{
      if(route.request().method()==='POST') {
        errors.push('Envío inesperado')
        return route.abort()
      }
      return route.continue()
    })
    await page.goto(url)
    await page.waitForSelector('#play:enabled')
    return page
  }
  const p=await open(base)
  assert.equal(await p.locator('#tiles button').count(),9)
  if (process.env.CAPTURES) await p.locator('#adventures').screenshot({path:process.env.CAPTURES+'/Aventuras-'+engine+'.png',scale:'css'})
  await p.tap('#tile-wheel')
  await p.tap('#spin')
  await p.waitForFunction(()=>document.querySelector('#spinResult').textContent.includes('Ganaste'))
  const reward=await profile(p)
  assert.ok(reward.coins>50 || reward.adventure.hint+reward.adventure.secondTry===1)
  await p.reload()
  await p.tap('#tile-wheel')
  assert.ok(await p.isDisabled('#spin'))
  assert.deepEqual(await profile(p),reward)
  await p.tap('#wheelDialog .close')
  await p.tap('#tile-tour')
  assert.equal(await p.locator('#map path').count(),24)
  await p.tap('#map path:nth-of-type(16)')
  assert.equal(await p.inputValue('#provinceTrip'),'15')
  await p.selectOption('#provinceTrip','8')
  await p.tap('#visit')
  assert.match(await p.textContent('#question'),/Galápagos/)
  const match=await play(p)
  assert.match(await p.textContent('#missionResult'),/Isla Bartolomé/)
  const link=new URL(await p.getAttribute('#invite','href')).searchParams.get('text').split(' ').at(-1)
  assert.ok(link.includes('#pana='))
  await p.tap('#copyDuel')
  await p.waitForFunction(()=>document.querySelector('#shared').textContent)
  const friend=await open(link)
  const before=await profile(friend)
  await friend.tap('#modePlay')
  await friend.tap('#hint')
  assert.deepEqual(await play(friend,5),match)
  assert.match(await friend.textContent('#summary'),/Tu pana ganó/)
  assert.deepEqual(await profile(friend),before)
  await friend.tap('#replay')
  assert.equal(await friend.textContent('#mode'),'Copa Nacional')
  await friend.close()
  await p.tap('#back')
  await p.tap('#tile-chests')
  for(let i=0;i<3;i++) await p.locator('#missions button:enabled').first().tap()
  assert.equal((await profile(p)).adventure.opened,7)
  await p.reload()
  await p.tap('#tile-chests')
  assert.equal(await p.locator('#missions button:enabled').count(),0)
  await p.tap('#chests .gold')
  await p.tap('#tile-tour')
  await p.selectOption('#provinceTrip','8')
  assert.match(await p.textContent('#landmark'),/Isla Bartolomé/)
  await p.tap('#tourDialog .close')
  for(const [kind,mode] of [['invite','Copa Nacional'],['culture','Modo ñaño'],['tri','La Tri']]) {
    await p.tap('#tile-'+kind)
    await p.tap('#modePlay')
    assert.equal(await p.textContent('#mode'),mode)
    if(kind!=='invite') {
      await play(p)
      await p.tap('#replay')
      assert.equal(await p.textContent('#mode'),mode)
    }
    await p.tap('#exit')
    await p.tap('#quit')
  }
  for(const kind of ['provincias','fama','migrantes']) {
    await p.tap('#tile-'+kind)
    await p.waitForFunction(()=>!document.querySelector('#leagueState').textContent.includes('Cargando'))
    assert.doesNotMatch(await p.textContent('#leagueState'),/Sin conexión/)
    await p.tap('#leagueTabs button:last-child')
    await p.tap('#leaguesDialog .close')
  }
  assert.deepEqual(errors,[])
  console.log(engine,'Premios, mapa, duelos entre perfiles, misiones, modos, repetición y ligas correctos.')
}

;(async()=>{
  for(const q of (await import('../data/tri.js')).football) answers.set(q.question,q.correct)
  for(const [engine,type] of Object.entries({chromium,webkit})) {
    const browser=await type.launch({executablePath:process.env[engine.toUpperCase()] || undefined})
    try { await test(browser,engine) } finally { await browser.close() }
  }
})().catch(err=>{console.error(err);process.exitCode=1})
