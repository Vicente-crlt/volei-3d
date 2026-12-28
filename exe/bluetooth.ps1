# Bluetooth do jogo no Windows, do notebook ou de um adaptador USB. O aplicativo (rede.js) abre este script e conversa com ele por linhas de texto.
# Entra: P (pareados), S (criar sala), C endereco (entrar), E numero texto (enviar), F (fechar). Sai: achou, sala, entrou, saiu, msg, erro.
$ErrorActionPreference = 'Stop'
Add-Type -TypeDefinition @'
using System; using System.Collections.Concurrent; using System.Collections.Generic; using System.IO; using System.Net; using System.Net.Sockets; using System.Runtime.InteropServices; using System.Text; using System.Threading;
public class PontoBt : EndPoint {
  public ulong Endereco; public Guid Servico; public uint Porta;
  public PontoBt(ulong e, Guid s, uint p) { Endereco = e; Servico = s; Porta = p; }
  public override AddressFamily AddressFamily { get { return (AddressFamily)32; } }
  public override SocketAddress Serialize() { var a = new SocketAddress((AddressFamily)32, 30); Poe(a, 2, BitConverter.GetBytes(Endereco)); Poe(a, 10, Servico.ToByteArray()); Poe(a, 26, BitConverter.GetBytes(Porta)); return a; }
  static void Poe(SocketAddress a, int i, byte[] b) { for (int k = 0; k < b.Length; k++) a[i + k] = b[k]; }
  public override EndPoint Create(SocketAddress a) { var b = new byte[30]; for (int i = 0; i < 30 && i < a.Size; i++) b[i] = a[i]; var g = new byte[16]; Array.Copy(b, 10, g, 0, 16); return new PontoBt(BitConverter.ToUInt64(b, 2), new Guid(g), BitConverter.ToUInt32(b, 26)); }
}
public static class VoleiBt {
  static readonly Guid Servico = new Guid("6f1d2c1e-3d0a-4b5e-9a63-766f6c656933");
  const int Rfcomm = 3, Limite = 600000;
  [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)] struct Aparelho { public int tam; public ulong end; public uint classe; public int ligado, lembrado, pareado; [MarshalAs(UnmanagedType.ByValArray, SizeConst = 16)] public short[] visto, usado; [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 248)] public string nome; }
  [StructLayout(LayoutKind.Sequential)] struct Busca { public int tam, pareados, lembrados, desconhecidos, ligados, procurar; public byte tempo; public IntPtr radio; }
  [StructLayout(LayoutKind.Sequential)] struct Radio { public int tam; }
  [DllImport("bthprops.cpl", SetLastError = true, CharSet = CharSet.Unicode)] static extern IntPtr BluetoothFindFirstDevice(ref Busca b, ref Aparelho a);
  [DllImport("bthprops.cpl", SetLastError = true, CharSet = CharSet.Unicode)] static extern bool BluetoothFindNextDevice(IntPtr h, ref Aparelho a);
  [DllImport("bthprops.cpl")] static extern bool BluetoothFindDeviceClose(IntPtr h);
  [DllImport("bthprops.cpl", SetLastError = true)] static extern IntPtr BluetoothFindFirstRadio(ref Radio r, out IntPtr radio);
  [DllImport("bthprops.cpl")] static extern bool BluetoothFindRadioClose(IntPtr h);
  [DllImport("kernel32.dll")] static extern bool CloseHandle(IntPtr h);
  [StructLayout(LayoutKind.Sequential)] struct Lugar { public IntPtr p; public int tam; }
  [StructLayout(LayoutKind.Sequential)] struct Info { public Lugar local, longe; public int tipo, protocolo; }
  [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)] struct Registro { public int tam; public string nome; public IntPtr classe, versao; public string comentario; public int espaco; public IntPtr provedor; public string contexto; public int nProt; public IntPtr prot; public string busca; public int nInfo; public IntPtr info; public int opcoes; public IntPtr blob; }
  [DllImport("ws2_32.dll", SetLastError = true, CharSet = CharSet.Unicode)] static extern int WSASetServiceW(ref Registro r, int oque, int opcoes);
  class Linha { public Socket s; public BlockingCollection<string> fila = new BlockingCollection<string>(4000); }
  static readonly ConcurrentDictionary<int, Linha> linhas = new ConcurrentDictionary<int, Linha>(); static Socket sala; static int seq, vez; static TextWriter saida;
  static void Diz(string t) { lock (saida) { saida.Write(t + "\n"); saida.Flush(); } }
  static bool TemRadio() { var r = new Radio(); r.tam = Marshal.SizeOf(typeof(Radio)); IntPtr h; var f = BluetoothFindFirstRadio(ref r, out h); if (f == IntPtr.Zero) return false; CloseHandle(h); BluetoothFindRadioClose(f); return true; }
  static bool Pronto() { if (TemRadio()) return true; Diz("erro Ligue o Bluetooth do computador, ou o adaptador USB, e tente de novo."); return false; }
  static void Pareados() {
    if (!Pronto()) return; var b = new Busca(); b.tam = Marshal.SizeOf(typeof(Busca)); b.pareados = 1; var a = new Aparelho(); a.tam = Marshal.SizeOf(typeof(Aparelho));
    var h = BluetoothFindFirstDevice(ref b, ref a); if (h == IntPtr.Zero) return; do { Diz("achou " + a.end.ToString("X12") + " " + a.nome); a.tam = Marshal.SizeOf(typeof(Aparelho)); } while (BluetoothFindNextDevice(h, ref a)); BluetoothFindDeviceClose(h);
  }
  // conta ao outro aparelho em que canal a sala atende
  static void Anuncia(Socket s) {
    var e = s.LocalEndPoint.Serialize(); var b = new byte[e.Size]; for (int i = 0; i < b.Length; i++) b[i] = e[i]; IntPtr p = Marshal.AllocHGlobal(b.Length), c = Marshal.AllocHGlobal(16), n = Marshal.AllocHGlobal(Marshal.SizeOf(typeof(Info)));
    try { Marshal.Copy(b, 0, p, b.Length); Marshal.Copy(Servico.ToByteArray(), 0, c, 16); var f = new Info(); f.local.p = p; f.local.tam = b.Length; f.tipo = 1; f.protocolo = Rfcomm; Marshal.StructureToPtr(f, n, false);
      var r = new Registro(); r.tam = Marshal.SizeOf(typeof(Registro)); r.nome = "Volei3D"; r.classe = c; r.espaco = 16; r.nInfo = 1; r.info = n; if (WSASetServiceW(ref r, 0, 0) != 0) throw new SocketException(Marshal.GetLastWin32Error()); }
    finally { Marshal.FreeHGlobal(p); Marshal.FreeHGlobal(c); Marshal.FreeHGlobal(n); }
  }
  static Socket Novo() { return new Socket((AddressFamily)32, SocketType.Stream, (ProtocolType)Rfcomm); }
  static void Roda(ThreadStart f) { var t = new Thread(f); t.IsBackground = true; t.Start(); }
  static void Liga(Socket s, int id) {
    var l = new Linha(); l.s = s; linhas[id] = l; Diz("entrou " + id);
    Roda(delegate { try { foreach (var t in l.fila.GetConsumingEnumerable()) { var b = Encoding.UTF8.GetBytes(t + "\n"); int i = 0; while (i < b.Length) i += s.Send(b, i, b.Length - i, SocketFlags.None); } } catch (Exception) { Cai(id, l); } });
    Roda(delegate { var b = new byte[16384]; var m = new MemoryStream(); try { int n; while ((n = s.Receive(b)) > 0) for (int i = 0; i < n; i++) { if (b[i] != 10) { m.WriteByte(b[i]); if (m.Length > Limite) throw new IOException(); } else { Diz("msg " + id + " " + Encoding.UTF8.GetString(m.ToArray())); m.SetLength(0); } } } catch (Exception) { } Cai(id, l); });
  }
  static void Cai(int id, Linha l) { Linha x; if (linhas.TryGetValue(id, out x) && x == l && linhas.TryRemove(id, out x)) Diz("saiu " + id); try { l.s.Close(); } catch (Exception) { } }
  static void Fecha() { vez++; if (sala != null) { try { sala.Close(); } catch (Exception) { } sala = null; } foreach (var k in linhas.Keys) { Linha l; if (linhas.TryRemove(k, out l)) try { l.s.Close(); } catch (Exception) { } } seq = 0; }
  static void Cria() {
    if (!Pronto()) return; Fecha(); int v = vez; try { var s = Novo(); s.Bind(new PontoBt(0, Guid.Empty, 0xFFFFFFFF)); s.Listen(4); Anuncia(s); sala = s; Diz("sala"); Roda(delegate { try { while (v == vez) { var c = s.Accept(); Liga(c, Interlocked.Increment(ref seq)); } } catch (Exception) { } }); }
    catch (Exception) { Fecha(); Diz("erro N\u00e3o consegui abrir a sala por Bluetooth."); }
  }
  static void Entra(string alvo) { if (!Pronto()) return; Fecha(); int v = vez; Roda(delegate { Socket s = null; try { s = Novo(); s.Connect(new PontoBt(Convert.ToUInt64(alvo, 16), Servico, 0)); if (v != vez) { s.Close(); return; } Liga(s, 0); } catch (Exception) { if (s != null) s.Close(); if (v == vez) Diz("erro N\u00e3o consegui entrar. A outra pessoa j\u00e1 criou a sala por Bluetooth?"); } }); }
  public static void Conversa() {
    saida = new StreamWriter(Console.OpenStandardOutput(), new UTF8Encoding(false)); var e = new StreamReader(Console.OpenStandardInput(), new UTF8Encoding(false)); string t; Diz("pronto");
    while ((t = e.ReadLine()) != null) { if (t.Length == 0) continue; string r = t.Length > 2 ? t.Substring(2) : ""; switch (t[0]) { case 'P': Pareados(); break; case 'S': Cria(); break; case 'C': Entra(r); break; case 'F': Fecha(); break; case 'E': int i = r.IndexOf(' '), id; Linha l; if (i > 0 && int.TryParse(r.Substring(0, i), out id) && linhas.TryGetValue(id, out l)) l.fila.TryAdd(r.Substring(i + 1)); break; } }
    Fecha();
  }
}
'@
[VoleiBt]::Conversa()
