"""動きを強くする絵から、img/<キャラ>-move.webp と move-map.js を作る。
使い方: python3 arpg/tools/move.py <絵のフォルダ>   あとで python3 arpg/tools/sw.py
  <キャラ>-attack  通常攻撃 4段×3コマ（背景は一色）   → a11 a12 a13 … a43
  <キャラ>-skill-move  特技 3つ×4コマ（背景は一色）   → s11 s12 … s34
  <キャラ>-ult  超必殺技 8コマ（背景は一色）→ u1〜u8。大きく映すので、別の img/<キャラ>-ult.webp に細かいまま入れる
  <キャラ>-fx   光 4段×4コマ（黒い背景）。1段め=通常攻撃、2〜4段め=特技1〜3 → img/<キャラ>-fx.webp（4×4の等分。黒は透明に）
  <キャラ>-fx-ult 超必殺技の光 8コマ（4×2、黒い背景）→ img/<キャラ>-fx-ult.webp
  <キャラ>-cutin 必殺の横長の絵 → img/<キャラ>-cutin.webp（ふちを少し切り、横1200に）
  <キャラ>-state   瀕死・被弾・戦闘不能／必殺技・勝利・防御（白い背景、下に文字）→ weak hurt down ready stand guard
絵は描きなおさない。背景と文字を消し、大きさをそろえ、左向きの絵は裏返して、1枚にならべるだけ。"""
import json, pathlib, re, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
S = pathlib.Path(sys.argv[1]); R = pathlib.Path(__file__).resolve().parent.parent; O = R / 'img'
find = lambda n: next((p for e in ('png', 'jpg', 'jpeg', 'webp') if (p := S / f'{n}.{e}').exists()), None)
# 身長（かみの先から足まで）が、絵の中で何画素か → ゲームの中の高さ
SET = {'solfe': {'attack': (405, 66), 'ult': (440, 66), 'state': (680, 68), 'flip': ['weak', 'hurt', 'ready'], 'gap': [(1114, 1254), (341, 1200)]},
  'dolce': {'attack': (472, 74), 'skill-move': (460, 74), 'ult': (536, 74), 'state': (700, 74), 'flip': ['hurt']},
  'aria': {'attack': (443, 68), 'skill-move': (465, 68), 'ult': (490, 68), 'state': (660, 68), 'flip': ['weak', 'hurt']},
  'grave': {'attack': (415, 72), 'skill-move': (465, 72), 'ult': (420, 72), 'state': (620, 72), 'flip': ['weak', 'hurt', 'ready']}}
def clean(rgb, m):
    i = nd.distance_transform_edt(~m, return_distances=False, return_indices=True); return np.dstack([rgb[i[0], i[1]], m * 255]).astype(np.uint8)
def size(a, z):
    h, w = max(1, round(a.shape[0] * z)), max(1, round(a.shape[1] * z)); f = a.astype(np.float32); k = f[..., 3] / 255
    c = [np.array(Image.fromarray(f[..., i] * (k if i < 3 else 1)).resize((w, h), Image.LANCZOS)) for i in range(4)]; A = np.clip(c[3], 0, 255); q = np.maximum(A, 1) / 255
    return np.dstack([np.clip(c[i] / q, 0, 255) for i in range(3)] + [A]).astype(np.uint8)
def parts(a, cols, rows, big):
    """かたまりを、ます目ごとに分ける。小さすぎるかたまり（よごれ）は捨てる"""
    l, k = nd.label(nd.binary_dilation(a[..., 3] > 40, iterations=3)); n = np.bincount(l.ravel()); H, W = l.shape; out = {}
    for i, (y, x) in enumerate(nd.center_of_mass(np.ones_like(l), l, range(1, k + 1))):
        if n[i + 1] > big: out.setdefault(int(y / H * rows) * cols + int(x / W * cols), []).append(i + 1)
    for c in range(cols * rows):
        b = a.copy(); b[~np.isin(l, out[c])] = 0; y, x = np.where(b[..., 3] > 8); yield b[y.min():y.max() + 1, x.min():x.max() + 1], y.min(), x.min()
