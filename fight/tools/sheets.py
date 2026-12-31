"""戦闘用の8ポーズの絵（横4×縦2：構え・走る・振りかぶり・パンチ・キック・必殺・のけぞり・勝ち）をゲーム用にまとめる。
使い方: python3 -I fight/tools/sheets.py <画像のフォルダ>...
<id>_sprites.png を img/s_<id>.webp と sheets.js（切り抜き位置と足もと）にする。"""
import sys, json, pathlib
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from scipy import ndimage as nd
from PIL import Image
root = pathlib.Path(__file__).resolve().parent.parent
K = .8
# 絵のない雑魚敵は、色を変えて作る
CLONE = {'thug': 'gorota', 'shade': 'kagerou', 'guard': 'gantz'}

def recolor(im, who):
    a = np.asarray(im).copy(); al = a[..., 3:]
    h, s, v = [x.astype(float) for x in np.moveaxis(np.asarray(Image.fromarray(a[..., :3]).convert('HSV')), -1, 0)]
    hd = h * 360 / 255
    if who == 'thug':      # 赤い髪とシャツ → 黒と紺
        m = ((hd < 17) | (hd > 335)) & (s > 150); h[m] = 160; s[m] *= .38; v[m] *= .62
    elif who == 'shade':   # 紫と白 → 黒装束
        m = (hd > 235) & (hd < 330); h[m] = 165; s[m] *= .45; v[m] *= .6
        w = (s < 75) & (v > 90); h[w] = 170; s[w] = 80; v[w] *= .5
    else:                  # 銅 → 鋼
        m = (hd < 70) | (hd > 330); h[m] = 155; s[m] *= .3; v[m] = np.minimum(255, v[m] * 1.08)
    rgb = np.asarray(Image.fromarray(np.dstack([h, s, v]).clip(0, 255).astype('uint8'), 'HSV').convert('RGB'))
    return Image.fromarray(np.dstack([rgb, al]))

def cut(p):
    i = p.stem.replace('_sprites', ''); im = Image.open(p).convert('RGBA'); a = np.asarray(im).copy(); H, W = a.shape[:2]
    lab, n = nd.label(a[..., 3] > 60, np.ones((3, 3))); idx = np.arange(1, n + 1)
    size = nd.sum(np.ones_like(lab), lab, idx); big = np.argsort(-size)[:8] + 1
    if len(big) < 8 or size[big[-1] - 1] < 9000: return i, None
    cen = nd.center_of_mass(np.ones_like(lab), lab, big)
    rows = sorted(zip(cen, big), key=lambda q: q[0][0]); order = [b for r in (rows[:4], rows[4:]) for _, b in sorted(r, key=lambda q: q[0][1])]
    # 離れた毛先などは、いちばん近い体にくっつける
    near = nd.distance_transform_edt(~np.isin(lab, big), return_indices=True); dist, (iy, ix) = near; own = lab[iy, ix]
    keep = np.zeros(n + 1, bool); keep[1:] = size > 24; soft = nd.binary_dilation(keep[lab], iterations=2)
    out = []
    for b in order:
        m = soft & (own == b) & (dist < 45); y, x = np.where(m); y0, y1, x0, x1 = y.min(), y.max() + 1, x.min(), x.max() + 1
        q = a[y0:y1, x0:x1].copy(); q[~m[y0:y1, x0:x1]] = 0; q[..., 3][q[..., 3] < 24] = 0
        out.append(q)
    top = out[0].shape[0]; cells = []
    for k, q in enumerate(out):
        h, w = q.shape[:2]; m = q[..., 3] > 100
        f = np.where(m[int(h - top * .07):].any(0))[0]; ax = (f[0] + f[-1]) / 2
        if k == 1: b = m[int(h * .3):int(h * .55)]; ax = np.where(b)[1].mean() + top * .04
        if k == 4: ax += top * .16
        far = np.where(m)
        if k == 7: j = far[0].argmin()
        else: j = far[1].argmax()
        cells.append((q, ax, h, far[1][j], far[0][j]))
    return i, (cells, top)

def pack(i, cells, top):
    im = [Image.fromarray(q).resize((round(q.shape[1] * K), round(q.shape[0] * K)), Image.LANCZOS) for q, *_ in cells]
    rowsW = [sum(x.width + 4 for x in im[r:r + 4]) for r in (0, 4)]; h0 = max(x.height for x in im[:4]) + 4; h1 = max(x.height for x in im[4:]) + 4
    s = Image.new('RGBA', (max(rowsW), h0 + h1)); meta = []
    for r in (0, 4):
        x = 0
        for k in range(r, r + 4):
            y = 0 if r == 0 else h0; s.paste(im[k], (x, y)); _, ax, ay, tx, ty = cells[k]
            meta.append([x, y, im[k].width, im[k].height] + [round(float(v) * K) for v in (ax, ay, tx, ty)]); x += im[k].width + 4
    s.save(root / f'img/s_{i}.webp', quality=82, alpha_quality=90, method=4)
    return [round(top * K)] + meta

def job(p):
    i, r = cut(p)
    if not r: return [(i, None)]
    res = [(i, pack(i, *r))]
    for c, src in CLONE.items():
        if src == i:
            cells = [(np.asarray(recolor(Image.fromarray(q[0]), c)), *q[1:]) for q in r[0]]
            res.append((c, pack(c, cells, r[1])))
    return res

if __name__ == '__main__':
    files = sorted(q for d in sys.argv[1:] for q in pathlib.Path(d).rglob('*_sprites.png')); out = {}
    with ProcessPoolExecutor(4) as ex:
        for res in ex.map(job, files):
            for i, m in res:
                if m: out[i] = m
                else: print('8人に分けられません:', i)
    (root / 'sheets.js').write_text('/* tools/sheets.py が作る。[構えの高さ, [x,y,幅,高さ,足x,足y,先端x,先端y]×8] */\nconst SHEETS=' + json.dumps(out, separators=(',', ':')).replace('],"', '],\n"') + ';\n')
    print(len(out), '人分')
