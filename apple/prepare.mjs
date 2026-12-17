// Se trabaja solo sobre la copia iOS. Un cambio incompatible en la web detiene la compilación.
import {cp,readFile,writeFile,mkdir,rm} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
await rm('web',{recursive:true,force:true})
await mkdir('web')
for(const part of ['index.html','privacidad.html','assets','js','css','data','juego.webmanifest']){
  await cp('../'+part,'web/'+part,{recursive:true})
}
await cp('iphone.js','web/js/iphone.js')
await cp('iphone.css','web/css/iphone.css')
async function patch(path,changes){
  let body=await readFile('web/'+path,'utf8')
  for(const [from,to] of changes){
    if(body.split(from).length!==2) throw Error(path+' · revisar integración de '+from)
    body=body.replace(from,()=>to)
  }
  await writeFile('web/'+path,body)
}
await patch('index.html',[
  ['initial-scale=1','initial-scale=1, viewport-fit=cover'],
  ['</head>','<link rel="stylesheet" href="css/iphone.css">\n</head>'],
  ['Para recibir un aviso con el juego cerrado, importa el evento diario en tu calendario y activa su alerta.',
   'Activa un aviso diario en este iPhone, incluso con el juego cerrado. Puedes desactivarlo aquí.'],
  ['Añadir al calendario','Activar recordatorio'],
  ['Puedes eliminar la serie de eventos desde tu calendario.','En la misma campana puedes desactivar el aviso de iPhone.'],
  ['<fieldset><legend>Elige tu avatar', '<label id="touchLabel"><input type="checkbox" id="touchEnabled"> Vibración al responder</label><fieldset><legend>Elige tu avatar'],
  ['href="privacidad.html"','href="https://alexander01andy.github.io/EcuaTrivia593/privacidad.html"']
])
// La aplicación tiene origen capacitor://localhost. Las invitaciones deben abrir la web pública.
await patch('js/aventuras.js',[['new URL(location.pathname,location.origin)',"new URL('https://alexander01andy.github.io/EcuaTrivia593/')"]])
await patch('js/compartir.js',[
  ['new URL(location.pathname, location.origin)',"new URL('https://alexander01andy.github.io/EcuaTrivia593/')"],
  ['if (navigator.share) {','if (window.Capacitor?.Plugins?.Share) {'],
  ['await navigator.share({ text })','await window.Capacitor.Plugins.Share.share({ text })']
])
await patch('js/torneo.js',[["location.origin === 'https://alexander01andy.github.io'","window.Capacitor?.getPlatform() === 'ios'"]])
for(const path of ['marcador','ligas','batalla','duelos']){
  await patch('js/'+path+'.js',[['fetch(','nativeScoreRequest(']])
  const file='web/js/'+path+'.js'
  await writeFile(file,"import { nativeScoreRequest } from './iphone.js'\n"+await readFile(file,'utf8'))
}
await patch('js/juego.js',[
  ['const storageKey =', "import { setupPhone, tactile } from './iphone.js'\nconst storageKey ="],
  ['playerOpinion()', 'playerOpinion()\nsetupPhone()'],
  ["celebrate($('topic'),right)", "celebrate($('topic'),right)\n  tactile(right)"]
])
await patch('js/avisos.js',[
  ['const supported=window.isSecureContext','const supported=false && window.isSecureContext'],
  ['Para recibir avisos en este dispositivo, usa el calendario.',''],
  ['Hora local guardada. Si ya importaste el evento, ajusta también la hora en tu calendario.','Hora local guardada.']
])
