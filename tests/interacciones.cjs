const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const base=process.env.GAME_URL || 'http://127.0.0.1:3000/EcuaTrivia593/'
const bank=require('../data/preguntas.json').concat(require('../data/ampliacion.js').extras)
async function test(browser){
  const context=await browser.newContext({viewport:{width:375,height:667}})
  const page=await context.newPage()
  const errors=[]
  page.setDefaultTimeout(10000)
  page.on('pageerror',err=>errors.push(err.message))
  await context.route('https://wa.me/**',route=>route.fulfill({body:'Prueba'}))
  // Un perfil antiguo con lectura activada también debe quedar sin locución.
  await page.addInitScript(()=>{
    localStorage.ecua593=JSON.stringify({voice:true})
    window.lines=[]
    speechSynthesis.speak=utterance=>lines.push(utterance.text)
  })
  await page.goto(base)
  await page.click('#profile')
  assert.equal(await page.locator('#voice').count(),0)
  await page.click('#settings .gold')
  await page.click('#tile-wheel')
  await page.click('#spin')
  await page.waitForFunction(()=>document.querySelector('#spinResult').textContent.includes('Ganaste'))
  const winner=await page.evaluate(()=>{
    const rect=document.querySelector('#wheel').getBoundingClientRect()
    const label=document.querySelector('#wheel').children[JSON.parse(localStorage.ecua593).adventure.spin]
    const range=document.createRange()
    range.selectNodeContents(label)
    const text=range.getBoundingClientRect()
    return Math.abs(text.x+text.width/2-rect.x-rect.width/2)<3 && text.y<rect.y+rect.height/3
  })
  assert.ok(winner)
  await page.click('#wheelDialog .close')
  await page.click('#play')
  for(let i=0;i<10;i++){
    const q=await page.textContent('#question')
    const right=bank.find(row=>row[1]===q)[2]
    const choices=await page.locator('#answers button').evaluateAll(all=>all.map(el=>el.value))
    await page.locator('#answers button').nth(choices.indexOf(right)).click()
    if (i===0) assert.equal(await page.textContent('.cheerLogo'),'¡Eres un duro, mi pana!')
    if (i===4) assert.match(await page.textContent('.streakPrize'),/5 seguidas/)
    await page.click('#next')
  }
  assert.equal(await page.evaluate(()=>lines.length),0)
  const [popup]=await Promise.all([page.waitForEvent('popup'),page.click('#invite')])
  await popup.waitForLoadState()
  assert.match(new URL(popup.url()).searchParams.get('text'),/#pana=2350-/)
  await popup.close()
  assert.deepEqual(errors,[])
  console.log('Posición final de la ruleta, frases animadas sin locución y enlace de WhatsApp interceptado correctos.')
}
;(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM || undefined})
  try { await test(browser) } finally { await browser.close() }
})().catch(err=>{console.error(err);process.exitCode=1})
