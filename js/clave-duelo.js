// Cada invitación tiene su propia clave de lectura. Solo su huella viaja en el enlace.
export const duelLifetime = 7*86400000
export const duelLimit = 20
export const duelCode = /^[a-f0-9]{32}$/
export async function writeCode(secret) {
  const digest = await crypto.subtle.digest('SHA-256',new TextEncoder().encode('ecua-duelo:'+secret))
  return Array.from(new Uint8Array(digest,0,16),n=>n.toString(16).padStart(2,'0')).join('')
}
