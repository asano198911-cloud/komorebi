"""持ち主の絵（PNG）から、ゲームで使う img/*.webp と pics-map.js を作る。
使い方: python3 arpg/tools/pics.py <PNGのフォルダ>   ファイル名は「絵の指示文.md」と同じ（solfe-face.png など）
するのは、白い背景を消す・大きさをそろえる・1枚にならべる、だけ。絵の中身は描きなおさない。"""
import json, pathlib, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
S = pathlib.Path(sys.argv[1]); R = pathlib.Path(__file__).resolve().parent.parent; O = R / 'img'; O.mkdir(exist_ok=True)
def op(n): return Image.open(S / (n + '.png'))
def clean(rgb, m, er=0):
    """マスクの外の色を、となりの絵の色でうめる（ふちに白がにじまないように）"""
    if er: m = nd.binary_erosion(m, iterations=er)
    i = nd.distance_transform_edt(~m, return_distances=False, return_indices=True); return np.dstack([rgb[i[0], i[1]], m * 255]).astype(np.uint8)
def cut(n, holes=0):
    a = np.array(op(n).convert('RGB')); w = a.min(-1) > 236; l, _ = nd.label(w); e = np.unique(np.r_[l[0], l[-1], l[:, 0], l[:, -1]]); bg = np.isin(l, e[e > 0])
    if holes:
        l, k = nd.label(a.min(-1) > 246); z = nd.sum(np.ones_like(l), l, range(1, k + 1)); bg |= np.isin(l, [i + 1 for i, v in enumerate(z) if v > holes])
    return clean(a, ~bg, 1)
def alpha(n, t=130): a = np.array(op(n).convert('RGBA')); return clean(a[..., :3], a[..., 3] > t)
def size(a, w, h):
    """縮小。透明なところの色がまざらないよう、先に透明度をかける"""
    f = a.astype(np.float32); k = f[..., 3:] / 255; c = [np.array(Image.fromarray(f[..., i] * (k[..., 0] if i < 3 else 1)).resize((w, h), Image.LANCZOS)) for i in range(4)]
    A = np.clip(c[3], 0, 255); q = np.maximum(A, 1) / 255; return np.dstack([np.clip(c[i] / q, 0, 255) for i in range(3)] + [A]).astype(np.uint8)
def put(a, n, q=88): Image.fromarray(a).save(O / (n + '.webp'), quality=q, method=6, alpha_quality=95)
def box(a): y, x = np.where(a[..., 3] > 99); return x.min(), y.min(), x.max() + 1, y.max() + 1
U = ['solfe', 'dolce', 'aria', 'grave']
for c in U:
    b = np.array(op(c + '-face').convert('RGBA')); m = b[..., 3] > 130
    for t in ['', '-smile', '-angry', '-troubled']: put(size(clean(np.array(op(c + '-face' + t).convert('RGB')) if t else b[..., :3], m), 512, 512), c + '-face' + t)
    put(alpha(c + '-full'), c + '-full')
