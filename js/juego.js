import { battle } from './batalla.js?v=15'
import { challengeBar, survivalTime } from './desafios.js'
import { soundboard, celebrate } from './efectos.js?v=14'
import { historyOfGames } from './sorteo.js'
import { ranks, rankFor, reaction } from './rangos.js?v=14'
import { lifelines } from './comodines.js?v=12'
import { facebookProfile } from './facebook.js'
import { alertsFor } from './avisos.js?v=13'
import { adventures } from './aventuras.js?v=14'
import { modeNames, themed } from './modalidades.js?v=14'
import { completeGame } from './premios.js'
import { leagueProfile } from './ligas.js?v=14'
import { illustration, showPicture, enlarge, review } from './galeria.js?v=12'
import { tournament, number, shared } from './torneo.js?v=6'
import { calendar, cupPoints } from './copa.js'
import { record, regionOf, rollWeek } from './regiones.js'
import { challenge, finishChallenge, roundId } from './reto.js'
import { shareResult, playerOpinion } from './compartir.js?v=15'
import { categories, places, prepareBank, shuffle, newRound, dailyRound, readProfile } from './partida.js?v=14'

const $ = id => document.getElementById(id)
const storageKey = 'ecua593'
const duration = 20
const history = historyOfGames()
const level = () => Math.floor(player.xp / 1000) + 1
const player = loadProfile()
const effects = soundboard(player)
const playSound = effects.chime
let bank, round, clock

function loadProfile() {
  try {
    return readProfile(JSON.parse(localStorage.getItem(storageKey)))
  } catch {
    return readProfile()
  }
}

function updateProfile() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(player))
  } catch {
    $('warning').hidden = false
    $('warning').textContent = 'Este navegador no permite guardar el progreso. Puedes jugar durante esta sesión.'
  }
  $('alias').textContent = player.alias || 'Explorador593'
  $('province').textContent = player.province
  drawAvatar($('portrait'),player.avatar)
  $('coins').textContent = player.coins
  $('wallet').setAttribute('aria-label', player.coins + ' monedas. Ver recompensas')
  $('sound').setAttribute('aria-pressed', player.sound)
  $('sound').querySelector('use').setAttribute('href', player.sound ? '#volume' : '#mute')
  $('music').setAttribute('aria-pressed', player.music)
  $('music').title = player.music ? 'Pausar música' : 'Activar música'
  $('level').textContent = 'Nivel ' + level()
  const rank = rankFor(level())
  $('rank').textContent = rank.title
  $('ranksButton').setAttribute('aria-label', rank.title + '. Ver rangos de jugador')
  $('xp').textContent = player.xp % 1000 + ' / 1000 XP'
  $('progress').value = player.xp % 1000
  $('best').textContent = player.best + '/10'
  $('played').textContent = player.played
  provinceBattle.home()
  $('personalBest').textContent = player.survivalBest ? 'Récord · ' + player.survivalBest + ' aciertos' : 'Tres vidas'
}

const theme = $('theme')
theme.volume = 0.26

async function startMusic() {
  if (!player.music || document.hidden || !theme.paused) return
  try {
    await theme.play()
  } catch (error) {
    if (error.name === 'AbortError' || document.hidden || !player.music) return
    player.music = false
    updateProfile()
    $('music').title = 'No se pudo reproducir la música. Toca para reintentar.'
  }
}

$('music').onclick = () => {
  player.music = !player.music
  updateProfile()
  if (player.music) startMusic()
  else theme.pause()
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { theme.pause(); effects.stop() }
  else if (navigator.userActivation?.hasBeenActive) startMusic()
})

function avatarPosition(index) {
  return (index % 3) * 50 + '% ' + Math.floor(index / 3) * 50 + '%'
}

function drawAvatar(node,index) {
  node.dataset.face=String(index)
  node.style.backgroundPosition=index<9 ? avatarPosition(index) : ''
}

function artPosition(element, index) {
  element.style.backgroundPosition = (index % 4) * 100 / 3 + '% ' + Math.floor(index / 4) * 100 + '%'
}

