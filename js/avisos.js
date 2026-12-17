import { duelInbox } from './duelos.js'
import { pendientes, reminderFile, localDay, validTime, due } from './recordatorio.js'
import { challenge } from './reto.js'
import { today } from './premios.js'

const $=id=>document.getElementById(id)
const key='ecua593.avisos'
const supported=window.isSecureContext && 'Notification' in window && 'serviceWorker' in navigator &&
  'ServiceWorkerRegistration' in window && 'showNotification' in ServiceWorkerRegistration.prototype
const message = text => { $('noticeState').textContent=text }

export function alertsFor(player) {
  let prefs={time:'19:00',active:false,last:''}
  function load() {
    try {
      const saved=JSON.parse(localStorage.getItem(key))
      if (saved && validTime(saved.time)) prefs={time:saved.time,active:saved.active===true,instant:saved.instant===true,last:saved.last}
    } catch { /* En modo privado se usa la sesión actual. */ }
  }
  load()
  function save() {
    try { localStorage.setItem(key,JSON.stringify(prefs)) }
    catch { message('Los cambios solo se conservarán durante esta sesión.') }
  }
  const duelBox=duelInbox(render,count=>{
    if (prefs.active && prefs.instant && supported && Notification.permission==='granted') {
      notify(count===1?'¡Tu pana terminó el reto! Abre la campana para ver el resultado.':'¡Tienes '+count+' nuevos resultados de duelos!', 'ecua593-duelos').catch(()=>{})
    }
  })
  $('instantDuel').onchange=()=>{
    prefs.instant=$('instantDuel').checked
    save()
  }
  function status() {
    $('duelSetting').hidden=!(supported && prefs.active && Notification.permission==='granted')
    $('instantDuel').checked=!!prefs.instant
    $('notifyToggle').hidden=!supported
    $('browserHelp').textContent=supported
      ? 'El navegador puede avisarte a esa hora si el inicio sigue abierto y hay algo pendiente. Un recordatorio diario como máximo.'
      : 'Para recibir avisos en este dispositivo, usa el calendario.'
    if (supported) {
      if (Notification.permission!=='granted') prefs.active=false
      $('notifyToggle').textContent=prefs.active?'Desactivar avisos del navegador':'Activar avisos del navegador'
      $('notifyToggle').setAttribute('aria-pressed',prefs.active)
    }
  }
  function render() {
    const daily=challenge()
    const items=pendientes(today(player.adventure,daily.day),daily)
    const count=items.length+duelBox.count()
    $('noticeCount').hidden=!count
    $('noticeCount').textContent=count
    $('bell').setAttribute('aria-label','Avisos · '+count+' pendientes')
    if ($('notifications').open) {
      $('noticeEmpty').hidden=!!count || duelBox.hasResults()
      const box=$('noticeList')
      const signature=JSON.stringify(items)
      if (box.dataset.state!==signature) {
        box.dataset.state=signature
        box.replaceChildren(...items.map(item=>{
          const button=document.createElement('button')
          const art=document.createElement('i')
          art.className='noticeArt '+item.art
          const text=document.createElement('span')
          const title=document.createElement('strong')
          title.textContent=item.title
          text.append(title,item.text)
          button.append(art,text)
          button.onclick=()=>{
            $('notifications').close()
            $(item.id).click()
          }
          return button
        }))
      }
    }
    return items
  }
  $('bell').onclick=()=>{
    load()
    $('noticeTime').value=prefs.time
    message('')
    status()
    $('notifications').showModal()
    duelBox.check()
    render()
  }
  $('noticeTime').onchange=()=>{
    if(!validTime($('noticeTime').value)) $('noticeTime').value=prefs.time
    prefs.time=$('noticeTime').value
    message('Hora local guardada. Si ya importaste el evento, ajusta también la hora en tu calendario.')
    save()
  }
  $('addCalendar').onclick=()=>{
    if (navigator.userAgent.includes('EcuaTriviaAndroid/')) {
      location.href='ecua593://calendar/'+prefs.time
      message('Guarda el evento y verifica su alerta en el calendario de Android.')
      return
    }
    const file=new Blob([reminderFile(prefs.time)],{type:'text/calendar;charset=utf-8'})
    const link=document.createElement('a')
    link.href=URL.createObjectURL(file)
    link.download='EcuaTrivia593-reto-diario.ics'
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(()=>URL.revokeObjectURL(link.href),60000)
    message('Abre el archivo en Calendario, guarda el evento diario y verifica su alerta. Para dejar de recibirla, elimina la serie en Calendario.')
  }
  async function notify(body,tag='ecua593-pendientes') {
    await navigator.serviceWorker.register('./avisos-sw.js',{scope:'./'})
    const registration=await navigator.serviceWorker.ready
    await registration.showNotification('EcuaTrivia 593',{
      body,icon:new URL('./assets/condor-180.png',document.baseURI).href,tag
    })
  }
  $('notifyToggle').onclick=async()=>{
    if (prefs.active) {
      prefs.active=false
      message('Avisos del navegador desactivados.')
      save()
      status()
      return
    }
    $('notifyToggle').disabled=true
    try {
      const permission=await Notification.requestPermission()
      if (permission!=='granted') {
        message(permission==='denied'?'Los avisos están bloqueados. Puedes cambiar el permiso en tu navegador o usar Calendario.':'No se activaron los avisos.')
        return
      }
      await notify('¡Todo listo! Tus avisos están activos a las '+prefs.time+' con el juego abierto.')
      prefs.active=true
      message('Avisos activados para las '+prefs.time+'.')
      save()
    } catch { message('El navegador no pudo mostrar el aviso. Puedes usar Calendario.') }
    finally {
      $('notifyToggle').disabled=false
      status()
    }
  }
  async function check() {
    if (!supported || !prefs.active || $('home').hidden) return
    const now=new Date()
    if (!due(prefs.time,prefs.last,now)) return
    const items=render()
    if (!items.length || Notification.permission!=='granted') return
    prefs.last=localDay(now)
    save()
    try { await notify(items.map(item=>item.title).join(' · ')) }
    catch { message('No se pudo mostrar el aviso del navegador.') }
  }
  window.addEventListener('storage',e=>{
    if (e.key===key || e.key===null) {
      if(e.newValue===null) prefs.active=false
      else load()
      status()
    }
  })
  setInterval(check,20000)
  document.addEventListener('visibilitychange',check)
  if (supported) navigator.serviceWorker.addEventListener('message',e=>{
    if (e.data==='ecua593-avisos' && $('game').hidden && !document.querySelector('dialog[open]')) $('bell').click()
  })
  duelBox.check()
  return {render,checkDuels:duelBox.check}
}
