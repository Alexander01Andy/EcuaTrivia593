import { categoryWheel } from './desafios.js'
import { prepareInvitation, inviteDetails, deliverResult } from './duelos.js'
import { paths } from '../data/mapa.js'
import { places } from './partida.js?v=14'
import { illustration } from './galeria.js?v=12'
import { leagueTables } from './ligas.js?v=14'
import { today, prizes, missions, spin, unlock, prizeName } from './premios.js'
import { duelHash, parseDuel } from './modalidades.js?v=14'

const $ = id => document.getElementById(id)
const cards = [
  ['wheel','Ruleta diaria','Giro gratis'],
  ['chests','Misiones','3 cofres'],
  ['invite','Reta a tu pana','Duelo por enlace'],
  ['tour','Recorre Ecuador','24 provincias'],
  ['tri','La Tri','Fútbol y afición'],
  ['culture','Modo ñaño','¿Eres de ley?'],
  ['provincias','Provincias','Batalla nacional'],
  ['migrantes','Orgullo migrante','Por país'],
  ['fama','Salón de la Fama','Los 10 mejores']
]
const covers = {survival:{sheet:'fauna',cell:3},roulette:{sheet:'escenas',cell:35},visual:{sheet:'fauna',cell:0},study:{sheet:'memoria',cell:26}}
const specials = {
  survival:['El último en pie','Tienes tres vidas. Cada fallo o respuesta fuera de tiempo te cuesta una. El reloj se acelera cada diez preguntas. Comodines gratis y récord personal, sin premios ni puntos para la Copa.','¡Voy con todo!'],
  visual:['Ojo de águila','Mira la ilustración y elige una respuesta en 20 segundos. Toca la lupa para ampliar o abre la pista escrita. ¡Suma puntos para tu región!','¡Adivinar!'],
  study:['Sin apuro','Practica 10 preguntas a tu ritmo, con comodines gratis. Repasa las respuestas al final. No se reparten premios ni se envían puntos a la Copa.','Practicar'],
  invite:['Reta a tu pana','Juega una partida y envía el enlace del resultado. Tu pana verá las mismas preguntas en el mismo orden y podrá comparar los puntos contigo.','¡Jugar ahora!'],
  tri:['La Tri','Del primer Mundial a los sabores de la tribuna. Pon a prueba tu pasión por la camiseta en 10 preguntas.','¡Vamos, Ecuador!'],
  culture:['¿Qué tan ecuatoriano eres?','¿Te sabes los dichos, las fiestas y los sabores de nuestra tierra? Demuéstralo con una partida de 10 preguntas.','¡De ley!']
}
const landmarks = [
  'Catedral Nueva de Cuenca','Salinas de Guaranda','Ingapirca','Cementerio de Tulcán',
  'Nevado Chimborazo','Laguna del Quilotoa','Isla Jambelí','Playa de Atacames',
  'Isla Bartolomé','Malecón 2000','Laguna de Cuicocha','Vilcabamba',
  'Humedal Abras de Mantequilla','Playa de Los Frailes','Cueva de los Tayos','Cavernas de Jumandy',
  'Parque Nacional Yasuní','Mirador de Mera','Mitad del Mundo','La Chocolatera',
  'Bosque Protector La Perla','Laguna Grande de Cuyabeno','Pailón del Diablo','Río Bombuscaro'
]
function art(node,index) {
  node.style.setProperty('--x', index%3*50+'%')
  node.style.setProperty('--y', ['0%','46%','100%'][Math.floor(index/3)])
}
function prizeWheel(player,save,playSound) {
  const wheel = $('wheel')
  const p = player.adventure
  let spinning = false
  prizes.forEach((value,i)=>{
    const label=document.createElement('span')
    label.style.transform='rotate('+i*45+'deg)'
    label.textContent=value==='hint'?'50/50':value==='secondTry'?'2 intentos':value
    wheel.append(label)
  })
  function render() {
    if (spinning) return
    $('spin').disabled=p.spin!==null
    $('spin').textContent=p.spin===null?'¡Girar gratis!':'Giro utilizado'
    wheel.style.transition='none'
    wheel.style.transform='rotate('+(-45*p.spin)+'deg)'
    $('spinResult').textContent=p.spin===null?'Gana monedas o comodines.':'¡Ganaste '+prizeName(prizes[p.spin])+'!'
  }
  $('spin').onclick=()=>{
    if (spinning) return
    const reward=spin(player)
    if (reward===null) return render()
    spinning=true
    $('spin').disabled=true
    $('spinResult').textContent='¡Suerte, mi pana!'
    save()
    playSound(392,523,659)
    const duration=matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 2950
    wheel.style.transition='transform '+duration+'ms cubic-bezier(.15,.55,.12,1)'
    wheel.style.transform='rotate('+(1800-45*p.spin)+'deg)'
    setTimeout(()=>{
      spinning=false
      render()
      if ($('wheelDialog').open) playSound(784,988,1175)
    },duration)
  }
  return ()=>{
    render()
    if (!$('wheelDialog').open) $('wheelDialog').showModal()
  }
}