put(size(cut('rinne-face'), 384, 384), 'rinne-face')
for n, s in [('map', (896, 1120)), ('bg-moon', (832, 1248))]: op(n).convert('RGB').resize(s).save(O / (n + '.webp'), quality=84, method=6)
for p in sorted(S.glob('sk-*.png')): Image.open(p).convert('RGB').resize((480, 200), Image.LANCZOS).save(O / (p.stem + '.webp'), quality=84, method=6)
# ---- 戦闘の絵を1枚にならべる。k は、いままでのドット絵の大きさに合わせる倍率 ----
cells = {}   # 名前: (絵, 基準x, 基準y, k)
def sheet(n, cols, rows):
    a = alpha(n, 110); H, W = a.shape[:2]; cw, ch = W / cols, H / rows; l, k = nd.label(nd.binary_dilation(a[..., 3] > 0, iterations=3)); out = [np.zeros((H, W), bool) for _ in range(cols * rows)]
    for i, (y, x) in enumerate(nd.center_of_mass(np.ones_like(l), l, range(1, k + 1))): out[int(y // ch) * cols + int(x // cw)] |= l == i + 1
    r = []
    for m in out: b = a.copy(); b[~m] = 0; x0, y0, x1, y1 = box(b); r.append(b[y0:y1, x0:x1])
    return r
TALL = {'solfe': 68, 'dolce': 68, 'aria': 69, 'grave': 74}
for c in U:
    P = sheet(c + '-battle', 4, 2); z = 212 / P[0].shape[0]
    for i, a in enumerate(P):
        h, w = a.shape[:2]; A = a[..., 3] > 99; n = ['idle', 'run', 'up', 'atk', 'cast', 'hit', 'ko', 'win'][i]
        ft = np.where(A[int(h * .9):])[1] if n not in ('run', 'hit', 'ko') else np.where(A)[1]   # 足の位置をそろえる
        ax = (ft.min() + ft.max()) / 2 if n not in ('run', 'hit', 'ko') else ft.mean() if n != 'ko' else w / 2; nw, nh = round(w * z), round(h * z)
        cells[c + ':' + n] = (size(a, nw, nh), ax * z, nh - (18 if n == 'ko' else 12), TALL[c] / 212)
for n, hh in [('crawler', 52), ('metro', 70)]:
    P = sheet(n + '-battle', 3, 1); z = .8; h0 = P[0].shape[0] * z
    for a, k in zip(P, ['idle', 'atk', 'ko']): h, w = a.shape[:2]; nw, nh = round(w * z), round(h * z); cells[n + ':' + k] = (size(a, nw, nh), nw / 2, nh - 6, hh / h0)
def big(name, a, h, old, ax, ay):
    x0, y0, x1, y1 = box(a); a = a[y0:y1, x0:x1]; z = h / a.shape[0]; w = round(a.shape[1] * z); b = size(a, w, h); cells[name] = (b, w * ax, h * ay, old / h); return b
b = big('boss', cut('organon-body', 6), 620, 268, .5, .44)
# 怒ったときは、青緑の光だけを赤にする
f = b.astype(int); cy = (np.minimum(f[..., 1], f[..., 2]) - f[..., 0]) > 34; m = b.copy(); m[cy] = np.dstack([b[..., 2], b[..., 0], (b[..., 0] * .8).astype(np.uint8), b[..., 3]])[cy]; cells['bossm'] = (m, *cells['boss'][1:])
big('hand', cut('organon-hand', 40), 330, 124, .52, .46); big('timp', cut('timpani-body', 40), 540, 250, .5, .52); big('mallet', cut('timpani-mallet')[::-1, ::-1], 380, 150, .5, .62)
W = 2048; x = y = rh = 0; im = Image.new('RGBA', (W, W)); M = {}
for n, (a, ax, ay, k) in sorted(cells.items(), key=lambda q: -q[1][0].shape[0]):
    h, w = a.shape[:2]
    if x + w + 4 > W: x = 0; y += rh + 4; rh = 0
    im.paste(Image.fromarray(a), (x, y)); M[n] = [int(x), int(y), int(w), int(h), round(float(ax), 1), round(float(ay), 1), round(float(k), 4)]; x += w + 4; rh = max(rh, h)
assert y + rh <= W, y + rh
im = im.crop((0, 0, W, y + rh)); put(np.array(im), 'battle', 90)
(R / 'pics-map.js').write_text('/* tools/pics.py が作るファイル。直接書きかえない。img/battle.webp の中の位置 [x,y,幅,高さ,基準x,基準y,倍率] */\nLS.PMAP=' + json.dumps(M, separators=(',', ':')) + ';\nLS.PFILES=' + json.dumps(sorted(p.stem for p in O.glob('*.webp'))) + ';\n')
print('battle', im.size, {p.name: p.stat().st_size // 1024 for p in sorted(O.glob('*.webp'))})