const cup = tournament(player)
const league = leagueProfile(player)
const provinceBattle = battle(player,start,playSound)
facebookProfile()
playerOpinion()
const notices = alertsFor(player)
const adventure = adventures({player,updateProfile,start,playSound})
for (const name of ['wheelDialog','chests']) $(name).addEventListener('close',notices.render)
const aids = lifelines({current: () => round, player, updateProfile, tick, playSound, shuffle})
$('aidHelp').onclick = () => openDialog('aidInfo')

function refreshHome() {
  provinceBattle.home()
  adventure.render()
  notices.render()
  const today = challenge()
  const minutes = Math.ceil((Date.parse(today.day + 'T00:00:00-05:00') + 86400000 - Date.now()) / 60000)
  $('untilReset').textContent = 'Se renueva en ' + Math.floor(minutes / 60) + ' h ' + minutes % 60 + ' min'
  $('dailyInfo').textContent = today.complete ? '¡Reto completado! ' + number(today.points) + ' pts' : 'Las mismas 10 preguntas para todos'
  $('dailyLabel').textContent = today.complete ? 'Practicar' : 'Jugar el reto'
  $('daily').classList.toggle('finished', today.complete)
  cup.render()
  cup.sync()
}

function previewRegion() {
  $('regionPreview').textContent = 'Representas a ' + regionOf($('location').value)
}
$('location').onchange = previewRegion
places.forEach(place => $('location').add(new Option(place, place)))
const avatars = ['Explorador', 'Andina', 'Cóndor', 'Futbolista', 'Jugadora', 'Alpaca', 'Iguana', 'Oso de anteojos', 'Tucán']
const exclusive=['Jaguar','Delfín rosado','Cóndor 593']
const price=index=>index<9 || player.unlocked.includes(index) ? 0 : [75,100,150][index-9]
function avatarQuote() {
  const index=Number($('settings').elements.avatar.value)
  const amount=price(index)
  $('costNote').textContent=amount ? (player.coins<amount?'Te faltan '+(amount-player.coins)+' monedas. Elige otro avatar.':
    'Al guardar usarás '+amount+' de tus '+player.coins+' monedas del juego.'):'Saldo · '+player.coins+' monedas del juego'
  $('settings').querySelector('.gold').disabled=player.coins<amount
}
;[...avatars,...exclusive].forEach((name, index) => {
  const radio = document.createElement('input')
  radio.type = 'radio'
  radio.name = 'avatar'
  radio.value = index
  radio.setAttribute('aria-label', name)
  const option = document.createElement('label')
  const face = document.createElement('span')
  face.className = 'avatar'
  drawAvatar(face,index)
  radio.onchange=avatarQuote
  option.append(radio, face)
  if (index>=9) {
    const tag=document.createElement('small')
    option.append(name,tag)
    $('exclusive').append(option)
  } else $('avatars').append(option)
})

$('chooseRegion').onclick = $('profile').onclick = () => {
  $('nickname').value = player.alias
  $('location').value = player.province
  $('contribute').checked = player.contribute
  league.open()
  previewRegion()
  $('settings').querySelectorAll('input[name=avatar]')[player.avatar].checked = true
  $('collection').open=player.avatar>=9
  for (const [i,tag] of $('exclusive').querySelectorAll('small').entries()) tag.textContent=price(i+9)?price(i+9)+' monedas':'Tuyo'
  avatarQuote()
  $('editor').showModal()
}
$('settings').onsubmit = event => {
  event.preventDefault()
  const index=Number(new FormData(event.target).get('avatar'))
  const cost=price(index)
  if (cost>player.coins) return
  if (cost) {
    player.coins-=cost
    player.unlocked.push(index)
  }
  player.alias = $('nickname').value.trim()
  player.province = $('location').value
  player.regionChosen = true
  player.contribute = Boolean(shared && $('contribute').checked)
  league.save()
  cup.render()
  player.avatar = index
  updateProfile()
  $('editor').close()
  playSound(660, 880)
}
$('sound').onclick = () => {
  player.sound = !player.sound
  updateProfile()
  if (!player.sound) effects.stop()
  else playSound(660)
}

