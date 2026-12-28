// Android TV: o aplicativo (apk, ControleTv.java) lê o controle remoto e os controles sem fio e conta aqui o que está apertado. O endereço jogo.html?tv liga este modo.
export const TV = new URLSearchParams(globalThis.location?.search || "").has("tv");
const FICA = 70, L = new Map(); let ultimo = null, seq = 100;   // FICA: um toque rápido entre dois quadros ainda conta
const agora = () => performance.now();
const novo = (d) => { const p = { index: seq++, id: d.n || "Controle", tv: !!d.r, connected: true, bits: 0, desde: Array(17).fill(-1e9), axes: [0, 0, 0, 0] };
  Object.defineProperty(p, "buttons", { get: () => p.desde.map((t, i) => { const x = !!(p.bits >> i & 1) || agora() - t < FICA; return { pressed: x, value: x ? 1 : 0 }; }) }); return p; };
// lista: [{ i: número do aparelho, n: nome, r: 1 se é controle remoto, b: botões em bits (ordem do Gamepad API), a: alavancas }]
export function recebe(lista) {
  let mudou = false; for (const d of lista) { let p = L.get(d.i); if (!p) { L.set(d.i, (p = novo(d))); mudou = true; } const subiu = d.b & ~p.bits; for (let i = 0; i < 17; i++) if (subiu >> i & 1) p.desde[i] = agora(); p.bits = d.b; p.axes = d.a; if (subiu || d.a.some((v) => Math.abs(v) > 0.5)) ultimo = p; }
  for (const i of [...L.keys()]) if (!lista.some((d) => d.i === i)) { if (ultimo === L.get(i)) ultimo = null; L.delete(i); mudou = true; }
  if (mudou) dispatchEvent(new Event("gamepadconnected"));
}
// o controle remoto fica sempre por último: o número dos outros controles não muda quando ele entra
export const padsTV = () => [...L.values()].sort((a, b) => a.tv - b.tv || a.index - b.index);
export const ultimoTV = () => ultimo;
const app = (f) => { try { globalThis.PonteTV?.[f]?.(); } catch { /* fora do aplicativo */ } };
export const teclado = () => app("teclado"), saiDoJogo = () => app("sai"), avisaPronto = () => app("pronto");
if (TV) { globalThis.__tv = recebe; document.body?.classList.add("tv"); }
export const REMOTO = [["Setas", "Andam. Também miram na hora de sacar, levantar e atacar"], ["OK", "Faz o que a jogada pede: saca, recebe, levanta, ataca, bloqueia ou pede a bola"], ["OK de novo", "No ataque: a primeira vez corre e salta, a segunda bate na bola"], ["Segurar OK", "No levantamento sai a chutada. No futevôlei e nas mesas, bate forte"], ["Cima", "No saque, troca o tipo. No levantamento, manda para o fundo. Na altinha, junto com OK, ataca"], ["Baixo", "No saque, recua. No levantamento, chama o central. No ataque, larga"], ["Voltar", "Pausa. Lá também ficam as trocas e o tempo"]];
const base = ["As setas andam e miram", "OK recebe, levanta, ataca e bloqueia, conforme a jogada", "Aperte quando o círculo fechar no seu pé"], fim = ["Com um controle sem fio você tem todos os golpes, um em cada botão"];
export const AJUDA_TV = { areia: [...base, "No ataque, OK de novo na hora de bater", "No saque, a seta para cima troca o tipo", ...fim], futvolei: [...base, "No ataque, OK rápido larga e segurado bate forte", ...fim], voleimesa: [...base, "Segure para trás ao bater: a bola quica e volta", "Bola deles que não bateu na mesa: não aperte e o ponto é seu", ...fim], futmesa: [...base, "Segure para trás ao bater: a bola quica e volta", "Bola deles que não bateu na mesa: não aperte e o ponto é seu", ...fim],
  altinha: ["As setas andam e escolhem quem recebe", "OK segura a bola ou faz um golpe bonito", "Cima junto com OK ataca", "O losango mostra quem recebe", "Eles também atacam. Segurar a pancada vale 20 pontos", ...fim], atadef: ["As setas andam e escolhem quem recebe", "OK defende, levanta e ataca, conforme a vez", "Segurado, o ataque sai mais forte", "Defesa, levantamento e ataque seguidos valem 30 pontos a mais", ...fim] };
export const DICA_TV = { setter: ["OK levanta. Segure para a chutada.", "Ele também recebe quando a bola vier em você."], outside: ["OK recebe a bola.", "No ataque: uma vez para a passada, outra para bater."], middle: ["OK na rede bloqueia.", "No ataque: uma vez para a passada, outra para bater."], opposite: ["No ataque: OK uma vez para a passada, outra para bater.", "Na rede ele bloqueia."], libero: ["OK recebe, defende e mergulha.", "Líbero não ataca nem saca."] };
