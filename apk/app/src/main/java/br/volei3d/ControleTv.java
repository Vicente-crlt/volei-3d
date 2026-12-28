package br.volei3d;

import android.app.Activity;
import android.content.Context;
import android.hardware.input.InputManager;
import android.os.Handler;
import android.os.Looper;
import android.view.InputDevice;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.inputmethod.InputMethodManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import java.util.LinkedHashMap;
import java.util.Map;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Só na versão de TV: lê o controle remoto e os controles sem fio e conta à página (jogo/src/tv.js) o que está apertado.
 * Os botões seguem a ordem do Gamepad API: 0 A, 1 B, 2 X, 3 Y, 4 L1, 5 R1, 6 L2, 7 R2, 8 Select, 9 Start, 10 L3, 11 R3, 12 a 15 direcional, 16 Guia.
 */
final class ControleTv implements InputManager.InputDeviceListener {
    private static final int REMOTO = -1000;   // tudo o que não é controle de jogo conta como um controle remoto só
    private static final class Pad { String nome; boolean remoto; int teclas, eixos; final double[] a = new double[4]; }
    private final Activity dono;
    private final WebView tela;
    private final InputManager entrada;
    private final Map<Integer, Pad> pads = new LinkedHashMap<>();
    private boolean marcado;
    private volatile boolean pronto;

    ControleTv(Activity dono, WebView tela) {
        this.dono = dono; this.tela = tela;
        entrada = (InputManager) dono.getSystemService(Context.INPUT_SERVICE);
        entrada.registerInputDeviceListener(this, new Handler(Looper.getMainLooper()));
        for (int id : entrada.getInputDeviceIds()) if (ehPad(entrada.getInputDevice(id))) pega(id, entrada.getInputDevice(id));
    }
    void fecha() { entrada.unregisterInputDeviceListener(this); }

    // ------------------------------------------------------------ o que a página pode chamar
    @JavascriptInterface public void pronto() { dono.runOnUiThread(() -> { pronto = true; tela.requestFocus(); manda(); }); }
    @JavascriptInterface public void sai() { dono.runOnUiThread(() -> dono.moveTaskToBack(true)); }
    @JavascriptInterface public void teclado() {
        dono.runOnUiThread(() -> { tela.requestFocus(); ((InputMethodManager) dono.getSystemService(Context.INPUT_METHOD_SERVICE)).showSoftInput(tela, InputMethodManager.SHOW_IMPLICIT); });
    }

