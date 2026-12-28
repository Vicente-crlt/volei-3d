# Artes do OPL: python tools/make_opl.py [pasta das fotos]  -> opl/ART, opl/CFG e opl/artes_grandes
import os, sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); os.chdir(R); ID = "ATHA_000.01"
for p in ("opl/ART", "opl/CFG", "opl/artes_grandes", "opl/CD", "arte/telas"): os.makedirs(p, exist_ok=True)
TEAL, ORA, WHITE, INK, YEL, RED, BLUE = (17, 80, 88), (217, 138, 82), (250, 250, 250), (15, 27, 51), (246, 200, 22), (200, 44, 40), (22, 72, 160)
TF, XF = "arte/arq_titulo.ttf", "arte/arq_texto.ttf"
if len(sys.argv) > 1:   # recorta as fotos do emulador (janela inteira) uma vez
    for n, f in (("quadra", "ps_q"), ("areia", "ps_areia"), ("futmesa", "ps_futmesa"), ("altinha", "ps_alt")):
        im = Image.open(f"{sys.argv[1]}/{f}.png").convert("RGB"); im.crop((320, 78, 1621, 1053)).resize((800, 600), Image.LANCZOS).save(f"arte/telas/{n}.png")
at = Image.open("proposta_menu/pc_atleta.png").convert("RGBA"); at = at.crop(at.getbbox())
def atleta(h): return at.resize((round(at.width * h / at.height), h), Image.LANCZOS)
def larg(s, w, f=TF):
    k = 10
    while ImageFont.truetype(f, k + 1).getlength(s) <= w: k += 1
    return ImageFont.truetype(f, k)
def tela(n, w, h):
    im = Image.open(f"arte/telas/{n}.png"); c = im.crop((0, 100, 800, 560)) if n == "quadra" and w < 1000 else im.crop((0, 0, 800, 560)) if n == "quadra" else im; k = max(w / c.width, h / c.height); c = c.resize((math.ceil(c.width * k), math.ceil(c.height * k)), Image.LANCZOS); x, y = (c.width - w) // 2, (c.height - h) // 2
    return c.crop((x, y, x + w, y + h))
def quebra(d, s, f, w):
    L = [""]
    for p in s.split():
        t = (L[-1] + " " + p).strip()
        if d.textlength(t, f) <= w: L[-1] = t
        else: L.append(p)
    return L
def salva(im, nome, w, h):
    im.save(f"opl/artes_grandes/{nome}.png"); im.resize((w, h), Image.LANCZOS).save(f"opl/ART/{ID}_{nome}.png")

# capa
W, H = 980, 1400; c = Image.new("RGB", (W, H), ORA); d = ImageDraw.Draw(c)
d.line((0, 1130, W, 1130), fill=WHITE, width=26)
d.polygon([(0, 0), (W, 0), (W, 330), (0, 830)], fill=TEAL); d.line((-20, 840, W + 20, 320), fill=WHITE, width=30)
a = atleta(1010); x, y = 530, 372; s = Image.new("RGBA", (W, H)); s.paste((15, 27, 51, 80), (x - 26, y + 18), a); c.paste(s, (0, 0), s); c.paste(a, (x, y), a)
f = larg("Vôlei", 800); d.text((70, 60), "Vôlei", font=f, fill=WHITE); b = d.textbbox((70, 60), "Vôlei", font=f)
f2 = ImageFont.truetype(TF, int(f.size * 0.92)); d.text((66, b[3] + 28 - d.textbbox((0, 0), "3D", font=f2)[1]), "3D", font=f2, fill=YEL)
salva(c, "COV", 140, 200)

# contracapa
W, H = 968, 1376; c = Image.new("RGB", (W, H), TEAL); d = ImageDraw.Draw(c); m = 56
f = larg("Da peneira ao Mundial", W - 2 * m); d.text((m, 46), "Da peneira ao Mundial", font=f, fill=WHITE); y = 46 + int(f.size * 1.35)
c.paste(tela("quadra", W - 2 * m, 470), (m, y)); y += 470 + 16; w = (W - 2 * m - 32) // 3
for i, n in enumerate(("areia", "futmesa", "altinha")): c.paste(tela(n, w, 210), (m + i * (w + 16), y))
y += 210 + 34; f = ImageFont.truetype(XF, 35)
for s in ("Crie seu atleta aos 14 anos e leve a carreira da escola até a seleção.", "Jogo rápido na quadra: controle um jogador ou o time todo.", "Cinco jogos na praia: vôlei de areia, futevôlei, futmesa, vôlei-mesa e altinha."):
    d.rectangle((m, y + 10, m + 12, y + 40), fill=YEL)
    for l in quebra(d, s, f, W - 2 * m - 40): d.text((m + 36, y), l, font=f, fill=WHITE); y += 46
    y += 16
