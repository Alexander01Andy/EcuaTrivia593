import {categories} from './partida.js?v=14'
const $=id=>document.getElementById(id)
export const survivalTime=index=>Math.max(8,20-2*Math.floor(index/10))
export const sectorAngle=index=>360*index/categories.length

export function categoryWheel(start,playSound) {
  const panel=$('categoryDialog')
  const spin=$('spinCategory')
  const disc=$('selectorDisc')
  const prize=$('categoryPrize')
  let chosen=null, pending
  categories.forEach((name,i)=>{
    const icon=document.createElement('span')
    icon.className='art'
    icon.title=name
    icon.style.setProperty('--angle',sectorAngle(i)+'deg')
    icon.style.backgroundPosition=(i%4)*100/3+'% '+Math.floor(i/4)*100+'%'
    disc.append(icon)
  })
  spin.onclick=()=>{
    if (chosen!==null) {
      panel.close()
      start(chosen,null,'roulette')
      return
    }
    spin.disabled=true
    const index=Math.floor(Math.random()*categories.length)
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
    disc.style.transitionDuration=reduced?'0s':'1.9s'
    disc.style.transform='rotate('+(1440-sectorAngle(index))+'deg)'
    playSound(392,523,659)
    prize.textContent='¡A ver qué te toca!'
    pending=setTimeout(()=>{
      if (!panel.open) return
      chosen=index
      prize.textContent=categories[index]+' · Gana 10 monedas por acierto en esta categoría.'
      spin.textContent='¡Jugar ahora!'
      spin.disabled=false
      playSound(784,988,1175)
    },reduced?0:1920)
  }
  panel.addEventListener('close',()=>clearTimeout(pending))
  return ()=>{
    chosen=null
    disc.style.transitionDuration='0s'
    disc.style.transform='rotate(0deg)'
    spin.disabled=false
    spin.textContent='Girar la ruleta'
    prize.textContent='El giro elige la primera categoría. ¡Sus aciertos valen el doble de monedas!'
    panel.showModal()
  }
}

export function challengeBar(round){
  const bar=$('challengeBar')
  bar.hidden=!round.survival && round.kind!=='roulette'
  if(round.survival){
    const hearts=document.createElement('strong')
    hearts.setAttribute('aria-label',round.lives+' vidas restantes')
    for(let i=0;i<3;i++){
      const heart=document.createElement('i')
      heart.textContent='♥'
      heart.className=i<round.lives?'alive':'lost'
      hearts.append(heart)
    }
    bar.replaceChildren(hearts,'Ronda '+(1+Math.floor(round.index/10))+' · '+round.correct+' aciertos')
  }else if(!bar.hidden){
    bar.textContent='Monedas ×2 · '+categories[round.doubleCategory]
  }
}
