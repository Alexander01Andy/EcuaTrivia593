const assert=require('node:assert/strict')
const {webkit,devices}=require('playwright')
const {resolve}=require('node:path')
const game='https://localhost/'
const root=resolve(__dirname,'ios/App/App/public')
const bank=require('../data/preguntas.json').concat(require('../data/ampliacion.js').extras)
const correct=Object.fromEntries(bank.map(row=>[row[1],row[2]]))
async function test(browser){
  const page=await browser.newPage({...devices['iPhone 13'],reducedMotion:'reduce'})
  page.setDefaultTimeout(14000)
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  await page.route('**/*',route=>{
    const url=new URL(route.request().url())
    if(url.origin!=='https://localhost') { errors.push(url.href); return route.abort() }
    return route.fulfill({path:resolve(root,url.pathname.slice(1)||'index.html')})
  })
  // Sin permisos del dispositivo ni resultados en producción.
  await page.addInitScript(()=>{
    window.mock={vibration:[],score:[],pending:[],share:[],allow:false}
    window.Capacitor={getPlatform:()=>'ios',Plugins:{
      CapacitorHttp:{request:async p=>{
        mock.score.push(p)
        if(p.method==='POST') throw Error('Envío inesperado')
        throw Error('Prueba sin red')
      }},
      Share:{share:async data=>mock.share.push(data)},
      Haptics:{notification:async({type})=>mock.vibration.push(type)},
      LocalNotifications:{
        addListener(){},
        getPending:async()=>({notifications:mock.pending}),
        requestPermissions:async()=>({display:mock.allow?'granted':'denied'}),
        checkPermissions:async()=>({display:'granted'}),
        schedule:async({notifications})=>{ mock.pending=notifications },
        cancel:async()=>{mock.pending=[]}
      }
    }}
  })
  const tap=sel=>page.tap(sel)
  const state=()=>page.evaluate(()=>window.mock)
  await page.goto(game)
  await page.waitForSelector('#play:enabled')
  await tap('#bell')
  await tap('#addCalendar')
  assert.match(await page.textContent('#noticeState'),/Ajustes/)
  await page.evaluate(()=>mock.allow=true)
  await tap('#addCalendar')
  assert.equal((await state()).pending[0].id,593)
  await page.fill('#noticeTime','21:17')
  await page.dispatchEvent('#noticeTime','change')
  assert.deepEqual((await state()).pending[0].schedule.on,{hour:21,minute:17})
  await tap('#addCalendar')
  assert.equal((await state()).pending.length,0)
  await tap('#notifications .close')
  await tap('#play')
  await page.waitForSelector('#scene .visible')
  const count=await page.evaluate(keys=>{
    const get=id=>document.getElementById(id)
    const cats=new Set()
    for(let i=0;i<10;i++){
      cats.add(get('category').textContent)
      const answer=keys[get('question').textContent]
      ;[...get('answers').children].find(el=>(el.value===answer)===(i!==1)).click()
      get('next').click()
    }
    return cats.size
  },correct)
  assert.equal(count,7)
  const href=await page.getAttribute('#invite','href')
  assert.ok(new URL(href).searchParams.get('text').includes('https://alexander01andy.github.io/EcuaTrivia593/#pana='))
  await tap('#share')
  const events=await state()
  assert.match(events.share[0].text,/https:\/\/alexander01andy.github.io\/EcuaTrivia593\//)
  assert.equal(events.vibration.length,10)
  assert.equal(events.vibration[1],'WARNING')
  assert.ok(events.score.some(p=>p.url.endsWith('/regiones')))
  assert.ok(events.score.every(p=>p.method==='GET'))
  await tap('#back')
  await tap('#profile')
  await tap('#touchEnabled')
  await tap('#settings .gold')
  await page.reload()
  await page.waitForSelector('#play:enabled')
  assert.equal(await page.textContent('#played'),'1')
  await tap('#play')
  await tap('#answers button:first-child')
  assert.equal((await state()).vibration.length,0)
  assert.deepEqual(errors,[])
  console.log('WebKit · Juego empaquetado sin red, 7 categorías, progreso y duelos correctos. Adaptadores simulados de avisos, compartir y vibración correctos.')
}
;(async()=>{
 const b=await webkit.launch({executablePath:process.env.WEBKIT||undefined})
 try{await test(b)}finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