def anchor(a):
    """足もとのまん中と、いちばん下"""
    A = a[..., 3] > 120; y = np.where(A.any(1))[0].max(); return A, y
def attack(c, name='attack', cols=3, rows=4, mark='a'):
    a = np.array(Image.open(find(f'{c}-{name}')).convert('RGB')).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    k = a[4:12, 4:12].mean((0, 1)); key = (g - np.maximum(r, b) if k[1] > 180 and k[0] < 90 else np.minimum(r, b) - g) > 70; m = nd.binary_erosion(~key, iterations=2); m = nd.binary_opening(m, iterations=1); px = clean(a.astype(np.uint8), m); h, H = SET[c].get(name) or SET[c]['attack']
    for i, (p, _, _) in enumerate(parts(px, cols, rows, 600 if c == 'aria' else 3000)):
        if mark == 'state' and ['weak', 'hurt', 'down', 'ready', 'stand', 'guard'][i] in SET[c]['flip']: p = p[:, ::-1]
        A, y = anchor(p); ft = np.where(A[int(y - h * .09):y + 1].any(0))[0]; yield ['weak', 'hurt', 'down', 'ready', 'stand', 'guard'][i] if mark == 'state' else f'u{i + 1}' if mark == 'u' else f'{mark}{i // cols + 1}{i % cols + 1}', p, (ft.min() + ft.max()) / 2, y, H / h
