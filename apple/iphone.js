// Este módulo solo se empaqueta en el proyecto iOS.
const $=id=>document.getElementById(id)
const plugins=()=>window.Capacitor?.Plugins
const noticeId=593
const touchKey='ecua593.vibracion'
let vibration=true

// Contrato del marcador de EcuaTrivia. Solo se permiten sus cuatro rutas y métodos.
const service='https://ecua593-marcador.ratedlemon128.chatgpt.site'
const allowed=new Set(['GET /regiones','POST /regiones','GET /ligas','POST /duelos','POST /duelos/avisos'])
export async function nativeScoreRequest(input,options={}) {
  const url=new URL(input)
  const method=options.method || 'GET'
  if(url.origin!==service || !allowed.has(method+' '+url.pathname) || url.href!==service+url.pathname) {
    throw Error('Solicitud de marcador inválida')
  }
  const headers={'Accept':'application/json'}
  const params={url:url.href,method,headers,connectTimeout:8000,readTimeout:8000,disableRedirects:true}
  if(method==='POST'){
    headers.Origin='https://alexander01andy.github.io'
    headers['Content-Type']='application/json'
    params.data=JSON.parse(options.body)
  }
  const response=await plugins().CapacitorHttp.request(params)
  return {ok:response.status>=200 && response.status<300,status:response.status,
    json:async()=>typeof response.data==='string'?JSON.parse(response.data):response.data}
}

export function tactile(correct){
  if(vibration && plugins()?.Haptics) {
    plugins().Haptics.notification({type:correct?'SUCCESS':'WARNING'}).catch(()=>{})
  }
}

export function setupPhone(){
  try { vibration=localStorage.getItem(touchKey)!=='off' } catch {}
  const check=$('touchEnabled')
  $('touchLabel').hidden=!plugins()?.Haptics
  $('editor').addEventListener('close',()=>{check.checked=vibration})
  check.checked=vibration
  $('settings').addEventListener('submit',()=>{
    vibration=check.checked
    try { localStorage.setItem(touchKey,vibration?'on':'off') } catch {}
  })
  // El controlador se conecta después de inicializar el juego y las preferencias de la campana.
  queueMicrotask(reminders)
}

function reminders(){
  const local=plugins()?.LocalNotifications
  const toggle=$('addCalendar')
  const time=$('noticeTime')
  const note=text=>{ $('noticeState').textContent=text }
  let active=false
  const label=()=>{
    toggle.textContent=active?'Desactivar recordatorio':'Activar recordatorio'
    toggle.setAttribute('aria-pressed',String(active))
  }
  async function perform(task){
    toggle.disabled=time.disabled=true
    try { await task() }
    catch { note('No se pudo actualizar el aviso. Comprueba los permisos del iPhone e inténtalo de nuevo.') }
    finally { label(); toggle.disabled=time.disabled=false }
  }
  async function refresh(){
    const {notifications}=await local.getPending()
    active=notifications.some(n=>Number(n.id)===noticeId)
    if(active) {
      const {display}=await local.checkPermissions()
      note(display==='granted'?'Recordatorio diario a las '+time.value+'.':'Los avisos están bloqueados en Ajustes del iPhone.')
    }
  }
  async function schedule(){
    if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time.value)) throw Error('Hora inválida')
    const [hour,minute]=time.value.split(':').map(Number)
    await local.schedule({notifications:[{id:noticeId,title:'EcuaTrivia 593',
      body:'¡Pilas, mi pana! Juega el reto diario y revisa tus premios.',
      schedule:{on:{hour,minute},repeats:true}}]})
    active=true
    note('Recordatorio diario a las '+time.value+'.')
  }
  if(!local){
    toggle.disabled=true
    $('browserHelp').textContent='Recordatorios no disponibles.'
    return
  }
  $('bell').addEventListener('click',()=>perform(refresh))
  toggle.onclick=()=>perform(async()=>{
    if(active){
      await local.cancel({notifications:[{id:noticeId}]})
      active=false
      note('Recordatorio desactivado.')
      return
    }
    const {display}=await local.requestPermissions()
    if(display!=='granted') return note('Para activar los avisos, permite las notificaciones de EcuaTrivia en Ajustes del iPhone.')
    await schedule()
  })
  time.addEventListener('change',()=>{if(active) perform(schedule)})
  local.addListener('localNotificationActionPerformed',({notification})=>{
    if(Number(notification.id)!==noticeId) return
    const reveal=()=>{
      if(!$('home').hidden && !document.querySelector('dialog[open]')) $('daily').scrollIntoView({block:'center'})
    }
    if($('daily').disabled) location.hash='reto'
    else reveal()
  })
  label()
}
