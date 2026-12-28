// Atualização do aplicativo de Android (celular e TV). Quem procura, baixa e instala é Atualiza.java; aqui ficam a escolha da pessoa e os avisos.
// Fora do aplicativo (navegador, Windows, PS2) nada disto aparece.
const J = typeof window === "undefined" ? null : window.PonteAtualiza;
export const tem = !!J;
let est = "parada", nome = "", avisa = () => {};   // parada | procura | baixa | pronta | instala
const texto = (t) => avisa(t), minha = () => `Você tem a versão ${J.versao()}.`;
const recusada = () => { try { return localStorage.voleiRecusou; } catch { return null; } };   // quem desistiu de instalar não é perguntado de novo, mas o botão continua
export const pronta = () => est === "pronta", instalando = () => est === "instala", ocupada = () => ["procura", "baixa", "instala"].includes(est);
export const ouve = (f) => { avisa = f; f(minha()); };
// pedido = a pessoa apertou o botão: aí baixa também pelos dados do celular. Sozinho, só pelo Wi-Fi
export const procura = (pedido) => { if (ocupada()) return; est = "procura"; texto("Procurando versão nova."); J.procura(!!pedido); };
export const instala = () => { if (est !== "pronta") return; est = "instala"; texto(`Instalando a versão ${nome}. O jogo vai fechar: é só abrir de novo.`); setTimeout(() => J.instala(), 1200); };
export function comeca(liga, livre) {
  if (!J) return;
  window.__atualiza = (e) => {
    nome = e.nome || nome;
    if (e.e === "igual") { est = "parada"; texto(`${minha()} É a mais nova.`); }
    else if (e.e === "semRede") { est = "parada"; texto(e.pedido ? "Não consegui procurar. Veja a internet e tente de novo." : minha()); }
    else if (e.e === "dados") { est = "parada"; texto(`A versão ${nome} saiu. No Wi-Fi ela baixa sozinha, ou aperte Procurar agora para baixar pelos dados.`); }
    else if (e.e === "baixa") { est = "baixa"; texto(`Baixando a versão ${nome}: ${e.p}%.`); }
    else if (e.e === "pronta") { est = "pronta"; texto(`A versão ${nome} está pronta para instalar.`); if (e.guardada && liga() && livre() && recusada() !== nome) instala(); }   // já estava baixada quando o jogo abriu
    else if (e.e === "parou") { est = "pronta"; try { localStorage.voleiRecusou = nome; } catch {} texto("A instalação não terminou. Você pode tentar de novo quando quiser."); }
  };
  if (liga()) procura(false);
}
