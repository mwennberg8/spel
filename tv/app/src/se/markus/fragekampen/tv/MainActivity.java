package se.markus.fragekampen.tv;

import android.app.Activity;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.NetworkInterface;
import java.net.SocketException;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.Collections;

/**
 * Visar tv-vyn i helskärm och tar emot spelläget från telefonen.
 * Själva vyn ligger på webben, så den uppdateras utan att appen installeras om.
 * Går den inte att nå används kopian som följer med appen.
 */
public final class MainActivity extends Activity implements TvServer.Lyssnare {
    private static final String ORIGIN = "https://mwennberg8.github.io";
    private static final String VY = ORIGIN + "/spel/tv/";
    private static final String KOPIA = "file:///android_asset/index.html";
    /* Utan tecken som är lätta att blanda ihop: 0/O, 1/I/L, 2/Z, 5/S, 8/B. */
    private static final String TECKEN = "ACDEFGHJKMNPQRTUVWXY34679";

    /* Statiskt, så att spelet finns kvar om någon råkar trycka Tillbaka och öppnar appen igen. */
    private static volatile String senaste = "";

    private WebView webb;
    private TvServer server;
    private volatile int port;
    private String kod;
    private String knappkod;
    private boolean startad;

    @Override protected void onCreate(Bundle sparat) {
        super.onCreate(sparat);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        kod = hamtaKod("kod");
        knappkod = hamtaKod("knappkod");
        server = new TvServer(kod, knappkod, ORIGIN, this);
        server.setKnappsida(fil("knapp.html"));

        webb = new WebView(this);
        webb.setBackgroundColor(Color.rgb(15, 42, 38));
        webb.setVerticalScrollBarEnabled(false);
        webb.setHorizontalScrollBarEnabled(false);
        WebSettings s = webb.getSettings();
        s.setJavaScriptEnabled(true);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        s.setTextZoom(100);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        s.setMediaPlaybackRequiresUserGesture(false);
        webb.addJavascriptInterface(new Bro(), "TvApp");
        webb.setWebViewClient(new Klient());
        setContentView(webb);
        webb.loadUrl(VY);
    }

    @Override protected void onStart() {
        super.onStart();
        try { port = server.starta(TvServer.PORT); } catch (IOException e) { port = 0; }
        /* Appen ligger kvar i bakgrunden, så hämta tv-vyn på nytt varje gång den öppnas.
           Pågår ett spel kommer det tillbaka via senaste(). */
        if (startad) webb.loadUrl(VY);
        startad = true;
    }

    @Override protected void onResume() {
        super.onResume();
        webb.onResume();
        webb.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
    }

    @Override protected void onPause() {
        webb.onPause();
        super.onPause();
    }

    @Override protected void onStop() {
        server.stoppa();
        super.onStop();
    }

    @Override protected void onDestroy() {
        webb.destroy();
        super.onDestroy();
    }

    /** Pilar, OK och paus går till tv-vyn. Tillbaka och volym fungerar som vanligt. */
    @Override public boolean dispatchKeyEvent(KeyEvent e) {
        String knapp = knappnamn(e.getKeyCode());
        if (knapp == null) return super.dispatchKeyEvent(e);
        boolean pil = !knapp.equals("ok") && !knapp.equals("paus");
        if (e.getAction() == KeyEvent.ACTION_DOWN && (pil || e.getRepeatCount() == 0)) {
            webb.evaluateJavascript("window.knapp && knapp('" + knapp + "')", null);
        }
        return true;
    }

    private static String knappnamn(int kod) {
        switch (kod) {
            case KeyEvent.KEYCODE_DPAD_UP: return "upp";
            case KeyEvent.KEYCODE_DPAD_DOWN: return "ned";
            case KeyEvent.KEYCODE_DPAD_LEFT: return "vanster";
            case KeyEvent.KEYCODE_DPAD_RIGHT: return "hoger";
            case KeyEvent.KEYCODE_DPAD_CENTER:
            case KeyEvent.KEYCODE_ENTER:
            case KeyEvent.KEYCODE_NUMPAD_ENTER: return "ok";
            case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE:
            case KeyEvent.KEYCODE_MEDIA_PLAY:
            case KeyEvent.KEYCODE_MEDIA_PAUSE: return "paus";
            default: return null;
        }
    }

