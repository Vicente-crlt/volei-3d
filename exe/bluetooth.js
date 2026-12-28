// Conversa com o bluetooth.ps1, que usa o Bluetooth do próprio Windows. Só liga quando a pessoa escolhe Bluetooth.
const { spawn } = require("child_process"), path = require("path");
module.exports = (avisa) => {
  let p = null; const liga = () => {
    if (p) return p; const q = (p = spawn(path.join(process.env.SystemRoot || "C:\\Windows", "System32", "WindowsPowerShell", "v1.0", "powershell.exe"), ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-File", path.join(__dirname, "bluetooth.ps1").replace("app.asar", "app.asar.unpacked")], { windowsHide: true, stdio: ["pipe", "pipe", "ignore"] })); let resto = "";
    const caiu = () => { if (p !== q) return; p = null; avisa({ e: "erro", txt: "O Bluetooth deste computador não respondeu." }); }; q.on("error", caiu); q.on("exit", caiu); q.stdin.on("error", () => {}); q.stdout.setEncoding("utf8");
    q.stdout.on("data", (d) => { resto += d; let i; while ((i = resto.indexOf("\n")) >= 0) { const l = resto.slice(0, i), k = l.split(" ", 1)[0], r = l.slice(k.length + 1), j = r.indexOf(" "); resto = resto.slice(i + 1);
      if (k === "sala") avisa({ e: "sala" }); else if (k === "achou") avisa({ e: "achou", alvo: r.slice(0, j), nome: r.slice(j + 1) || "Aparelho" }); else if (k === "entrou" || k === "saiu") avisa({ e: k, id: +r }); else if (k === "msg") avisa({ e: "msg", de: +r.slice(0, j), txt: r.slice(j + 1) }); else if (k === "erro") avisa({ e: "erro", txt: r }); } }); return q;
  };
  const diz = (t) => liga().stdin.write(t + "\n");
  return { criar: () => diz("S"), procurar: () => diz("P"), entrar: (a) => { if (/^[0-9A-F]{12}$/.test(a)) diz("C " + a); }, envia: (id, t) => { if (p) diz(`E ${id | 0} ${t}`); }, fecha() { if (p) { const q = p; p = null; q.stdin.end("F\n"); setTimeout(() => q.kill(), 1500); } } };
};
