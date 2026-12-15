import { calendar, cupPoints } from './copa.js'
import { regionOf, standings, rollWeek } from './regiones.js'
import { endpoint, fetchScores } from './marcador.js'

const $ = id => document.getElementById(id)
export const number = value => value.toLocaleString('es-EC', { maximumFractionDigits: 2 })
export const shared = Boolean(endpoint && location.origin === 'https://alexander01andy.github.io')
const dateLabel = day => new Date(day).toLocaleDateString('es-EC', { day: 'numeric', month: 'short', timeZone: 'UTC' })

export function tournament(player) {
  let board, period = 'totals', metric = 'points'
  let lastRequest = 0
  let sending = false
  $('participation').hidden = !shared

  function render() {
    const dates = calendar()
    rollWeek(player, dates)
    const source = board ?? player
    const rows = standings(source[period], metric)
    const leaders = rows.filter(row => row.leader).map(row => row.name)
    const mine = player.regionChosen ? regionOf(player.province) : null
    $('chooseRegion').textContent = shared && !player.contribute
      ? 'Participar por mi región'
      : mine ? 'Tu región · ' + mine : 'Elegir provincia'
    const weekLeaders = standings(source.weekly, 'points').filter(row => row.leader)
    $('cupLabel').textContent = !weekLeaders.length ? 'Ver clasificación'
      : weekLeaders.length > 1 ? 'Empate semanal' : 'Líder semanal · ' + weekLeaders[0].name
    const weekly = period === 'weekly'
    const title = weekly ? dateLabel(source.week) + ' – ' + dateLabel(weeklyEnd(source.week)) : 'Histórico'
    $('leader').textContent = title + ' · ' + (!leaders.length ? '¡Suma los primeros puntos!'
      : leaders.length === 1 ? leaders[0] + ' lidera la clasificación' : 'Empate entre ' + leaders.join(', '))
    $('standings').replaceChildren()
    const max = metric === 'points' ? Math.max(1, rows[0].points) : 100
    for (const { name, games, hits, points, percent, leader } of rows) {
      const row = document.createElement('li')
      row.classList.toggle('leading', leader)
      row.classList.toggle('mine', name === mine)
      const label = document.createElement('span')
      label.textContent = name
      const bar = document.createElement('progress')
      bar.max = max
      bar.value = metric === 'points' ? points : percent ?? 0
      bar.setAttribute('aria-label', name + ' · ' + hits + ' aciertos de ' + games * 10)
      const value = document.createElement('b')
      value.textContent = metric === 'points' ? number(points) + ' pts' : percent === null ? '—' : number(percent) + ' %'
      const count = document.createElement('small')
      count.textContent = number(games) + (games === 1 ? ' partida' : ' partidas')
      row.append(label, bar, value, count)
      $('standings').append(row)
    }
    $('rankingNote').textContent = metric === 'percent'
      ? 'Precisión = aciertos sobre preguntas jugadas. Cada partida aporta 10 preguntas.'
      : weekly ? 'La semana termina el domingo a medianoche, hora de Ecuador continental.'
        : 'Incluye todas las partidas. Los aciertos anteriores a la Copa valen 100 puntos cada uno.'
    const winners = standings(source.previous, 'points').filter(row => row.leader)
    $('champions').hidden = !winners.length
    if (winners.length) $('champions').textContent = '🏆 Semana anterior · ' +
      winners.map(row => row.name).join(' y ') + ' · ' + number(winners[0].points) + ' pts'
  }

  function weeklyEnd(week) {
    return new Date(Date.parse(week) + 6 * 86400000).toISOString().slice(0, 10)
  }

  async function sync(result) {
    if (!shared || (sending && !result)) return
    sending = Boolean(result)
    const sequence = ++lastRequest
    try {
      const data = await fetchScores(result)
      if (sequence !== lastRequest) return
      board = data
      $('scope').textContent = 'Todas las personas que participan'
      if (result) $('regionResult').textContent = 'Sumaste ' + number(cupPoints(result)) + ' puntos para ' + result.region + ' · ' + result.correct + '/10'
    } catch {
      if (sequence !== lastRequest) return
      board = null
      $('scope').textContent = 'Sin conexión al marcador · En este dispositivo'
      if (result) $('regionResult').textContent = 'No se pudo confirmar el envío. El resultado queda en este dispositivo.'
    }
    sending = false
    render()
  }

  for (const key of ['period', 'metric']) {
    const group = $(key)
    for (const button of group.children) button.onclick = () => {
      for (const item of group.children) item.setAttribute('aria-pressed', item === button)
      if (key === 'period') period = button.dataset.period
      else metric = button.dataset.metric
      render()
    }
  }
  $('cup').onclick = () => {
    $('regionTitle').focus({ preventScroll: true })
    $('regional').scrollIntoView({ block: 'center' })
    sync()
  }
  if (shared) $('scope').textContent = 'Cargando marcador compartido…'
  return { render, sync }
}
