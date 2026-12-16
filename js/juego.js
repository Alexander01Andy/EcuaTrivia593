import { ranks, rankFor, reaction } from './rangos.js'
import { lifelines } from './comodines.js'
import { illustration, showPicture, review } from './galeria.js'
import { tournament, number, shared } from './torneo.js?v=6'
import { calendar, cupPoints } from './copa.js'
import { record, regionOf, rollWeek } from './regiones.js'
import { challenge, finishChallenge, roundId } from './reto.js'
import { shareResult } from './compartir.js'
import { categories, places, prepareBank, shuffle, newRound, dailyRound, readProfile } from './partida.js?v=5'

const $ = id => document.getElementById(id)
const storageKey = 'ecua593'
const duration = 20
const level = () => Math.floor(player.xp / 1000) + 1
const player = loadProfile()
let bank, round, clock, audio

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
  $('portrait').style.backgroundPosition = avatarPosition(player.avatar)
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
  if (document.hidden) theme.pause()
  else if (navigator.userActivation?.hasBeenActive) startMusic()
})

function playSound(...notes) {
  if (!player.sound || !window.AudioContext) return
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') audio.resume().catch(() => {})
    notes.forEach((hz, index) => {
      const t = audio.currentTime + 0.085 * index
      const wave = audio.createOscillator()
      const gain = audio.createGain()
      wave.frequency.value = hz
      gain.gain.setValueAtTime(0.06, t)
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.23)
      wave.connect(gain).connect(audio.destination)
      wave.start(t)
      wave.stop(t + 0.24)
    })
  } catch {
    // El sonido es opcional en navegadores con audio restringido.
  }
}

function avatarPosition(index) {
  return (index % 3) * 50 + '% ' + Math.floor(index / 3) * 50 + '%'
}

function artPosition(element, index) {
  element.style.backgroundPosition = (index % 4) * 100 / 3 + '% ' + Math.floor(index / 4) * 100 + '%'
}

const cup = tournament(player)
const aids = lifelines({current: () => round, player, updateProfile, tick, playSound, shuffle})
$('aidHelp').onclick = () => openDialog('aidInfo')

