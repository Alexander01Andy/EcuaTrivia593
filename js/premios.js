import { calendar } from './copa.js'
const validCount = n => Number.isSafeInteger(n) && n>=0 ? n : 0
const isDay = d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)
export const prizes = [10, 'hint', 25, 5, 50, 'secondTry', 15, 20]
export const names = {hint:'un comodín 50/50',secondTry:'un comodín de 2 intentos'}
export const prizeName = prize => names[prize] || prize + ' monedas'
export function restoreProgress(data={}) {
  const d=data || {}
  return {
    day:isDay(d.day)?d.day:'', last:isDay(d.last)?d.last:'', streak:validCount(d.streak),
    spin:Number.isInteger(d.spin)&&d.spin>=0&&d.spin<prizes.length ? d.spin : null,
    games:validCount(d.games),hits:validCount(d.hits),run:validCount(d.run),
    opened:validCount(d.opened),hint:validCount(d.hint),secondTry:validCount(d.secondTry),
    stamps: Array.isArray(d.stamps)?[...new Set(d.stamps.filter(n=>Number.isInteger(n)&&n>=0&&n<24))]:[]
  }
}
export function today(progress,day=calendar().day) {
  if (progress.day!==day) {
    if (Date.parse(day)-Date.parse(progress.last)>86400000) progress.streak=0
    Object.assign(progress,{day,spin:null,games:0,hits:0,run:0,opened:0})
  }
  return progress
}
export function completeGame(progress,round,day=calendar().day) {
  const p=today(progress,day)
  if (p.last!==day) {
    p.streak=Date.parse(day)-Date.parse(p.last)===86400000 ? p.streak+1 : 1
    p.last=day
  }
  p.games++
  p.hits+=round.correct
  p.run=Math.max(p.run,round.bestRun)
  if (round.kind==='tour' && round.correct>=5 && !p.stamps.includes(round.provinceIndex)) {
    p.stamps.push(round.provinceIndex)
    return true
  }
  return false
}
export function missions(p) {
  return [
    ['Termina una partida',p.games,1],
    ['Consigue 10 aciertos',p.hits,10],
    ['Encadena 4 aciertos',p.run,4]
  ].map(([title,value,goal],i)=>({title,goal,value:Math.min(goal,value),done:value>=goal,opened:Boolean(p.opened & (1<<i))}))
}
function give(player, prize) {
  if(typeof prize==='number') player.coins+=prize
  else player.adventure[prize]++
  return prize
}
export function spin(player,random=Math.random) {
  const p=today(player.adventure)
  if(p.spin!==null) return null
  p.spin=Math.floor(random()*prizes.length)
  return give(player,prizes[p.spin])
}
export function unlock(player,i,random=Math.random) {
  const p=today(player.adventure)
  const mission=missions(p)[i]
  if (!mission?.done || mission.opened) return null
  p.opened |= 1<<i
  const prize=i===0 ? 5*Math.min(p.streak,7) : prizes[Math.floor(random()*prizes.length)]
  return give(player,prize)
}
