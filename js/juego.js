import { categories, places, prepareBank, shuffle, newRound, readProfile } from './partida.js'

const $ = id => document.getElementById(id)
const storageKey = 'ecua593'
const duration = 20
const hintCost = 15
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
  $('level').textContent = 'Nivel ' + level()
  $('xp').textContent = player.xp % 1000 + ' / 1000 XP'
  $('progress').value = player.xp % 1000
  $('best').textContent = player.best + '/10'
  $('played').textContent = player.played
}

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

places.forEach(place => $('location').add(new Option(place, place)))
const avatars = ['Explorador', 'Andina', 'Cóndor', 'Futbolista', 'Jugadora', 'Alpaca', 'Iguana', 'Oso de anteojos', 'Tucán']
avatars.forEach((name, index) => {
  const radio = document.createElement('input')
  radio.type = 'radio'
  radio.name = 'avatar'
  radio.value = index
  radio.setAttribute('aria-label', name)
  radio.className = 'avatar'
  radio.style.backgroundPosition = avatarPosition(index)
  $('avatars').append(radio)
})

$('profile').onclick = () => {
  $('nickname').value = player.alias
  $('location').value = player.province
  $('avatars').children[player.avatar].checked = true
  $('editor').showModal()
}
$('settings').onsubmit = event => {
  event.preventDefault()
  player.alias = $('nickname').value.trim()
  player.province = $('location').value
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
$('rules').onclick = $('wallet').onclick = () => openDialog('info')
$('exit').onclick = () => openDialog('leave')
$('quit').onclick = () => {
  round = null
  $('leave').close()
  show('home')
}

function show(id) {
  for (const view of ['home', 'game', 'result']) $(view).hidden = view !== id
  window.scrollTo(0, 0)
}

function start(first) {
  round = { queue: newRound(bank, first), index: 0, correct: 0, xp: 0 }
  show('game')
  playSound(523, 784)
  renderQuestion()
}

function renderQuestion() {
  const item = round.queue[round.index]
  round.locked = false
  $('counter').textContent = 'Pregunta ' + (round.index + 1) + ' de 10'
  $('category').textContent = categories[item.id]
  artPosition($('illustration'), item.id)
  $('question').textContent = item.question
  $('answers').replaceChildren()
  $('feedback').replaceChildren()
  $('next').hidden = true
  $('hint').hidden = false
  $('hint').disabled = player.coins < hintCost
  $('hint').title = $('hint').disabled ? 'No tienes suficientes monedas' : 'Descartar dos opciones'
  shuffle(item.answers).forEach((value, i) => {
    const button = document.createElement('button')
    const letter = document.createElement('span')
    letter.textContent = 'ABCD'[i]
    button.append(letter, document.createTextNode(value))
    button.value = value
    button.onclick = () => answer(value)
    $('answers').append(button)
  })
  $('question').focus({ preventScroll: true })
  window.scrollTo(0, 0)
  round.deadline = performance.now() + duration * 1000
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

$('hint').onclick = () => {
  if (round.locked || $('hint').disabled || player.coins < hintCost) return
  if (performance.now() >= round.deadline) return answer(null)
  const wrong = [...$('answers').children].filter(b => b.value !== round.queue[round.index].correct)
  shuffle(wrong).slice(0, 2).forEach(button => {
    button.disabled = true
    button.classList.add('discarded')
  })
  $('hint').disabled = true
  $('hint').title = 'Comodín usado'
  player.coins -= hintCost
  updateProfile()
  playSound(600, 500)
}

function answer(value) {
  if (round.locked) return
  round.locked = true
  clearInterval(clock)
  const seconds = Math.max(0, Math.ceil((round.deadline - performance.now()) / 1000))
  if (!seconds) value = null
  const item = round.queue[round.index]
  const right = value === item.correct
  const points = right ? 100 + seconds * 5 : 0
  if (right) {
    round.correct++
    round.xp += points
    playSound(660, 880, 1047)
  } else playSound(330, 220)
  for (const button of $('answers').children) {
    button.disabled = true
    if (button.value === item.correct || button.value === value) {
      const correct = button.value === item.correct
      button.classList.add(correct ? 'right' : 'wrong')
      button.firstChild.textContent = correct ? '✓' : '✕'
    }
  }
  $('hint').hidden = true
  const title = document.createElement('b')
  title.textContent = right ? '¡Correcto! +' + points + ' XP' : value === null ? 'Se acabó el tiempo' : '¡Sigue intentando!'
  $('feedback').append(title, document.createTextNode(item.detail))
  $('next').textContent = round.index === 9 ? 'Ver resultados' : 'Siguiente'
  $('next').hidden = false
  $('next').focus({ preventScroll: true })
  $('next').scrollIntoView({ block: 'nearest' })
}

$('next').onclick = () => {
  if (!round?.locked) return
  if (++round.index < 10) return renderQuestion()
  const { correct, xp } = round
  round = null
  const before = level()
  player.xp += xp
  player.coins += correct * 5
  player.best = Math.max(player.best, correct)
  player.played++
  updateProfile()
  $('summary').textContent = correct === 10 ? '¡Partida perfecta!' : correct >= 6 ? '¡Muy bien!' : '¡Reto completado!'
  $('score').textContent = correct + ' de 10 aciertos · ' + player.province
  $('earned').textContent = '+' + xp + ' XP'
  $('reward').textContent = '+' + correct * 5 + ' monedas'
  $('newLevel').textContent = level() > before ? '¡Subiste al nivel ' + level() + '!' : 'Nivel ' + level()
  $('shared').textContent = ''
  $('share').onclick = () => share(correct, xp)
  show('result')
  $('summary').focus({ preventScroll: true })
  playSound(523, 659, 784, 1047)
}

async function share(correct, xp) {
  const text = 'EcuaTrivia 593 🇪🇨 · ' + correct + '/10 aciertos · ' + xp + ' XP · ' + player.province + ' · ' + location.href
  if (navigator.share) {
    try {
      await navigator.share({ text })
      return
    } catch (error) {
      if (error.name === 'AbortError') return
    }
  }
  try {
    await navigator.clipboard.writeText(text)
    $('shared').textContent = 'Resultado copiado'
  } catch {
    $('shared').textContent = text
  }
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
    for (const button of [$('play'), ...$('categories').children]) button.disabled = false
  } catch {
    $('loadingError').hidden = false
  }
}

$('retry').onclick = loadBank
$('back').onclick = () => show('home')
$('play').onclick = $('replay').onclick = () => start()
updateProfile()
loadBank()
