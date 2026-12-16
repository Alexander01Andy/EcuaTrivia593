// Alcance limitado a EcuaTrivia. No intercepta ni almacena solicitudes.
self.addEventListener('notificationclick',event=>{
  event.notification.close()
  event.waitUntil((async()=>{
    const root=new URL(self.registration.scope)
    const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true})
    const game=windows.find(w=>new URL(w.url).pathname===root.pathname)
    if (game) {
      await game.focus()
      game.postMessage('ecua593-avisos')
    } else await self.clients.openWindow(new URL('#avisos',root).href)
  })())
})