d.polygon([(0, H), (0, H - 60), (W, H - 130), (W, H)], fill=ORA); d.line((-10, H - 60, W + 10, H - 132), fill=WHITE, width=14)
salva(c, "COV2", 242, 344)

# lombada
c = Image.new("RGB", (90, 1200), TEAL); t = Image.new("RGB", (1200, 90), TEAL); d = ImageDraw.Draw(t); f = ImageFont.truetype(TF, 66); d.text((60, 45), "Vôlei 3D", font=f, fill=WHITE, anchor="lm"); d.polygon([(900, 90), (930, 0), (1200, 0), (1200, 90)], fill=ORA); d.line((897, 95, 930, -5), fill=WHITE, width=12)
salva(t.rotate(-90, expand=True), "LAB", 18, 240)

# disco: os gomos da bola de vôlei
N = 1024; yy, xx = np.mgrid[0:N, 0:N].astype(float); X, Y = (xx - N / 2 + .5) / (N / 2), (yy - N / 2 + .5) / (N / 2); r = np.hypot(X, Y); th = (np.arctan2(Y, X) + 0.55 * r - 1.1) % (2 * np.pi); k = 2 * np.pi / 3; l = th % k
v = r * np.sin(l) ; u = np.clip((v + 0.0) / 0.34, 0, 2.999); g = np.floor(u).astype(int); img = np.array([BLUE, YEL, WHITE], float)[g]
junta = (np.abs(u - np.round(u)) * 0.34 < 0.011) | (np.minimum(l, k - l) * r < 0.013); img[junta] = INK; img[(r > 0.965) | (r < 0.27)] = WHITE; img[(r < 0.20)] = (205, 212, 214)
A = np.where((r < 0.985) & (r > 0.115), 255, 0); c = Image.fromarray(np.dstack([img, A]).astype("uint8"), "RGBA").filter(ImageFilter.GaussianBlur(1)); d = ImageDraw.Draw(c)
f = ImageFont.truetype(TF, 124); w = d.textlength("Vôlei 3D", f); d.rectangle((N / 2 - w / 2 - 34, 690, N / 2 + w / 2 + 34, 852), fill=TEAL); d.text((N / 2, 768), "Vôlei 3D", font=f, fill=WHITE, anchor="mm")
salva(c, "ICO", 128, 128)

# fundo da página de informações: parte de baixo calma para o texto do OPL
W, H = 1280, 960; c = Image.new("RGB", (W, H), TEAL); d = ImageDraw.Draw(c); d.polygon([(1010, 0), (W, 0), (W, H), (730, H)], fill=ORA); d.line((700, 640, W, 640), fill=WHITE, width=18); d.polygon([(0, 0), (1010, 0), (730, H), (0, H)], fill=TEAL); d.line((1013, -10, 727, H + 10), fill=WHITE, width=22)
a = atleta(880); c.paste(a, (870, 40), a); g = Image.new("L", (1, H)); g.putdata([int(225 * min(1, max(0, (y - 480) / 230))) for y in range(H)]); c.paste(Image.new("RGB", (W, H), (9, 45, 50)), (0, 0), g.resize((W, H)))
salva(c, "BG", 640, 480)

# letreiro e telas
c = Image.new("RGBA", (1200, 500)); d = ImageDraw.Draw(c); f = larg("Vôlei 3D", 1080); d.polygon([(40, 60), (1190, 60), (1130, 440), (10, 440)], fill=TEAL + (255,)); d.text((590, 255), "Vôlei 3D", font=larg("Vôlei 3D", 960), fill=WHITE, anchor="mm"); d.polygon([(1130, 440), (10, 440), (4, 478), (1124, 478)], fill=YEL + (255,)); salva(c, "LGO", 300, 125)
salva(tela("quadra", 1000, 752), "SCR", 250, 188); salva(tela("areia", 1000, 752), "SCR2", 250, 188)
open(f"opl/CFG/{ID}.cfg", "w", encoding="utf8", newline="\r\n").write("CfgVersion=8\nTitle=Vôlei 3D\nGenre=Esporte\nRelease=2026\nDescription=Crie seu atleta aos 14 anos e leve a carreira da escola até a seleção. Tem jogo rápido na quadra e cinco jogos na praia.\n")
