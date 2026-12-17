const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const { readFileSync } = require('node:fs')
const { resolve } = require('node:path')
const rows = require('../data/preguntas.json').concat(require('../data/ampliacion.js').extras)
const base = 'https://alexander01andy.github.io/EcuaTrivia593/'
const endpoint = 'https://example.org/regiones'
const read = path => readFileSync(resolve(__dirname,'..',path),'utf8')

// Interceptar todas las solicitudes para que las pruebas no publiquen resultados.
async function test(browser) {
  const {default:worker} = await import('../marcador/index.js')
  const { testDatabase } = await import('./db.mjs')
  const { db, DB } = testDatabase()
  const sent = []
  let unavailable = false
  async function open() {
    const page = await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
    page.setDefaultTimeout(5000)
    await page.route('**/*',async route=>{
      const req = route.request()
      const url = req.url()
      if (url.startsWith(base)) {
        const path = url.slice(base.length).split('?')[0] || 'index.html'
        if(path==='js/marcador.js') return route.fulfill({ contentType:'text/javascript',
          body:read(path).replace(/export const endpoint = '[^']*'/, "export const endpoint = '" + endpoint + "'") })
        return route.fulfill({path:resolve(__dirname,'..',path)})
      }
      if(![endpoint,'https://example.org/ligas'].includes(url) || unavailable) return route.abort()
      if(req.method()==='POST') sent.push(req.postDataJSON())
      const res = await worker.fetch(new Request(url, {
        method:req.method(),headers:req.headers(),body:req.postData() || undefined
      }),{DB})
      return route.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:await res.text()})
    })
    await page.goto(base)
    await page.waitForSelector('#play:enabled')
    return page
  }
  async function play(page,place,contribute,daily=false,team=null) {
    const sequence=[]
    await page.click('#chooseRegion')
    await page.selectOption('#location',place)
    await page.setChecked('#contribute',contribute)
    if (team) {
      await page.check('#leagues')
      if (place==='Ecuatorianos en el extranjero') {
        await page.click('#settings .gold')
        assert.equal(await page.isVisible('#country'),true)
        await page.selectOption('#country',team)
      }
    }
    await page.click('#settings .gold')
    await page.click(daily?'#daily':'#play')
    for(let i=0;i<10;i++){
      const question=await page.textContent('#question')
      const answer=rows.find(r=>r[1]===question)[2]
      const buttons=page.locator('#answers button')
      sequence.push([question,await buttons.evaluateAll(all=>all.map(b=>b.value))])
      const index=await buttons.evaluateAll((all,a)=>all.findIndex(b=>b.value===a),answer)
      await buttons.nth(index).click()
      await page.click('#next')
    }
    await page.waitForSelector('#result')
    return sequence
  }
  const first = await open()
  await first.waitForFunction(()=>document.querySelector('#scope').textContent.startsWith('Todas'))
  assert.match(await first.textContent('#highlights'),/Abre el marcador/)
  await play(first,'Napo',true)
  await first.waitForFunction(()=>document.querySelector('#regionResult').textContent.includes('Sumaste'))
  assert.equal(sent.length,1)
  assert.match(sent[0].id,/^[a-f0-9]{32}$/)
  assert.deepEqual(sent[0],{region:'Amazonía',correct:10,fast:10,bestRun:10,id:sent[0].id,daily:null})
  const second = await open()
  await second.waitForSelector('#standings .leading')
  assert.equal(await second.textContent('#standings .leading span'),'Amazonía')
  assert.match(await second.textContent('#standings .leading b'),/2[.,]?350 pts/)
  await second.click('[data-metric=percent]')
  assert.equal(await second.textContent('#standings .leading b'),'100 %')
  assert.equal(await second.textContent('#played'),'0')
  await second.click('[data-view=totals]')
  await second.click('#cup')
  assert.equal(await second.getAttribute('[data-metric=points]','aria-pressed'),'true')
  assert.equal(await second.getAttribute('[data-period=totals]','aria-pressed'),'true')
  await second.click('[data-view=weekly]')
  await second.click('#cup')
  assert.equal(await second.getAttribute('[data-period=weekly]','aria-pressed'),'true')
  assert.match(await second.textContent('#highlights'),/Amazonía2[.,]?350 pts/)
  await play(second,'Azuay',false)
  assert.equal(sent.length,1)
  await second.click('#back')
  await first.click('#back')
  const firstSet=await play(first,'Napo',true,true)
  const secondSet=await play(second,'Azuay',true,true)
  assert.deepEqual(firstSet,secondSet)
  await second.waitForFunction(()=>document.querySelector('#regionResult').textContent.includes('Sumaste'))
  assert.equal(sent.length,3)
  assert.match(sent[1].daily,/^\d{4}-\d{2}-\d{2}$/)
  assert.equal(sent[1].daily,sent[2].daily)
  assert.notEqual(sent[1].id,sent[2].id)
  assert.equal(new URL(await second.getAttribute('#facebook','href')).searchParams.get('u'),base+'#reto')
  assert.ok(new URL(await second.getAttribute('#whatsapp','href')).searchParams.get('text').includes(base+'#reto'))
  // Los botones abren ventanas reales con destinos interceptados, sin enviar mensajes.
  await second.context().grantPermissions(['clipboard-write','clipboard-read'])
  for (const [id,host] of [['facebook','www.facebook.com'],['whatsapp','wa.me']]) {
    await second.context().route('https://'+host+'/**',route=>route.fulfill({body:'Prueba'}))
    const [popup]=await Promise.all([second.waitForEvent('popup'),second.click('#'+id)])
    await popup.waitForLoadState()
    assert.equal(new URL(popup.url()).hostname,host)
    await popup.close()
    await second.bringToFront()
  }
  assert.match(await second.evaluate(()=>navigator.clipboard.readText()),/Reto diario/)
  const profile=()=>second.evaluate(()=>JSON.parse(localStorage.getItem('ecua593')))
  const before=await profile()
  await second.reload()
  await second.waitForSelector('#daily:enabled')
  assert.match(await second.textContent('#dailyLabel'),/Practicar/)
  assert.deepEqual(await play(second,'Azuay',true,true),firstSet)
  assert.match(await second.textContent('#regionResult'),/Práctica sin premios/)
  assert.equal(sent.length,3)
  assert.deepEqual(await profile(),before)
  await second.click('#back')
  const third=await open()
  for (const [place,team,category,label] of [['Napo','Napo','provincias','Napo'],['Ecuatorianos en el extranjero','ES','migrantes','España']]) {
    await play(third,place,true,false,team)
    await third.waitForFunction(()=>document.querySelector('#regionResult').textContent.includes('Sumaste'))
    const last=sent.at(-1)
    assert.equal(last.team,team)
    assert.match(last.pana,/^[a-f0-9]{10}$/)
    assert.equal('alias' in last,false)
    await third.click('#back')
    for (const [kind,member] of [[category,label],['fama',last.pana.toUpperCase()]]) {
      await third.click('#tile-'+kind)
      await third.waitForSelector('#leagueRows .own')
      for (const period of ['week','month']) {
        await third.click('[data-period-key='+period+']')
        assert.ok((await third.textContent('#leagueRows .own')).includes(member))
      }
      await third.click('#joinLeague')
      assert.equal(await third.isChecked('#leagues'),true)
      await third.click('#editor .close')
    }
  }
  assert.equal(sent[3].pana,sent[4].pana)
  await third.click('#battle')
  await third.waitForFunction(()=>document.querySelector('#battleTable').textContent.includes('Puesto'))
  assert.match(await third.textContent('#battleStatus'),/Participas/)
  await third.click('#battleRanking')
  assert.match(await third.textContent('#leagueTitle'),/Batalla/)
  await third.click('#leaguesDialog .close')
  await third.click('#battlePlay')
  await third.evaluate(()=>{
    for(let i=0;i<10;i++){
      document.querySelector('#answers button').click()
      document.querySelector('#next').click()
    }
  })
  await third.waitForFunction(()=>document.querySelector('#regionResult').textContent.includes('Sumaste'))
  assert.equal(sent.length,6)
  assert.equal(sent[5].team,'ES')
  assert.equal(sent[5].region,'Exterior')
  assert.equal('alias' in sent[5],false)
  unavailable=true
  await second.reload()
  await second.waitForFunction(()=>document.querySelector('#scope').textContent.includes('Sin conexión'))
  assert.equal(await second.textContent('#standings .leading span'),'Sierra')
  assert.match(await second.textContent('#highlights'),/Datos locales/)
  assert.match(await second.textContent('#highlights'),/Sierra/)
  db.close()
  console.log('Dos perfiles, reto diario, práctica, redes, participación y desconexión correctos.')
}

;(async()=>{
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM || undefined})
  try {await test(browser)} finally {await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
