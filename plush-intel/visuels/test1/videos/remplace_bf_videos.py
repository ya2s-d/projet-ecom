"""Carte de fin de V11-H2 et L1 : « Black Friday price » → « Limited-time price ». Le reste de la vidéo ne bouge pas.
La carte est fixe : on corrige une image de la carte (effacement du texte brun + réécriture en Poppins, même taille,
même couleur, même départ à gauche), puis on recolle la zone corrigée sur la vidéo à partir de la 1re image de la carte.
Sortie : sans-black-friday/<même nom>.mp4.  Usage : python3 remplace_bf_videos.py"""
import os, subprocess
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'sans-black-friday')
FONTS = {w: os.path.join(HERE, '..', 'carrousels-anim', 'fonts', f'Poppins-{w}.ttf') for w in ('Medium', 'SemiBold')}
OLD, NEW = 'Black Friday price', 'Limited-time price'
VIDEOS = ['hooks/V11-H2-filter-your-shower.mp4', 'longues/L1-megan-trois-shampooings.mp4']

def frame(f, t):
    return cv2.imdecode(np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', f, '-frames:v', '1', '-f', 'image2pipe', '-c:v', 'png', '-'],
        capture_output=True, check=True).stdout, np.uint8), cv2.IMREAD_COLOR)

def brown_mask(img, thr=60):
    b, r = img[..., 0].astype(int), img[..., 2].astype(int)
    return (r - b > thr) & (r > 120)

def card_start(f, dur):
    """1re image de la carte : la carte est fixe, donc on remonte depuis la dernière image tant que l'image reste identique"""
    fps, span = 30, 6; W, H = 1080, 1920
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{dur - span:.3f}', '-i', f, '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True, check=True).stdout
    frames = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3); last = frames[-1].astype(np.int16); k = len(frames) - 1
    while k > 0 and np.abs(frames[k - 1].astype(np.int16) - last).mean() < 1.5: k -= 1
    return round((dur - span + k / fps) * fps) / fps

def render_text(text, font, size, track):
    f = ImageFont.truetype(font, size); adv = [f.getlength(c) for c in text]
    w = int(sum(adv) + track * (len(text) - 1)) + 40; layer = Image.new('L', (w, size * 2), 0); d = ImageDraw.Draw(layer); x = 20
    for c, a in zip(text, adv): d.text((x, size // 2), c, font=f, fill=255); x += a + track
    bb = layer.getbbox(); return layer, bb

def fix_card(img):
    H = img.shape[0]; y0 = int(H * .55); m = brown_mask(img[y0:int(H * .8)])
    n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), 8)
    comps = [st[i] for i in range(1, n) if st[i][4] > 8]
    # la ligne de texte = les composantes brunes alignées sur la même hauteur que la plus grosse
    ref = max(comps, key=lambda s: s[4]); cy = ref[1] + ref[3] / 2
    row = [s for s in comps if abs((s[1] + s[3] / 2) - cy) < ref[3] * 1.2]
    x0 = min(s[0] for s in row); x1 = max(s[0] + s[2] for s in row); ya = min(s[1] for s in row) + y0; yb = max(s[1] + s[3] for s in row) + y0
    color = tuple(int(c) for c in np.median(img[ya:yb, x0:x1][brown_mask(img[ya:yb, x0:x1], 70)], axis=0)[::-1])
    # même police, même taille : on cale « Black Friday price » rendu sur la boîte mesurée
    SS = 4; best = None
    for font in FONTS.values():
        for size in range(8 * SS, 80 * SS, SS // 2 or 1):
            _, bb = render_text(OLD, font, size, 0)
            if (bb[3] - bb[1]) >= (yb - ya) * SS:
                track = ((x1 - x0) * SS - (bb[2] - bb[0])) / (len(OLD) - 1)
                lay, bb2 = render_text(OLD, font, size, track)
                old = cv2.resize(np.asarray(lay.crop(bb2)), (x1 - x0, yb - ya), interpolation=cv2.INTER_AREA) > 100
                score = (old == brown_mask(img[ya:yb, x0:x1], 40)).mean()
                if not best or score > best[0]: best = (score, font, size, track)
                break
    score, font, size, track = best
    # effacement du texte brun (zone élargie de 3 px), fond recréé
    mask = np.zeros(img.shape[:2], np.uint8); mask[ya - 4:yb + 4, x0 - 4:x1 + 4] = brown_mask(img[ya - 4:yb + 4, x0 - 4:x1 + 4], 25) * 255
    out = cv2.inpaint(img, cv2.dilate(mask, np.ones((3, 3), np.uint8), iterations=2), 4, cv2.INPAINT_TELEA)
    lay, bb = render_text(NEW, font, size, track); _, bbo = render_text(OLD, font, size, track)
    # même départ à gauche et même ligne de base que l'ancien texte
    crop = lay.crop((bb[0], bbo[1], bb[2], bbo[3]))
    crop = crop.resize((max(1, round(crop.width / SS)), yb - ya), Image.LANCZOS)
    a = np.asarray(crop, np.float32)[..., None] / 255; xs = x0; xe = xs + crop.width
    sub = out[ya:yb, xs:xe].astype(np.float32); col = np.array(color[::-1], np.float32)
    out[ya:yb, xs:xe] = np.clip(sub * (1 - a) + col * a, 0, 255).astype(np.uint8)
    box = (max(0, min(x0, xs) - 12), ya - 10, max(x1, xe) + 12, yb + 10)
    return out, box, (os.path.basename(font), size / SS, round(score, 3), color)

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for v in VIDEOS:
        src = os.path.join(HERE, v); dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src], capture_output=True, text=True).stdout)
        t = card_start(src, dur); card = frame(src, t + .3)
        fixed, (bx0, by0, bx1, by1), info = fix_card(card)
        # on ne recolle que les pixels réellement changés (bord adouci) : le fond autour reste celui de la vidéo
        ch = (np.abs(fixed.astype(int) - card.astype(int)).max(2) > 0).astype(np.uint8)
        alpha = cv2.GaussianBlur(cv2.dilate(ch, np.ones((3, 3), np.uint8), iterations=2) * 255, (7, 7), 0)
        alpha = np.maximum(alpha, ch * 255)
        patch = os.path.join(OUT, '_patch.png'); cv2.imwrite(patch, np.dstack([fixed, alpha])[by0:by1, bx0:bx1])
        cv2.imwrite(os.path.join(OUT, os.path.basename(v)[:-4] + '_carte.png'), fixed)
        dst = os.path.join(OUT, os.path.basename(v))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-i', patch, '-filter_complex', f"[1:v]format=rgba[p];[0:v][p]overlay={bx0}:{by0}:format=auto:enable='gte(t,{t - .001:.3f})'",
            '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', dst], check=True)
        os.remove(patch); print(f'{v} : carte à {t:.3f} s · {info} · zone {bx0},{by0}-{bx1},{by1}')
