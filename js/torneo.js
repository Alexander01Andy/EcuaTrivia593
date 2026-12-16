import { calendar, cupPoints } from './copa.js'
import { regionOf, standings, rollWeek } from './regiones.js'
import { endpoint, fetchScores } from './marcador.js'

const $ = id => document.getElementById(id)
export const number = value => value.toLocaleString('es-EC', { maximumFractionDigits: 2 })
export const shared = Boolean(endpoint && location.origin === 'https://alexander01andy.github.io')
const dateLabel = day => new Date(day).toLocaleDateString('es-EC', { day: 'numeric', month: 'short', timeZone: 'UTC' })

export function tournament(player) {
  let board, period = 'totals', metric = 'points'
  let highlighted = 'weekly'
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
    showHighlights(source)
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

  function showHighlights(source) {
    const box = $('highlights')
    const leaders = standings(source[highlighted], 'points').filter(row => row.games > 0)
    const loading = shared && board === undefined
    const entries = document.createDocumentFragment()
    if (loading || !leaders.length) {
      const message = document.createElement('span')
      message.textContent = loading ? 'Consultando resultados…' : highlighted === 'weekly'
        ? '¡Abre el marcador de esta semana!' : '¡Suma los primeros puntos!'
      entries.append(message)
    } else {
      // Si hay empate en el tercer puesto, se muestran todas las regiones empatadas.
      let rank = 1
      for (const [i,row] of leaders.entries()) {
        if (i && row.points !== leaders[i-1].points) rank = i+1
        if (rank > 3) break
        const line = document.createElement('div')
        const medal = document.createElement('b')
        medal.dataset.rank = rank
        medal.textContent = rank
        medal.setAttribute('aria-label','Puesto ' + rank)
        const points = document.createElement('strong')
        points.textContent = number(row.points) + ' pts'
        line.append(medal,row.name,points)
        entries.append(line)
      }
    }
    if (!board && !loading) {
      const label = document.createElement('small')
      label.textContent = shared ? 'Sin conexión · Datos locales' : 'En este dispositivo'
      entries.append(label)
    }
    // No repetir el anuncio del marcador al actualizar sin cambios.
    const next = Array.from(entries.children)
    if (box.children.length !== next.length || next.some((entry,i) => !entry.isEqualNode(box.children[i]))) {
      box.replaceChildren(entries)
    }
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

  function setRanking(nextPeriod,nextMetric) {
    period = nextPeriod
    metric = nextMetric
    for (const tab of $('period').children) tab.setAttribute('aria-pressed', tab.dataset.period === period)
    for (const tab of $('metric').children) tab.setAttribute('aria-pressed', tab.dataset.metric === metric)
    render()
  }
  for (const tab of $('period').children) tab.onclick = () => setRanking(tab.dataset.period,metric)
  for (const tab of $('metric').children) tab.onclick = () => setRanking(period,tab.dataset.metric)
  for (const tab of $('cupPeriod').children) tab.onclick = () => {
    highlighted = tab.dataset.view
    for (const other of $('cupPeriod').children) other.setAttribute('aria-pressed', other === tab)
    showHighlights(board ?? player)
  }
  $('cup').onclick = () => {
    setRanking(highlighted,'points')
    $('regionTitle').focus({ preventScroll: true })
    $('regional').scrollIntoView({ block: 'center' })
    sync()
  }
  if (shared) $('scope').textContent = 'Cargando marcador compartido…'
  return { render, sync }
}
