import { countries } from './paises.js'
import { endpoint } from './marcador.js'
import { shared,number } from './torneo.js?v=6'
import { roundId } from './reto.js'

const $=id=>document.getElementById(id)
const labels=Intl.DisplayNames && new Intl.DisplayNames(['es-EC'],{type:'region'})
const countryName=code=>labels?.of(code) || code
const titles={provincias:'Batalla de provincias',migrantes:'Orgullo migrante',fama:'Salón de la Fama'}
export function leagueProfile(player) {
  if (!player.pana) player.pana=roundId().slice(0,10)
  const country=$('country')
  for(const code of [...countries].sort((a,b)=>countryName(a).localeCompare(countryName(b),'es'))) {
    country.add(new Option(countryName(code),code))
  }
  function visibility() {
    const visible=shared && $('contribute').checked
    $('leagueConsent').hidden=!visible
    $('countryField').hidden=!(visible && $('leagues').checked && $('location').value==='Ecuatorianos en el extranjero')
    country.required=!$('countryField').hidden
    country.disabled=!country.required
  }
  $('contribute').onchange=$('leagues').onchange=visibility
  $('location').addEventListener('change',visibility)
  return {
    open(){
      $('leagues').checked=player.leagues
      country.value=player.country
      visibility()
    },
    save(){
      player.leagues=player.contribute && $('leagues').checked
      player.country=country.value
    },
    fields(region){
      if (!player.leagues || !player.contribute) return {}
      if (region==='Exterior' && !countries.includes(player.country)) return {}
      return {team:region==='Exterior'?player.country:player.province,pana:player.pana}
    }
  }
}

// El exterior compite como un solo equipo aquí y por país en Orgullo migrante.
export function leagueStandings(data,period,kind) {
  const current=data.rows.filter(row=>row.period===data[period])
  const entries=current.filter(row=>row.kind===kind)
  if (kind!=='provincias') return entries
  const visitors=current.filter(row=>row.kind==='migrantes')
  if (visitors.length) entries.push({member:'Exterior',points:visitors.reduce((n,r)=>n+r.points,0)})
  entries.sort((a,b)=>b.points-a.points || a.member.localeCompare(b.member,'es'))
  let position=0
  return entries.map((entry,i)=>{
    if (!i || entry.points!==entries[i-1].points) position=i+1
    return {...entry,position}
  })
}

function movement(member,place,period,key) {
  const storage='ecua593.puesto.'+key
  try {
    const last=JSON.parse(localStorage.getItem(storage))
    localStorage.setItem(storage,JSON.stringify({member,period,place}))
    if(last?.member===member && last.period===period && last.place!==place) {
      const diff=last.place-place
      return (diff>0?'Subiste ':'Bajaste ')+Math.abs(diff)+(Math.abs(diff)===1?' puesto':' puestos')+' desde tu última visita.'
    }
  } catch { /* La tabla también funciona sin almacenamiento. */ }
  return 'Tu equipo está en el puesto '+place+'.'
}

export function leagueTables(player) {
  let selected='provincias',period='week',data,seq=0
  function render() {
    const board=$('leagueRows')
    const rows=leagueStandings(data,period,selected)
    $('leagueMove').hidden=true
    board.replaceChildren()
    const own=selected==='fama'?player.pana:selected==='provincias'?(player.province==='Ecuatorianos en el extranjero'?'Exterior':player.province):player.country
    $('leaguePeriod').textContent=period==='week'?'Semana del '+data.week:'Mes '+data.month
    $('leagueState').textContent=rows.length ? (selected==='fama'?'Diez primeros puestos por puntos acumulados.':selected==='provincias'?'Las 24 provincias y el Exterior compiten por puntos. Solo se muestran equipos con partidas.':'Puntos de las partidas compartidas.') : 'Aún no hay partidas en este periodo.'
    for(const {member,points,position} of rows){
      const row=document.createElement('li')
      const score=document.createElement('b')
      score.textContent=number(points)+' pts'
      const name=selected==='fama'?'Pana '+member.toUpperCase():selected==='migrantes'?countryName(member):member
      const prefix=['','🥇','🥈','🥉'][position]
      if(prefix) row.classList.add('podiumTeam')
      row.append((prefix?prefix+' ':position+'. ')+name,score)
      if(member===own && player.leagues) {
        row.classList.add('own')
        if (selected!=='fama') {
          $('leagueMove').textContent=movement(member,position,data[period],selected+'.'+period)
          $('leagueMove').hidden=false
        }
      }
      board.append(row)
    }
  }
  for(const tab of $('leagueTabs').children) tab.onclick=()=>{
    period=tab.dataset.periodKey
    for(const other of $('leagueTabs').children) other.setAttribute('aria-pressed',other===tab)
    if(data) render()
  }
  $('joinLeague').onclick=()=>{
    $('leaguesDialog').close()
    $('profile').click()
  }
  return async kind=>{
    const current=++seq
    selected=kind
    data=null
    $('leagueTitle').textContent=titles[kind]
    $('leaguePeriod').textContent=''
    $('leagueMove').hidden=true
    $('leagueRows').replaceChildren()
    $('leagueState').textContent=shared?'Cargando resultados…':'Ligas disponibles en la versión publicada.'
    $('leagueCode').textContent=player.leagues?'Tu código · Pana '+player.pana.toUpperCase():
      'En tu perfil, activa la Copa y las ligas para participar en la clasificación.'
    $('joinLeague').hidden=!shared
    $('leaguesDialog').showModal()
    if(!shared) return
    try {
      const response=await fetch(new URL('/ligas',endpoint),{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(8000)})
      if(!response.ok) throw Error()
      const result=await response.json()
      if(current!==seq) return
      data=result
      render()
    } catch {
      if(current===seq) $('leagueState').textContent='Sin conexión. Vuelve a abrir la tabla para actualizarla.'
    }
  }
}
