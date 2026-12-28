# Conserta o motor (AthenaEnv) para o PS2 real: o GSM e os cheats do OPL vigiam o chip de video com pontos de parada do processador
# e o motor cai na tela azul na primeira troca de modo de video (SetGsCrt). Aqui a troca passa a desligar esses pontos antes e depois.
# Uso: python -I tools/conserta_motor.py entrada.elf saida.elf
import struct, sys
d = bytearray(open(sys.argv[1], 'rb').read()); F = 0x80; B = 0x100000; n = 0x4f3a88 // 4
W = list(struct.unpack_from('<%dI' % n, d, F)); ix = lambda a: (a - B) // 4
SET = 0x49cef0; assert W[ix(SET):ix(SET) + 4] == [0x24030002, 0xc, 0x03e00008, 0], 'motor diferente do esperado'
usados = {(w & 0x3ffffff) << 2 for w in W if w >> 26 in (2, 3)}
def ref(a):   # endereco montado em duas partes no codigo
    for i, w in enumerate(W):
        if w >> 26 == 15 and (w & 0xffff) == (a + 0x8000) >> 16:
            for v in W[i + 1:i + 12]:
                if v >> 26 == 9 and (v & 0xffff) == a & 0xffff: return True
    return False
X = 0x117958   # rotina de voltar da tela azul: o motor nunca chama (ele para na tela azul)
assert W[ix(X):ix(X) + 6] == [0x3c090001, 0x42000039, 0xf, 0x40086000, 0x01094024, 0x1100fffb] and W[ix(X) - 2] == 0x42000018, 'motor diferente do esperado'
assert X not in usados and not ref(X), 'rotina em uso'   # so aparece na lista de nomes exportados
OFF = [0x34088000, 0x4088c000, 0x0000040f]   # li t0,0x8000 ; mtbpc t0 ; sync.p
W[ix(X):ix(X) + 10] = OFF + [0x24030002, 0xc] + OFF + [0x03e00008, 0]
W[ix(SET):ix(SET) + 2] = [0x08000000 | X >> 2, 0]
# 2) Menu travado / tela preta no console: dormir ate a interrupcao de tela (WaitSema) ou perguntar sem limite ao chip de video pode nao voltar
# nunca. Agora toda espera de tela fica acordada (PollSema) e tem limite: no pior caso o jogo fica lento, mas nao trava.
C = X + 40; ESPERA = 0x49d160; jal = lambda a: 0x0c000000 | a >> 2
cod = [0x27bdffe0, 0xffb00000, 0xffb10008, 0x00808025, 0x3c110002,        # espera(semaforo): ate 131072 perguntas
  0x02002025, 0x24030045, 0xc, 0x04410003, 0x2631ffff, 0x1620fffa, 0,     # PollSema ate conseguir
  0xdfb00000, 0xdfb10008, 0x03e00008, 0x27bd0020]
FIM = C + 4 * len(cod)
cod += [0x3c031200, 0x3c080008, 0xdc621000, 0x30420002, 0x14400003, 0x2508ffff, 0x1500fffb, 0, 0x03e00008, 0]   # fim do desenho (GS_CSR bit 1), so usa v0 v1 t0
assert C + 4 * len(cod) <= 0x117a50
W[ix(C):ix(C) + len(cod)] = cod
for a in (0x11a040, 0x11a1a8):
    assert W[ix(a)] == jal(ESPERA), 'motor diferente do esperado'
    W[ix(a)] = jal(C)
for a in (0x119dfc, 0x119e84, 0x11a004, 0x11a0cc):
    assert W[ix(a) - 1:ix(a) + 3] == [0xdc621000, 0x30420002, 0x1040fffd, 0], 'motor diferente do esperado'
    k = ix(a) - (2 if W[ix(a) - 2] == 0x3c031200 else 3); assert W[k] == 0x3c031200, 'motor diferente do esperado'
    W[k:ix(a) + 2] = [jal(FIM)] + [0] * (ix(a) + 1 - k)
V = 0x11b708
assert W[ix(V):ix(V) + 5] == [0x3c041200, 0x3c031200, 0xdc821000, 0x30420008, 0xfc821000] and W[ix(0x11a040) + 1] == 0x8e04f4bc, 'motor diferente do esperado'
W[ix(V):ix(V) + 3] = [0x3c04006a, 0x08000000 | C >> 2, 0x8c84f4bc]   # waitVblankStart usa a mesma espera
if len(sys.argv) > 3: W[ix(C) + 5] = 0x2404ffff   # teste: finge que o aviso de tela nunca chega
struct.pack_into('<%dI' % n, d, F, *W); open(sys.argv[2], 'wb').write(d)
