#!/usr/bin/env python3
"""Gabarit déplié (indicatif) de la boîte Plush 118 x 118 x 130 mm, boîte à rabats rentrants.
Écrit boite-depliee.html (SVG en mm). Export PNG + PDF 1:1 : node export.js"""
W, D, H, G, DF, TK = 118, 118, 130, 15, 50, 20          # largeur, profondeur, hauteur, colle, rabat anti-poussière, languette
X = [0, G, G + D, G + D + W, G + 2 * D + W, G + 2 * D + 2 * W]   # 0 15 133 251 369 487
yT, yB = TK + D, TK + D + H                              # 138, 268 : haut et bas du corps
yE = yB + D + TK                                         # 406
OX, OY, PW, PH = 45, 52, 790, 510                         # origine du gabarit et taille de la page (mm)
CREAM, BLACK, FLAP = '#FBF8F3', '#161616', '#3B3B3B'
L, dL = X[4], X[5]                                       # colonne du dos (couvercle et fond)

def dust(x0, x1, up):
    s = -1 if up else 1; y0 = yT if up else yB; y1 = y0 + s * DF; e = 1 if x1 > x0 else -1
    return f'L{x0 + 2 * e} {y1 - s * 12} L{x0 + 12 * e} {y1} L{x1 - 12 * e} {y1} L{x1 - 2 * e} {y1 - s * 12} L{x1} {y0} '

outline = (f'M{X[1]} {yT} ' + dust(X[1], X[2], True) + f'L{X[3]} {yT} ' + dust(X[3], X[4], True) +
           f'L{L} {TK} L{L + 2} {TK} L{L + 2} 9 Q{L + 2} 0 {L + 11} 0 L{dL - 11} 0 Q{dL - 2} 0 {dL - 2} 9 L{dL - 2} {TK} L{dL} {TK} '
           f'L{dL} {yE - TK} L{dL - 2} {yE - TK} L{dL - 2} {yE - 9} Q{dL - 2} {yE} {dL - 11} {yE} L{L + 11} {yE} Q{L + 2} {yE} {L + 2} {yE - 9} L{L + 2} {yE - TK} L{L} {yE - TK} '
           f'L{L} {yB} ' + dust(X[4], X[3], False).replace(f'L{X[4]} {yB}', '') + f'L{X[3]} {yB} L{X[2]} {yB} ' + dust(X[2], X[1], False) +
           f'L{X[1]} {yB} L0 {yB - 8} L0 {yT + 8} Z')

def logo(cx, cy, fs, rot=0, fill=CREAM):
    return f'<text x="{cx}" y="{cy + .36 * fs:.2f}" font-family="LS" font-weight="700" font-size="{fs}" letter-spacing="{-.035 * fs:.2f}" text-anchor="middle" fill="{fill}" transform="rotate({rot} {cx} {cy})">plush</text>'

def zone(x, y, w, h, lab='zone logo', c='#E0A57E'):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="2" fill="none" stroke="{c}" stroke-width=".45" stroke-dasharray="1.6 1.2"/>'
            f'<text x="{x + 1.5}" y="{y - 1.4}" font-family="Mono" font-size="3" fill="{c}">{lab}</text>')

def mono(x, y, s, size=3.6, fill='#B8B8B8', anchor='start', rot=0):
    return f'<text x="{x}" y="{y}" font-family="Mono" font-weight="500" font-size="{size}" fill="{fill}" text-anchor="{anchor}" transform="rotate({rot} {x} {y})">{s}</text>'

IMG = '../../../assets/produit/detoures/cut-mount.png'
front_art = f'{logo(59, 20, 22)}{mono(59, 39.5, "filtered shower head", 4.2, "#D9D2CA", "middle")}<image href="{IMG}" x="9" y="45" width="92" height="81"/>'

