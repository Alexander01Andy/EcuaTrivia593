import { calendar } from './copa.js'
import { places } from './partida.js?v=14'
import { leagueStandings } from './ligas.js?v=14'
import { endpoint } from './marcador.js'
import { number, shared } from './torneo.js?v=6'

const $ = id => document.getElementById(id)
const tiers = [
  {name:'Bronce', points:500},
  {name:'Plata', points:1500},
  {name:'Oro', points:3000}
]
const storageKey = 'ecua593.batalla'
const teams = [...places.slice(0,24), 'Exterior']
const tier = points => tiers.filter(t => points >= t.points).length
const teamOf = player => player.province === places[24] ? 'Exterior' : player.province

// Una marca personal por equipo y semana. La tabla nacional solo usa datos del servidor.
export function recordBattle(records, team, points, week) {
  const index = records.findIndex(r=>r.week===week && r.team===team)
  const before = index < 0 ? 0 : records[index].points
  const result = {team,week,points:before+points}
  if (index >= 0) records[index] = result
  else records.unshift(result)
  return {...result, promoted:tier(before)<tier(result.points)}
}

export function nationalGoal(rows,team) {
  const own = rows.find(row=>row.member===team)
  if (!own) return 'Tu equipo aún no figura en la tabla de esta semana.'
  const higher = rows.filter(row=>row.points>own.points).at(-1)
  const place = 'Puesto '+own.position+' · '+number(own.points)+' pts'
  if (!higher) return place+' · '+(rows[1]?.position===1?'¡Empate en la cima!':'¡Van primeros!')
  return place+' · Faltan '+number(higher.points-own.points)+' pts para alcanzar a '+higher.member+'.'
}

function readBattles() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))
    return saved.filter(r=>teams.includes(r?.team) && /^\d{4}-\d{2}-\d{2}$/.test(r.week) &&
      Number.isSafeInteger(r.points) && r.points>=0)
  } catch { return [] }
}

function medal(level) {
  const node=document.createElement('span')
  node.className='medal m'+level
  node.setAttribute('aria-hidden','true')
  node.textContent='★'
  return node
}

export function battle(player,start,sound) {
  let records=readBattles(), saved=true, request=0
  const dialog=$('battleDialog')
  function current() {
    const {week}=calendar()
    const team=teamOf(player)
    return records.find(r=>r.week===week && r.team===team)?.points ?? 0
  }
  const competing=()=>shared && player.contribute && player.leagues && (teamOf(player)!=='Exterior' || Boolean(player.country))
  function home() {
    const points=current()
    const badge=tiers[tier(points)-1]
    $('battleSubtitle').textContent=player.regionChosen ?
      teamOf(player)+' · '+(badge?badge.name+' · ':'')+number(points)+' pts personales' :
      '24 provincias y el Exterior'
  }
  async function standings(team) {
    const id=++request
    const text=$('battleTable')
    text.textContent='Consultando el puesto de tu equipo…'
    try {
      const response=await fetch(new URL('/ligas',endpoint),{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(8000)})
      if(!response.ok) throw Error()
      const data=await response.json()
      if(id===request) text.textContent=nationalGoal(leagueStandings(data,'week','provincias'),team)
    } catch {
      if(id===request) text.textContent='No hay conexión con la tabla. Puedes jugar por tus medallas.'
    }
  }
  function open() {
    const team=teamOf(player)
    const points=current()
    const selected=player.regionChosen
    const next=tiers[tier(points)]
    $('battleTeam').textContent=selected?team:'Elige tu equipo'
    $('battleTeam').onclick=()=>$('profile').click()
    $('battlePoints').hidden=$('battleProgress').hidden=!selected
    $('battlePlay').hidden=!selected
    $('battlePoints').textContent=number(points)+' pts personales esta semana'
    $('battleProgress').value=Math.min(3000,points)
    $('battleGoal').textContent=!selected?'Suma puntos en la Batalla para ganar una medalla esta semana.':next?'Te faltan '+number(next.points-points)+' pts para '+next.name+'.':'¡Llegaste a Oro! Es tu mayor medalla semanal.'
    $('medalSteps').replaceChildren(...tiers.map(({name,points:goal},i)=>{
      const step=document.createElement('span')
      const label=document.createElement('small')
      label.textContent=number(goal)+' pts'
      step.classList.toggle('locked',points<goal)
      step.setAttribute('aria-label',name+(points<goal?' pendiente':' conseguida')+', '+goal+' puntos')
      step.append(medal(i+1),name,label)
      return step
    }))
    $('battleTable').hidden=!selected || !shared
    if(selected && shared) standings(team)
    $('battleStatus').textContent=(!saved?'Solo se conserva el progreso durante esta sesión. ':'')+
      (competing()?'Participas en la liga nacional. La tabla suma los puntos de todos los jugadores de tu equipo.':
       shared?'Juegas por medallas personales. Para sumar al equipo, activa la Copa y las ligas en tu perfil.':
       'Juegas por medallas en este dispositivo.')
    $('battleRanking').hidden=!shared
    const won=records.filter(r=>tier(r.points)>0).sort((a,b)=>b.week.localeCompare(a.week))
    $('cabinetLabel').textContent='Mis medallas · '+won.length
    $('cabinetList').replaceChildren(...won.map(r=>{
      const li=document.createElement('li')
      const level=tier(r.points)
      const info=document.createElement('span')
      const date=document.createElement('small')
      date.textContent='Semana del '+r.week.split('-').reverse().join('/')+' · '+number(r.points)+' pts'
      info.append(tiers[level-1].name+' · '+r.team,date)
      li.append(medal(level),info)
      return li
    }))
    if(!won.length) $('cabinetList').textContent='Consigue 500 puntos para ganar tu primera medalla.'
    if(!dialog.open) dialog.showModal()
  }
  window.addEventListener('storage',event=>{
    if (event.key!==storageKey) return
    records=readBattles()
    home()
    if (dialog.open) open()
  })
  $('editor').addEventListener('close',()=>{ if(dialog.open) open() })
  $('battle').onclick=open
  $('battleRanking').onclick=()=>$('tile-provincias').click()
  $('battlePlay').onclick=()=>{
    if(!player.regionChosen) return
    dialog.close()
    start(undefined,null,'battle')
  }
  $('battleResult').onclick=open
  function finish(round,score) {
    const reward=$('battleResult')
    reward.hidden=round.kind!=='battle'
    if (reward.hidden) return
    if(saved) records=readBattles()
    const result=recordBattle(records,teamOf(player),score,calendar().week)
    try { localStorage.setItem(storageKey,JSON.stringify(records)) } catch { saved=false }
    const level=tier(result.points)
    const title=document.createElement('span')
    const info=document.createElement('small')
    info.textContent=number(result.points)+' pts personales esta semana · Ver medallas ›'
    title.append((result.promoted?'¡Subiste a '+tiers[level-1].name+'! · ':'')+result.team,info)
    reward.replaceChildren(title)
    if(level) reward.prepend(medal(level))
    reward.classList.toggle('promoted',result.promoted)
    home()
    if(result.promoted) sound(784,988,1175,1568)
  }
  return {open,home,finish,team:()=>teamOf(player)}
}
