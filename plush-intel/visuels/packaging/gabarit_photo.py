#!/usr/bin/env python3
"""Gabarit déplié 118 x 118 x 130 mm avec le design ACTUEL du fournisseur (faces redressées depuis sa photo)
+ « plush » ajouté au-dessus de SHOWER FILTER sur le dessus. Écrit boite-depliee-photo.html ; export : node export.js boite-depliee-photo"""
import json
W, D, H, G, DF, TK = 118, 118, 130, 15, 50, 20
X = [0, G, G + D, G + D + W, G + 2 * D + W, G + 2 * D + 2 * W]
yT, yB = TK + D, TK + D + H; yE = yB + D + TK; L, dL = X[4], X[5]
OX, OY, PW, PH = 45, 52, 790, 510
S = json.load(open('source/logo-spec.json'))

def dust(x0, x1, up):
    s = -1 if up else 1; y0 = yT if up else yB; y1 = y0 + s * DF; e = 1 if x1 > x0 else -1
    return f'L{x0 + 2 * e} {y1 - s * 12} L{x0 + 12 * e} {y1} L{x1 - 12 * e} {y1} L{x1 - 2 * e} {y1 - s * 12} L{x1} {y0} '
outline = (f'M{X[1]} {yT} ' + dust(X[1], X[2], True) + f'L{X[3]} {yT} ' + dust(X[3], X[4], True) +
           f'L{L} {TK} L{L + 2} {TK} L{L + 2} 9 Q{L + 2} 0 {L + 11} 0 L{dL - 11} 0 Q{dL - 2} 0 {dL - 2} 9 L{dL - 2} {TK} L{dL} {TK} '
           f'L{dL} {yE - TK} L{dL - 2} {yE - TK} L{dL - 2} {yE - 9} Q{dL - 2} {yE} {dL - 11} {yE} L{L + 11} {yE} Q{L + 2} {yE} {L + 2} {yE - 9} L{L + 2} {yE - TK} L{L} {yE - TK} '
           f'L{L} {yB} ' + dust(X[4], X[3], False) + f'L{X[2]} {yB} ' + dust(X[2], X[1], False) + f'L0 {yB - 8} L0 {yT + 8} Z')

def mono(x, y, s, size=3.6, fill='#B8B8B8', anchor='start', rot=0, w=500):
    return f'<text x="{x}" y="{y}" font-family="Mono" font-weight="{w}" font-size="{size}" fill="{fill}" text-anchor="{anchor}" transform="rotate({rot} {x} {y})">{s}</text>'
LOGO = f'<text x="{S["gauche"] + S["x_offset"]}" y="{S["baseline"]}" font-family="LS" font-weight="700" font-size="{S["font_size"]}" fill="#F1F1F1">plush</text>'
BOX = lambda c='#E0A57E': f'<rect x="{S["gauche"]}" y="{S["haut"]}" width="{S["largeur"]}" height="{S["hauteur"]}" fill="none" stroke="{c}" stroke-width=".4" stroke-dasharray="1.4 1"/>'
TOPART = f'<image href="source/face-dessus.png" width="118" height="118" preserveAspectRatio="none"/>{LOGO}'
def hidden(x, y, w, h, t='face non visible sur ta photo'):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#1E1E1E"/>' + mono(x + w / 2, y + h / 2 - 2, t, 3.4, '#9A9A9A', 'middle')
            + mono(x + w / 2, y + h / 2 + 4, 'design actuel : on n’y touche pas', 3.4, '#9A9A9A', 'middle'))

