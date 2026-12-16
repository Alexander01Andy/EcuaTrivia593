const $ = id => document.getElementById(id)
const aids = {
  hint: { name: '50/50', price: 15, effect: 'Descarta dos opciones incorrectas' },
  extraTime: { name: '+10 segundos', price: 0, effect: 'Añade tiempo una vez por partida' },
  secondTry: { name: '2 intentos', price: 20, effect: 'Permite volver a elegir si fallas' }
}

export function lifelines({current, player, updateProfile, tick, playSound, shuffle}) {
  const panel = $('lifelines')
  const status = $('aidStatus')
  const cost = id => current().practice || player.adventure[id] ? 0 : aids[id].price

  function refresh(message) {
    const round = current()
    let available = false
    for (const [id,aid] of Object.entries(aids)) {
      const button = $(id)
      if (id === 'extraTime' && round.untimed) {
        button.disabled = true
        continue
      }
      const active = round.aid === id
      const spent = id === 'extraTime' && round.timeUsed
      const price = cost(id)
      const insufficient = player.coins < price
      const label = active ? 'Usado' : spent ? 'Agotado' : price ? String(price)
        : !round.practice && player.adventure[id] ? '×' + player.adventure[id] : 'Gratis'
      button.disabled = Boolean(round.aid || spent || insufficient)
      button.classList.toggle('selected',active)
      button.querySelector('b').textContent = label
      const coin = button.querySelector('.coin')
      if (coin) coin.hidden = active || !price
      const detail = insufficient && !round.aid ? 'Faltan monedas' : aid.effect
      button.title = detail
      button.setAttribute('aria-label', aid.name + '. ' + detail + '. ' + label +
        (label === String(price) ? ' monedas' : ''))
      if (!button.disabled) available = true
    }
    status.textContent = message || (!available ? 'Saldo insuficiente'
      : round.practice ? 'Gratis en práctica'
      : player.coins < aids.hint.price && !player.adventure.hint && !player.adventure.secondTry ? 'Tiempo extra gratis' : 'Uno por pregunta')
  }

  function begin() {
    const round = current()
    round.aid = null
    round.retried = false
    panel.hidden = false
    $('timebar').max = round.duration
    refresh()
  }

  function activate(id) {
    const round = current()
    if (!round || round.locked || round.pausedAt != null || round.aid || $(id).disabled) return
    if (performance.now() >= round.deadline) return tick()
    const price = cost(id)
    if (player.coins < price) return
    round.aid = id
    if (!round.practice && player.adventure[id]) {
      player.adventure[id]--
      updateProfile()
    } else if (price) {
      player.coins -= price
      updateProfile()
    }
    if (id === 'hint') {
      const correct = round.queue[round.index].correct
      const wrong = [...$('answers').children].filter(button => button.value !== correct)
      for (const button of shuffle(wrong).slice(0,2)) {
        button.disabled = true
        button.classList.add('discarded')
      }
      refresh('Quedan 2 opciones')
    } else if (id === 'extraTime') {
      round.timeUsed = true
      round.deadline += 10000
      $('timebar').max = round.duration + 10
      tick()
      refresh('¡10 segundos más!')
    } else {
      refresh('Tienes 2 intentos')
    }
    playSound(523,784)
  }

  function retry(button) {
    const round = current()
    if (round.aid !== 'secondTry' || round.retried) return false
    round.retried = true
    button.disabled = true
    button.classList.add('eliminated')
    button.firstChild.textContent = '✕'
    status.textContent = '¡Elige otra respuesta!'
    playSound(330,247)
    return true
  }

  for (const id of Object.keys(aids)) $(id).onclick = () => activate(id)
  return { begin, retry }
}
