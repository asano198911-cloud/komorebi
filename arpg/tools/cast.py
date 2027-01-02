"""新しい30人の絵（新キャラ/届いた絵/<id>-battle.webp と <id>-attack.webp）から、ゲームの絵を作る。
使い方: python3 arpg/tools/cast.py [id …]   あとで python3 arpg/tools/sw.py
  img/c-<id>.webp   動き24コマ（1単位=3.114画素）と cast-map.js の位置
  img/cf-<id>.webp  ユニット画面の全身（416×624）
  img/cast-face.webp  顔 6×5
絵は描きなおさない。背景を消し、大きさをそろえ、1枚にならべるだけ。"""
import json, pathlib, re, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
R = pathlib.Path(__file__).resolve().parent.parent; O = R / 'img'; S = R / '新キャラ/届いた絵'
IDS = 'viola tocca rustica nox maschera fine shinco lumiera bordone pizzica notte ostin volta scherza tremo presta brio agita viva caldo elegia lento nenia gloria solenne carillon ario vetra scolto specchio'.split()
B = ['i1', 'i2', 'r1', 'r2', 'r3', 'r4', 'hurt', 'down', 'win', 'weak', 'guard', 'ready']; A = [f'a{r}{c}' for r in '1234' for c in '123']
def cut(c, n, cols, rows):
    """一色の背景を消し、ますごとに分ける。細い弦と、はなれた小さな部品も残す"""
    a = np.array(Image.open(S / f'{c}-{n}.webp').convert('RGB')).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    gr = g - np.maximum(r, b); m = gr < (150 if c == 'scherza' else 95); H, W = m.shape
    body = nd.binary_opening(nd.binary_erosion(m, iterations=2), iterations=1)
    thin = (gr < 25) & ~nd.binary_dilation(body, iterations=3); l, k = nd.label(thin, np.ones((3, 3))); z = np.bincount(l.ravel()); z[0] = 0; thin = (z > 12)[l]   # 弦や糸
    mask = body | thin; i = nd.distance_transform_edt(~body, return_distances=False, return_indices=True); rgb = np.where(thin[..., None], a, a[i[0], i[1]])
    px = np.dstack([rgb, mask * 255]).astype(np.uint8); l, k = nd.label(nd.binary_dilation(mask, iterations=4)); z = np.bincount(l.ravel()); cm = nd.center_of_mass(np.ones_like(l), l, range(1, k + 1)); own = {}
    for j, (y, x) in enumerate(cm, 1):
        if z[j] > 260: own.setdefault(int(y / H * rows) * cols + int(x / W * cols), []).append(j)
    for q in range(cols * rows):
        t = px.copy(); t[~np.isin(l, own[q])] = 0; y, x = np.where(t[..., 3] > 8); yield t[y.min():y.max() + 1, x.min():x.max() + 1]
def foot(a, h):
    A_ = a[..., 3] > 120; y = np.where(A_.any(1))[0].max(); f = np.where(A_[int(max(0, y - h * .09)):y + 1].any(0))[0]; return (f.min() + f.max()) / 2, y
# id: (ゲームの中の身長, 攻撃の絵の大きさの補正)。補正は、基本の絵と頭の大きさがそろう値（目で見て決めた）
Z = dict(viola=(67, 1.04), tocca=(68, 1.14), rustica=(70, 1.06), nox=(71, 1.1), maschera=(73, 1.12), fine=(68, 1.04), shinco=(67, 1.02), lumiera=(69, 1.05), bordone=(75, 1.05), pizzica=(67, 1.02), notte=(69, 1.07), ostin=(69, 1.03), volta=(74, .93), scherza=(68, 1.1), tremo=(71, 1.04), presta=(73, 1.09), brio=(70, 1.24), agita=(69, 1.14), viva=(67, .91), caldo=(71, .99), elegia=(68, 1.05), lento=(76, .98), nenia=(72, 1.06), gloria=(71, 1.16), solenne=(74, 1.0), carillon=(68, 1.05), ario=(72, 1.0), vetra=(70, 1.03), scolto=(69, 1.06), specchio=(71, 1.02))
def size(a, z):
    h, w = max(1, round(a.shape[0] * z)), max(1, round(a.shape[1] * z)); f = a.astype(np.float32); k = f[..., 3] / 255
    c = [np.array(Image.fromarray(f[..., i] * (k if i < 3 else 1)).resize((w, h), Image.LANCZOS)) for i in range(4)]; A_ = np.clip(c[3], 0, 255); q = np.maximum(A_, 1) / 255
    return np.dstack([np.clip(c[i] / q, 0, 255) for i in range(3)] + [A_]).astype(np.uint8)
