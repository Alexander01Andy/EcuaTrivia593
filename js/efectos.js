// Cada nota combina un golpe breve y dos armónicos con distintas caídas.
export function instrument(context, notes, style='chime') {
  const out=context.createGain()
  out.connect(context.destination)
  const base=context.currentTime+.006
  const soft=style==='tick' || style==='page'
  const low=style==='miss'
  notes.forEach((hz,i)=>{
    const start=base+i*(soft ? 0.044:.095)
    const length=soft ? 0.085:low ? 0.24:.42
    const harmonics=soft?[1,2]:low?[1,1.5,2]:[1,2,3.98]
    harmonics.forEach((factor,k)=>{
      const osc=context.createOscillator()
      const gain=context.createGain()
      osc.type=low && k===0?'triangle':'sine'
      osc.frequency.setValueAtTime(hz*factor,start)
      if (low || soft) osc.frequency.exponentialRampToValueAtTime(hz*factor*(low ? 0.7:.84),start+length)
      gain.gain.setValueAtTime(.0001,start)
      gain.gain.exponentialRampToValueAtTime((soft ? 0.034:.085)/(1+k*2),start+.008)
      gain.gain.exponentialRampToValueAtTime(.0001,start+length/(1+.38*k))
      osc.connect(gain).connect(out)
      osc.start(start)
      osc.stop(start+length+.01)
    })
  })
  return out
}

export function soundboard(player) {
  let context
  const active=new Set()
  function play(notes,style) {
    if (!player.sound || document.hidden || !window.AudioContext) return
    try {
      context ??= new AudioContext()
      if (context.state==='suspended') context.resume().catch(()=>{})
      const output=instrument(context,notes,style)
      active.add(output)
      setTimeout(()=>{ output.disconnect(); active.delete(output) },1500)
    } catch { /* El juego puede continuar sin acceso al dispositivo de sonido. */ }
  }
  return {
    chime:(...notes)=>play(notes),
    stop:()=>{ for (const output of active) output.disconnect() },
    page:()=>play([392,587],'page'),
    miss:()=>play([330,247],'miss'),
    tick:last=>play([last?988:698],'tick'),
    hit:streak=>play(streak%5===0?[523,659,784,1047,1319,1568]:streak>=3?[659,784,988,1319]:[523,659,784]),
    finish:score=>play(score===10?[392,523,659,784,1047,1319,1568]:[392,523,659,784,1047])
  }
}

export function celebrate(topic,right) {
  topic.classList.add(right?'hit':'miss')
  if (!right || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const burst=document.createElement('span')
  burst.className='sparks'
  burst.setAttribute('aria-hidden','true')
  for(let i=0;i<18;i++){
    const spark=document.createElement('i')
    spark.style.left=(i+.5)*100/18+'%'
    spark.style.setProperty('--tilt',(i%2?1:-1)*(12+i%5*7)+'px')
    spark.style.animationDelay=(i%5*33)+'ms'
    burst.append(spark)
  }
  topic.append(burst)
  setTimeout(()=>burst.remove(),1100)
}
