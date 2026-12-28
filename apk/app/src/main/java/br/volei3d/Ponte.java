package br.volei3d;

import android.Manifest;
import android.app.Activity;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothManager;
import android.bluetooth.BluetoothServerSocket;
import android.bluetooth.BluetoothSocket;
import android.content.Context;
import android.content.pm.PackageManager;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.Closeable;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.InterfaceAddress;
import java.net.NetworkInterface;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.LinkedBlockingQueue;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Liga a página do jogo à rede Wi-Fi e ao Bluetooth. A conversa é a mesma do aplicativo do Windows (exe/rede.js):
 * uma mensagem por linha, sala na porta 47800 e busca de salas pela 47801. Só a entrada em servidor de longe ("net") usa a internet.
 */
final class Ponte {
    private static final int PORTA = 47800, ACHA = 47801, LIMITE = 600000, PEDIDO = 7;
    private static final String PERGUNTA = "volei3d?";
    private static final UUID SERVICO = UUID.fromString("6f1d2c1e-3d0a-4b5e-9a63-766f6c656933");
    private final Activity dono;
    private final WebView tela;
    private final Map<Integer, Linha> linhas = new ConcurrentHashMap<>();
    private final List<Closeable> abertos = Collections.synchronizedList(new ArrayList<>());
    private final StringBuilder fila = new StringBuilder();
    private WifiManager.MulticastLock trava;
    private JSONObject depois;
    private int seq;
    private volatile int vez;

    Ponte(Activity dono, WebView tela) { this.dono = dono; this.tela = tela; }

    // ------------------------------------------------------------ o que a página pode chamar
    @JavascriptInterface public String tipos() { return adaptador() == null ? "[\"wifi\",\"net\"]" : "[\"wifi\",\"bt\",\"net\"]"; }
    @JavascriptInterface public String nome() { return ""; }
    @JavascriptInterface public void manda(String txt) {
        try {
            JSONObject o = new JSONObject(txt);
            if (o.optString("a").equals("envia")) { Linha l = linhas.get(o.optInt("para")); if (l != null) l.fila.offer(o.optString("txt").replace('\n', ' ')); return; }
            dono.runOnUiThread(() -> comando(o));
        } catch (JSONException e) { /* só a página do jogo chama isto */ }
    }

    private void comando(JSONObject o) {
        boolean bt = o.optString("tipo").equals("bt");
        switch (o.optString("a")) {
            case "criar": if (!bt || pode(o)) { fecha(); if (bt) criaBt(); else criaWifi(o.optString("nome")); } break;
            case "procurar": if (!bt || pode(o)) { if (bt) pareados(); else procura(); } break;
            case "entrar": if (!bt || pode(o)) { if (bt) entraBt(o.optString("alvo")); else entraRede(o.optString("alvo"), o.optString("tipo").equals("net") ? o.optInt("porta", PORTA) : PORTA, o.optString("tipo").equals("net")); } break;
            case "tira": { Linha l = linhas.get(o.optInt("para")); if (l != null) l.fim(); break; }
            case "fecha": tela.postDelayed(this::fecha, 80); break;
            default: break;
        }
    }

    // ------------------------------------------------------------ avisos para a página, juntos em lotes
    private void avisa(Object... par) {
        JSONObject o = new JSONObject();
        try { for (int i = 0; i < par.length; i += 2) o.put((String) par[i], par[i + 1]); } catch (JSONException e) { return; }
        // o texto vira código JavaScript: os separadores de linha do Unicode não podem passar crus
        String js = "window.__ponte&&__ponte(" + o.toString().replace("\u2028", "\\u2028").replace("\u2029", "\\u2029") + ");";
        synchronized (fila) { boolean vazia = fila.length() == 0; fila.append(js); if (!vazia) return; }
        dono.runOnUiThread(() -> { String t; synchronized (fila) { t = fila.toString(); fila.setLength(0); } tela.evaluateJavascript(t, null); });
    }
    private void erro(String t) { avisa("e", "erro", "txt", t); }

