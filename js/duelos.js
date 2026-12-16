import { endpoint } from './marcador.js'
import { shared, number } from './torneo.js?v=6'
import { roundId } from './reto.js'
import { duelCode, duelLifetime, duelLimit, writeCode } from './clave-duelo.js'

const $=id=>document.getElementById(id)
const storeKey='ecua593.duelos'
const age=created=>Date.now()-created
const available=shared && !!globalThis.crypto?.subtle
const valid=entry=>Number.isSafeInteger(entry?.created) && age(entry.created)<duelLifetime &&
  age(entry.created)>=-300000 && duelCode.test(entry.link)

function stored() {
  const box=JSON.parse(localStorage.getItem(storeKey)||'{}')
  const load=(list)=>Array.isArray(list)?list.filter(valid).slice(0,duelLimit):[]
  return {
    sent:load(box.sent).filter(e=>duelCode.test(e.key) && Array.isArray(e.read)),
    replied:load(box.replied).filter(e=>duelCode.test(e.receipt))
  }
}

function persist(box) {
  localStorage.setItem(storeKey,JSON.stringify(box))
}

async function post(path,payload) {
  return fetch(new URL('/duelos'+path,endpoint),{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),
    credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(10000)
  })
}

export function inviteDetails(hash) {
  const [game,ticket]=hash.split('&aviso=')
  if(!available || !ticket) return {game}
  const [link,timestamp]=ticket.split('.')
  const created=Number(timestamp)
  if(!valid({link,created})) return {game,note:'El plazo para avisar ya terminó. Todavía puedes jugar.'}
  try {
    const box=stored()
    if(box.sent.some(item=>item.link===link)) return {game,note:'Este es tu propio enlace. Puedes practicar.'}
    const earlier=box.replied.find(item=>item.link===link)
    if(earlier?.done) return {game,note:'Tu primer resultado ya se envió. Puedes practicar.'}
    return {game,ticket:{link,created,receipt:earlier?.receipt||roundId()}}
  } catch { return {game} }
}

// Los enlaces antiguos y las partidas locales funcionan aunque falte conexión.
export function prepareInvitation(url,points) {
  const base=url.href
  const toggle=$('watchDuel')
  const invite=$('invite')
  const copy=$('copyDuel')
  const options=$('watchOptions')
  const label=$('duelLabel')
  let pending
  options.hidden=true
  toggle.checked=true
  label.value=''
  const href=()=>pending && toggle.checked ? base+'&aviso='+pending.link+'.'+pending.created : base
  const update=()=>{
    label.hidden=!toggle.checked
    invite.href='https://wa.me/?text='+encodeURIComponent('🇪🇨 ¡Te reto, mi pana! ¿Puedes superar mis '+points+' puntos en EcuaTrivia 593? '+href())
  }
  function remember(){
    if(!pending || !toggle.checked) return
    try {
      const box=stored()
      const previous=box.sent.find(e=>e.link===pending.link)
      const entry={...pending,label:label.value.trim().slice(0,24),read:previous?.read||[],seen:previous?.seen||[]}
      box.sent=[entry,...box.sent.filter(e=>e.link!==entry.link)].slice(0,duelLimit)
      persist(box)
    } catch {
      pending=null
      options.hidden=true
      update()
      $('shared').textContent='Sin almacenamiento. Se comparte un reto sin avisos.'
    }
  }
  invite.onclick=remember
  copy.onclick=async()=>{
    remember()
    const link=href()
    try {
      await navigator.clipboard.writeText(link)
      $('shared').textContent='¡Enlace copiado! Envíalo a tu pana.'
    } catch { $('shared').textContent=link }
  }
  toggle.onchange=update
  update()
  if(!available) return
  const key=roundId()
  writeCode(key).then(link=>{
    if(invite.onclick!==remember) return
    stored()
    pending={key,link,points,created:Date.now()}
    options.hidden=false
    update()
  }).catch(()=>{})
}

