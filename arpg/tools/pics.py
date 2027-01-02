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
# 新しい戦闘の絵（<キャラ>-battle-v2.png、4×2）。抜く「すき間」は 2496×1664 の座標 (x, y, 広さ)
GAP = {'solfe': [(827, 581, 20), (1482, 338, 14), (899, 1033, 8)], 'dolce': [(220, 329, 20), (181, 377, 20), (108, 322, 14), (97, 351, 14), (239, 469, 24), (379, 335, 14), (397, 491, 10), (847, 496, 30), (1642, 370, 10), (1669, 389, 14), (1585, 630, 10), (2216, 521, 16), (1478, 1381, 30), (391, 1226, 12), (926, 1318, 10), (2018, 1092, 10), (2053, 980, 10)],
  'aria': [(843, 505, 30), (1057, 386, 14), (2243, 415, 12), (1647, 420, 10), (219, 1310, 32), (1655, 1344, 24), (2112, 1346, 12)], 'grave': [(1479, 315, 24), (2122, 1051, 30), (2088, 1130, 10)]}
BLADE = {'dolce': [(1985, 860, 2100, 1050), (2275, 860, 2390, 1060)]}   # 輪かくに切れ目があって、中まで消えてしまう刃
NEW = {'solfe': ['idle', 'run', 'up', 'atk', 'thrust', 'cleave', 'hit', 'win'], 'dolce': ['idle', 'run', 'up', 'atk', 'thrust', 'flip', 'hit', 'win'], 'aria': ['idle', 'run', 'up', 'atk', 'float', 'guard', 'hit', 'win'], 'grave': ['idle', 'run', 'up', 'atk', 'thrust', 'slam', 'hit', 'win']}
NZ = {'solfe': 68 / 588, 'dolce': 72 / 700, 'aria': 69 / 606, 'grave': 74 / 595}
def sheet2(c):
    a = np.array(op(c + '-battle-v2').convert('RGB')); mn = a.min(-1); l, _ = nd.label(mn > 238); e = np.unique(np.r_[l[0], l[-1], l[:, 0], l[:, -1]]); bg = np.isin(l, e[e > 0])
    for x0, y0, x1, y1 in BLADE.get(c, []): q = ~bg[y0:y1, x0:x1]; bg[y0:y1, x0:x1] = ~nd.binary_fill_holes(nd.binary_closing(np.pad(q, 20), iterations=9)[20:-20, 20:-20] | q)
    l, k = nd.label((mn > 240) & ~bg); cm = nd.center_of_mass(np.ones_like(l), l, range(1, k + 1)); n = np.bincount(l.ravel()); bg |= np.isin(l, [i + 1 for i, (y, x) in enumerate(cm) if n[i + 1] > 20 and any(abs(x - p) < t and abs(y - q) < t for p, q, t in GAP[c])])
    b = clean(a, ~bg, 2); l, k = nd.label(b[..., 3] > 0); n = np.bincount(l.ravel()); O = nd.find_objects(l); big = [i for i in range(k) if n[i + 1] > 9000]; assert len(big) == 8, (c, len(big)); own = {i: [i + 1] for i in big}; far = lambda p, q: max(p[0].start - q[0].stop, q[0].start - p[0].stop, 0) + max(p[1].start - q[1].stop, q[1].start - p[1].stop, 0)
    for i in range(k):
        if i not in own and n[i + 1] > 60: j = min(big, key=lambda j: far(O[i], O[j])); far(O[i], O[j]) < 30 and own[j].append(i + 1)
    for i in sorted(big, key=lambda i: (O[i][0].stop > 1000, O[i][1].start + O[i][1].stop)): m = b.copy(); m[~np.isin(l, own[i])] = 0; x0, y0, x1, y1 = box(m); yield m[y0:y1, x0:x1]
for c in U:
    for n, a in zip(NEW[c], sheet2(c)):
        h, w = a.shape[:2]; A = a[..., 3] > 99; z = .36; ft = np.where(A[int(h * .9):])[1]
        ax = np.median(np.where(A[int(h * .5):])[1]) if n in ('run', 'up', 'hit', 'cleave') else np.median(np.where(A)[1]) if n == 'flip' else (ft.min() + ft.max()) / 2
        cells[c + ':' + n] = (size(a, round(w * z), round(h * z)), ax * z, h * z - 5, NZ[c] / z)
