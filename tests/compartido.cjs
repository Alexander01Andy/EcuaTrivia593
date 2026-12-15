const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const { readFileSync } = require('node:fs')
const { DatabaseSync } = require('node:sqlite')
const { resolve } = require('node:path')
const rows = require('../data/preguntas.json')
const base = 'https://alexander01andy.github.io/EcuaTrivia593/'
const endpoint = 'https://example.org/regiones'
const read = path => readFileSync(resolve(__dirname,'..',path),'utf8')

// Interceptar todas las solicitudes para que las pruebas no publiquen resultados.
async function test(browser) {
  const {default:worker} = await import('../marcador/index.js')
  const db = new DatabaseSync(':memory:')
  db.exec(read('marcador/drizzle/0000_regiones.sql'))
  const DB = { prepare(sql) {
    const statement = db.prepare(sql)
    return {
      bind: (...params) => ({ run: () => statement.run(...params) }),
      all: () => ({results:statement.all()})
    }
  }}
  const sent = []
  let unavailable = false
  async function open() {
    const page = await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
    page.setDefaultTimeout(5000)
    await page.route('**/*',async route=>{
      const req = route.request()
      const url = req.url()
      if (url.startsWith(base)) {
        const path = url.slice(base.length) || 'index.html'
        if(path==='js/marcador.js') return route.fulfill({ contentType:'text/javascript',
          body:read(path).replace(/export const endpoint = '[^']*'/, "export const endpoint = '" + endpoint + "'") })
        return route.fulfill({path:resolve(__dirname,'..',path)})
      }
      if(url!==endpoint || unavailable) return route.abort()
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
  async function play(page,place,contribute) {
    await page.click('#chooseRegion')
    await page.selectOption('#location',place)
    await page.setChecked('#contribute',contribute)
    await page.click('#settings .gold')
    await page.click('#play')
    for(let i=0;i<10;i++){
      const question=await page.textContent('#question')
      const answer=rows.find(r=>r[1]===question)[2]
      const buttons=page.locator('#answers button')
      const index=await buttons.evaluateAll((all,a)=>all.findIndex(b=>b.value===a),answer)
      await buttons.nth(index).click()
      await page.click('#next')
    }
    await page.waitForSelector('#result')
  }
  const first = await open()
  await play(first,'Napo',true)
  await first.waitForFunction(()=>document.querySelector('#regionResult').textContent.includes('Sumaste'))
  assert.deepEqual(sent,[{region:'Amazonía',correct:10}])
  const second = await open()
  await second.waitForSelector('#standings .leading')
  assert.equal(await second.textContent('#standings .leading span'),'Amazonía')
  assert.equal(await second.textContent('#standings .leading b'),'100 %')
  assert.equal(await second.textContent('#played'),'0')
  await play(second,'Azuay',false)
  assert.equal(sent.length,1)
  await second.click('#back')
  unavailable=true
  await second.reload()
  await second.waitForFunction(()=>document.querySelector('#scope').textContent.includes('Sin conexión'))
  assert.equal(await second.textContent('#standings .leading span'),'Sierra')
  db.close()
  console.log('Dos perfiles independientes, participación opcional y desconexión correctos.')
}

;(async()=>{
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM || undefined})
  try {await test(browser)} finally {await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
