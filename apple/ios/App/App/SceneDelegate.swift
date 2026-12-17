import UIKit
import Capacitor
import WebKit

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = CAPBridgeViewController()
        window?.makeKeyAndVisible()
        #if DEBUG && targetEnvironment(simulator)
        if ProcessInfo.processInfo.arguments.contains("--prueba-ecua"),
           let controller = window?.rootViewController as? CAPBridgeViewController {
            Task { @MainActor in
                await self.smokeTest(controller)
            }
        }
        #endif

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}

#if DEBUG && targetEnvironment(simulator)
// Solo en un simulador nuevo de CI. No se piden permisos ni se comparten resultados.
extension SceneDelegate {
    @MainActor
    func smokeTest(_ controller: CAPBridgeViewController) async {
        let docs = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
        func report(_ value: String, _ name: String) throws {
            try value.write(to: docs.appendingPathComponent(name), atomically: true, encoding: .utf8)
        }
        do {
            try report("Iniciando", "estado")
            var ready = false
            for _ in 0..<90 {
                try await Task.sleep(nanoseconds: 300_000_000)
                if let view = controller.webView,
                   let state = try? await view.evaluateJavaScript("document.querySelector('#play:enabled') ? 'listo' : document.readyState + ' ' + document.querySelector('#loadingError')?.hidden") as? String {
                    try report(state, "estado")
                    if state == "listo" { ready = true; break }
                }
            }
            guard ready, let web = controller.webView else {
                try report("No se pudo iniciar el juego", "fallo")
                return
            }
            let steps = [
                ("01-inicio", "return !!(window.Capacitor.Plugins.Share && window.Capacitor.Plugins.Haptics && window.Capacitor.Plugins.LocalNotifications && !JSON.parse(localStorage.ecua593).contribute)"),
                ("02-ruleta", "click('roulette'); return get('categoryDialog').open"),
                ("03-mapa", "get('categoryDialog').close(); click('tile-tour'); return get('tourDialog').open"),
                ("04-batalla", "get('tourDialog').close(); click('battle'); return get('battleDialog').open"),
                ("05-visual", "get('battleDialog').close(); click('visual'); click('modePlay'); return !get('game').hidden && get('answers').children.length===4"),
                ("06-lupa", "click('zoom'); return get('gallery').open"),
                ("07-partida", """
                get('gallery').close(); click('exit'); click('quit'); click('play');
                return !get('game').hidden && get('answers').children.length===4
                """),
                ("08-resultado", """
                const cats=new Set()
                for(let i=0;i<10;i++){
                  cats.add(get('category').textContent)
                  get('answers').children[0].click(); click('next')
                }
                return cats.size===7 && !get('result').hidden && JSON.parse(localStorage.ecua593).played===1 &&
                  decodeURIComponent(get('invite').href).includes('alexander01andy.github.io/EcuaTrivia593/#pana=')
                """)
            ]
            for (name, action) in steps {
                try report(name, "estado")
                let code = "(()=>{const get=id=>document.getElementById(id),click=id=>get(id).click(); " + action + "})()"
                let passed = try await web.evaluateJavaScript(code)
                guard (passed as? Bool) == true else {
                    try report("Error en " + name, "fallo")
                    return
                }
                try await Task.sleep(nanoseconds: 1_100_000_000)
                try report(name, "captura")
                for _ in 0..<60 {
                    if FileManager.default.fileExists(atPath: docs.appendingPathComponent(name + ".ok").path) { break }
                    try await Task.sleep(nanoseconds: 200_000_000)
                }
            }
            try report("OK", "fin")
        } catch {
            try? report(String(describing: error), "fallo")
        }
    }
}
#endif