    // ------------------------------------------------------------ uma conexão: uma linha de execução lê, outra escreve
    private final class Linha {
        final int id; final Closeable s; final LinkedBlockingQueue<String> fila = new LinkedBlockingQueue<>(4000);
        Linha(int id, Closeable s, InputStream e, OutputStream d) {
            this.id = id; this.s = s; linhas.put(id, this); avisa("e", "entrou", "id", id);
            new Thread(() -> { try { while (true) { byte[] b = (this.fila.take() + "\n").getBytes(StandardCharsets.UTF_8); d.write(b); d.flush(); } } catch (IOException | InterruptedException x) { fim(); } }, "rede-escreve").start();
            new Thread(() -> le(e), "rede-le").start();
        }
        private void le(InputStream e) {
            try {
                BufferedInputStream b = new BufferedInputStream(e, 16384); ByteArrayOutputStream l = new ByteArrayOutputStream(); int c;
                while ((c = b.read()) >= 0) { if (c != '\n') { l.write(c); if (l.size() > LIMITE) break; } else { avisa("e", "msg", "de", id, "txt", new String(l.toByteArray(), StandardCharsets.UTF_8)); l.reset(); } }
            } catch (IOException x) { /* caiu */ }
            fim();
        }
        void fim() { if (linhas.remove(id, this)) avisa("e", "saiu", "id", id); fecha1(s); }
    }
    private static void fecha1(Closeable c) { try { if (c != null) c.close(); } catch (IOException e) { /* já fechou */ } }
    private void roda(String nome, Runnable r) { Thread t = new Thread(r, nome); t.setDaemon(true); t.start(); }

    /** Fecha tudo. O que estava na fila de envio ainda tem 80 ms para sair. */
    void fecha() {
        vez++; synchronized (abertos) { for (Closeable c : abertos) fecha1(c); abertos.clear(); }
        for (Linha l : linhas.values()) { linhas.remove(l.id); fecha1(l.s); }
        seq = 0; if (trava != null && trava.isHeld()) trava.release();
    }

    // ------------------------------------------------------------ Wi-Fi
    private static List<InterfaceAddress> redes() {
        List<InterfaceAddress> l = new ArrayList<>();
        try { for (NetworkInterface n : Collections.list(NetworkInterface.getNetworkInterfaces())) if (n.isUp() && !n.isLoopback()) for (InterfaceAddress a : n.getInterfaceAddresses()) if (a.getAddress() instanceof Inet4Address) { if (a.getAddress().getHostAddress().startsWith("192.168.")) l.add(0, a); else l.add(a); } } catch (IOException e) { /* sem rede */ }
        return l;
    }
    private void criaWifi(String nome) {
        final int v = vez; final String sala = UUID.randomUUID().toString().substring(0, 8);
        WifiManager w = (WifiManager) dono.getApplicationContext().getSystemService(Context.WIFI_SERVICE);
        if (w != null) { if (trava == null) { trava = w.createMulticastLock("volei3d"); trava.setReferenceCounted(false); } trava.acquire(); }
        roda("sala", () -> {
            try {
                ServerSocket s = new ServerSocket(); s.setReuseAddress(true); s.bind(new InetSocketAddress(PORTA)); abertos.add(s);
                List<InterfaceAddress> r = redes(); avisa("e", "sala", "ip", r.isEmpty() ? "" : r.get(0).getAddress().getHostAddress());
                while (v == vez) { Socket c = s.accept(); if (linhas.size() >= 12) { fecha1(c); continue; } c.setTcpNoDelay(true); c.setKeepAlive(true); new Linha(++seq, c, c.getInputStream(), c.getOutputStream()); }
            } catch (IOException e) { if (v == vez) erro("Não consegui abrir a sala. Veja se o Wi-Fi está ligado."); }
        });
        roda("farol", () -> {
            try {
                DatagramSocket d = new DatagramSocket(null); d.setReuseAddress(true); d.bind(new InetSocketAddress(ACHA)); abertos.add(d);
                byte[] resp = new JSONObject().put("volei3d", 1).put("nome", nome).put("sala", sala).toString().getBytes(StandardCharsets.UTF_8), b = new byte[64];
                while (v == vez) { DatagramPacket p = new DatagramPacket(b, b.length); d.receive(p); if (new String(p.getData(), 0, p.getLength(), StandardCharsets.UTF_8).equals(PERGUNTA)) d.send(new DatagramPacket(resp, resp.length, p.getAddress(), p.getPort())); }
            } catch (IOException | JSONException e) { /* sem o farol ainda dá para entrar pelo número */ }
        });
    }
    private void procura() {
        final int v = vez;
        roda("busca", () -> {
            try {
                DatagramSocket d = new DatagramSocket(); d.setBroadcast(true); d.setSoTimeout(1500); abertos.add(d); byte[] q = PERGUNTA.getBytes(StandardCharsets.UTF_8), b = new byte[512];
                while (v == vez && !d.isClosed()) {
                    Set<InetAddress> l = new LinkedHashSet<>(); l.add(InetAddress.getByName("255.255.255.255")); for (InterfaceAddress a : redes()) if (a.getBroadcast() != null) l.add(a.getBroadcast());
                    for (InetAddress a : l) try { d.send(new DatagramPacket(q, q.length, a, ACHA)); } catch (IOException e) { /* esta rede não deixa: tenta a próxima */ }
                    try { while (true) { DatagramPacket p = new DatagramPacket(b, b.length); d.receive(p); try { JSONObject o = new JSONObject(new String(p.getData(), 0, p.getLength(), StandardCharsets.UTF_8)); if (o.has("volei3d")) avisa("e", "achou", "alvo", p.getAddress().getHostAddress(), "nome", o.optString("nome"), "sala", o.optString("sala")); } catch (JSONException e) { /* outra coisa na rede */ } } } catch (java.net.SocketTimeoutException e) { /* pergunta de novo */ }
                }
            } catch (IOException e) { /* fechou a tela */ }
        });
    }
    private void entraRede(String ip, int porta, boolean longe) {
        if (!ip.matches(longe ? "[A-Za-z0-9:.-]{1,120}" : "\\d{1,3}(\\.\\d{1,3}){3}")) { erro(longe ? "Confira o IP: é o número que a pessoa do servidor passou." : "Digite o número da sala, por exemplo 192.168.0.12."); return; }
        if (porta < 1024 || porta > 65535) { erro("A porta vai de 1024 a 65535."); return; }
        fecha(); final int v = vez;
        roda("entra", () -> { Socket s = new Socket(); try { s.connect(new InetSocketAddress(ip, porta), longe ? 10000 : 5000); if (v != vez) { fecha1(s); return; } s.setTcpNoDelay(true); s.setKeepAlive(true); new Linha(0, s, s.getInputStream(), s.getOutputStream()); } catch (IOException e) { fecha1(s); if (v == vez) erro(longe ? "Não consegui chegar ao servidor. Confira o IP e a porta, e se a porta foi liberada no roteador de quem criou." : "Não achei a sala. Os dois aparelhos precisam estar na mesma rede Wi-Fi."); } });
    }

