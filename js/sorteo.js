// Cada familia agrupa enunciados sobre un mismo dato, incluidas preguntas inversas.
const related = [
  [0,115],[1,116],[2,119],[6,45],[7,225],[9,128],[10,235,610,715],
  [11,237,716],[13,552],[14,316],[15,317,556,720],[16,382],[17,388],
  [227,711],[228,712],[234,713],[241,718],
  [273,717],[285,611],[295,609,719],[526,618],[540,709],[560,722],
  [366,725],[390,726],[380,727],[374,729],[598,621]
]
const aliases = new Map(related.flatMap(group=>group.map(code=>[code,group[0]])))
export const family = item => aliases.get(item.pair ?? item.code) ?? item.pair ?? item.code

const storage='ecua593.historial'
export function historyOfGames() {
  let ids=[]
  try {
    const data=JSON.parse(localStorage.getItem(storage))
    if (Array.isArray(data)) ids=data.filter(Number.isSafeInteger).slice(-758)
  } catch { /* En modo privado se recuerda durante la sesión. */ }
  return {
    order:()=>new Map(ids.map((id,i)=>[id,i+1])),
    remember(item) {
      const id=family(item)
      ids=ids.filter(n=>n!==id).concat(id).slice(-758)
      try { localStorage.setItem(storage,JSON.stringify(ids)) } catch {}
    }
  }
}

// Los empates conservan el orden aleatorio. Cada grupo aporta una sola pregunta.
export function distinct(shuffled,seen) {
  const groups=new Map()
  for (const q of shuffled) if (!groups.has(family(q))) groups.set(family(q),q)
  const items=[...groups.values()]
  if (seen?.size) items.sort((a,b)=>(seen.get(family(b))||0)-(seen.get(family(a))||0))
  return items
}

// Algunas familias aparecen en dos categorías (por ejemplo Quito y la UNESCO).
export function deal(draws,order) {
  const used=new Set()
  return order.map(id=>{
    let item
    do { item=draws[id].pop() } while (item && used.has(family(item)))
    if (!item) throw new Error('Faltan preguntas distintas para la categoría')
    used.add(family(item))
    return item
  })
}
