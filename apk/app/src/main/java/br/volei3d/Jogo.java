package br.volei3d;

import android.app.Activity;
import android.os.Build;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;

/** Mostra o jogo guardado dentro do APK. A página não acessa a internet: a rede fica em Ponte (jogar junto) e Atualiza (versão nova). O endereço é só um nome fixo, para o save continuar valendo. */
public class Jogo extends Activity {
    private static final String BASE = "https://volei.local/";
    private WebView tela;
    private Ponte ponte;
    private Atualiza atualiza;
    private ControleTv controle;   // só na versão de TV

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) getWindow().getAttributes().layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        tela = new WebView(this);
        tela.setBackgroundColor(0xff12525a);
        WebSettings s = tela.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        tela.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                String u = r.getUrl().toString();
                if (!u.startsWith(BASE)) return vazio();
                try {
                    String c = r.getUrl().getPath();
                    return new WebResourceResponse(tipo(c), c.matches(".*\\.(html|js|css|json)") ? "utf-8" : null, getAssets().open("jogo" + c));
                } catch (IOException e) { return vazio(); }
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !r.getUrl().toString().startsWith(BASE); }
        });
        ponte = new Ponte(this, tela);
        tela.addJavascriptInterface(ponte, "PonteAndroid");   // só a página guardada no APK abre aqui dentro
        boolean tv = getResources().getBoolean(R.bool.tv);
        if (tv) { controle = new ControleTv(this, tela); tela.addJavascriptInterface(controle, "PonteTV"); tela.setFocusable(true); tela.setFocusableInTouchMode(true); }
        atualiza = new Atualiza(this, tela, tv);
        tela.addJavascriptInterface(atualiza, "PonteAtualiza");
        setContentView(tela);
        if (tv) tela.requestFocus();
        tela.loadUrl(BASE + (tv ? "jogo.html?tv" : "jogo.html"));
    }

    private static WebResourceResponse vazio() {
        WebResourceResponse r = new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
        r.setStatusCodeAndReasonPhrase(404, "Not Found");
        return r;
    }

    private static String tipo(String c) {
        switch (c.substring(c.lastIndexOf('.') + 1)) {
            case "html": return "text/html";
            case "js": return "text/javascript";
            case "css": return "text/css";
            case "json": return "application/json";
            case "png": return "image/png";
            case "webp": return "image/webp";
            case "woff2": return "font/woff2";
            default: return "application/octet-stream";
        }
    }

    @Override public void onWindowFocusChanged(boolean foco) {
        super.onWindowFocusChanged(foco);
        if (foco) tela.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }
    @Override public boolean dispatchKeyEvent(KeyEvent e) { return controle != null && controle.tecla(e) || super.dispatchKeyEvent(e); }
    @Override public boolean dispatchGenericMotionEvent(MotionEvent e) { return controle != null && controle.alavanca(e) || super.dispatchGenericMotionEvent(e); }
    @Override protected void onPause() { if (controle != null) controle.solta(); tela.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); tela.onResume(); }
    @Override public void onRequestPermissionsResult(int p, String[] n, int[] r) { super.onRequestPermissionsResult(p, n, r); ponte.respondeu(p, r); }
    @Override protected void onDestroy() { if (controle != null) controle.fecha(); ponte.fecha(); atualiza.fecha(); tela.destroy(); super.onDestroy(); }
    /** Voltar minimiza em vez de fechar, para não perder a partida. */
    @Override public void onBackPressed() { moveTaskToBack(true); }
}
