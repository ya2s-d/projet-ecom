#!/usr/bin/env python3
"""Ajoute « plush » au-dessus de SHOWER FILTER : (1) sur la photo du fournisseur (maquette), (2) donne les cotes pour le gabarit."""
import cv2, json, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
FONT = '../test1/carrousels-anim/fonts/LeagueSpartan-VF.ttf'
LW, GAP, TXT_TOP = 42.0, 6.0, 47.2          # largeur du logo (mm), écart au-dessus du texte, haut de SHOWER FILTER (mm depuis le bord arrière)
f = ImageFont.truetype(FONT, 1000); f.set_variation_by_name('Bold')
x0, y0, x1, y1 = f.getbbox('plush', anchor='ls')                 # métriques pour 1000 px d'em
wr, tr, br = (x1 - x0) / 1000, -y0 / 1000, y1 / 1000                 # largeur, montante, descendante (en em)
fs = LW / wr; lh = (tr + br) * fs; top = TXT_TOP - GAP - lh; base = top + tr * fs
spec = dict(largeur=LW, hauteur=round(lh, 1), haut=round(top, 1), bas=round(TXT_TOP - GAP, 1), gauche=round(59 - LW / 2, 1), font_size=round(fs, 3), baseline=round(base, 3), x_offset=round(-x0 / 1000 * fs, 3))
json.dump(spec, open('source/logo-spec.json', 'w')); print(spec)
# logo rendu dans l'espace du dessus redressé (24 px/mm), puis projeté sur la photo
R = 24; c = Image.new('L', (118 * R, 118 * R), 0); d = ImageDraw.Draw(c); fr = ImageFont.truetype(FONT, int(fs * R)); fr.set_variation_by_name('Bold')
d.text(((59 - LW / 2) * R + spec['x_offset'] * R, base * R), 'plush', font=fr, fill=255, anchor='ls')
a = np.array(c.filter(ImageFilter.GaussianBlur(R * .12)), dtype=np.float32) / 255
ph = cv2.imread('source/boite-fournisseur.png'); Hm = np.load('source/H.npy')[0]
M = np.linalg.inv(Hm) @ np.diag([6 / R, 6 / R, 1])
w = cv2.warpPerspective(a, M, (ph.shape[1], ph.shape[0]), flags=cv2.INTER_AREA)
w = cv2.GaussianBlur(w, (0, 0), .6)[..., None] * .95
out = (ph * (1 - w) + np.array([178, 178, 178]) * w).astype(np.uint8)
cv2.imwrite('maquette-boite-plush.png', out[540:2010, :])
print('maquette ok')
