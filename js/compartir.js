const $ = id => document.getElementById(id)

export function shareResult({ correct, points, region, daily, practice, kind }) {
  const link = new URL(location.pathname, location.origin)
  if (daily) link.hash = 'reto'
  if (kind === 'visual' || kind === 'study') link.hash = kind
  const mode = kind === 'visual' ? 'Ojo de águila' : kind === 'study' ? 'Sin apuro · práctica' :
    practice ? 'Práctica' : daily ? 'Reto diario' : 'Copa Nacional'
  const text = 'EcuaTrivia 593 🇪🇨 · ' + mode + ' · ' + correct + '/10 aciertos · ' + points +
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
