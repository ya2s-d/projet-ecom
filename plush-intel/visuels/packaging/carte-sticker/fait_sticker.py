#!/usr/bin/env python3
"""Sticker 40 x 20 mm : logo « plush » crème sur brun, coins arrondis 2 mm.
Sorties (dans ce dossier) :
  sticker-40x20-impression.png / .pdf : le fichier du fournisseur, 600 dpi, 2 mm de fond perdu (44 x 24 mm), coupe à 40 x 20
  sticker-40x20.png : l'aperçu découpé (coins arrondis, fond transparent)
  boite-fermee-sticker.png : la photo de la boîte du fournisseur, sticker posé sur le dessus au-dessus de SHOWER FILTER
Usage : python3 fait_sticker.py   (puis node export.js pour la carte et les aperçus)"""
import os, cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__)); P = lambda *a: os.path.join(HERE, *a)
FONT = P('..', '..', '..', '..', 'assets', 'fonts', 'LeagueSpartan-VF.ttf')
BROWN, CREAM = (0x8A, 0x45, 0x24), (0xF6, 0xF2, 0xED)
W, H, BLEED, RADIUS, LOGO_W = 40, 20, 2, 2, 25          # mm
# sur le dessus de la boîte (repère de ../logo_dessus.py, en mm depuis le bord gauche et le bord arrière) :
# centré, 8 mm au-dessus de SHOWER FILTER (le logo imprimé du gabarit était à 6 mm)
TOP_X, TOP_Y = 59 - W / 2, 29 - H / 2

def sticker(R, bleed=0, rounded=True, light=1.0, ss=3):
    """le sticker seul en RGBA à R px/mm, avec `bleed` mm de fond perdu ; dessiné en ss x plus grand puis réduit (bords lisses)"""
    r = R * ss; w, h = round((W + 2 * bleed) * r), round((H + 2 * bleed) * r)
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    col = lambda c: tuple(round(v * light) for v in c) + (255,)
    if rounded: d.rounded_rectangle([0, 0, w - 1, h - 1], radius=RADIUS * r, fill=col(BROWN))
    else: d.rectangle([0, 0, w - 1, h - 1], fill=col(BROWN))
    f = ImageFont.truetype(FONT, 400); f.set_variation_by_name('Bold')
    l, t, rr, b = f.getbbox('plush', anchor='ls')
    f = ImageFont.truetype(FONT, round(400 * LOGO_W * r / (rr - l))); f.set_variation_by_name('Bold')
    l, t, rr, b = f.getbbox('plush', anchor='ls')                      # l'encre du mot est centrée dans le sticker
    d.text((w / 2 - (l + rr) / 2, h / 2 - (t + b) / 2), 'plush', font=f, fill=col(CREAM), anchor='ls')
    return im.resize((round((W + 2 * bleed) * R), round((H + 2 * bleed) * R)), Image.LANCZOS)

R6 = 600 / 25.4
pr = sticker(R6, BLEED, rounded=False).convert('RGB')
pr.save(P('sticker-40x20-impression.png'), dpi=(600, 600)); pr.save(P('sticker-40x20-impression.pdf'), resolution=600)
sticker(R6).save(P('sticker-40x20.png'), dpi=(600, 600))

# maquette : le sticker projeté sur le dessus de la photo (homographie H : photo -> dessus redressé à 6 px/mm)
ph = cv2.imread(P('..', 'source', 'boite-fournisseur.png')).astype(np.float32)
Hm = np.load(P('..', 'source', 'H.npy'))[0]; R = 24
lay = Image.new('RGBA', (118 * R, 118 * R), (0, 0, 0, 0))
lay.alpha_composite(sticker(R, light=.84), (round(TOP_X * R), round(TOP_Y * R)))
a = np.asarray(lay, np.float32) / 255
al = cv2.GaussianBlur(a[..., 3], (0, 0), R * .08); pm = cv2.GaussianBlur(a[..., 2::-1] * a[..., 3:] * 255, (0, 0), R * .08)
M = np.linalg.inv(Hm) @ np.diag([6 / R, 6 / R, 1]); size = (ph.shape[1], ph.shape[0])
wa = cv2.GaussianBlur(cv2.warpPerspective(al, M, size, flags=cv2.INTER_LINEAR), (0, 0), .7)[..., None]
wp = cv2.GaussianBlur(cv2.warpPerspective(pm, M, size, flags=cv2.INTER_LINEAR), (0, 0), .7)
out = np.clip(ph * (1 - wa) + wp, 0, 255).astype(np.uint8)
# la photo est une capture d'écran : on garde la bande blanche autour de la boîte, sans les barres noires du dessus et du dessous
m = ph.mean(axis=(1, 2)); white = [r for r in range(450, 2150) if m[r] > 200]
top = next(r for r in white if r < 1000); bot = max(r for r in white if r > 1500)
cv2.imwrite(P('boite-fermee-sticker.png'), out[top + 2:bot - 1])
print('sticker + boîte ok')