function openDialog(id) {
  if (round && !round.locked && !round.untimed) {
    tick()
    clearInterval(clock)
    if (!round.locked) round.pausedAt = performance.now()
  }
  $(id).showModal()
}
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelectorAll('.close').forEach(button => button.onclick = () => dialog.close())
  dialog.onclose = () => {
    if (round?.pausedAt != null && !round.locked && !document.querySelector('dialog[open]')) {
      round.deadline += performance.now() - round.pausedAt
      round.pausedAt = null
      runClock()
    }
  }
})
$('ranksButton').onclick = () => {
  const current = rankFor(level())
  const next = ranks[ranks.indexOf(current)+1]
  $('rankProgress').textContent = next
    ? 'Te faltan ' + number((next.start-1)*1000 - player.xp) + ' XP para llegar a ' + next.title + '.'
    : '¡Alcanzaste el rango más alto!'
  $('rankList').replaceChildren(...ranks.map((rank,i) => {
    const row = document.createElement('li')
    if (rank === current) row.setAttribute('aria-current','true')
    const range = document.createElement('span')
    range.textContent = 'Nivel ' + rank.start + (ranks[i+1] ? '–' + (ranks[i+1].start-1) : '+')
    row.append(range,rank.title)
    return row
  }))
  openDialog('ranksDialog')
}

$('rules').onclick = $('wallet').onclick = () => openDialog('info')
$('exit').onclick = () => openDialog('leave')
$('quit').onclick = () => {
  round = null
  $('leave').close()
  show('home')
}

function show(id) {
  for (const view of ['home', 'game', 'result']) $(view).hidden = view !== id
  const track=id==='game' ? 'assets/vuelta.mp3' : 'assets/andes.mp3'
  if (theme.getAttribute('src')!==track) {
    theme.src=track
    startMusic()
  }
  if (id === 'home') { refreshHome(); notices.checkDuels() }
  window.scrollTo(0, 0)
}

function drawTen(first) {
  return newRound(bank,first,Math.random,history.order())
}

function shuffleOptions(items) {
  return items.map(item=>({...item,original:item.answers,answers:shuffle(item.answers)}))
}

function start(first, daily = null, kind = '', provinceIndex = null, duel = null) {
  const region = player.regionChosen ? regionOf(player.province) : null
  let queue
  if (duel) queue = duel.queue
  else if (daily) queue = dailyRound(bank, daily.day)
  else {
    const drawn = !kind || kind==='battle' || kind==='survival' || kind==='roulette' ? drawTen(first) :
      themed(bank,kind,provinceIndex,history.order())
    queue = shuffleOptions(drawn)
  }
  const untimed = kind === 'study'
  const survival = kind === 'survival'
  round = {
    survival, lives:3, doubleCategory:kind==='roulette'?first:null, bonusCoins:0,
    untimed, queue, kind, provinceIndex, target:duel?.target, ticket:duel?.ticket,
    duration, timeUsed: false, replies: [], region, daily, practice: Boolean(survival || untimed || duel || daily?.complete), id: daily?.id ?? roundId(),
    index: 0, correct: 0, mistakes: 0, xp: 0, fast: 0, streak: 0, bestRun: 0
  }
  $('mode').textContent = kind==='battle' ? 'Batalla' : modeNames[kind] || (round.practice ? 'Práctica' : daily ? 'Reto diario' : 'Copa Nacional')
  $('game').classList.toggle('studying',untimed)
  $('game').classList.remove('urgent')
  $('extraTime').hidden = $('timedHelp').hidden = untimed
  $('studyHelp').hidden = !untimed
  $('leave').querySelector('p').textContent = round.practice ? 'Perderás el progreso de esta ronda.' :
    'Perderás las recompensas de esta ronda. Las monedas gastadas no se recuperan.'
  $('timebar').hidden = untimed
  show('game')
  playSound(523, 784)
  renderQuestion()
}

function scoreOf(game) {
  return game.survival ? game.correct * 100 : cupPoints(game)
}

function liveScore() {
  challengeBar(round)
  if(round.kind==='battle') {
    $('challengeBar').hidden=false
    $('challengeBar').textContent='⚑ '+provinceBattle.team()
  }
  $('run').textContent = 'Racha · ' + round.streak
  $('livePoints').textContent = number(scoreOf(round)) + ' pts'
}

