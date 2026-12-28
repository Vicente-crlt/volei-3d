// Liga a página do jogo à rede local. Só estes comandos passam: a página não ganha acesso ao computador.
const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("ponteVolei", { tipos: ["wifi", "bt", "net", "servidor"], manda: (o) => ipcRenderer.send("rede", o), ouve: (f) => { ipcRenderer.on("rede", (_, e) => f(e)); } });