function travel(player,start) {
  const select=$('provinceTrip')
  const provinces=places.slice(0,24)
  const stamps=player.adventure.stamps
  const regions=provinces.map((name,i)=>{
    select.add(new Option(name,i))
    const path=document.createElementNS('http://www.w3.org/2000/svg','path')
    path.setAttribute('d',paths[name])
    path.onclick=()=>{
      select.value=i
      show()
    }
    $('map').append(path)
    return path
  })
  function show() {
    const index=Number(select.value)
    regions.forEach((region,i)=>{
      region.classList.toggle('earned',stamps.includes(i))
      region.classList.toggle('destination',i===index)
      select.options[i].textContent=(stamps.includes(i)?'✓ ':'')+provinces[i]
    })
    $('stampCount').textContent=stamps.length+' / 24 sellos · '+(stamps.includes(index)?'¡Destino conquistado!':'Por descubrir')
    $('landmark').classList.toggle('locked',!stamps.includes(index))
    $('landmark').replaceChildren(illustration({sheet:'viajes',cell:index}),
      stamps.includes(index)?landmarks[index]:'Gana el sello para revelar el lugar turístico.')
  }
  select.onchange=show
  $('visit').onclick=()=>{
    $('tourDialog').close()
    start(undefined,null,'tour',Number(select.value))
  }
  return ()=>{
    const next=provinces.findIndex((_,i)=>!stamps.includes(i))
    select.value=Math.max(0,next)
    show()
    $('tourDialog').showModal()
  }
}

