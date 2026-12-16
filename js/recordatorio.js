import { missions } from './premios.js'

// Solo se consultan los datos locales de la partida. No se envían a terceros.
export function pendientes(p,daily) {
  const items = []
  if (p.streak && p.last !== daily.day) items.push({
    id:'play', title:'¡Cuida tu racha de '+p.streak+(p.streak===1?' día!':' días!'),
    text:'Termina una partida antes de medianoche en Ecuador continental.', art:'streak'
  })
  if (!daily.complete) items.push({
    id:'daily', title:'Tu reto diario está listo', text:'Diez preguntas nuevas para sumar puntos.', art:'daily'
  })
  const count=missions(p).filter(m=>m.done&&!m.opened).length
  if (count) items.push({
    id:'tile-chests', title:count===1?'Tienes un cofre listo':'Tienes '+count+' cofres listos',
    text:'Entra a Misiones y recoge tu premio.',art:'chests'
  })
  if (p.spin===null) items.push({
    id:'tile-wheel', title:'¡Gira la ruleta gratis!', text:'Hoy puedes ganar monedas o comodines.',art:'wheel'
  })
  return items
}

const pad = n => String(n).padStart(2,'0')
export const localDay = d => [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('')
export const validTime = time => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)
export function due(time,last,now) {
  if (!validTime(time) || last===localDay(now)) return false
  return pad(now.getHours())+':'+pad(now.getMinutes())===time
}

// Hora flotante según RFC 5545. Sigue la hora local del jugador cuando viaja.
export function reminderFile(time,now=new Date()) {
  if (!validTime(time)) throw new Error('Hora inválida')
  const [hours,minutes]=time.split(':').map(Number)
  const start=new Date(now)
  start.setHours(hours,minutes,0,0)
  if (start<=now) start.setDate(start.getDate()+1)
  const link='https://alexander01andy.github.io/EcuaTrivia593/#reto'
  return [
    'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//EcuaTrivia 593//Reto diario//ES',
    'BEGIN:VEVENT','UID:reto-diario-593@alexander01andy.github.io',
    'DTSTAMP:'+now.toISOString().replace(/[-:]|\.\d{3}/g,''),
    'DTSTART:'+localDay(start)+'T'+pad(hours)+pad(minutes)+'00',
    'DURATION:PT5M','RRULE:FREQ=DAILY','SUMMARY:¡Ponte pilas! Reto diario de EcuaTrivia 593',
    'URL:'+link,'DESCRIPTION:Reto '+link,
    'BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:PT0S',
    'DESCRIPTION:¡Tu reto diario te espera!','END:VALARM','END:VEVENT','END:VCALENDAR',''
  ].join('\r\n')
}
