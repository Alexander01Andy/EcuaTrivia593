package io.github.alexander01andy.ecuatrivia593.test;

import android.app.Activity;
import android.app.Instrumentation;
import android.content.Intent;
import android.graphics.Bitmap;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebView;
import java.io.File;
import java.io.FileOutputStream;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;

// Instrumentación separada del AAB. Solo se instala en un emulador nuevo de CI.
public class GameTest extends Instrumentation {
    private WebView game;
    private static final String APP = "io.github.alexander01andy.ecuatrivia593";

    @Override public void onCreate(Bundle args) {
        super.onCreate(args);
        start();
    }

    private WebView findWebView(View root) {
        if (root instanceof WebView) return (WebView)root;
        if (root instanceof ViewGroup) {
            ViewGroup group = (ViewGroup)root;
            for (int i=0; i<group.getChildCount(); i++) {
                WebView web = findWebView(group.getChildAt(i));
                if (web!=null) return web;
            }
        }
        return null;
    }

    private boolean js(String code) throws Exception {
        CountDownLatch done = new CountDownLatch(1);
        AtomicReference<String> result = new AtomicReference<>();
        String program = "(()=>{const g=id=>document.getElementById(id),click=id=>g(id).click();"+code+"})()";
        runOnMainSync(()->game.evaluateJavascript(program,value->{result.set(value);done.countDown();}));
        if (!done.await(15,TimeUnit.SECONDS)) throw new AssertionError("WebView sin respuesta");
        return "true".equals(result.get());
    }

    private void waitUntil(String expression) throws Exception {
        for(int i=0; i<90; i++) {
            if(js("return !!("+expression+")")) return;
            SystemClock.sleep(300);
        }
        throw new AssertionError("No visible: "+expression);
    }

    private void step(String action) throws Exception {
        if(!js(action+";return true")) throw new AssertionError(action);
    }

    private void capture(String name) throws Exception {
        android.util.Log.i("GameTest",name);
        CountDownLatch drawn=new CountDownLatch(1);
        runOnMainSync(()->game.postVisualStateCallback(1,new WebView.VisualStateCallback(){
            @Override public void onComplete(long id){ drawn.countDown(); }
        }));
        if (!drawn.await(20,TimeUnit.SECONDS)) throw new AssertionError("Sin imagen "+name);
        SystemClock.sleep(2000);
        Bitmap screenshot=getUiAutomation().takeScreenshot();
        File file=new File(getTargetContext().getExternalFilesDir(null),name+".png");
        try(FileOutputStream output=new FileOutputStream(file)){
            if(!screenshot.compress(Bitmap.CompressFormat.PNG,100,output)) throw new AssertionError(name);
        } finally { screenshot.recycle(); }
    }

    @Override public void onStart() {
        Bundle report=new Bundle();
        try {
            Intent intent=new Intent(Intent.ACTION_MAIN).setClassName(APP,APP+".GameActivity")
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            android.util.Log.i("GameTest","Abriendo la actividad");
            Activity activity=startActivitySync(intent);
            android.util.Log.i("GameTest","Buscando WebView");
            runOnMainSync(()->game=findWebView(activity.getWindow().getDecorView()));
            waitUntil("g('play') && !g('play').disabled");
            if(js("return JSON.parse(localStorage.ecua593).contribute")) throw new AssertionError("Se requiere perfil sin participación");
            capture("01-inicio");
            step("click('visual');click('modePlay')");
            waitUntil("document.querySelector('#scene .visible')");
            SystemClock.sleep(500);
            step("click('zoom')");
            waitUntil("document.querySelector('#galleryArt .visible')");
            capture("02-lupa");
            step("g('gallery').close();click('exit');click('quit');click('tile-tour')");
            waitUntil("g('tourDialog').open");
            capture("03-mapa");
            step("g('tourDialog').close();click('roulette')");
            waitUntil("g('categoryDialog').open");
            capture("04-ruleta");
            step("g('categoryDialog').close();click('survival');click('modePlay')");
            waitUntil("g('challengeBar').querySelectorAll('.alive').length===3");
            capture("05-vidas");
            step("click('exit');click('quit');click('battle')");
            waitUntil("g('battleDialog').open");
            capture("06-batalla");
            step("g('battleDialog').close();click('tile-wheel')");
            waitUntil("g('wheelDialog').open");
            capture("07-premios");
            step("g('wheelDialog').close();click('play')");
            waitUntil("document.querySelector('#scene .visible')");
            capture("08-clasico");
            if(!js("const cats=new Set();for(let i=0;i<10;i++){cats.add(g('category').textContent);"+
                "g('answers').children[0].click();click('next')}return cats.size===7 && !g('result').hidden"+
                " && JSON.parse(localStorage.ecua593).played===1 && decodeURIComponent(g('invite').href).includes('#pana=')"))
                throw new AssertionError("Partida, categorías, perfil o duelo");
            step("click('back');click('profile')");
            waitUntil("g('editor').open && !document.querySelector('.privacyLink').target");
            step("document.querySelector('.privacyLink').click()");
            waitUntil("location.pathname.endsWith('privacidad.html') && document.querySelector('a[href=\"soporte.html\"]')");
            step("document.querySelector('a[href=\"soporte.html\"]').click()");
            waitUntil("location.pathname.endsWith('soporte.html') && document.querySelector('h1')");
            report.putString("resultado","ECUATRIVIA_OK");
            finish(Activity.RESULT_OK,report);
        } catch(Throwable ex){
            report.putString("fallo", android.util.Log.getStackTraceString(ex));
            try {capture("diagnostico");} catch(Exception ignored) {}
            finish(Activity.RESULT_CANCELED,report);
        }
    }
}
