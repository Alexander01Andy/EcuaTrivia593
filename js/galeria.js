// Cada lámina WebP se comparte en memoria entre preguntas y opciones.
// El modo visual también ofrece una pista de texto si no llega la imagen.
const sheets = new Map()
let currentTile
const tones = ['#9d4008','#1854ac','#7436af','#af2747','#00774e','#006f80','#a82480']
const $ = id => document.getElementById(id)

function load(sheet) {
  if (!sheets.has(sheet)) {
    const source = new URL('../assets/preguntas/' + sheet + '.webp', import.meta.url)
    const image = new Image()
    const ready = new Promise(resolve => {
      image.onload = () => resolve(source.href)
      image.onerror = () => {
        sheets.delete(sheet)
        resolve(null)
      }
    })
    sheets.set(sheet,ready)
    image.src = source.href
  }
  return sheets.get(sheet)
}

export function illustration({sheet, cell}) {
  const tile = document.createElement('i')
  tile.className = 'picture'
  if (sheet === 'cocina') tile.classList.add('food')
  tile.setAttribute('aria-hidden','true')
  const [cols,rows] = sheet === 'cocina' ? [5,8] : [6,6]
  tile.style.setProperty('--size', cols*100 + '% ' + rows*100 + '%')
  tile.style.setProperty('--position', (cell%cols)*100/(cols-1) + '% ' +
    Math.floor(cell/cols)*100/(rows-1) + '%')
  load(sheet).then(url => {
    if (!url) {
      tile.remove()
      return
    }
    tile.style.setProperty('--image','url("' + url + '")')
    tile.classList.add('visible')
  })
  return tile
}

export function showPicture(item, answered = false) {
  const { prompt, reveal } = item.pictures
  $('topic').style.setProperty('--tone',tones[item.id])
  if (!answered || prompt !== reveal) {
    const art = answered ? reveal : prompt
    const tile = illustration(art)
    $('zoom').hidden = true
    $('scene').replaceChildren(tile)
    const revealClue = () => {
      if (item.clue && !answered && !$('clue').hidden && currentTile === tile) $('clue').open = true
    }
    currentTile = tile
    const delay = item.clue && !answered ? setTimeout(revealClue,2500) : null
    load(art.sheet).then(url => {
      clearTimeout(delay)
      if (!url) revealClue()
      if (tile.isConnected && url) $('zoom').hidden = false
    })
  }
  if (!answered) load(reveal.sheet)
}

export function enlarge(item, answered) {
  const {prompt,reveal,choices} = item.pictures
  $('galleryTitle').textContent = item.question
  const art = $('galleryArt')
  art.replaceChildren(illustration(answered ? reveal : prompt))
  if (choices) {
    item.answers.forEach((value,i) => {
      const caption = document.createElement('span')
      caption.append(illustration(choices[value]),'ABCD'[i] + ' · ' + value)
      art.append(caption)
    })
  }
  $('gallery').showModal()
  $('gallery').scrollTop = 0
}

export function review(queue, replies) {
  const list = $('reviewList')
  list.replaceChildren()
  queue.forEach(({question,correct,detail,pictures},index) => {
    const card = document.createElement('li')
    const summary = document.createElement('summary')
    const entry = document.createElement('details')
    const right = correct === replies[index]
    const heading = document.createElement('strong')
    const status = document.createElement('small')
    status.textContent = (index+1) + ' · ' + (right ? 'Acierto' : replies[index] === null ? 'Sin tiempo' : 'Para repasar')
    heading.append(status,correct)
    summary.append(illustration(pictures.reveal),heading)
    entry.append(summary)
    const text = document.createElement('p')
    text.textContent = question
    entry.append(text)
    if (!right && replies[index] !== null) {
      const wrong = document.createElement('p')
      wrong.textContent = 'Tu respuesta fue «' + replies[index] + '».'
      entry.append(wrong)
    }
    const explanation = document.createElement('p')
    explanation.textContent = detail
    entry.append(explanation)
    card.classList.toggle('success',right)
    card.append(entry)
    list.append(card)
  })
  $('review').showModal()
  $('review').scrollTop = 0
}
