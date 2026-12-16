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
      player.voice=$('voice').checked
    },
    fields(region){
      if (!player.leagues || !player.contribute) return {}
      if (region==='Exterior' && !countries.includes(player.country)) return {}
      return {team:region==='Exterior'?player.country:player.province,pana:player.pana}
    }
  }
}

export function leagueTables(player) {
  let selected='provincias',period='week',data,seq=0
  function render() {
    const board=$('leagueRows')
    const rows=data.rows.filter(row=>row.kind===selected && row.period===data[period])
    board.replaceChildren()
    const own=selected==='fama'?player.pana:selected==='provincias'?player.province:player.country
    $('leaguePeriod').textContent=period==='week'?'Semana del '+data.week:'Mes '+data.month
    $('leagueState').textContent=rows.length ? (selected==='fama'?'Diez primeros puestos por puntos acumulados.':'Puntos de las partidas compartidas.') : 'Aún no hay partidas en este periodo.'
    for(const {member,points,position} of rows){
      const row=document.createElement('li')
      const score=document.createElement('b')
      score.textContent=number(points)+' pts'
      const name=selected==='fama'?'Pana '+member.toUpperCase():selected==='migrantes'?countryName(member):member
      row.append(position+'. '+name,score)
      if(member===own && player.leagues) row.classList.add('own')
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
