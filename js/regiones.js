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
    const { games, hits } = data?.[name] ?? {}
    const valid = Number.isSafeInteger(games) && games >= 0 &&
      Number.isSafeInteger(hits) && hits >= 0 && hits <= games * 10
    return [name, valid ? { games, hits } : { games: 0, hits: 0 }]
  }))
}

export function record(totals, region, correct) {
  if (!regions.includes(region) || !Number.isInteger(correct) || correct < 0 || correct > 10) return
  totals[region].hits += correct
  totals[region].games++
}

export function standings(totals) {
  const rows = regions.map(name => {
    const { games, hits } = totals[name]
    return { name, games, hits, percent: games ? hits * 10 / games : null }
  })
  rows.sort((a, b) => (b.percent ?? -1) - (a.percent ?? -1) || b.games - a.games)
  return rows.map(row => ({ ...row, leader: row.games > 0 && row.percent === rows[0].percent }))
}