for c in U:
    P = sheet(c + '-battle', 4, 2); z = 212 / P[0].shape[0]
    for i, a in enumerate(P):
        if i != 6: continue   # 倒れた絵だけは、新しい一覧にないので前のものを使う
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
# ---- 必殺技の4コマ（<キャラ>-ult-motion.png）。白い背景と下の文字を消し、img/ult.webp にならべる ----
HOLE = {'solfe': [(455, 237, 12), (1121, 521, 12), (786, 467, 12)], 'dolce': [(65, 320, 22), (220, 349, 9), (203, 407, 18), (821, 348, 12), (713, 263, 16)], 'aria': [(227, 433, 9), (1117, 486, 18), (1103, 506, 14)], 'grave': [(843, 216, 22), (805, 264, 14), (807, 283, 12)]}
UM = {}; ucell = {}; UK = {'solfe': .192, 'dolce': .197, 'aria': .185, 'grave': .22}
for c in U:
    if not (S / (c + '-ult-motion.png')).exists(): continue
    a = np.array(op(c + '-ult-motion').convert('RGB')).astype(int); mn = a.min(-1); H, W0 = mn.shape
    edge = lambda m: (lambda l: np.isin(l, np.setdiff1d(np.unique(np.r_[l[0], l[-1], l[:, 0], l[:, -1]]), [0])))(nd.label(m)[0])
    pale = (a[..., 0] > 225) & (a[..., 1] > 200) & (a[..., 0] - a[..., 2] > 9) if c == 'solfe' else np.zeros_like(mn, bool)   # 稲妻は半透明にする
    if c == 'solfe': ok = np.zeros_like(pale); ok[60:300, 95:162] = ok[60:300, 203:250] = ok[300:672, 1222:] = True; ok[560:672, 1150:1222] = a[560:672, 1150:1222, 2] < 215; pale &= ok   # 刀身まで消さない
    bg = edge(mn > 242); z = edge((mn > 242) | pale); l, k = nd.label((mn > 244) & ~bg); cm = nd.center_of_mass(np.ones_like(l), l, range(1, k + 1))
    bg |= np.isin(l, [i + 1 for i, (y, x) in enumerate(cm) if any(abs(x - p) < r and abs(y - q) < r for p, q, r in HOLE[c])])   # 腕や髪のすき間
    solid = clean(a.astype(np.uint8), ~(bg | z), 1); al = np.clip((250 - mn) / 130, 0, 1) * (z & ~bg); f = al[..., None]; lit = np.clip((a - 255 * (1 - f)) / np.maximum(f, .05), 0, 255); q = solid[..., 3:] > 0; rgba = np.where(q, solid, np.dstack([lit, al * 255]).astype(np.uint8))
    lb, k = nd.label(nd.binary_dilation(rgba[..., 3] > 40, iterations=3)); ob = nd.find_objects(lb); big = sorted([i for i in range(k) if (lb == i + 1).sum() > 20000], key=lambda i: ob[i][1].start); assert len(big) == 4, (c, len(big))
    foot = max(ob[i][0].stop for i in big); own = {i: [i] for i in big}
    for i in range(k):
        y, x = ob[i]
        if i in big or y.start > foot - 2: continue   # 下の文字は捨てる
        own[min(big, key=lambda j: max(ob[j][1].start - x.stop, x.start - ob[j][1].stop, 0) + abs((ob[j][1].start + ob[j][1].stop - x.start - x.stop) / 2) * .01)].append(i)
    for j, i in enumerate(big):
        b = rgba.copy(); b[~np.isin(lb, [v + 1 for v in own[i]])] = 0; y, x = np.where(b[..., 3] > 8); b = b[y.min():y.max() + 1, x.min():x.max() + 1]; A = solid[y.min():y.max() + 1, x.min():x.max() + 1, 3] > 99; h, w = b.shape[:2]; yy = np.where(A)[0].max(); body = np.where(A[int(h * .55):])[1]
        ucell[c + ':' + str(j)] = (size(b, round(w * .8), round(h * .8)), np.median(body) * .8, yy * .8, UK[c] / .8)
if ucell:
    W = 2048; x = y = rh = 0; im = Image.new('RGBA', (W, W))
    for n, (a, ax, ay, k) in sorted(ucell.items(), key=lambda q: -q[1][0].shape[0]):
        h, w = a.shape[:2]
        if x + w + 4 > W: x = 0; y += rh + 4; rh = 0
        im.paste(Image.fromarray(a), (x, y)); UM[n] = [int(x), int(y), int(w), int(h), round(float(ax), 1), round(float(ay), 1), round(float(k), 4)]; x += w + 4; rh = max(rh, h)
    um = im.crop((0, 0, W, y + rh)); put(np.array(um), 'ult', 90); print('ult', um.size)
(R / 'pics-map.js').write_text('/* tools/pics.py が作るファイル。直接書きかえない。img/battle.webp の中の位置 [x,y,幅,高さ,基準x,基準y,倍率] */\nLS.PMAP=' + json.dumps(M, separators=(',', ':')) + ';\nLS.UMAP=' + json.dumps(UM, separators=(',', ':')) + ';\nLS.PFILES=' + json.dumps(sorted(p.stem for p in O.glob('*.webp'))) + ';\n')
print('battle', im.size, {p.name: p.stat().st_size // 1024 for p in sorted(O.glob('*.webp'))})
