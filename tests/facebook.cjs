const assert=require('node:assert/strict')
const { chromium,devices }=require('playwright')
const { resolve }=require('node:path')
const root='https://alexander01andy.github.io/EcuaTrivia593/'

// Simulador aislado. Ninguna solicitud toca Meta o el marcador real.
const sdk=`window.FB={
  init(options){window.options=options},
  login(callback,opts){
    window.scope=opts.scope
    callback(window.id ? {status:'connected',authResponse:{userID:id,accessToken:'token-de-prueba'}} : {status:'unknown'})
  },
  api(path,fields,callback){window.fields=fields.fields;callback({id:window.id,first_name:'Zoila'})}
}`
async function test(browser){
  const page=await browser.newPage({...devices['iPhone 13'],reducedMotion:'reduce'})
  let loads=0
  const errors=[]
  page.setDefaultTimeout(7500)
  page.on('pageerror',err=>errors.push(err.message))
  await page.route('**/*',route=>{
    const url=route.request().url()
    if(url.startsWith(root)){
      const path=url.slice(root.length).split('?')[0] || 'index.html'
      if(path==='js/facebook-config.js')return route.fulfill({contentType:'text/javascript',body:"export const facebookAppId='1234509876'"})
      return route.fulfill({path:resolve(__dirname,'..',path)})
    }
    if(url==='https://connect.facebook.net/es_LA/sdk.js') {
      loads++
      return route.fulfill({contentType:'text/javascript',headers:{'Access-Control-Allow-Origin':'*'},body:sdk})
    }
    return route.abort()
  })
  await page.goto(root)
  await page.tap('#profile')
  assert.equal(loads,0)
  await page.tap('#fbConnect')
  await page.waitForFunction(()=>document.querySelector('#fbConnect').textContent.includes('Continuar'))
  assert.equal(loads,1)
  await page.tap('#fbConnect')
  assert.match(await page.textContent('#fbState'),/canceló/)
  await page.evaluate(()=>window.id='1000000001234')
  await page.tap('#fbConnect')
  await page.waitForSelector('#fbForget:visible')
  assert.match(await page.textContent('#fbState'),/Zoila/)
  assert.deepEqual(await page.evaluate(()=>[window.fields,window.scope,window.options.autoLogAppEvents]),['id,first_name','public_profile',false])
  const data=await page.evaluate(()=>({...localStorage}))
  assert.match(data['ecua593.facebook'],/^[0-9a-f]{64}$/)
  assert.doesNotMatch(JSON.stringify(data),/1000000001234|Zoila|token-de-prueba/)
  await page.evaluate(()=>window.id='123456')
  await page.tap('#fbConnect')
  await page.waitForFunction(()=>document.querySelector('#fbState').textContent.includes('otra cuenta'))
  assert.equal(await page.evaluate(()=>localStorage['ecua593.facebook']),data['ecua593.facebook'])
  await page.tap('#fbForget')
  assert.equal(await page.evaluate(()=>localStorage.getItem('ecua593.facebook')),null)
  assert.equal(await page.evaluate(()=>localStorage.ecua593),data.ecua593)
  assert.deepEqual(errors,[])
  console.log('SDK simulado, consentimiento, cancelación, cambio de cuenta, progreso y desvinculación correctos.')
}
;(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM || undefined})
  try {await test(browser)} finally {await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
