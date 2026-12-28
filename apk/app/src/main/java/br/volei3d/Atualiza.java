package br.volei3d;

import android.app.Activity;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.net.ConnectivityManager;
import android.os.Build;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Procura versão nova na página oficial do projeto, baixa em segundo plano e entrega ao instalador do Android.
 * O instalador só aceita um APK assinado com a mesma chave deste. A página do jogo não escolhe endereço nem arquivo.
 */
final class Atualiza {
    private static final String BASE = "https://github.com/Vicente-crlt/volei-3d/releases/latest/download/", AVISO = "br.volei3d.INSTALACAO";
    private static final long LIMITE = 150L << 20;
    private final Activity dono;
    private final WebView tela;
    private final boolean tv;
    private final File novo, parte;
    private final BroadcastReceiver ouvinte;
    private boolean ocupado;
    private volatile boolean fim;

    Atualiza(Activity dono, WebView tela, boolean tv) {
        this.dono = dono; this.tela = tela; this.tv = tv;
        novo = new File(dono.getCacheDir(), "nova.apk"); parte = new File(dono.getCacheDir(), "nova.parte");
        ouvinte = new BroadcastReceiver() { @Override public void onReceive(Context c, Intent i) { resposta(i); } };
        IntentFilter f = new IntentFilter(AVISO);
        if (Build.VERSION.SDK_INT >= 33) dono.registerReceiver(ouvinte, f, Context.RECEIVER_NOT_EXPORTED); else dono.registerReceiver(ouvinte, f);
    }

    // ------------------------------------------------------------ o que a página pode chamar
    @JavascriptInterface public String versao() { try { return dono.getPackageManager().getPackageInfo(dono.getPackageName(), 0).versionName; } catch (PackageManager.NameNotFoundException e) { return ""; } }
    @JavascriptInterface public void procura(boolean pedido) { roda(() -> busca(pedido)); }
    @JavascriptInterface public void instala() { roda(this::entrega); }

    private void roda(Runnable r) {
        synchronized (this) { if (ocupado || fim) return; ocupado = true; }
        Thread t = new Thread(() -> { try { r.run(); } finally { synchronized (this) { ocupado = false; } } }, "atualiza"); t.setDaemon(true); t.start();
    }
    private void avisa(Object... par) {
        if (fim) return; JSONObject o = new JSONObject();
        try { for (int i = 0; i < par.length; i += 2) o.put((String) par[i], par[i + 1]); } catch (JSONException e) { return; }
        String js = "window.__atualiza&&__atualiza(" + o.toString().replace("\u2028", "").replace("\u2029", "") + ");";
        dono.runOnUiThread(() -> { if (!fim) tela.evaluateJavascript(js, null); });
    }

    // ------------------------------------------------------------ procurar e baixar
    @SuppressWarnings("deprecation") private static long numero(PackageInfo p) { return p == null ? -1 : Build.VERSION.SDK_INT >= 28 ? p.getLongVersionCode() : p.versionCode; }
    private long meu() { try { return numero(dono.getPackageManager().getPackageInfo(dono.getPackageName(), 0)); } catch (PackageManager.NameNotFoundException e) { return Long.MAX_VALUE; } }
    /** O que já está baixado, se for mesmo este jogo e mais novo que o instalado. */
    private PackageInfo baixado(File f) { PackageInfo p = f.exists() ? dono.getPackageManager().getPackageArchiveInfo(f.getPath(), 0) : null; return p != null && dono.getPackageName().equals(p.packageName) && numero(p) > meu() ? p : null; }