let currentDelivery
export function deliverResult(ticket,points,correct) {
  const status=$('duelDelivery')
  const retry=$('retryDuel')
  status.hidden=!ticket
  retry.hidden=true
  currentDelivery=ticket
  if(!ticket) return
  async function send(){
    status.textContent='Enviando el resultado a tu pana…'
    retry.hidden=true
    try {
      const res=await post('',{...ticket,points,correct})
      if(currentDelivery!==ticket) return
      if(res.status===410 || res.status===429) {
        status.textContent='Se cerró el buzón de este reto. Puedes compartir el resultado manualmente.'
        return
      }
      if(!res.ok && res.status!==409) throw Error()
      status.textContent=res.ok?'¡Listo! Tu resultado ya está en la campana de tu pana.':'Tu pana ya recibió tu primer resultado.'
      try {
        const box=stored()
        box.replied=[{...ticket,done:true},...box.replied.filter(e=>e.link!==ticket.link)].slice(0,duelLimit)
        persist(box)
      } catch { /* La entrega ya se confirmó. */ }
    } catch {
      if(currentDelivery!==ticket) return
      status.textContent='No se pudo confirmar el aviso. Reintenta sin duplicar tu resultado.'
      retry.hidden=false
    }
  }
  retry.onclick=send
  send()
}

export function duelInbox(refresh,announce) {
  let rows=[],checking=false
  const entries=$('duelInbox')
  function display(){
    const unread=rows.filter(r=>!r.read).length
    $('duelSection').hidden=!rows.length
    $('readDuels').hidden=!unread
    $('duelNews').hidden=$('duelToast').hidden=!unread
    if (unread) $('duelToast').textContent=unread===1?'¡Tu pana terminó el reto! Ver resultado':'Tienes '+unread+' resultados nuevos · Ver duelos'
    entries.replaceChildren(...rows.map(item=>{
      const li=document.createElement('li')
      li.classList.toggle('unread',!item.read)
      const head=document.createElement('strong')
      head.textContent=(item.read?'':'● ')+item.title
      const detail=document.createElement('span')
      detail.className='matchScore'
      for (const [name,value] of [['Tú',item.own],['Tu pana',item.points]]) {
        const side=document.createElement('span')
        const score=document.createElement('b')
        score.textContent=number(value)+' pts'
        side.append(name,score)
        detail.append(side)
      }
      const hits=document.createElement('span')
      hits.textContent='Tu pana · '+item.correct+'/10 aciertos'
      const date=document.createElement('small')
      date.textContent=(item.label||'Reto '+item.link.slice(0,4).toUpperCase())+' · '+
        new Date(item.finished).toLocaleString('es-EC',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
      li.append(head,detail,hits,date)
      return li
    }))
    return unread
  }
  function markRead(){
    try {
      const box=stored()
      for(const row of rows){
        const sent=box.sent.find(e=>e.link===row.link)
        if(sent && !sent.read.includes(row.receipt)) sent.read.push(row.receipt)
      }
      persist(box)
      for(const row of rows) row.read=true
      display()
      refresh()
    } catch { $('duelSync').textContent='No se pudo guardar la lectura en el dispositivo.' }
  }
  async function check(){
    if(!available || checking || document.hidden || !$('game').hidden) return
    checking=true
    try {
      let sent
      try { ({sent}=stored()) } catch { return }
      if(!sent.length) {
        rows=[]
        display()
        refresh()
        return
      }
      const res=await post('/avisos',{keys:sent.map(e=>e.key)})
      if(!res.ok) throw Error()
      const {results}=await res.json()
      const latest=stored()
      const current=latest.sent
      let fresh=0
      rows=results.flatMap(row=>{
        const item=current.find(e=>e.link===row.link)
        if(!item) return []
        item.seen ||= []
        if (!item.seen.includes(row.receipt)) {
          item.seen.push(row.receipt)
          fresh++
        }
        const title=item.points>row.points?'¡Ganaste el duelo!':item.points===row.points?'¡Empate!':'¡Tu pana ganó!'
        return [{...row,title,own:item.points,label:item.label,read:item.read.includes(row.receipt)}]
      })
      if (fresh) {
        persist(latest)
        announce(fresh)
      }
      $('duelSync').textContent=''
      display()
      refresh()
    } catch {
      $('duelSync').textContent='No se pudieron consultar tus duelos. Vuelve a abrir la campana para reintentar.'
    } finally {checking=false}
  }
  $('readDuels').onclick=markRead
  $('duelNews').onclick=$('duelToast').onclick=()=>$('bell').click()
  if(available){
    setInterval(check,30000)
    document.addEventListener('visibilitychange',check)
    window.addEventListener('online',check)
    window.addEventListener('storage',e=>{ if(e.key===storeKey) check() })
  }
  return {check,count:()=>rows.filter(r=>!r.read).length,hasResults:()=>rows.length>0}
}
