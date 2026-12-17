const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const base = process.env.GAME_URL || 'http://127.0.0.1:3000/EcuaTrivia593/'

async function test(browser) {
  const page = await browser.newPage({viewport:{width:320,height:640}, reducedMotion:'reduce'})
  page.setDefaultTimeout(7000)
  const errors = []
  page.on('pageerror',error => errors.push(error.message))
  await page.goto(base)
  await page.click('#play')
  await page.waitForSelector('#scene .visible')
  await page.evaluate(async () => {
    const { prepareBank } = await import('./js/partida.js?v=13')
    const { illustration, showPicture } = await import('./js/galeria.js?v=12')
    const bank = prepareBank(await (await fetch('./data/preguntas.json')).json()).flat()
    bank.push(...(await import('./data/tri.js')).football)
    bank.push(...(await import('./data/visual.js')).visual)
    await document.fonts.ready
    window.checkCards = async () => {
      const bad = []
      const heading = document.getElementById('question')
      const choices = [...document.querySelectorAll('#answers button')]
      const scene = document.querySelector('#scene')
      function verify(node,item) {
        const image = getComputedStyle(node,'::before').backgroundImage
        if (!node.classList.contains('visible') || !node.clientWidth || !node.clientHeight ||
          image === 'none' || node.getBoundingClientRect().right > innerWidth+1) bad.push(item.question)
      }
      for (const item of bank) {
        heading.textContent = item.question
        document.getElementById('game').classList.toggle('observing',Boolean(item.clue))
        showPicture(item)
        choices.forEach((button,i) => {
          button.replaceChildren(button.firstChild)
          const value = item.answers[i]
          if (item.pictures.choices) button.append(illustration(item.pictures.choices[value]))
          button.append(value)
        })
        await Promise.resolve()
        verify(scene.firstChild,item)
        for (const image of document.querySelectorAll('#answers .picture')) verify(image,item)
        if ([heading,...choices].some(node=>node.scrollWidth>node.clientWidth+1) ||
          document.documentElement.scrollWidth>innerWidth) bad.push(item.question)
        showPicture(item,true)
        await Promise.resolve()
        verify(scene.firstChild,item)
      }
      return bad
    }
    const preload = document.createElement('div')
    preload.hidden = true
    document.body.append(preload)
    for (const item of bank) {
      const {prompt,reveal,choices} = item.pictures
      for (const art of [prompt,reveal,...Object.values(choices || {})]) preload.append(illustration(art))
    }
    preload.id = 'preload'
  })
  await page.waitForFunction(()=>document.querySelectorAll('#preload .visible').length >= 1200)
  await page.waitForFunction(()=>!document.querySelector('#preload .picture:not(.visible)'))
  for (const width of [320,390,768,1280]) {
    await page.setViewportSize({width,height:width<360?600:844})
    assert.deepEqual(await page.evaluate(()=>window.checkCards()),[])
  }
  assert.deepEqual(errors,[])
  await page.close()
  // Si faltan los archivos de arte deben seguir funcionando las preguntas de texto.
  const offline = await browser.newPage()
  await offline.route('**/assets/preguntas/*.webp', route=>route.abort())
  await offline.goto(base)
  await offline.click('#play')
  await offline.waitForSelector('#scene .picture',{state:'detached'})
  assert.equal(await offline.locator('#answers button:enabled').count(),4)
  await offline.click('#answers button:first-child')
  await offline.click('#next')
  assert.equal(await offline.textContent('#counter'),'Pregunta 2 de 10')
  console.log('758 preguntas y soluciones ilustradas en cuatro anchos. Partida sin imágenes correcta.')
}

;(async()=>{
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM || undefined})
  try { await test(browser) } finally { await browser.close() }
})().catch(error=>{console.error(error);process.exitCode=1})
