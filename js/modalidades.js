import { distinct, family, deal } from './sorteo.js'
import { visual } from '../data/visual.js'
import { football } from '../data/tri.js'
import { shuffle, newRound } from './partida.js?v=14'

export const modeNames = {survival:'Supervivencia',roulette:'Ruleta',visual:'Ojo de águila',study:'Sin apuro',tri:'La Tri',culture:'Modo ñaño',tour:'Recorre Ecuador',duel:'Reta a tu pana'}
export function themed(bank,kind,province,seen) {
  if (kind==='visual') return newRound(bank.map((_,id)=>visual.filter(item=>item.id===id)),undefined,Math.random,seen)
  if (kind==='study') return newRound(bank,undefined,Math.random,seen)
  if (kind==='tri') {
    const groups = bank.map((_,id)=>football.filter(item=>item.id===id))
    const pool=distinct(shuffle(groups[4]),seen)
    return shuffle([...groups.filter((_,i)=>i!==4).map(group=>distinct(shuffle(group),seen).pop()),...pool.slice(-4)])
  }
  if (kind==='culture') {
    const filtered=bank.map((pool,id)=>distinct(shuffle(pool.filter(q=> id===6 ? q.code>=576 :
      id===2 ? q.code>=225 : id===3 ? q.code>=235 : true)),seen))
    return deal(filtered,shuffle([0,1,2,2,3,3,4,5,6,6]))
  }
  const capital=bank[1].find(item=>item.code===19+province*2)
  const pools=bank.map(pool=>pool.filter(q=>family(q)!==family(capital)))
  const queue=newRound(pools,1,Math.random,seen)
  queue[0]=capital
  return queue
}

// Cada grupo de tres dígitos en base 36 representa una fila y una de las 24
// permutaciones posibles. El enlace es recreativo y no concede premios.
const orders = []
function permute(used,rest) {
  if (!rest.length) orders.push(used)
  for(const i of rest) permute([...used,i],rest.filter(j=>i!==j))
}
permute([],[0,1,2,3])

export function duelHash(queue,points) {
  const code=queue.map(q=>{
    const order=orders.findIndex(indices=>indices.every((n,i)=>q.answers[i]===q.original[n]))
    return (q.code*24+order).toString(36).padStart(3,'0')
  }).join('')
  return '#pana='+points+'-'+code
}
export function parseDuel(hash,bank) {
  const match=/^#pana=(\d{1,4})-([a-z0-9]{30})$/.exec(hash)
  if(!match || Number(match[1])>2350 || Number(match[1])%50) return null
  const items = new Map([...bank.flat(),...football,...visual].map(item=>[item.code,item]))
  const queue=[]
  for(const segment of match[2].match(/.../g)){
    const value=parseInt(segment,36)
    const item=items.get(Math.floor(value/24))
    if(!item || queue.some(q=>q.code===item.code)) return null
    queue.push({...item,original:item.answers,answers:orders[value%24].map(i=>item.answers[i])})
  }
  if(new Set(queue.map(q=>q.id)).size!==7) return null
  return {target:Number(match[1]),queue}
}
