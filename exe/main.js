// Janela do jogo no Windows. Os arquivos saem de volei://jogo/, um endereço fixo, para o save continuar valendo entre versões.
const { app, BrowserWindow, protocol, net, ipcMain } = require("electron"), path = require("path"), { pathToFileURL } = require("url");
const RAIZ = app.isPackaged ? path.join(process.resourcesPath, "jogo") : path.join(__dirname, "..", "jogo");
protocol.registerSchemesAsPrivileged([{ scheme: "volei", privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
app.setName("Volei 3D");
if (!app.requestSingleInstanceLock()) app.quit();   // duas janelas ao mesmo tempo brigariam pelo mesmo save
else {
  let w; app.on("second-instance", () => { if (w) { if (w.isMinimized()) w.restore(); w.focus(); } });
  app.whenReady().then(() => {
    protocol.handle("volei", (r) => {
      const f = path.normalize(path.join(RAIZ, decodeURIComponent(new URL(r.url).pathname)));
      return f.startsWith(RAIZ + path.sep) ? net.fetch(pathToFileURL(f).toString()) : new Response("", { status: 404 });
    });
    w = new BrowserWindow({ width: 1280, height: 720, minWidth: 640, minHeight: 400, backgroundColor: "#12525a", autoHideMenuBar: true, title: "Vôlei 3D", icon: path.join(__dirname, "icone.png"), webPreferences: { preload: path.join(__dirname, "ponte.js"), sandbox: false, backgroundThrottling: false } });
    const rede = require("./rede.js")((e) => { if (!w.isDestroyed()) w.webContents.send("rede", e); }); let saindo = false; app.on("before-quit", (e) => { const f = !saindo && rede.fim(); if (!f) return; e.preventDefault(); saindo = true; Promise.race([f, new Promise((ok) => setTimeout(ok, 3000))]).then(() => app.quit()); });
    ipcMain.on("rede", (e, o) => { if (e.senderFrame?.url.startsWith("volei://jogo/")) rede(o); });
    w.removeMenu(); w.webContents.setWindowOpenHandler(() => ({ action: "deny" })); w.webContents.on("will-navigate", (e, u) => { if (!u.startsWith("volei://jogo/")) e.preventDefault(); });
    w.webContents.on("before-input-event", (e, k) => { if (k.type === "keyDown" && k.key === "F11") w.setFullScreen(!w.isFullScreen()); });
    w.loadURL("volei://jogo/jogo.html");
  });
  app.on("window-all-closed", () => app.quit());
}