g = [f'<path d="{outline}" fill="none" stroke="#EBA9A3" stroke-width="6" stroke-linejoin="round"/>', f'<path d="{outline}" fill="#3B3B3B"/>',
     f'<image href="source/face-gauche.png" x="{X[1]}" y="{yT}" width="{D}" height="{H}" preserveAspectRatio="none"/>',
     f'<image href="source/face-avant.png" x="{X[2]}" y="{yT}" width="{W}" height="{H}" preserveAspectRatio="none"/>',
     hidden(X[3], yT, D, H), hidden(L, yT, W, H), hidden(L, yB, W, D),
     f'<g transform="translate({L} {TK}) rotate(180 59 59)">{TOPART}{BOX()}</g>',
     mono(L + 59, TK + 8, '↑ ce bord = l’avant de la boîte', 3.2, '#E0A57E', 'middle'),
     f'<clipPath id="gl"><path d="M{X[1]} {yT} L0 {yT + 8} L0 {yB - 8} L{X[1]} {yB} Z"/></clipPath><g clip-path="url(#gl)" stroke="#5C5C5C" stroke-width=".5">' +
     ''.join(f'<line x1="-5" y1="{y}" x2="20" y2="{y - 25}"/>' for y in range(yT, yB + 30, 4)) + '</g>', mono(9, (yT + yB) / 2, 'COLLE', 3.4, '#CFCFCF', 'middle', -90)]
folds = [(x, yT, x, yB) for x in X[1:5]] + [(X[1], yT, X[2], yT), (X[3], yT, X[4], yT), (X[1], yB, X[2], yB), (X[3], yB, X[4], yB),
         (L, yT, dL, yT), (L, yB, dL, yB), (L + 2, TK, dL - 2, TK), (L + 2, yE - TK, dL - 2, yE - TK)]
g += [f'<line x1="{a}" y1="{b}" x2="{c}" y2="{d}" stroke="#BDBDBD" stroke-width=".45" stroke-dasharray="3 2"/>' for a, b, c, d in folds]
for i, n in [(1, 'CÔTÉ GAUCHE'), (2, 'FACE AVANT'), (3, 'CÔTÉ DROIT'), (4, 'DOS')]:
    g.append(f'<rect x="{X[i] + 3}" y="{yB - 11}" width="{len(n) * 2.4 + 6}" height="7" rx="1.5" fill="#000" opacity=".55"/>' + mono(X[i] + 6, yB - 6, n, 3.8, '#EDEDED'))
g.append(f'<rect x="{L + 3}" y="{yT - 11}" width="47" height="7" rx="1.5" fill="#000" opacity=".55"/>' + mono(L + 6, yT - 6, 'COUVERCLE (DESSUS)', 3.8, '#EDEDED'))
g.append(mono(L + 6, yB + D - 6, 'FOND (DESSOUS)', 3.8, '#CFCFCF'))
for x0, x1 in [(X[1], X[2]), (X[3], X[4])]:
    g.append(mono((x0 + x1) / 2, yT - 22, 'rabat (caché)', 3.2, '#9A9A9A', 'middle') + mono((x0 + x1) / 2, yB + 26, 'rabat (caché)', 3.2, '#9A9A9A', 'middle'))
g.append(f'<path d="{outline}" fill="none" stroke="#141414" stroke-width=".55" stroke-linejoin="round"/>')

def hdim(x0, x1, y, lab, size=4.2, c='#141414'):
    return (f'<path d="M{x0} {y}H{x1}M{x0} {y - 2.5}v5M{x1} {y - 2.5}v5" stroke="{c}" stroke-width=".3"/>' + mono((x0 + x1) / 2, y - 1.8, lab, size, c, 'middle'))
def vdim(y0, y1, x, lab, size=4.2, c='#141414', left=False):
    return (f'<path d="M{x} {y0}V{y1}M{x - 2.5} {y0}h5M{x - 2.5} {y1}h5" stroke="{c}" stroke-width=".3"/>'
            + mono(x - 2.2 if left else x + 2.2, (y0 + y1) / 2 + 1.4, lab, size, c, 'end' if left else 'start'))
dims = ''.join(hdim(a, b, yE + 12, str(b - a)) for a, b in zip(X, X[1:])) + hdim(0, X[5], yE + 24, f'{X[5]} mm au total', 4.6)
ys = [0, TK, yT, yB, yB + D, yE]
dims += ''.join(vdim(a, b, dL + 12, str(b - a)) for a, b in zip(ys, ys[1:])) + vdim(0, yE, dL + 30, f'{yE} mm', 4.6)

