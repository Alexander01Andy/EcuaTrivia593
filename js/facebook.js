import { facebookAppId } from './facebook-config.js'

const $=id=>document.getElementById(id)
const storageKey='ecua593.facebook'
let ready

// La primera acción da permiso para cargar el SDK. La segunda abre la ventana
// de Meta directamente desde el toque del jugador, incluso en Safari.
function loadSDK() {
  if (ready) return ready
  ready=new Promise((resolve,reject)=>{
    const script=document.createElement('script')
    const timeout=setTimeout(fail,15000)
    function fail(){
      clearTimeout(timeout)
      script.remove()
      ready=null
      reject(new Error('No se pudo cargar Facebook. Revisa la conexión e inténtalo otra vez.'))
    }
    script.src='https://connect.facebook.net/es_LA/sdk.js'
    script.crossOrigin='anonymous'
    script.referrerPolicy='no-referrer'
    script.async=true
    script.onerror=fail
    script.onload=()=>{
      clearTimeout(timeout)
      try {
        window.FB.init({appId:facebookAppId,autoLogAppEvents:false,cookie:false,xfbml:false,status:false,version:'v23.0'})
        resolve(window.FB)
      } catch { fail() }
    }
    document.head.append(script)
  })
  return ready
}

function login(sdk){
  return new Promise((resolve,reject)=>{
    sdk.login(response=>{
      const user=response?.authResponse?.userID
      if (response?.status!=='connected' || !user) return reject(new Error('Se canceló la conexión. Puedes seguir jugando.'))
      sdk.api('/me',{fields:'id,first_name'},profile=>{
        if (!profile || profile.error || profile.id!==user || !profile.first_name?.trim()) {
          return reject(new Error('No se pudo verificar el perfil. Inténtalo otra vez.'))
        }
        resolve({id:user,name:profile.first_name.trim().slice(0,24)})
      })
    },{scope:'public_profile'})
  })
}

export function facebookProfile() {
  const box=$('facebookProfile')
  if(!/^\d{5,24}$/.test(facebookAppId) || location.protocol!=='https:') return
  box.hidden=false
  const button=$('fbConnect')
  const state=$('fbState')
  let sdk,attempt=0
  function display() {
    button.disabled=false
    let linked=false
    try { linked=!!localStorage.getItem(storageKey) } catch { /* Se avisa al intentar guardar. */ }
    $('fbForget').hidden=!linked
    state.textContent=linked?'Hay una cuenta vinculada en este navegador.':''
    button.textContent=sdk?'Continuar con Facebook':'Cargar Facebook'
  }
  $('editor').addEventListener('close',()=>{attempt++;display()})
  $('fbForget').onclick=()=>{
    try {
      localStorage.removeItem(storageKey)
      attempt++
      display()
      state.textContent='Cuenta desvinculada en este navegador. Se conserva tu progreso.'
    } catch { state.textContent='Revisa el permiso de almacenamiento de este navegador.' }
  }
  button.onclick=async()=>{
    const current=++attempt
    button.disabled=true
    try {
      if(!sdk) {
        sdk=await loadSDK()
        if (current===attempt) display()
        return
      }
      const account=await login(sdk)
      const bytes=new TextEncoder().encode(facebookAppId+'|'+account.id)
      const hash=await crypto.subtle.digest('SHA-256',bytes)
      if (current!==attempt) return
      const fingerprint=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
      try {
        const previous=localStorage.getItem(storageKey)
        if(previous && previous!==fingerprint) {
          state.textContent='Este perfil ya está vinculado a otra cuenta. Desvincúlala antes de cambiar.'
          return
        }
        localStorage.setItem(storageKey,fingerprint)
      } catch {
        state.textContent='Se necesita almacenamiento local para vincular la cuenta.'
        return
      }
      display()
      state.textContent='¡Hola, '+account.name+'! Tu cuenta está vinculada en este navegador.'
    } catch(error) {
      if(current===attempt) state.textContent=error.message
    } finally {
      if (current===attempt) button.disabled=false
    }
  }
  display()
}