    private static HttpURLConnection abre(String arquivo) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(BASE + arquivo).openConnection(); c.setConnectTimeout(15000); c.setReadTimeout(30000); c.setUseCaches(false);
        if (c.getResponseCode() != 200 || !"https".equals(c.getURL().getProtocol())) { c.disconnect(); throw new IOException("resposta " + c.getResponseCode()); }
        return c;
    }
    private void busca(boolean pedido) {
        PackageInfo g = baixado(novo); if (g == null) novo.delete();
        try {
            HttpURLConnection c = abre("versao.json"); JSONObject v;
            try (InputStream e = c.getInputStream()) { ByteArrayOutputStream s = new ByteArrayOutputStream(); byte[] b = new byte[2048]; int n; while ((n = e.read(b)) > 0 && s.size() < 20000) s.write(b, 0, n); v = new JSONObject(new String(s.toByteArray(), StandardCharsets.UTF_8)); } finally { c.disconnect(); }
            long nro = v.getLong("numero"); String nome = v.getString("nome");
            if (nro <= meu()) { novo.delete(); avisa("e", "igual"); return; }
            if (g != null && numero(g) >= nro) { avisa("e", "pronta", "nome", g.versionName, "numero", numero(g), "guardada", true); return; }
            ConnectivityManager m = (ConnectivityManager) dono.getSystemService(Context.CONNECTIVITY_SERVICE);
            if (!pedido && (m == null || m.isActiveNetworkMetered())) { avisa("e", "dados", "nome", nome); return; }
            baixa(nome); PackageInfo p = baixado(parte);
            if (p == null || !parte.renameTo(novo)) throw new IOException("arquivo ruim");
            avisa("e", "pronta", "nome", p.versionName, "numero", numero(p));
        } catch (IOException | JSONException e) {
            parte.delete(); if (g != null && novo.exists()) avisa("e", "pronta", "nome", g.versionName, "numero", numero(g), "guardada", true); else avisa("e", "semRede", "pedido", pedido);
        }
    }
    private void baixa(String nome) throws IOException {
        avisa("e", "baixa", "nome", nome, "p", 0); HttpURLConnection c = abre(tv ? "Volei-3D-TV.apk" : "Volei-3D.apk"); long total = c.getContentLength(), foi = 0; int ult = 0;
        try (InputStream e = c.getInputStream(); OutputStream s = new FileOutputStream(parte)) {
            byte[] b = new byte[65536]; int n;
            while ((n = e.read(b)) > 0) { if (fim || (foi += n) > LIMITE) throw new IOException("parou"); s.write(b, 0, n); int p = total > 0 ? (int) (foi * 100 / total) : 0; if (p >= ult + 5) { ult = p; avisa("e", "baixa", "nome", nome, "p", p); } }
        } finally { c.disconnect(); }
        if (total > 0 && foi != total) throw new IOException("incompleto");
    }

    // ------------------------------------------------------------ instalar
    private void entrega() {
        if (baixado(novo) == null) { novo.delete(); avisa("e", "semRede", "pedido", true); return; }
        PackageInstaller pi = dono.getPackageManager().getPackageInstaller(); int id = -1;
        try {
            for (PackageInstaller.SessionInfo x : pi.getMySessions()) try { pi.abandonSession(x.getSessionId()); } catch (RuntimeException e) { /* já acabou */ }
            PackageInstaller.SessionParams q = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL); q.setAppPackageName(dono.getPackageName()); q.setSize(novo.length());
            if (Build.VERSION.SDK_INT >= 31) q.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);   // da segunda vez em diante, o Android 12 ou mais novo pode dispensar a pergunta
            id = pi.createSession(q);
            try (PackageInstaller.Session s = pi.openSession(id)) {
                try (InputStream e = new FileInputStream(novo); OutputStream d = s.openWrite("jogo", 0, novo.length())) { byte[] b = new byte[65536]; int n; while ((n = e.read(b)) > 0) d.write(b, 0, n); s.fsync(d); }
                PendingIntent p = PendingIntent.getBroadcast(dono, id, new Intent(AVISO).setPackage(dono.getPackageName()), PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0));
                s.commit(p.getIntentSender());
            }
        } catch (IOException | RuntimeException e) { if (id >= 0) try { pi.abandonSession(id); } catch (RuntimeException x) { /* já acabou */ } avisa("e", "parou"); }
    }
    @SuppressWarnings("deprecation") private void resposta(Intent i) {
        int s = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        if (s == PackageInstaller.STATUS_PENDING_USER_ACTION) { Intent t = i.getParcelableExtra(Intent.EXTRA_INTENT); try { if (t != null) { dono.startActivity(t); return; } } catch (RuntimeException e) { /* sem tela de instalação */ } avisa("e", "parou"); }
        else if (s != PackageInstaller.STATUS_SUCCESS) avisa("e", "parou");
    }
    void fecha() { fim = true; try { dono.unregisterReceiver(ouvinte); } catch (IllegalArgumentException e) { /* não estava ligado */ } }
}