export function adventures({player,updateProfile,start,playSound}) {
  const p=player.adventure
  const leagues=leagueTables(player)
  const openTour=travel(player,start)
  const openWheel=prizeWheel(player,()=>{updateProfile();render()},playSound)
  art($('chestArt'),1)
  function showMissions() {
    $('streakTitle').textContent=$('streak').textContent
    $('missions').replaceChildren(...missions(p).map(({title,value,goal,done,opened},i)=>{
      const row=document.createElement('div')
      const progress=document.createElement('progress')
      progress.max=goal
      progress.value=value
      progress.setAttribute('aria-label',title)
      const action=document.createElement('button')
      action.disabled=opened || !done
      action.textContent=opened?'✓ Abierto':done?'Abrir':value+' / '+goal
      action.onclick=()=>{
        const reward=unlock(player,i)
        if(reward!==null){
          updateProfile()
          playSound(523,659,784,1047)
          $('chestResult').textContent='¡Ganaste '+prizeName(reward)+'!'
        }
        render()
        showMissions()
      }
      row.append(title,action,progress)
      return row
    }))
  }
  function special(kind,duel) {
    const [title,description,cta]=duel ? ['¡Te retaron!', 'Supera los '+duel.target+
      ' puntos de tu pana con las mismas preguntas. Duelo amistoso con comodines gratis, sin premios ni puntos para la Copa.', 'Aceptar duelo'] : specials[kind]
    const cover=covers[kind]
    $('modeArt').replaceChildren()
    if (cover) $('modeArt').append(illustration(cover))
    else art($('modeArt'),duel?2:cards.findIndex(([id])=>id===kind))
    $('modeTitle').textContent=title
    $('modeDescription').textContent=description
    $('modePlay').textContent=duel?.ticket?'Jugar y avisar':cta
    $('duelConsent').hidden=!(duel?.ticket || duel?.note)
    $('duelConsent').textContent=duel?.note || 'Si eliges avisar, al terminar se enviarán tus puntos y aciertos con códigos del duelo. Tu alias queda en este dispositivo.'
    $('playPrivately').hidden=!duel?.ticket
    $('playPrivately').onclick=()=>{
      $('modeDialog').close()
      start(undefined,null,kind,null,{...duel,ticket:null})
    }
    $('modePlay').onclick=()=>{
      $('modeDialog').close()
      start(undefined,null,kind==='invite'?'':kind,null,duel)
    }
    $('modeDialog').showModal()
  }
  const openWheelEC=categoryWheel(start,playSound)
  for (const [kind,cover] of Object.entries(covers)) {
    $(kind).prepend(illustration(cover))
    $(kind).onclick=kind==='roulette'?openWheelEC:()=>special(kind)
  }
  cards.forEach(([kind,name,info],i)=>{
    const button=document.createElement('button')
    button.id='tile-'+kind
    button.disabled=true
    button.setAttribute('aria-haspopup','dialog')
    art(button,i)
    const heading=document.createElement('b')
    heading.textContent=name
    const caption=document.createElement('small')
    caption.textContent=info
    button.append(heading,caption)
    button.onclick=()=>{
      render()
      if (kind==='wheel') return openWheel()
      if (kind==='tour') return openTour()
      if (kind==='chests') {
        $('chestResult').textContent=''
        showMissions()
        return $('chests').showModal()
      }
      if (specials[kind]) return special(kind)
      art($('leagueArt'),i)
      leagues(kind)
    }
    $('tiles').append(button)
  })
  function render() {
    const previousDay=p.day
    today(p)
    $('streak').textContent='Racha · '+p.streak+(p.streak===1?' día':' días')
    const count=missions(p).filter(m=>m.done&&!m.opened).length
    $('tile-chests').lastChild.textContent=count?count+(count===1?' cofre listo':' cofres listos'):'3 cofres diarios'
    $('tile-chests').classList.toggle('claim',count>0)
    $('tile-wheel').lastChild.textContent=p.spin===null?'Giro gratis':'Hasta mañana'
    $('tile-wheel').classList.toggle('claim',p.spin===null)
    $('tile-tour').lastChild.textContent=p.stamps.length+' / 24 sellos'
    if(previousDay!==p.day && $('chests').open) {
      $('chestResult').textContent=''
      showMissions()
    }
    if(previousDay!==p.day && $('wheelDialog').open) openWheel()
  }
  function ready(bank) {
    for(const button of [...$('tiles').children, ...$('playStyles').children]) button.disabled=false
    function invitation() {
      if (!$('game').hidden) return
      if (location.hash==='#roulette') return openWheelEC()
      if (['#visual','#study','#survival'].includes(location.hash)) return special(location.hash.slice(1))
      if (!location.hash.startsWith('#pana=')) return
      const {game,ticket,note}=inviteDetails(location.hash)
      const duel=parseDuel(game,bank)
      if (duel) Object.assign(duel,{ticket,note})
      if (duel) special('duel',duel)
      else {
        $('warning').textContent='El enlace del duelo está incompleto. Pide a tu pana que lo comparta otra vez.'
        $('warning').hidden=false
      }
    }
    window.addEventListener('hashchange',invitation)
    invitation()
  }
  function result(finished,points,practice,stamped) {
    $('duelActions').hidden=finished.kind==='study' || finished.survival
    if (!$('duelActions').hidden) {
      const link=new URL(location.pathname,location.origin)
      link.hash=duelHash(finished.queue,points)
      prepareInvitation(link,points)
    }
    deliverResult(finished.ticket,points,finished.correct)
    const rewards=[]
    if (!practice) {
      if (finished.kind==='tour') {
        const name=places[finished.provinceIndex]
        rewards.push(stamped?'¡Nuevo sello de '+name+'! Descubriste '+landmarks[finished.provinceIndex]+'.':p.stamps.includes(finished.provinceIndex)?
          'Ya tienes el sello de '+name:'Consigue 5 aciertos para ganar el sello de '+name)
      }
      const chestCount=missions(p).filter(m=>m.done&&!m.opened).length
      if(chestCount) rewards.push(chestCount+(chestCount===1?' cofre listo':' cofres listos')+' en Misiones')
    }
    $('missionResult').textContent=rewards.join(' · ')
    $('missionResult').hidden=!rewards.length
  }
  return {render,ready,result}
}
