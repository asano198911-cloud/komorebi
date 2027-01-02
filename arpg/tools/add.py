"""あとから届いた絵だけを img/ に足す。使い方: python3 arpg/tools/add.py <PNGのフォルダ>
ファイル名は「絵の指示文.md」と同じ。足したあとに python3 arpg/tools/sw.py を動かす。
するのは、大きさをそろえる・まわりの単色の背景を消す、だけ。戦闘コマのように並べなおす絵は tools/pics.py を使う。"""
import json, pathlib, re, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
S = pathlib.Path(sys.argv[1]); R = pathlib.Path(__file__).resolve().parent.parent; O = R / 'img'
def cut(im):
    """透明ならそのまま。白か #FF00FF の背景なら、ふちからつながる所だけ消す"""
    a = np.array(im.convert('RGBA'))
    if (a[..., 3] < 20).mean() < .05:
        r, g, b = [a[..., i].astype(int) for i in range(3)]; m = (np.minimum(np.minimum(r, g), b) > 236) | ((r > 200) & (b > 200) & (g < 90)); l, _ = nd.label(m); e = np.unique(np.r_[l[0], l[-1], l[:, 0], l[:, -1]]); k = nd.binary_erosion(~np.isin(l, e[e > 0]), iterations=1)
    else: k = a[..., 3] > 130
    assert k.any(), '絵が見つかりません'; i = nd.distance_transform_edt(~k, return_distances=False, return_indices=True); a = np.dstack([a[i[0], i[1], :3], k * 255]).astype(np.uint8); y, x = np.where(k); return Image.fromarray(a[y.min():y.max() + 1, x.min():x.max() + 1])
def fill(im, w, h): z = max(w / im.width, h / im.height); im = im.convert('RGB').resize((round(im.width * z), round(im.height * z)), Image.LANCZOS); x, y = (im.width - w) // 2, (im.height - h) // 2; return im.crop((x, y, x + w, y + h))
done = []
for p in sorted(S.glob('*.png')):
    n, im = p.stem, Image.open(p)
    if n.startswith('bg-') or n == 'title-keyvisual': im = fill(im, 832, 1248)
    elif n.startswith('sk-'): im = im.convert('RGB').resize((480, 200), Image.LANCZOS)
    elif n.startswith('foe-'): im = cut(im); im = im.resize((round(im.width * 600 / im.height), 600), Image.LANCZOS)
    elif n == 'organon-fist': im = cut(im); im = im.resize((round(im.width * 330 / im.height), 330), Image.LANCZOS)
    else: continue
    im.save(O / (n + '.webp'), quality=86, method=6, alpha_quality=95); done.append(n)
f = R / 'pics-map.js'; t = re.sub(r'LS\.PFILES=.*;', lambda _: 'LS.PFILES=' + json.dumps(sorted(p.stem for p in O.glob('*.webp'))) + ';', f.read_text()); f.write_text(t); print('足した絵:', done or 'なし')