    // ------------------------------------------------------------ Bluetooth: só com aparelhos já pareados nas configurações
    private BluetoothAdapter adaptador() { BluetoothManager m = (BluetoothManager) dono.getSystemService(Context.BLUETOOTH_SERVICE); return m == null ? null : m.getAdapter(); }
    private boolean pode(JSONObject o) {
        if (Build.VERSION.SDK_INT >= 31 && dono.checkSelfPermission(Manifest.permission.BLUETOOTH_CONNECT) != PackageManager.PERMISSION_GRANTED) { depois = o; dono.requestPermissions(new String[] { Manifest.permission.BLUETOOTH_CONNECT }, PEDIDO); return false; }
        BluetoothAdapter a = adaptador(); if (a == null || !a.isEnabled()) { erro("Ligue o Bluetooth do celular e tente de novo."); return false; }
        return true;
    }
    void respondeu(int pedido, int[] r) { if (pedido != PEDIDO) return; JSONObject o = depois; depois = null; if (r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED && o != null) comando(o); else erro("Sem a permissão de aparelhos por perto não dá para usar o Bluetooth."); }
    private void pareados() { try { for (BluetoothDevice d : adaptador().getBondedDevices()) avisa("e", "achou", "alvo", d.getAddress(), "nome", d.getName() == null ? "Aparelho" : d.getName()); } catch (SecurityException e) { erro("O celular não deixou ver os aparelhos pareados."); } }
    private void criaBt() {
        final int v = vez;
        roda("sala-bt", () -> {
            try { BluetoothServerSocket s = adaptador().listenUsingRfcommWithServiceRecord("Volei3D", SERVICO); abertos.add(s); avisa("e", "sala"); while (v == vez) { BluetoothSocket c = s.accept(); new Linha(++seq, c, c.getInputStream(), c.getOutputStream()); } }
            catch (IOException | SecurityException e) { if (v == vez) erro("Não consegui abrir a sala por Bluetooth."); }
        });
    }
    private void entraBt(String alvo) {
        fecha(); final int v = vez;
        roda("entra-bt", () -> { BluetoothSocket s = null; try { s = adaptador().getRemoteDevice(alvo).createRfcommSocketToServiceRecord(SERVICO); abertos.add(s); s.connect(); abertos.remove(s); if (v != vez) { fecha1(s); return; } new Linha(0, s, s.getInputStream(), s.getOutputStream()); } catch (IOException | SecurityException | IllegalArgumentException e) { fecha1(s); if (v == vez) erro("Não consegui entrar. A outra pessoa já criou a sala por Bluetooth?"); } });
    }
}
