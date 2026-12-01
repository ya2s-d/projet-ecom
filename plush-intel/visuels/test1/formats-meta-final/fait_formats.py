"""Fabrique le 9:16 et le 1,91:1 à partir de l'image carrée de Yasser, SANS la modifier :
la photo est posée telle quelle au centre, sur un fond fait de la même photo agrandie et floutée.
Usage : python3 fait_formats.py image1.jpg image2.png ...  →  NN_1x1.jpg, NN_9x16.jpg, NN_191x1.jpg dans ce dossier
(NN = les 2 premiers chiffres du nom du fichier, ex. « 01 »)."""
import os, re, sys
from PIL import Image, ImageFilter, ImageEnhance

HERE = os.path.dirname(os.path.abspath(__file__))

def fill(img, W, H):
    s = max(W / img.width, H / img.height)
    bg = img.resize((round(img.width * s), round(img.height * s)), Image.LANCZOS)
    bg = bg.crop(((bg.width - W) // 2, (bg.height - H) // 2, (bg.width - W) // 2 + W, (bg.height - H) // 2 + H))
    bg = ImageEnhance.Brightness(bg.filter(ImageFilter.GaussianBlur(60))).enhance(.85)
    k = min(W / img.width, H / img.height)
    fg = img if k == 1 else img.resize((round(img.width * k), round(img.height * k)), Image.LANCZOS)
    bg.paste(fg, ((W - fg.width) // 2, (H - fg.height) // 2))
    return bg

for path in sys.argv[1:]:
    m = re.match(r'(\d{2})', os.path.basename(path)); n = m.group(1) if m else os.path.splitext(os.path.basename(path))[0]
    img = Image.open(path).convert('RGB')
    img.save(os.path.join(HERE, f'{n}_1x1.jpg'), quality=95)
    fill(img, img.width, round(img.width * 16 / 9)).save(os.path.join(HERE, f'{n}_9x16.jpg'), quality=95)
    fill(img, round(img.height * 1.91), img.height).save(os.path.join(HERE, f'{n}_191x1.jpg'), quality=95)
    print(n, 'ok')