g = []  # gabarit, coordonnées locales en mm
g.append(f'<path d="{outline}" fill="none" stroke="#EBA9A3" stroke-width="6" stroke-linejoin="round"/>')          # fond perdu 3 mm
g.append(f'<path d="{outline}" fill="{FLAP}"/>')                                                                 # rabats cachés
for x0, x1 in zip(X[1:5], X[2:6]): g.append(f'<rect x="{x0}" y="{yT}" width="{x1 - x0}" height="{H}" fill="{BLACK}"/>')
g.append(f'<rect x="{L}" y="{TK}" width="{W}" height="{D}" fill="{BLACK}"/><rect x="{L}" y="{yB}" width="{W}" height="{D}" fill="{BLACK}"/>')
g.append(f'<clipPath id="gl"><path d="M{X[1]} {yT} L0 {yT + 8} L0 {yB - 8} L{X[1]} {yB} Z"/></clipPath><g clip-path="url(#gl)" stroke="#5C5C5C" stroke-width=".5">' +
         ''.join(f'<line x1="-5" y1="{y}" x2="20" y2="{y - 25}"/>' for y in range(yT, yB + 30, 4)) + '</g>')
# zones de sécurité (4 mm)
for x0, y0, w, h in [(X[1], yT, D, H), (X[2], yT, W, H), (X[3], yT, D, H), (L, yT, W, H), (L, TK, W, D), (L, yB, W, D)]:
    g.append(f'<rect x="{x0 + 4}" y="{y0 + 4}" width="{w - 8}" height="{h - 8}" fill="none" stroke="#6FA0E0" stroke-width=".35" stroke-dasharray=".8 1"/>')
# plis
folds = [(x, yT, x, yB) for x in X[1:5]] + [(X[1], yT, X[2], yT), (X[3], yT, X[4], yT), (X[1], yB, X[2], yB), (X[3], yB, X[4], yB),
         (L, yT, dL, yT), (L, yB, dL, yB), (L + 2, TK, dL - 2, TK), (L + 2, yE - TK, dL - 2, yE - TK)]
g += [f'<line x1="{a}" y1="{b}" x2="{c}" y2="{d}" stroke="#A3A3A3" stroke-width=".45" stroke-dasharray="3 2"/>' for a, b, c, d in folds]
# contenu des panneaux
cx = lambda i: (X[i] + X[i + 1]) / 2
g.append(f'<g transform="translate({X[2]} {yT})">{front_art}</g>' + zone(X[2] + 24, yT + 8, 70, 24))
g.append(logo(cx(1), yT + 65, 24, -90) + zone(cx(1) - 14, yT + 31, 28, 68))
g.append(logo(cx(3), yT + 65, 24, -90) + zone(cx(3) - 14, yT + 31, 28, 68))
g.append(logo(cx(4), yT + 20, 14) + zone(cx(4) - 22, yT + 11, 44, 18) +
         zone(L + 10, yT + 40, W - 20, 78, 'texte : mode d’emploi, garantie 60 jours, myplush.us', '#9FB7D9'))
g.append(logo(cx(4), TK + D / 2, 28, 180) + zone(cx(4) - 40, TK + D / 2 - 18, 80, 36) + mono(cx(4), TK + 9, '↑ ce bord = l’avant de la boîte', 3.3, '#E0A57E', 'middle'))
bars = ''.join(f'<rect x="{L + 30 + i * 2.1:.1f}" y="{yB + 62}" width="{1 if i % 3 else 1.6}" height="20" fill="#D9D2CA"/>' for i in range(28))
g.append(zone(L + 22, yB + 50, 74, 50, 'code-barres + « Made in China »', '#9FB7D9') + bars)
# étiquettes des panneaux
for i, n in [(1, 'CÔTÉ GAUCHE'), (2, 'FACE AVANT'), (3, 'CÔTÉ DROIT'), (4, 'DOS')]:
    g.append(mono(X[i] + 6, yB - 7, n, 3.8, '#CFCFCF') + mono(X[i + 1] - 6, yB - 7, f'{X[i + 1] - X[i]} × {H}', 3.2, '#8C8C8C', 'end'))