function refreshHome() {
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
avatars.forEach((name, index) => {
  const radio = document.createElement('input')
  radio.type = 'radio'
  radio.name = 'avatar'
  radio.value = index
  radio.setAttribute('aria-label', name)
  const option = document.createElement('label')
  const face = document.createElement('span')
  face.className = 'avatar'
  face.style.backgroundPosition = avatarPosition(index)
  option.append(radio, face)
  $('avatars').append(option)
})

$('chooseRegion').onclick = $('profile').onclick = () => {
  $('nickname').value = player.alias
  $('location').value = player.province
  $('contribute').checked = player.contribute
  previewRegion()
  $('avatars').querySelectorAll('input')[player.avatar].checked = true
  $('editor').showModal()
}
$('settings').onsubmit = event => {
  event.preventDefault()
  player.alias = $('nickname').value.trim()
  player.province = $('location').value
  player.regionChosen = true
  player.contribute = Boolean(shared && $('contribute').checked)
  cup.render()
  player.avatar = Number(new FormData(event.target).get('avatar'))
  updateProfile()
  $('editor').close()
  playSound(660, 880)
}
$('sound').onclick = () => {
  player.sound = !player.sound
  updateProfile()
  playSound(660)
}

function openDialog(id) {
  if (round && !round.locked) {
    tick()
    clearInterval(clock)
    round.pausedAt = performance.now()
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
  if (id === 'home') refreshHome()
  window.scrollTo(0, 0)
}

function start(first, daily = null) {
  startMusic()
  const region = player.regionChosen ? regionOf(player.province) : null
  round = {
    duration, timeUsed: false, replies: [], region, daily, practice: Boolean(daily?.complete), id: daily?.id ?? roundId(),
    queue: daily ? dailyRound(bank, daily.day) : newRound(bank, first),
    index: 0, correct: 0, mistakes: 0, xp: 0, fast: 0, streak: 0, bestRun: 0
  }
  $('mode').textContent = round.practice ? 'Práctica' : daily ? 'Reto diario' : 'Copa Nacional'
  show('game')
  playSound(523, 784)
  renderQuestion()
}

function liveScore() {
  $('run').textContent = 'Racha · ' + round.streak
  $('livePoints').textContent = number(cupPoints(round)) + ' pts'
}

function renderQuestion() {
  liveScore()
  const item = round.queue[round.index]
  round.locked = false
  $('counter').textContent = 'Pregunta ' + (round.index + 1) + ' de 10'
  $('category').textContent = categories[item.id]
  artPosition($('illustration'), item.id)
  showPicture(item)
  $('question').textContent = item.question
  $('answers').replaceChildren()
  $('feedback').replaceChildren()
  $('next').hidden = true
  aids.begin()
  const choices = round.daily ? item.answers : shuffle(item.answers)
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
  round.started = performance.now()
  round.deadline = round.started + duration * 1000
  runClock()
}

function tick() {
  const remaining = Math.max(0, round.deadline - performance.now()) / 1000
  $('timer').textContent = Math.ceil(remaining) + ' s'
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
  round.replies.push(value)
  showPicture(item,true)
  const right = value === item.correct
  const oldPoints = cupPoints(round)
  if (right) {
    round.correct++
    round.xp += 100 + Math.min(seconds,duration) * 5
    round.streak++
    round.bestRun = Math.max(round.bestRun, round.streak)
    if (!round.retried && now - round.started < 5000) round.fast++
    playSound(660, 880, 1047)
  } else {
    round.streak = 0
    playSound(330, 220)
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
  title.textContent = right ? reaction(true,round.correct) + ' +' + (cupPoints(round) - oldPoints) + ' pts'
    : value === null ? 'Se acabó el tiempo' : reaction(false,++round.mistakes)
  $('feedback').append(title, document.createTextNode(item.detail))
  $('next').textContent = round.index === 9 ? 'Ver resultados' : 'Siguiente'
  $('next').hidden = false
  $('next').focus({ preventScroll: true })
  $('next').scrollIntoView({ block: 'nearest' })
}

$('next').onclick = () => {
  if (!round?.locked) return
  if (++round.index < 10) return renderQuestion()
  const finished = round
  const { correct, xp, region, fast, bestRun, id, daily } = finished
  const points = cupPoints(finished)
  const practice = finished.practice || (daily && !finishChallenge(daily, points))
  round = null
  const before = level()
  if (!practice) {
    player.xp += xp
    player.coins += correct * 5
    player.points += points
    player.best = Math.max(player.best, correct)
    player.played++
    rollWeek(player, calendar())
    record(player.totals, region, correct, points)
    record(player.weekly, region, correct, points)
    updateProfile()
    cup.render()
  }
  if (practice) {
    $('regionResult').textContent = daily.day !== calendar().day
      ? 'El reto cambió a medianoche. Puedes jugar el de hoy desde el inicio.'
      : 'Práctica sin premios. Tu primer resultado de hoy se conserva.'
  } else if (shared && region && player.contribute) {
    $('regionResult').textContent = 'Actualizando el marcador de ' + region + '…'
    cup.sync({ region, correct, fast, bestRun, id, daily: daily?.day ?? null })
  } else {
    $('regionResult').textContent = shared ? 'Para competir por tu región, activa la participación en tu perfil.'
      : region ? region + ' · Marcador de este dispositivo' : 'Guarda tu provincia en el perfil para participar por tu región.'
  }
  $('summary').textContent = correct === 10 ? '¡Partida perfecta!' : correct >= 6 ? '¡Muy bien!' : '¡Reto completado!'
  $('score').textContent = correct + ' de 10 aciertos' + (region ? ' · ' + region : '')
  $('finalPoints').textContent = number(points) + (practice ? ' pts de práctica' : ' puntos')
  const bonuses = [correct * 100 + ' por aciertos']
  if (fast) bonuses.push('+' + fast * 50 + ' por rapidez')
  if (bestRun >= 3) bonuses.push('+' + (bestRun >= 5 ? 350 : 100) + ' por racha')
  if (correct === 10) bonuses.push('+500 por el pleno')
  $('breakdown').textContent = bonuses.join(' · ')
  $('earned').parentElement.hidden = Boolean(practice)
  $('earned').textContent = '+' + xp + ' XP'
  $('reward').textContent = '+' + correct * 5 + ' monedas'
  $('newLevel').textContent = (level() > before ? '¡Subiste al nivel ' + level() + '!' : 'Nivel ' + level()) +
    ' · ' + number(player.points) + ' pts personales'
  const rank = rankFor(level())
  $('resultRank').textContent = (rank !== rankFor(before) ? '¡Nuevo rango! ' : '') + rank.title
  $('replay').lastChild.textContent = daily ? 'Partida normal' : 'Volver a jugar'
  $('reviewButton').onclick = () => review(finished.queue,finished.replies)
  shareResult({ correct, points, region, daily, practice })
  show('result')
  $('summary').focus({ preventScroll: true })
  playSound(523, 659, 784, 1047)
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
$('play').onclick = $('replay').onclick = () => start()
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