function renderQuestion() {
  if (round.survival) round.duration = survivalTime(round.index)
  liveScore()
  const item = round.queue[round.index]
  history.remember(item)
  round.locked = false
  round.tickSecond = null
  $('topic').classList.remove('hit','miss')
  $('topic').querySelector('.sparks')?.remove()
  if (round.index) effects.page()
  $('counter').textContent = 'Pregunta ' + (round.index + 1) + (round.survival?'':' de 10')
  $('category').textContent = categories[item.id]
  artPosition($('illustration'), item.id)
  $('game').classList.toggle('observing',Boolean(item.clue))
  $('clue').hidden = !item.clue
  $('clue').open = false
  $('clue').querySelector('p').textContent = item.clue || ''
  showPicture(item)
  $('question').textContent = item.question
  $('answers').replaceChildren()
  $('feedback').replaceChildren()
  $('next').hidden = true
  aids.begin()
  const choices = item.answers
  choices.forEach((value, i) => {
    const button = document.createElement('button')
    const letter = document.createElement('span')
    letter.textContent = 'ABCD'[i]
    button.append(letter)
    if (item.pictures.choices) button.append(illustration(item.pictures.choices[value]))
    button.append(document.createTextNode(value))
    button.value = value
    button.onclick = () => answer(button)
    $('answers').append(button)
  })
  $('question').focus({ preventScroll: true })
  window.scrollTo(0, 0)
  if (round.untimed) {
    $('timer').textContent = 'Sin reloj'
    round.deadline = Infinity
    return
  }
  round.started = performance.now()
  round.deadline = round.started + round.duration * 1000
  runClock()
}

$('zoom').onclick = () => {
  $('galleryTime').textContent = round.locked || round.untimed ? '' : $('timer').textContent
  effects.page()
  enlarge(round.queue[round.index], round.locked)
}

function tick() {
  const remaining = Math.max(0, round.deadline - performance.now()) / 1000
  const second = Math.ceil(remaining)
  if (second>0 && second<=3 && second!==round.tickSecond) effects.tick(second===1)
  round.tickSecond=second
  $('timer').textContent = second + ' s'
  if ($('gallery').open) $('galleryTime').textContent = $('timer').textContent
  $('timebar').value = remaining
  $('game').classList.toggle('urgent', remaining <= 5)
  if (!remaining) answer(null)
}

function runClock() {
  clearInterval(clock)
  clock = setInterval(tick, 100)
  tick()
}

function answer(button) {
  if (!round || round.locked || button?.disabled) return
  const now = performance.now()
  const seconds = Math.max(0, Math.ceil((round.deadline - now) / 1000))
  const value = seconds && button ? button.value : null
  const item = round.queue[round.index]
  if (value !== null && value !== item.correct && aids.retry(button)) return
  round.locked = true
  clearInterval(clock)
  if ($('gallery').open) $('gallery').close()
  $('clue').hidden = true
  round.replies.push(value)
  showPicture(item,true)
  const right = value === item.correct
  celebrate($('topic'),right)
  const oldPoints = scoreOf(round)
  if (right) {
    round.correct++
    if (item.id === round.doubleCategory) round.bonusCoins += 5
    round.xp += 100 + Math.min(seconds,duration) * 5
    round.streak++
    round.bestRun = Math.max(round.bestRun, round.streak)
    if (!round.untimed && !round.retried && now - round.started < 5000) round.fast++
    effects.hit(round.streak)
  } else {
    if (round.survival) round.lives--
    round.streak = 0
    effects.miss()
  }
  liveScore()
  for (const button of $('answers').children) {
    button.disabled = true
    if (button.value === item.correct || button.value === value) {
      const correct = button.value === item.correct
      button.classList.add(correct ? 'right' : 'wrong')
      button.firstChild.textContent = correct ? '✓' : '✕'
    }
  }
  $('lifelines').hidden = true
  const title = document.createElement('b')
  const phrase = right ? reaction(true,round.correct)
    : value === null ? 'Se acabó el tiempo' : reaction(false,++round.mistakes)
  const bonus = right ? ' +' + (scoreOf(round) - oldPoints) + ' pts' : ''
  if (phrase === '¡Eres un duro, mi pana!') {
    title.className = 'celebration'
    const logo = document.createElement('span')
    logo.className = 'cheerLogo'
    const [top,bottom] = phrase.split(', ')
    for (const text of [top + ',', ' ' + bottom]) {
      const line = document.createElement('span')
      line.textContent = text
      logo.append(line)
    }
    const points = document.createElement('span')
    points.className = 'bonus'
    points.textContent = bonus
    title.append(logo,points)
  } else {
    title.textContent = phrase + bonus
  }
  if (!right || phrase !== '¡Eres un duro, mi pana!') title.className = right ? 'cheerRight' : 'cheerMiss'
  if (right && round.streak % 5 === 0) {
    const badge = document.createElement('span')
    badge.className = 'streakPrize'
    badge.textContent = '¡' + round.streak + ' seguidas, mi pana!'
    $('feedback').append(badge)
  }
  if (!right || round.streak % 5 !== 0) {
    const condor=document.createElement('span')
    condor.className='mascot '+(value===null?'timeout':!right?'miss':round.streak>=3?'combo':'hit')
    condor.setAttribute('aria-hidden','true')
    const container=title.querySelector('.bonus') ?? title
    container.prepend(condor)
  }
  const explanation=document.createElement('span')
  explanation.className='explanation'
  explanation.textContent=item.detail
  $('feedback').append(title,explanation)
  const last = round.survival ? !round.lives : round.index === 9
  $('next').textContent = last ? 'Ver resultados' : 'Siguiente'
  $('next').hidden = false
  $('next').focus({ preventScroll: true })
  $('next').scrollIntoView({ block: 'nearest' })
}