def body(a):
    """武器をのぞいた体の、頭のてっぺんと、頭の横の中心"""
    m = nd.binary_opening(np.pad(a[..., 3] > 120, 30), np.ones((43, 43)))[30:-30, 30:-30]; y = np.where(m.any(1))[0].min(); x = np.where(m[y:y + int((a.shape[0] - y) * .36)])[1]; return y, int(np.median(x))
def make(c, cells=None):
    d = cells or {**dict(zip(B, cut(c, 'battle', 4, 3))), **dict(zip(A, cut(c, 'attack', 3, 4)))}; H, q = Z[c]; i1 = d['i1']; top, hx = body(i1); bh = i1.shape[0] - top; k = H / bh; out = {}
    for n, a in d.items():
        z = k * (q if n[0] == 'a' else 1); x, y = foot(a, bh / (q if n[0] == 'a' else 1))
        if n == 'down': x = np.median(np.where(a[..., 3] > 120)[1]); y -= bh * .05
        elif n in ('hurt', 'win', 'i1', 'i2'): x = .5 * x + .5 * np.median(np.where(a[..., 3] > 120)[1])   # 武器や上げた足に引っぱられないように
        out[n] = (size(a, 3.114 * z), x * 3.114 * z, y * 3.114 * z)
    W = 1024; x = y = rh = 0; im = Image.new('RGBA', (W, 3000)); M = {}
    for n, (a, ax, ay) in sorted(out.items(), key=lambda t: -t[1][0].shape[0]):
        h, w = a.shape[:2]
        if x + w + 4 > W: x = 0; y += rh + 4; rh = 0
        im.paste(Image.fromarray(a), (x, y)); M[n] = [int(x), int(y), int(w), int(h), round(float(ax), 1), round(float(ay), 1), round(1 / 3.114, 4)]; x += w + 4; rh = max(rh, h)
    im.crop((0, 0, W, y + rh)).save(O / f'c-{c}.webp', quality=84, method=6, alpha_quality=92)
    if c == 'brio':   # ブリオの剣は、攻撃の絵の幅の広い大剣が正しい（持ち主の指定）。頭の位置は赤い髪から出す
        i1 = d['a33']; R_, G_, B_ = (i1[..., j].astype(int) for j in range(3)); y, x = np.where((R_ > 190) & (G_ > 60) & (G_ < 130) & (B_ < 80) & (i1[..., 3] > 200)); top = int(np.percentile(y, 1)); hx = int(np.median(x)); bh = i1.shape[0] - top
    f = Image.fromarray(i1); z = min(560 / bh, 1.35) if c != 'brio' else 408 / i1.shape[1]; g = f.resize((round(f.width * z), round(f.height * z)), Image.LANCZOS); e = Image.new('RGBA', (416, 624)); e.paste(g, (round(208 - hx * z) if c != 'brio' else 4, 612 - g.height)); e.save(O / f'cf-{c}.webp', quality=86, method=6, alpha_quality=92)
    s = int(bh * .56); p = Image.new('RGBA', (s, s)); p.paste(f, (s // 2 - hx, int(s * .04) - top)); return c, M, p.resize((256, 256), Image.LANCZOS)
if __name__ == '__main__':
    from multiprocessing import Pool
    F = R / 'cast-map.js'; old = json.loads(re.search(r'=(\{.*\});', F.read_text()).group(1)) if F.exists() else {}; L = sys.argv[1:] or IDS; fp = O / 'cast-face.webp'; fs = Image.open(fp).convert('RGBA') if fp.exists() and len(L) < 30 else Image.new('RGBA', (1536, 1280))
    with Pool(4) as P_:
        for c, M, p in P_.imap(make, L): old[c] = M; i = IDS.index(c); fs.paste(p, (i % 6 * 256, i // 6 * 256)); print(c, (O / f'c-{c}.webp').stat().st_size // 1024, (O / f'cf-{c}.webp').stat().st_size // 1024, 'KB', flush=True)
    fs.save(fp, quality=84, method=6, alpha_quality=92); print('face', fp.stat().st_size // 1024)
    F.write_text('/* tools/cast.py が作るファイル。直接書きかえない。img/c-<id>.webp の中の位置 [x,y,幅,高さ,基準x,基準y,倍率] */\nLS.CMAP=' + json.dumps({c: old[c] for c in IDS if c in old}, separators=(',', ':')) + ';\n')
