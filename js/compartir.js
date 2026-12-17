const $ = id => document.getElementById(id)

export function shareResult({ correct, points, region, daily, practice, kind }) {
  const link = new URL(location.pathname, location.origin)
  if (daily) link.hash = 'reto'
  if (['visual','study','roulette','survival'].includes(kind)) link.hash = kind
  if (kind==='battle') link.hash='batalla'
  const mode = kind==='battle' ? 'Batalla de provincias' : kind==='roulette' ? 'Ruleta del Ecuador' : kind==='survival' ? 'El último en pie' : kind === 'visual' ? 'Ojo de águila' : kind === 'study' ? 'Sin apuro · práctica' :
    practice ? 'Práctica' : daily ? 'Reto diario' : 'Copa Nacional'
  $('opinionMode').textContent = ({tri:'La Tri',culture:'Modo ñaño',tour:'Recorre Ecuador',duel:'Reta a tu pana'})[kind] || mode
  const text = 'EcuaTrivia 593 🇪🇨 · ' + mode + ' · ' + correct + (kind==='survival'?' aciertos · ':'/10 aciertos · ') + points +
    ' puntos' + (region ? ' · ' + region : '') + '. ¿Puedes superarme? ' + link.href

  $('shared').textContent = ''
  $('whatsapp').href = 'https://wa.me/?text=' + encodeURIComponent(text)
  // Facebook admite el enlace; el jugador decide si pega su resultado en el mensaje.
  $('facebook').href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(link.href)
  $('facebook').onclick = () => copy('Resultado copiado. Puedes pegarlo en tu publicación de Facebook.')
  async function copy(message) {
    try {
      await navigator.clipboard.writeText(text)
      $('shared').textContent = message
    } catch {
      $('shared').textContent = text
    }
  }
  $('share').onclick = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ text })
        return
      } catch (error) {
        if (error.name === 'AbortError') return
      }
    }
    await copy('Resultado copiado')
  }
}

// El jugador elige a quién entregar el comentario. No se guarda en el perfil.
export function playerOpinion() {
  const panel=$('opinionDialog')
  const stars=$('stars')
  const comment=$('comment')
  let rating=0
  function preview() {
    const message=comment.value.trim()
    const ready=Boolean(rating || message)
    const parts=['EcuaTrivia 593 · '+$('opinionMode').textContent]
    if(rating) parts.push(rating+'/5 estrellas')
    if(message) parts.push(message)
    const text=parts.join('\n')
    $('opinionPreview').textContent=ready?text:'Marca estrellas o escribe tu opinión.'
    $('copyOpinion').disabled=!ready
    $('sendOpinion').hidden=!ready
    if(ready) $('sendOpinion').href='https://wa.me/?text='+encodeURIComponent(text)
    else $('sendOpinion').removeAttribute('href')
    $('opinionStatus').textContent=''
    for (const [i,star] of [...stars.children].entries()) {
      star.setAttribute('aria-pressed',rating===i+1)
      star.classList.toggle('filled',i<rating)
    }
  }
  for(let i=1;i<=5;i++){
    const star=document.createElement('button')
    star.textContent='★'
    star.setAttribute('aria-label',i+(i===1?' estrella':' estrellas'))
    star.onclick=()=>{ rating=rating===i?0:i; preview() }
    stars.append(star)
  }
  comment.oninput=preview
  $('copyOpinion').onclick=async()=>{
    try {
      await navigator.clipboard.writeText($('opinionPreview').textContent)
      $('opinionStatus').textContent='Opinión copiada. Puedes pegarla en un mensaje.'
    } catch {
      $('opinionStatus').textContent='Mantén pulsado el texto de arriba para copiarlo.'
    }
  }
  $('opinion').onclick=()=>{ preview(); panel.showModal() }
  panel.addEventListener('close',()=>{ rating=0; comment.value=''; preview() })
}