def state(c):
    if not SET[c].get('gap'): yield from attack(c, 'state', 3, 2, 'state'); return   # 一色の背景なら、動きの絵と同じ切りぬき方
    a = np.array(Image.open(find(c + '-state')).convert('RGB')).astype(int); mn = a.min(-1); H0, W0 = mn.shape
    txt = np.zeros_like(mn, bool)   # 下の文字の帯
    for s in [(slice(int(H0 * .435), int(H0 * .485)), slice(0, W0)), (slice(int(H0 * .932), H0), slice(0, W0))]: txt[s] = True
    def edge(m): l = nd.label(m)[0]; return np.isin(l, np.setdiff1d(np.unique(np.r_[l[0], l[-1], l[:, 0], l[:, -1]]), [0]))
    pale = (a[..., 0] > 222) & (a[..., 1] > 190) & (a[..., 0] - a[..., 2] > 8); pale[:H0 // 2] = False
    bg = edge((mn > 236) | txt); lit = edge((mn > 236) | pale | txt) & ~bg; l, k = nd.label((mn > 240) & ~bg & ~lit); n = np.bincount(l.ravel()); hole = []
    for i, s in enumerate(nd.find_objects(l)):
        if n[i + 1] > 60: hole.append((i + 1, int(n[i + 1]), (s[1].start + s[1].stop) // 2, (s[0].start + s[0].stop) // 2))
    for i, _, x, y in hole:   # 腕と剣のすき間。位置は目で見て決める（刃の白い光と区別できないため）
        if any(abs(x - p) < 5 and abs(y - q) < 5 for p, q in SET[c]['gap']): bg |= l == i
    solid = clean(a.astype(np.uint8), nd.binary_erosion(~(bg | lit), iterations=2)); al = np.clip((252 - mn) / 120, 0, 1) * lit; f = al[..., None]; col = np.clip((a - 255 * (1 - f)) / np.maximum(f, .05), 0, 255)
    px = np.where(solid[..., 3:] > 0, solid, np.dstack([col, al * 255])).astype(np.uint8); h, H = SET[c]['state']
    for n, (p, _, _) in zip(['weak', 'hurt', 'down', 'ready', 'stand', 'guard'], parts(px, 3, 2, 400)):
        if n in SET[c]['flip']: p = p[:, ::-1]
        A, y = anchor(p); ft = np.where(A[int(y - h * .09):y + 1].any(0))[0]; x = (ft.min() + ft.max()) / 2 if n in ('ready', 'guard') else np.median(np.where(A)[1]); yield n, p, x, y - (h * .05 if n == 'down' else 0), H / h
f = R / 'move-map.js'; MAP = json.loads(re.search(r'=(\{.*\});', f.read_text()).group(1)) if f.exists() else {}
def sheet(name, W, jobs):
    cells = {}
    for c, n, g, Z in jobs:
        if find(f'{c}-{n}'):
            for k, p, x, y, q in g(c): z = Z * q; cells[k] = (size(p, z), x * z, y * z, 1 / Z)   # 1単位=3.114画素は、いまの戦闘の絵と同じ細かさ
    if not cells: return
    x = y = rh = 0; im = Image.new('RGBA', (W, 4096)); M = {}
    for n, (a, ax, ay, k) in sorted(cells.items(), key=lambda q: -q[1][0].shape[0]):
        h, w = a.shape[:2]
        if x + w + 4 > W: x = 0; y += rh + 4; rh = 0
        im.paste(Image.fromarray(a), (x, y)); M[n] = [int(x), int(y), int(w), int(h), round(float(ax), 1), round(float(ay), 1), round(k, 4)]; x += w + 4; rh = max(rh, h)
    im = im.crop((0, 0, W, y + rh)); im.save(O / f'{name}.webp', quality=90, method=6, alpha_quality=95); MAP[name.removesuffix('-move')] = M; print(name, im.size, len(M), (O / f'{name}.webp').stat().st_size // 1024, 'KB')
def light(c, n, cols, rows, px):
    """光の絵：ますの間の白い線を切り落とし、黒を透明にし、ますの端はなめらかに消す"""
    if not find(f'{c}-{n}'): return
    a = np.array(Image.open(find(f'{c}-{n}')).convert('RGB')); H, W = a.shape[:2]; o = Image.new('RGBA', (cols * px, rows * px)); m = 8 * W // 2048
    e = np.clip(np.minimum(np.arange(px), np.arange(px)[::-1]) / (px * .07), 0, 1); e = e * e * (3 - 2 * e)
    for i in range(cols * rows):
        x, y = i % cols, i // cols; q = Image.fromarray(a[y * H // rows + m:(y + 1) * H // rows - m, x * W // cols + m:(x + 1) * W // cols - m]).resize((px, px), Image.LANCZOS); f = np.array(q).astype(np.float32)
        A = np.clip((f.max(-1) - 14) / 241, 0, 1); rgb = np.clip(f / np.maximum(f.max(-1, keepdims=True), 1) * 255, 0, 255); o.paste(Image.fromarray(np.dstack([rgb, A * e[None] * e[:, None] * 255]).astype(np.uint8)), (x * px, y * px))
    p = O / f'{c}-{n}.webp'; o.save(p, quality=82, method=6, alpha_quality=80); print(p.stem, o.size, p.stat().st_size // 1024, 'KB')
def cutin(c):
    if not find(c + '-cutin'): return
    i = Image.open(find(c + '-cutin')).convert('RGB'); w, h = i.size; m = h // 100; i = i.crop((m, m, w - m, h - m)); i = i.resize((1200, round(1200 * i.height / i.width)), Image.LANCZOS); p = O / f'{c}-cutin.webp'; i.save(p, quality=86, method=6); print(p.stem, i.size, p.stat().st_size // 1024, 'KB')
for c in SET:
    cutin(c); light(c, 'fx', 4, 4, 384); light(c, 'fx-ult', 4, 2, 512)
    sheet(c + '-move', 1024, [(c, 'attack', attack, 3.114), (c, 'skill-move', lambda c: attack(c, 'skill-move', 4, 3, 's'), 3.114), (c, 'state', state, 3.114)])
    sheet(c + '-ult', 2048, [(c, 'ult', lambda c: attack(c, 'ult', 4, 2, 'u'), 5.6)])
f.write_text('/* tools/move.py が作るファイル。直接書きかえない。img/<キャラ>-move.webp の中の位置 [x,y,幅,高さ,基準x,基準y,倍率] */\nLS.MMAP=' + json.dumps(MAP, separators=(',', ':')) + ';\n')
g = R / 'pics-map.js'; g.write_text(re.sub(r'LS\.PFILES=.*;', lambda _: 'LS.PFILES=' + json.dumps(sorted(p.stem for p in O.glob('*.webp') if not p.stem.startswith(('c-', 'cf-')))) + ';', g.read_text()))
