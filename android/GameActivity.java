package io.github.alexander01andy.ecuatrivia593;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.CalendarContract;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Calendar;

public final class GameActivity extends Activity {
    private static final String HOST = "alexander01andy.github.io";
    private static final String PATH = "/EcuaTrivia593/";
    private static final String SITE = "https://" + HOST + PATH;
    private static final String SCORES = "ecua593-marcador.ratedlemon128.chatgpt.site";
    private WebView game;

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        FrameLayout root = new FrameLayout(this);
        game = new WebView(this);
        game.setBackgroundColor(0xff101639);
        root.addView(game);
        if (Build.VERSION.SDK_INT >= 35) {
            root.setOnApplyWindowInsetsListener((view, insets) -> {
                Insets safe = insets.getInsets(WindowInsets.Type.systemBars() |
                    WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                view.setPadding(safe.left, safe.top, safe.right, safe.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(root);
        WebSettings settings = game.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setDomStorageEnabled(true);
        settings.setJavaScriptEnabled(true);
        settings.setUserAgentString(settings.getUserAgentString() + " EcuaTriviaAndroid/1");
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        game.setWebViewClient(new LocalGame());
        game.setWebChromeClient(new WebChromeClient());
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher()
            .registerOnBackInvokedCallback(0, this::goBack);
        game.loadUrl(SITE);
    }

    private static String mime(String name) {
        if (name.endsWith(".js")) return "text/javascript";
        if (name.endsWith(".webmanifest")) return "application/manifest+json";
        if (name.endsWith(".woff2")) return "font/woff2";
        String type = MimeTypeMap.getSingleton().getMimeTypeFromExtension(
            name.substring(name.lastIndexOf('.')+1));
        return type==null ? "application/octet-stream" : type;
    }

    private final class LocalGame extends WebViewClient {
        @Override public void onPageFinished(WebView view, String url) {
            // En una WebView de una sola ventana, las pestañas nuevas pueden bloquearse.
            // La navegación pasa siempre por la lista de destinos permitidos.
            if (url.equals(SITE)) view.evaluateJavascript(
                "document.querySelectorAll('a[target=_blank]').forEach(a=>a.removeAttribute('target'))", null);
        }

        @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
            Uri uri=req.getUrl();
            String path=uri.getPath();
            if ("https".equals(uri.getScheme()) && path!=null) {
                if (SCORES.equals(uri.getAuthority()) && !req.isForMainFrame()) return null;
                if (HOST.equals(uri.getAuthority()) && path.startsWith(PATH) && !path.contains("..")) {
                    String file=path.equals(PATH) ? "index.html" : path.substring(PATH.length());
                    try {
                        return new WebResourceResponse(mime(file), null, getAssets().open("game/"+file));
                    } catch (IOException ignored) {}
                }
            }
            return new WebResourceResponse("text/plain","utf-8",404,"Not found",null,
                new ByteArrayInputStream(new byte[0]));
        }

        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
            Uri uri=req.getUrl();
            if (!req.isForMainFrame()) return true;
            if ("https".equals(uri.getScheme()) && HOST.equals(uri.getAuthority()) &&
                (PATH.equals(uri.getPath()) || (PATH+"privacidad.html").equals(uri.getPath()) || (PATH+"soporte.html").equals(uri.getPath()))) return false;
            if (uri.toString().startsWith("ecua593://calendar/")) {
                String time=uri.getLastPathSegment();
                if (time!=null && time.matches("([01][0-9]|2[0-3]):[0-5][0-9]")) calendar(time);
            } else if ("https".equals(uri.getScheme()) && ("wa.me".equals(uri.getHost()) ||
                    "www.facebook.com".equals(uri.getHost()) || "github.com".equals(uri.getHost()))) {
                launch(new Intent(Intent.ACTION_VIEW,uri));
            }
            return true;
        }
    }

    private void calendar(String time) {
        Calendar start=Calendar.getInstance();
        start.set(Calendar.HOUR_OF_DAY,Integer.parseInt(time.substring(0,2)));
        start.set(Calendar.MINUTE,Integer.parseInt(time.substring(3)));
        start.set(Calendar.SECOND,0);
        if (start.getTimeInMillis()<=System.currentTimeMillis()) start.add(Calendar.DAY_OF_YEAR,1);
        launch(new Intent(Intent.ACTION_INSERT).setData(CalendarContract.Events.CONTENT_URI)
            .putExtra(CalendarContract.Events.TITLE,"Reto diario · EcuaTrivia 593")
            .putExtra(CalendarContract.Events.DESCRIPTION,SITE+"#reto")
            .putExtra(CalendarContract.Events.RRULE,"FREQ=DAILY")
            .putExtra(CalendarContract.EXTRA_EVENT_BEGIN_TIME,start.getTimeInMillis())
            .putExtra(CalendarContract.EXTRA_EVENT_END_TIME,start.getTimeInMillis()+600000));
    }

    private void launch(Intent intent) {
        try { startActivity(intent); }
        catch (ActivityNotFoundException e) {
            Toast.makeText(this,"No se encontró una aplicación compatible.",Toast.LENGTH_LONG).show();
        }
    }

    private void goBack() {
        if (game.canGoBack()) { game.goBack(); return; }
        game.evaluateJavascript("(()=>{const d=document.activeElement?.closest('dialog[open]')||document.querySelector('dialog[open]');"+
            "if(d){d.close();return true}for(const id of ['exit','back']){"+
            "const b=document.getElementById(id);if(b&&b.offsetWidth){b.click();return true}}return false})()",
            handled->{ if(!"true".equals(handled)) moveTaskToBack(true); });
    }
    @Override public void onBackPressed(){ goBack(); }
    @Override protected void onPause(){ game.onPause(); super.onPause(); }
    @Override protected void onResume(){ super.onResume(); game.onResume(); }
    @Override protected void onDestroy(){ game.destroy(); super.onDestroy(); }
}