g.append(mono(L + 6, yT - 7, 'COUVERCLE (DESSUS)', 3.8, '#CFCFCF') + mono(dL - 6, yT - 7, f'{W} × {D}', 3.2, '#8C8C8C', 'end'))
g.append(mono(L + 6, yB + D - 7, 'FOND (DESSOUS)', 3.8, '#CFCFCF') + mono(dL - 6, yB + D - 7, f'{W} × {D}', 3.2, '#8C8C8C', 'end'))
for x0, x1 in [(X[1], X[2]), (X[3], X[4])]:
    g.append(mono((x0 + x1) / 2, yT - 22, 'rabat (caché)', 3.2, '#9A9A9A', 'middle') + mono((x0 + x1) / 2, yB + 26, 'rabat (caché)', 3.2, '#9A9A9A', 'middle'))
g.append(mono(cx(4), 12, 'languette', 3.2, '#9A9A9A', 'middle') + mono(cx(4), yE - 8, 'languette', 3.2, '#9A9A9A', 'middle'))
g.append(mono(9, (yT + yB) / 2, 'COLLE', 3.4, '#CFCFCF', 'middle', -90))
g.append(f'<path d="{outline}" fill="none" stroke="#141414" stroke-width=".55" stroke-linejoin="round"/>')          # découpe

# cotes
def hdim(x0, x1, y, lab, size=4.2):
    return (f'<line x1="{x0}" y1="{y}" x2="{x1}" y2="{y}" stroke="#141414" stroke-width=".3"/>'
            f'<line x1="{x0}" y1="{y - 2.5}" x2="{x0}" y2="{y + 2.5}" stroke="#141414" stroke-width=".3"/><line x1="{x1}" y1="{y - 2.5}" x2="{x1}" y2="{y + 2.5}" stroke="#141414" stroke-width=".3"/>'
            + mono((x0 + x1) / 2, y - 1.8, lab, size, '#141414', 'middle'))
def vdim(y0, y1, x, lab, size=4.2):
    return (f'<line x1="{x}" y1="{y0}" x2="{x}" y2="{y1}" stroke="#141414" stroke-width=".3"/>'
            f'<line x1="{x - 2.5}" y1="{y0}" x2="{x + 2.5}" y2="{y0}" stroke="#141414" stroke-width=".3"/><line x1="{x - 2.5}" y1="{y1}" x2="{x + 2.5}" y2="{y1}" stroke="#141414" stroke-width=".3"/>'
            + mono(x + 2.2, (y0 + y1) / 2 + 1.4, lab, size, '#141414'))
dims = ''.join(hdim(a, b, yE + 12, str(b - a)) for a, b in zip(X, X[1:])) + hdim(0, X[5], yE + 24, f'{X[5]} mm au total', 4.6)
ys = [0, TK, yT, yB, yB + D, yE]
dims += ''.join(vdim(a, b, dL + 12, str(b - a)) for a, b in zip(ys, ys[1:])) + vdim(0, yE, dL + 30, f'{yE} mm', 4.6)
dims += vdim(yT - DF, yT, X[1] - 7, str(DF), 3.6).replace(f'x="{X[1] - 7 + 2.2}"', f'x="{X[1] - 7 - 8}"')

# aperçu 3D (projection cavalière)
s, k = .82, .354
P0x, P0y = 615, 262; FTL = (P0x, P0y - H * s); FTR = (P0x + W * s, P0y - H * s); dd = D * k * s
pt = lambda p: f'{p[0]:.1f},{p[1]:.1f}'
top = [FTL, FTR, (FTR[0] + dd, FTR[1] - dd), (FTL[0] + dd, FTL[1] - dd)]
right = [FTR, (FTR[0], P0y), (FTR[0] + dd, P0y - dd), (FTR[0] + dd, FTR[1] - dd)]
prev = (f'<polygon points="{" ".join(map(pt, top))}" fill="#2B2B2B" stroke="#000" stroke-width=".4"/>'
        f'<polygon points="{" ".join(map(pt, right))}" fill="#0E0E0E" stroke="#000" stroke-width=".4"/>'
        f'<rect x="{FTL[0]}" y="{FTL[1]}" width="{W * s}" height="{H * s}" fill="{BLACK}" stroke="#000" stroke-width=".4"/>'
        f'<g transform="translate({FTL[0]} {FTL[1]}) scale({s})">{front_art}</g>'
        f'<g transform="matrix({s},0,{-k * s},{k * s},{FTL[0] + dd},{FTL[1] - dd})">{logo(59, 59, 28)}</g>'
        f'<g transform="matrix({k * s},{-k * s},0,{s},{FTR[0]},{FTR[1]})">{logo(59, 65, 24, -90)}</g>'
        + mono(P0x + 70, P0y + 14, 'une fois montée', 4.2, '#5b524a', 'middle'))

