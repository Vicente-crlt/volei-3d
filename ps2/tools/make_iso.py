# Monta um disco ISO9660 + Joliet a partir de uma pasta. Uso: make_iso.py pasta saida.iso [NOME]
import os, sys, struct
SEC = 2048
src, out = sys.argv[1], sys.argv[2]; vol = (sys.argv[3] if len(sys.argv) > 3 else "VOLEI").upper()
both = lambda n: struct.pack("<I", n) + struct.pack(">I", n)
b16 = lambda n: struct.pack("<H", n) + struct.pack(">H", n)
DATE = bytes([126, 12, 25, 12, 0, 0, 0])
class D:
    def __init__(s, name, path, parent): s.name, s.path, s.parent, s.kids = name, path, parent or s, []
def walk(name, path, parent=None):
    d = D(name, path, parent)
    for n in sorted(os.listdir(path), key=str.upper):
        p = os.path.join(path, n)
        d.kids.append(walk(n, p, d) if os.path.isdir(p) else {"name": n, "path": p, "size": os.path.getsize(p)})
    return d
root = walk("", src)
dirs, q = [], [root]
while q: d = q.pop(0); dirs.append(d); q += [k for k in d.kids if isinstance(k, D)]
files = [k for d in dirs for k in d.kids if not isinstance(k, D)]
first = {"SYSTEM.CNF": 0}; files.sort(key=lambda f: (first.get(f["name"].upper(), 1), f["path"]))
def rec(ident, lba, size, isdir):
    n = 33 + len(ident) + (0 if len(ident) % 2 else 1)
    r = bytes([n, 0]) + both(lba) + both(size) + DATE + bytes([2 if isdir else 0, 0, 0]) + b16(1) + bytes([len(ident)]) + ident
    return r + b"\0" * (n - len(r))
def ident(k, j):
    n = k.name if isinstance(k, D) else k["name"] + ";1"
    return n.encode("utf-16-be") if j else n.upper().encode("ascii", "replace")
def table(d, j, lba, size):
    recs = [rec(b"\0", lba(d), size(d), True), rec(b"\1", lba(d.parent), size(d.parent), True)]
    for k in sorted(d.kids, key=lambda k: ident(k, j)): recs.append(rec(ident(k, j), lba(k), size(k), isinstance(k, D)))
    b = b""
    for r in recs:
        if len(b) % SEC + len(r) > SEC: b += b"\0" * (SEC - len(b) % SEC)
        b += r
    return b + b"\0" * (-len(b) % SEC)
def paths(j, lba, big):
    b = b""; ix = {id(d): i + 1 for i, d in enumerate(dirs)}
    for d in dirs:
        n = d.name.encode("utf-16-be") if j else d.name.upper().encode()
        if d is root: n = b"\0"
        b += bytes([len(n), 0]) + struct.pack(">I" if big else "<I", lba(d)) + struct.pack(">H" if big else "<H", ix[id(d.parent)]) + n + (b"\0" if len(n) % 2 else b"")
    return b
sizes, lbas = [{}, {}], [{}, {}]; cur = 19; pt = []
for j in (0, 1):
    n = (len(paths(j, lambda d: 0, False)) + SEC - 1) // SEC; pt.append((cur, cur + n)); cur += 2 * n
for j in (0, 1):
    for d in dirs: sizes[j][id(d)] = len(table(d, j, lambda k: 0, lambda k: 0)); lbas[j][id(d)] = cur; cur += sizes[j][id(d)] // SEC
for f in files: f["lba"] = cur; cur += max(1, (f["size"] + SEC - 1) // SEC)
total = cur + 150
def desc(j):
    lb = lambda k: lbas[j][id(k)] if isinstance(k, D) else k["lba"]; sz = lambda k: sizes[j][id(k)] if isinstance(k, D) else k["size"]
    enc = (lambda s, n: s.encode("utf-16-be").ljust(n // 2 * 2, b"\0")[:n].replace(b"", b"") if False else (s.ljust(n // 2).encode("utf-16-be") + b"\0" * (n % 2))) if j else (lambda s, n: s.ljust(n).encode())
    b = bytes([2 if j else 1]) + b"CD001\1\0" + enc("PLAYSTATION", 32) + enc(vol, 32) + b"\0" * 8 + both(total) + ((b"%/E").ljust(32, b"\0") if j else b"\0" * 32) + b16(1) + b16(1) + b16(SEC)
    b += both(len(paths(j, lb, False))) + struct.pack("<II", pt[j][0], 0) + struct.pack(">II", pt[j][1], 0) + rec(b"\0", lb(root), sz(root), True)
    b += enc(vol, 128) + enc("", 128) + enc("", 128) + enc("PLAYSTATION", 128) + enc("", 37) + enc("", 37) + enc("", 37) + (b"2026122512000000\0") * 2 + (b"0" * 16 + b"\0") * 2 + b"\1\0"
    return b.ljust(SEC, b"\0"), lb, sz
with open(out, "wb") as o:
    o.write(b"\0" * 16 * SEC); p, pl, ps = desc(0); s, sl, ss = desc(1); o.write(p); o.write(s); o.write((b"\xffCD001\1").ljust(SEC, b"\0"))
    for j, lb in ((0, pl), (1, sl)):
        for big in (False, True): o.seek(pt[j][int(big)] * SEC); o.write(paths(j, lb, big))
    for j, lb, sz in ((0, pl, ps), (1, sl, ss)):
        for d in dirs: o.seek(lb(d) * SEC); o.write(table(d, j, lb, sz))
    for f in files: o.seek(f["lba"] * SEC); o.write(open(f["path"], "rb").read())
    o.truncate(total * SEC)
print(f"{out}: {total * SEC / 1048576:.1f} MB, {len(files)} arquivos")
