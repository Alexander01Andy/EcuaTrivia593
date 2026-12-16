const assert = require('node:assert/strict')
const { chromium, webkit, devices } = require('playwright')
const { visual } = require('../data/visual.js')
const { duelHash } = require('../js/modalidades.js')
const { prepareBank, newRound } = require('../js/partida.js')
const bank = prepareBank(require('../data/preguntas.json'))
const answers = new Map([...bank.flat(),...visual].map(q=>[q.question,q.correct]))
const base = process.env.GAME_URL || 'http://127.0.0.1:3000/EcuaTrivia593/'

async function test(browser,engine) {
  const errors=[]
  async function open(url=base,offline=false) {
    const p = await browser.newPage({...devices['iPhone 13'],reducedMotion:'reduce'})
    p.setDefaultTimeout(15000)
    p.on('pageerror',err=>errors.push(err.message))
    await p.route('**/*',route=>{
      const req=route.request()
      if (req.method()==='POST') {
        errors.push('Envío inesperado')
        return route.abort()
      }
      if (offline && req.url().includes('/assets/preguntas/')) return route.abort()
      return route.continue()
    })
    await p.clock.install()
    await p.goto(url)
    await p.waitForSelector('#visual:enabled')
    return p
  }
  async function capture(p,selector,name) {
    if (process.env.CAPTURES) {
      await p.waitForTimeout(300)
      await p.locator(selector).screenshot({path:process.env.CAPTURES+'/'+name+'-'+engine+'.png',scale:'css'})
    }
  }
  async function play(p,study=false) {
    const questions=[]
    for(let i=0;i<10;i++) {
      const question=await p.textContent('#question')
      const choices=await p.locator('#answers button').evaluateAll(all=>all.map(b=>b.value))
      questions.push([question,choices,await p.textContent('#category')])
      assert.equal(choices.length,4)
      assert.ok(choices.includes(answers.get(question)),question)
      await p.waitForSelector('#scene .visible')
      if (!study) {
        assert.ok(await p.isVisible('#clue'))
        if (!i) {
          await capture(p,'#game','Visual')
          await p.tap('#zoom')
          await p.waitForSelector('#galleryArt .visible')
          await capture(p,'#gallery','Lupa')
          await p.tap('#gallery .chip')
          await p.tap('#clue summary')
          assert.ok(await p.isVisible('#clue p'))
        }
      }
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
      await p.tap('#answers button:nth-child('+(1+choices.indexOf(answers.get(question)))+')')
      await p.waitForSelector('#answers .right')
      await p.tap('#next')
    }
    assert.equal(new Set(questions.map(q=>q[2])).size,7)
    assert.equal(new Set(questions.map(q=>q[0])).size,10)
    assert.match(await p.textContent('#score'),/^10 de 10/)
    return questions
  }
  const p=await open()
  const profile=()=>p.evaluate(()=>localStorage.getItem('ecua593'))
  await p.waitForSelector('#study .visible')
  await capture(p,'#playStyles','Modos')
  await p.tap('#visual')
  await p.tap('#modePlay')
  const original=await play(p)
  assert.equal(JSON.parse(await profile()).played,1)
  assert.match(new URL(await p.getAttribute('#whatsapp','href')).searchParams.get('text'),/#visual$/)
  const url=new URL(await p.getAttribute('#invite','href')).searchParams.get('text').split(' ').at(-1).split('&aviso=')[0]
  const friend=await open(base+new URL(url).hash)
  await friend.tap('#modePlay')
  assert.deepEqual(await play(friend),original)
  await friend.close()
  await p.tap('#reviewButton')
  assert.equal(await p.locator('#reviewList li').count(),10)
  await p.tap('#review .close')
  await p.tap('#replay')
  await p.tap('#zoom')
  await p.clock.fastForward(21000)
  await p.waitForSelector('#next')
  assert.ok(await p.isHidden('#gallery'))
  assert.match(await p.textContent('#feedback'),/Se acabó/)
  await p.tap('#exit')
  await p.tap('#quit')
  const before=await profile()
  await p.tap('#study')
  await p.tap('#modePlay')
  assert.ok(await p.isHidden('#timebar'))
  assert.ok(await p.isHidden('#extraTime'))
  await p.tap('#aidHelp')
  await p.tap('#aidInfo .gold')
  await p.clock.fastForward(90000)
  await p.tap('#hint')
  assert.equal(await p.locator('#answers button:enabled').count(),2)
  await play(p,true)
  assert.equal(await profile(),before)
  assert.match(new URL(await p.getAttribute('#whatsapp','href')).searchParams.get('text'),/#study$/)
  assert.ok(await p.isHidden('#duelActions'))
  await p.tap('#replay')
  assert.equal(await p.textContent('#timer'),'Sin reloj')
  await p.tap('#exit')
  await p.tap('#quit')
  await p.tap('#play')
  assert.ok(await p.isVisible('#timebar'))
  assert.ok(await p.isEnabled('#extraTime'))
  await p.close()

  const queue=newRound(bank,5)
  queue[0]=bank[5].find(q=>q.pictures.choices && !queue.includes(q))
  const grid=await open(base+duelHash(queue,0))
  await grid.tap('#modePlay')
  await grid.waitForSelector('#answers .visible')
  await capture(grid,'#game','Tarjetas')
  await grid.tap('#zoom')
  await grid.waitForFunction(()=>document.querySelectorAll('#galleryArt .visible').length===5)
  await grid.tap('#gallery .round')
  await grid.close()
  const offline=await open(base+'#visual',true)
  await offline.setViewportSize({width:320,height:568})
  await offline.waitForSelector('#modeDialog[open]')
  await offline.tap('#modePlay')
  await offline.waitForSelector('#clue[open] p')
  assert.ok(await offline.isHidden('#zoom'))
  await offline.tap('#answers button:first-child')
  await offline.tap('#next')
  assert.equal(await offline.textContent('#counter'),'Pregunta 2 de 10')
  await offline.close()
  assert.deepEqual(errors,[])
  console.log(engine,'Reto visual, duelo idéntico, repaso, lupa, reloj, práctica gratis y falta de imágenes correctos.')
}

;(async()=>{
  for(const [engine,type] of Object.entries({chromium,webkit})) {
    const browser=await type.launch({executablePath:process.env[engine.toUpperCase()]||undefined})
    try { await test(browser,engine) } finally { await browser.close() }
  }
})().catch(err=>{console.error(err);process.exitCode=1})