    @Override public void nyttLage(String json) {
        senaste = json;
        runOnUiThread(new Runnable() {
            /* Sidan hämtar själva texten via bryggan, så inget från nätet körs som kod. */
            @Override public void run() {
                if (!isDestroyed()) webb.evaluateJavascript("window.visaLage && visaLage(TvApp.senaste())", null);
            }
        });
    }

    /** En fil som följer med appen. */
    private String fil(String namn) {
        try (InputStream in = getAssets().open(namn)) {
            ByteArrayOutputStream ut = new ByteArrayOutputStream();
            byte[] b = new byte[8192];
            for (int n; (n = in.read(b)) > 0; ) ut.write(b, 0, n);
            return new String(ut.toByteArray(), StandardCharsets.UTF_8);
        } catch (IOException e) {
            return "";
        }
    }

    private String hamtaKod(String namn) {
        SharedPreferences p = getSharedPreferences("tv", MODE_PRIVATE);
        String k = p.getString(namn, "");
        if (k.length() == 4) return k;
        SecureRandom slump = new SecureRandom();
        StringBuilder b = new StringBuilder();
        for (int i = 0; i < 4; i++) b.append(TECKEN.charAt(slump.nextInt(TECKEN.length())));
        p.edit().putString(namn, b.toString()).apply();
        return b.toString();
    }

    /** Tv:ns adress på hemnätet. Kabel och wifi går före vpn och liknande. */
    private static String ip() {
        String reserv = "";
        try {
            for (NetworkInterface n : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                if (!n.isUp() || n.isLoopback()) continue;
                for (InetAddress a : Collections.list(n.getInetAddresses())) {
                    if (!(a instanceof Inet4Address) || !a.isSiteLocalAddress()) continue;
                    if (n.getName().startsWith("eth") || n.getName().startsWith("wlan")) return a.getHostAddress();
                    reserv = a.getHostAddress();
                }
            }
        } catch (SocketException e) { /* inget nätverk just nu */ }
        return reserv;
    }

    /** Det enda sidan kan fråga appen om. */
    public final class Bro {
        @JavascriptInterface public String info() {
            return "{\"ip\":\"" + (port == 0 ? "" : ip()) + "\",\"port\":" + port + ",\"kod\":\"" + kod + "\",\"knappkod\":\"" + knappkod + "\"}";
        }
        /** Ett val med fjärrkontrollen, på väg till telefonen. */
        @JavascriptInterface public void skicka(String json) { if (json != null && json.length() < 500) server.nyttTryck(json); }
        /** Snabbast på knappen: läget för spelarnas knappar, sidan de får och vilka som är kopplade. */
        @JavascriptInterface public void knappar(String nyckel, String json) { if (nyckel != null && json != null) server.setKnappar(nyckel, json); }
        @JavascriptInterface public void knappsida(String html) { if (html != null && html.length() > 1000) server.setKnappsida(html); }
        @JavascriptInterface public String kopplade() { return server.kopplade(); }
        @JavascriptInterface public String senaste() { return senaste; }
    }

    private static final class Klient extends WebViewClient {
        /* Finns från Android 7. Bygget använder Android 6-biblioteket, därför utan @Override. */
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            return !r.getUrl().toString().startsWith(VY);
        }
        @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) { reserv(v, r); }
        @Override public void onReceivedHttpError(WebView v, WebResourceRequest r, WebResourceResponse s) { reserv(v, r); }
        private void reserv(WebView v, WebResourceRequest r) {
            if (r.isForMainFrame() && !r.getUrl().toString().equals(KOPIA)) v.loadUrl(KOPIA);
        }
    }
}