$('next').onclick = () => {
  if (!round?.locked) return
  round.index++
  if (round.survival && round.lives && round.index === round.queue.length) {
    round.queue.push(...shuffleOptions(drawTen()))
  }
  if (round.survival ? round.lives>0 : round.index<10) return renderQuestion()
  const finished = round
  const { correct, xp, region, fast, bestRun, id, daily } = finished
  const coins = correct * 5 + finished.bonusCoins
  const points = scoreOf(finished)
  const practice = finished.practice || (daily && !finishChallenge(daily, points))
  round = null
  const before = level()
  let stamped = false
  if (!practice) {
    player.xp += xp
    player.coins += coins
    player.points += points
    player.best = Math.max(player.best, correct)
    player.played++
    stamped = completeGame(player.adventure,finished)
    rollWeek(player, calendar())
    record(player.totals, region, correct, points)
    record(player.weekly, region, correct, points)
    updateProfile()
    cup.render()
  }
  if (finished.kind === 'duel') {
    $('regionResult').textContent = 'Tú · ' + points + ' pts   /   Tu pana · ' + finished.target + ' pts'
  } else if (finished.survival) {
    const record = correct > player.survivalBest
    if (record) {
      player.survivalBest = correct
      updateProfile()
    }
    $('regionResult').textContent = (record?'¡Nuevo récord! ':'Récord personal · ') + player.survivalBest + ' aciertos. Esta modalidad no suma a la Copa.'
  } else if (finished.untimed) {
    $('regionResult').textContent = 'Práctica sin reloj ni premios. Repasa las preguntas a tu ritmo.'
  } else if (practice) {
    $('regionResult').textContent = daily.day !== calendar().day
      ? 'El reto cambió a medianoche. Puedes jugar el de hoy desde el inicio.'
      : 'Práctica sin premios. Tu primer resultado de hoy se conserva.'
  } else if (shared && region && player.contribute) {
    $('regionResult').textContent = 'Actualizando el marcador de ' + region + '…'
    cup.sync({ region, correct, fast, bestRun, id, daily: daily?.day ?? null, ...league.fields(region) })
  } else {
    $('regionResult').textContent = shared ? 'Para competir por tu región, activa la participación en tu perfil.'
      : region ? region + ' · Marcador de este dispositivo' : 'Guarda tu provincia en el perfil para participar por tu región.'
  }
  $('summary').textContent = correct === 10 ? '¡Partida perfecta!' : correct >= 6 ? '¡Muy bien!' : '¡Reto completado!'
  if (finished.kind === 'duel') $('summary').textContent = points === finished.target ? '¡Empate!' : points > finished.target ? '¡Ganaste el duelo!' : '¡Tu pana ganó!'
  if (finished.kind === 'tri') $('summary').textContent = correct >= 8 ? '¡Crack de la Tri!' : '¡Vamos, Ecuador!'
  if (finished.kind === 'culture') $('summary').textContent = correct >= 8 ? '¡De ley eres ecuatoriano!' : correct >= 5 ? '¡Estás pilas, ñaño!' : '¡A seguir aprendiendo, pana!'
  $('score').textContent = correct + ' de 10 aciertos' + (region ? ' · ' + region : '')
  $('finalPoints').textContent = number(points) + (practice ? ' pts de práctica' : ' puntos')
  const bonuses = [correct * 100 + ' por aciertos']
  if (fast) bonuses.push('+' + fast * 50 + ' por rapidez')
  if (bestRun >= 3) bonuses.push('+' + (bestRun >= 5 ? 350 : 100) + ' por racha')
  if (correct === 10) bonuses.push('+500 por el pleno')
  $('breakdown').textContent = bonuses.join(' · ')
  $('earned').parentElement.hidden = Boolean(practice)
  $('earned').textContent = '+' + xp + ' XP'
  $('reward').textContent = '+' + coins + ' monedas'
  if (finished.kind==='roulette') $('breakdown').textContent += ' · +' + finished.bonusCoins + ' monedas de la ruleta'
  if (finished.survival) {
    $('summary').textContent = '¡Hasta la ronda ' + Math.ceil(finished.index/10) + '!'
    $('score').textContent = correct+' aciertos en '+finished.index+' preguntas'
    $('finalPoints').textContent = number(points)+' puntos personales de supervivencia'
    $('breakdown').textContent = 'Mejor racha · '+bestRun+' seguidas'
  }
  $('newLevel').textContent = (level() > before ? '¡Subiste al nivel ' + level() + '!' : 'Nivel ' + level()) +
    ' · ' + number(player.points) + ' pts personales'
  const rank = rankFor(level())
  $('resultRank').textContent = (rank !== rankFor(before) ? '¡Nuevo rango! ' : '') + rank.title
  $('replay').lastChild.textContent = finished.survival ? 'Intentar de nuevo' : finished.kind==='roulette' ? 'Volver a girar' : finished.untimed ? 'Seguir practicando' : daily || practice ? 'Partida normal' : 'Volver a jugar'
  $('replay').onclick = () => {
    if (finished.kind==='roulette') return $('roulette').click()
    start(undefined,null,practice && !finished.untimed && !finished.survival ? '' : finished.kind,finished.provinceIndex)
  }
  provinceBattle.finish(finished,points)
  adventure.result(finished,points,practice,stamped)
  $('reviewButton').lastChild.textContent = finished.survival ? 'Repasar mi partida' : 'Repasar las 10 respuestas'
  $('reviewButton').onclick = () => review(finished.queue.slice(0,finished.replies.length),finished.replies)
  shareResult({ correct, points, region, daily, practice, kind:finished.kind })
  show('result')
  $('summary').focus({ preventScroll: true })
  effects.finish(correct)
}

