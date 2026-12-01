"""Remplace « BLACK FRIDAY PRICE » par « LIMITED-TIME PRICE » sur les images 20 à 29 (3 formats), sans toucher au reste.
Méthode : le texte est retrouvé par corrélation sur le canal « brun » (R - B) à plusieurs échelles, effacé par inpainting
(on recrée le fond autour), puis réécrit en Poppins SemiBold à la même hauteur, au même espacement, à la même couleur.
Sortie : ../formats-meta-v2/ (les 87 fichiers ; seuls 20 à 29 changent).  Usage : python3 remplace_bf.py"""
import os, shutil, glob
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'formats-meta-v2')
FONT = os.path.join(HERE, '..', '..', '..', '..', 'assets', 'fonts', 'Poppins-SemiBold.ttf')
OLD, NEW = 'BLACK FRIDAY PRICE', 'LIMITED-TIME PRICE'

def brown(img):  # canal « brun » : fort sur le texte (R-B ≈ 90), faible sur le crème, le noir et le gris
    b, g, r = [img[..., i].astype(np.float32) for i in range(3)]
    return np.clip(r - b, 0, 255)

# modèle : le texte de 20_1x1 (mesuré : x 957-1183, y 1322-1337)
ref = cv2.imread(os.path.join(HERE, '20_1x1.jpg'))
TPL = brown(ref)[1316:1344, 950:1190]

def find(img):
    f = brown(img); H, W = f.shape; top = int(H * .45)
    zone = f[top:]; best = (-1, None)
    for s in np.arange(.5, 2.61, .02):
        t = cv2.resize(TPL, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
        if t.shape[0] >= zone.shape[0] or t.shape[1] >= zone.shape[1]: continue
        res = cv2.matchTemplate(zone, t, cv2.TM_CCOEFF_NORMED)
        _, v, _, loc = cv2.minMaxLoc(res)
        if v > best[0]: best = (v, (loc[0], loc[1] + top, t.shape[1], t.shape[0], s))
    return best

def text_box(img, x, y, w, h):
    """pixels du texte dans la zone trouvée (+ marge) et leur couleur"""
    m = 6; X0, Y0 = max(0, x - m), max(0, y - m); X1, Y1 = min(img.shape[1], x + w + m), min(img.shape[0], y + h + m)
    roi = img[Y0:Y1, X0:X1].astype(int); b, g, r = roi[..., 0], roi[..., 1], roi[..., 2]
    bg = np.median(r - b)
    core = (r - b > bg + 45) & (g < r - 20)
    ys, xs = np.where(core)
    color = np.median(roi[core], axis=0)[::-1]  # RGB
    soft = (r - b > bg + 12)  # bords anticrénelés
    mask = np.zeros(img.shape[:2], np.uint8); mask[Y0:Y1, X0:X1][soft] = 255
    return (X0 + xs.min(), Y0 + ys.min(), X0 + xs.max() + 1, Y0 + ys.max() + 1), tuple(int(c) for c in color), mask

def layout(text, size, track):
    f = ImageFont.truetype(FONT, size); adv = [f.getlength(c) for c in text]
    return f, adv, sum(adv) + track * (len(text) - 1)

def cap_height(size):
    f = ImageFont.truetype(FONT, size); return f.getbbox('H')[3] - f.getbbox('H')[1]

def render(img, box, color):
    x0, y0, x1, y1 = box; h, w = y1 - y0, x1 - x0; SS = 4
    size = 10
    while cap_height(size * SS) < h * SS and size < 400: size += 1  # même hauteur de capitales
    if cap_height(size * SS) - h * SS > h * SS * .04: size -= 1
    _, _, w_old = layout(OLD, size * SS, 0)
    track = (w * SS - w_old) / (len(OLD) - 1)  # même espacement que l'original
    f, adv, w_new = layout(NEW, size * SS, track)
    cx = (x0 + x1) / 2 * SS; top = y0 * SS
    pad = 20 * SS; cw, ch = int(w_new + 2 * pad), int(h * SS + 2 * pad)
    layer = Image.new('L', (cw, ch), 0); d = ImageDraw.Draw(layer)
    yoff = pad - f.getbbox('H')[1]; xx = pad
    for c, a in zip(NEW, adv): d.text((xx, yoff), c, font=f, fill=255); xx += a + track
    layer = layer.resize((cw // SS, ch // SS), Image.LANCZOS)
    px, py = int(round(cx / SS - layer.width / 2)), int(round(top / SS - pad / SS))
    a = np.asarray(layer, np.float32)[..., None] / 255
    H, W = img.shape[:2]; ax0, ay0 = max(0, px), max(0, py); ax1, ay1 = min(W, px + layer.width), min(H, py + layer.height)
    sub = img[ay0:ay1, ax0:ax1].astype(np.float32); al = a[ay0 - py:ay1 - py, ax0 - px:ax1 - px]
    col = np.array(color[::-1], np.float32)
    img[ay0:ay1, ax0:ax1] = np.clip(sub * (1 - al) + col * al, 0, 255).astype(np.uint8)
    return (px, py, layer.width, layer.height)

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for f in sorted(glob.glob(os.path.join(HERE, '*.jpg'))): shutil.copy2(f, OUT)
    for n in range(20, 30):
        for fmt in ('1x1', '9x16', '191x1'):
            name = f'{n}_{fmt}.jpg'; img = cv2.imread(os.path.join(HERE, name))
            score, (x, y, w, h, s) = find(img)
            if score < .6: print(f'{name:14} pas de texte Black Friday (score {score:.2f}) : inchangée'); continue
            box, color, mask = text_box(img, x, y, w, h)
            mask = cv2.dilate(mask, np.ones((3, 3), np.uint8), iterations=2)
            img = cv2.inpaint(img, mask, 4, cv2.INPAINT_TELEA)
            render(img, box, color)
            # mêmes tables de quantification et même sous-échantillonnage que l'original : hors du texte, rien ne bouge
            src = Image.open(os.path.join(HERE, name))
            from PIL import JpegImagePlugin
            Image.fromarray(cv2.cvtColor(img, cv2.COLOR_BGR2RGB)).save(os.path.join(OUT, name), 'JPEG', qtables=src.quantization,
                subsampling=JpegImagePlugin.get_sampling(src), optimize=True)
            print(f'{name:14} score {score:.2f}  échelle {s:.2f}  texte {box}  couleur {color}')