leg_y = 300
legend = [
    ('<line x1="0" y1="-1.3" x2="10" y2="-1.3" stroke="#141414" stroke-width=".55"/>', 'trait plein = découpe'),
    ('<line x1="0" y1="-1.3" x2="10" y2="-1.3" stroke="#A3A3A3" stroke-width=".6" stroke-dasharray="3 2"/>', 'pointillé gris = pli'),
    ('<rect x="0" y="-3.2" width="10" height="3.8" fill="#EBA9A3"/>', 'bande rouge = fond perdu 3 mm : étends ton noir jusque-là'),
    ('<rect x="0" y="-3.4" width="10" height="4.2" fill="none" stroke="#6FA0E0" stroke-width=".4" stroke-dasharray=".8 1"/>', 'cadre bleu = zone sûre : rien d’important à moins de 4 mm d’un pli'),
    ('<rect x="0" y="-3.4" width="10" height="4.2" fill="#3B3B3B"/>', 'gris foncé = rabats cachés, rien à imprimer'),
    ('<rect x="0" y="-3.4" width="10" height="4.2" fill="none" stroke="#E0A57E" stroke-width=".45" stroke-dasharray="1.6 1.2"/>', 'cadre orangé = où mettre le logo'),
]
leg = ''.join(f'<g transform="translate(588 {leg_y + i * 9})">{ic}{mono(14, 0, t, 3.6, "#2b2520")}</g>' for i, (ic, t) in enumerate(legend))
notes = ['Couvercle : logo principal, 70 mm de large. Il est', 'imprimé à l’envers sur le plan pour se lire de face.', '',
         'Face avant : logo en haut (55 mm) + photo dessous.', 'Côtés : logo vertical (60 mm). Dos : petit logo + texte.', '',
         'Fond : code-barres et « Made in China »', '(marquage du pays d’origine obligatoire aux US).', '',
         'Gabarit indicatif : avant d’imprimer, demande au', 'fournisseur son gabarit officiel (« dieline ») :', 'il ajuste les plis à l’épaisseur du carton.']
nts = ''.join(mono(588, leg_y + 66 + i * 6.2, t, 3.6, '#2b2520') for i, t in enumerate(notes))

title = (f'<text x="{OX}" y="24" font-family="Pop" font-weight="700" font-size="11" fill="#141414">Boîte Plush dépliée · {W} × {D} × {H} mm</text>'
         + mono(OX, 33, 'vue extérieure (face imprimée) · boîte à rabats rentrants · le PDF est à l’échelle 1:1', 4.2, '#5b524a'))

svg = (f'<svg id="sv" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {PW} {PH}" width="{PW}mm" height="{PH}mm">'
       f'<rect width="{PW}" height="{PH}" fill="#F6F2ED"/>{title}<g transform="translate({OX} {OY})">{"".join(g)}{dims}</g>{prev}{leg}{nts}</svg>')
F = '../test1/carrousels-anim/fonts/'
html = f'''<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:LS;src:url({F}LeagueSpartan-VF.ttf);font-weight:100 900}}
@font-face{{font-family:Pop;src:url({F}Poppins-Bold.ttf);font-weight:700}}
@font-face{{font-family:Mono;src:url({F}dm-mono-latin-500-normal.woff2);font-weight:500}}
html,body{{margin:0;background:#F6F2ED}} svg{{display:block}}</style></head><body>{svg}</body></html>'''
open('boite-depliee.html', 'w').write(html); print('ok', PW, 'x', PH, 'mm')