# zoom du dessus, vu de face, avec les cotes du logo
k, zx, zy = 1.3, 586, 72; P = lambda u, v: (zx + u * k, zy + v * k)
zoom = (f'<text x="{zx}" y="{zy - 16}" font-family="Pop" font-weight="700" font-size="7.5" fill="#141414">Le dessus (118 × 118 mm), vu de face</text>'
        + mono(zx, zy - 8, 'seul ajout : « plush », le reste ne bouge pas', 3.8, '#5b524a')
        + f'<g transform="translate({zx} {zy}) scale({k})">{TOPART}{BOX()}<rect width="118" height="118" fill="none" stroke="#141414" stroke-width=".5"/></g>'
        + mono(zx + 59 * k, zy + 4.5, 'bord arrière (charnière)', 3.2, '#BDBDBD', 'middle') + mono(zx + 59 * k, zy + 118 * k - 2.5, 'bord avant', 3.2, '#BDBDBD', 'middle')
        + mono(zx + 59 * k, zy + 62.5 * k, '(existant, inchangé)', 3.2, '#9A9A9A', 'middle'))
lx0, lx1 = P(S['gauche'], 0)[0], P(S['gauche'] + S['largeur'], 0)[0]
zoom += hdim(lx0, lx1, zy + (S['haut'] - 3.5) * k, f'{S["largeur"]:g} mm', 3.8, '#E0A57E')
zoom += hdim(zx, lx0, zy + 34 * k, f'{S["gauche"]:g}', 3.6, '#E0A57E') + hdim(lx1, zx + 118 * k, zy + 34 * k, f'{S["gauche"]:g}', 3.6, '#E0A57E')
vx = zx + 118 * k + 6
zoom += vdim(zy, zy + S['haut'] * k, vx, f'{S["haut"]:g} mm', 3.8, '#8A4524') + vdim(zy + S['haut'] * k, zy + S['bas'] * k, vx, f'{S["hauteur"]:g} mm (logo)', 3.8, '#8A4524')
zoom += vdim(zy + S['bas'] * k, zy + 47.2 * k, vx, '6 mm', 3.8, '#8A4524')
my = zy + 118 * k + 22
from PIL import Image as _I; _w, _h = _I.open('maquette-boite-plush.png').size; MH = 150 * _h / _w
maq = (f'<text x="{zx}" y="{my}" font-family="Pop" font-weight="700" font-size="7.5" fill="#141414">Rendu sur ta boîte</text>'
       f'<image href="maquette-boite-plush.png" x="{zx}" y="{my + 5}" width="150" height="{MH:.1f}"/>')
notes = ['Logo blanc (ou gris argent comme SHOWER FILTER),', f'{S["largeur"]:g} mm de large, centré, 6 mm au-dessus du texte.', '',
         'Faces grises = pas visibles sur ta photo : inchangées.', 'Gabarit indicatif : fais valider la position', 'sur le gabarit officiel du fournisseur.']
nts = ''.join(mono(zx, my + MH + 14 + i * 6, t, 3.5, '#2b2520') for i, t in enumerate(notes))
title = (f'<text x="{OX}" y="24" font-family="Pop" font-weight="700" font-size="11" fill="#141414">Ta boîte dépliée · {W} × {D} × {H} mm</text>'
         + mono(OX, 33, 'design actuel du fournisseur conservé · seul ajout : « plush » au-dessus de SHOWER FILTER · PDF à l’échelle 1:1', 4.2, '#5b524a'))
svg = (f'<svg id="sv" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {PW} {PH}" width="{PW}mm" height="{PH}mm"><rect width="{PW}" height="{PH}" fill="#F6F2ED"/>'
       f'{title}<g transform="translate({OX} {OY})">{"".join(g)}{dims}</g>{zoom}{maq}{nts}</svg>')
F = '../test1/carrousels-anim/fonts/'
open('boite-depliee-photo.html', 'w').write(f'''<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:LS;src:url({F}LeagueSpartan-VF.ttf);font-weight:100 900}}@font-face{{font-family:Pop;src:url({F}Poppins-Bold.ttf);font-weight:700}}
@font-face{{font-family:Mono;src:url({F}dm-mono-latin-500-normal.woff2);font-weight:500}}html,body{{margin:0;background:#F6F2ED}}svg{{display:block}}</style></head><body>{svg}</body></html>''')
print('ok')
