const provinces = {
  Costa: ['El Oro', 'Esmeraldas', 'Guayas', 'Los Ríos', 'Manabí', 'Santa Elena', 'Santo Domingo de los Tsáchilas'],
  Sierra: ['Azuay', 'Bolívar', 'Cañar', 'Carchi', 'Chimborazo', 'Cotopaxi', 'Imbabura', 'Loja', 'Pichincha', 'Tungurahua'],
  Amazonía: ['Morona Santiago', 'Napo', 'Orellana', 'Pastaza', 'Sucumbíos', 'Zamora Chinchipe'],
  Insular: ['Galápagos'],
  Exterior: ['Ecuatorianos en el extranjero']
}

export const regions = Object.keys(provinces)
export const regionOf = province => regions.find(name => provinces[name].includes(province))

export function readTotals(data) {
  return Object.fromEntries(regions.map(name => {
    const { games, hits, points } = data?.[name] ?? {}
    const valid = Number.isSafeInteger(games) && games >= 0 &&
      Number.isSafeInteger(hits) && hits >= 0 && hits <= games * 10
    const score = Number.isSafeInteger(points) && points >= hits * 100 ? points : hits * 100
    return [name, valid ? { games, hits, points: score } : { games: 0, hits: 0, points: 0 }]
  }))
}

export function record(totals, region, correct, points = correct * 100) {
  if (!regions.includes(region) || !Number.isInteger(correct) || correct < 0 || correct > 10) return
  totals[region].hits += correct
  totals[region].games++
  totals[region].points += points
}

export function standings(totals, metric = 'percent') {
  const rows = regions.map(name => {
    const { games, hits, points } = totals[name]
    return { name, games, points, hits, percent: games ? hits * 10 / games : null }
  })
  rows.sort((a, b) => b[metric] - a[metric] || b.games - a.games)
  return rows.map(row => ({ ...row, leader: row.games > 0 && row[metric] === rows[0][metric] }))
}

export function rollWeek(player, dates) {
  if (player.week === dates.week) return
  player.previous = player.week === dates.previous ? player.weekly : readTotals()
  player.weekly = readTotals()
  player.week = dates.week
}