    // ------------------------------------------------------------ teclas e alavancas
    /** Alguns controles remotos se dizem controle de jogo: só vale quem tem alavanca e o botão A. */
    private static boolean ehPad(InputDevice d) {
        return d != null && (d.getSources() & InputDevice.SOURCE_JOYSTICK) == InputDevice.SOURCE_JOYSTICK && d.hasKeys(KeyEvent.KEYCODE_BUTTON_A)[0];
    }
    private Pad pega(int id, InputDevice d) {
        Pad p = pads.get(id);
        if (p == null) {
            p = new Pad(); p.remoto = id == REMOTO; p.nome = p.remoto || d == null ? "Controle remoto" : d.getName() + String.format(" %04x", d.getVendorId());
            pads.put(id, p);
        }
        return p;
    }
    private static int botao(int tecla, boolean pad) {
        switch (tecla) {
            case KeyEvent.KEYCODE_BUTTON_A: case KeyEvent.KEYCODE_DPAD_CENTER: case KeyEvent.KEYCODE_ENTER: case KeyEvent.KEYCODE_NUMPAD_ENTER: return 0;
            case KeyEvent.KEYCODE_BUTTON_B: return 1;
            case KeyEvent.KEYCODE_BACK: return pad ? 8 : 1;   // em muitos controles o Select chega como Voltar
            case KeyEvent.KEYCODE_BUTTON_X: return 2;
            case KeyEvent.KEYCODE_BUTTON_Y: return 3;
            case KeyEvent.KEYCODE_BUTTON_L1: return 4;
            case KeyEvent.KEYCODE_BUTTON_R1: return 5;
            case KeyEvent.KEYCODE_BUTTON_L2: return 6;
            case KeyEvent.KEYCODE_BUTTON_R2: return 7;
            case KeyEvent.KEYCODE_BUTTON_SELECT: return 8;
            case KeyEvent.KEYCODE_BUTTON_START: case KeyEvent.KEYCODE_MENU: case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE: return 9;
            case KeyEvent.KEYCODE_BUTTON_THUMBL: return 10;
            case KeyEvent.KEYCODE_BUTTON_THUMBR: return 11;
            case KeyEvent.KEYCODE_DPAD_UP: return 12;
            case KeyEvent.KEYCODE_DPAD_DOWN: return 13;
            case KeyEvent.KEYCODE_DPAD_LEFT: return 14;
            case KeyEvent.KEYCODE_DPAD_RIGHT: return 15;
            case KeyEvent.KEYCODE_BUTTON_MODE: return 16;
            default: return -1;
        }
    }
    /** Devolve true quando a tecla é do jogo. O teclado da tela e as letras seguem para a página. */
    boolean tecla(KeyEvent e) {
        if ((e.getFlags() & KeyEvent.FLAG_SOFT_KEYBOARD) != 0) return false;
        boolean pad = KeyEvent.isGamepadButton(e.getKeyCode()) || pads.containsKey(e.getDeviceId()) || ehPad(e.getDevice());
        int b = botao(e.getKeyCode(), pad);
        if (b < 0 || (!pronto && e.getKeyCode() == KeyEvent.KEYCODE_BACK)) return false;   // se o jogo não abriu, Voltar continua saindo
        Pad p = pega(pad ? e.getDeviceId() : REMOTO, e.getDevice());
        int antes = p.teclas;
        if (e.getAction() == KeyEvent.ACTION_DOWN) p.teclas |= 1 << b; else if (e.getAction() == KeyEvent.ACTION_UP) p.teclas &= ~(1 << b);
        if (p.teclas != antes) manda();
        return true;
    }
    boolean alavanca(MotionEvent e) {
        if ((e.getSource() & InputDevice.SOURCE_JOYSTICK) != InputDevice.SOURCE_JOYSTICK || e.getAction() != MotionEvent.ACTION_MOVE || e.getDevice() == null) return false;
        InputDevice d = e.getDevice(); Pad p = pega(e.getDeviceId(), d); int antes = p.eixos;
        boolean rz = d.getMotionRange(MotionEvent.AXIS_Z, e.getSource()) != null && d.getMotionRange(MotionEvent.AXIS_RZ, e.getSource()) != null;   // a alavanca direita muda de nome conforme a marca
        p.a[0] = e.getAxisValue(MotionEvent.AXIS_X); p.a[1] = e.getAxisValue(MotionEvent.AXIS_Y);
        p.a[2] = e.getAxisValue(rz ? MotionEvent.AXIS_Z : MotionEvent.AXIS_RX); p.a[3] = e.getAxisValue(rz ? MotionEvent.AXIS_RZ : MotionEvent.AXIS_RY);
        float hx = e.getAxisValue(MotionEvent.AXIS_HAT_X), hy = e.getAxisValue(MotionEvent.AXIS_HAT_Y);
        float l = Math.max(e.getAxisValue(MotionEvent.AXIS_LTRIGGER), e.getAxisValue(MotionEvent.AXIS_BRAKE)), r = Math.max(e.getAxisValue(MotionEvent.AXIS_RTRIGGER), e.getAxisValue(MotionEvent.AXIS_GAS));
        p.eixos = (hy < -0.5f ? 1 << 12 : 0) | (hy > 0.5f ? 1 << 13 : 0) | (hx < -0.5f ? 1 << 14 : 0) | (hx > 0.5f ? 1 << 15 : 0) | (l > 0.5f ? 1 << 6 : 0) | (r > 0.5f ? 1 << 7 : 0);
        if (p.eixos != antes) manda();
        else if (!marcado) { marcado = true; tela.postOnAnimation(() -> { marcado = false; manda(); }); }   // a alavanca manda no máximo uma vez por quadro
        return true;
    }
    /** Ao sair do jogo, nada pode ficar preso como apertado. */
    void solta() { for (Pad p : pads.values()) { p.teclas = p.eixos = 0; java.util.Arrays.fill(p.a, 0); } manda(); }

    private void manda() {
        if (!pronto) return;
        try {
            JSONArray l = new JSONArray();
            for (Map.Entry<Integer, Pad> x : pads.entrySet()) {
                Pad p = x.getValue(); JSONArray a = new JSONArray(); for (double v : p.a) a.put(Math.round(v * 1000) / 1000.0);
                l.put(new JSONObject().put("i", x.getKey()).put("n", p.nome).put("r", p.remoto ? 1 : 0).put("b", p.teclas | p.eixos).put("a", a));
            }
            tela.evaluateJavascript("window.__tv&&__tv(" + l + ")", null);
        } catch (JSONException e) { /* valores sempre válidos */ }
    }

    @Override public void onInputDeviceAdded(int id) { InputDevice d = entrada.getInputDevice(id); if (ehPad(d)) { pega(id, d); manda(); } }
    @Override public void onInputDeviceRemoved(int id) { if (pads.remove(id) != null) manda(); }
    @Override public void onInputDeviceChanged(int id) { }
}