categories.forEach((name, index) => {
  const button = document.createElement('button')
  const art = document.createElement('span')
  art.className = 'art'
  artPosition(art, index)
  button.append(art, document.createTextNode(name))
  button.disabled = true
  button.onclick = () => start(index)
  $('categories').append(button)
})

async function loadBank() {
  $('loadingError').hidden = true
  try {
    const response = await fetch('./data/preguntas.json')
    if (!response.ok) throw new Error('No se pudo leer el banco')
    bank = prepareBank(await response.json())
    for (const button of [$('play'), $('daily'), ...$('categories').children]) button.disabled = false
    adventure.ready(bank)
    $('battle').disabled=false
    const fromLink=()=>{ if(location.hash==='#batalla' && $('game').hidden) provinceBattle.open() }
    window.addEventListener('hashchange',fromLink)
    fromLink()
    $('bell').disabled = false
    if (location.hash === '#avisos') $('bell').click()
    if (location.hash === '#reto') {
      $('daily').focus({ preventScroll: true })
      $('daily').scrollIntoView({ block: 'center' })
    }
  } catch {
    $('loadingError').hidden = false
  }
}

$('retry').onclick = loadBank
$('back').onclick = () => show('home')
$('play').onclick = () => start()
$('daily').onclick = () => start(undefined, challenge())
$('scoring').onclick = () => openDialog('info')
updateProfile()
refreshHome()
window.addEventListener('online', refreshHome)
window.addEventListener('storage', event => {
  if (event.key === 'ecua593.reto' && !$('home').hidden) refreshHome()
})
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && !$('home').hidden) refreshHome()
})
setInterval(() => {
  if (!document.hidden && !$('home').hidden) refreshHome()
}, 60000)
loadBank()
