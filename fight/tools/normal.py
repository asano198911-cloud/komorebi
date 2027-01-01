"""通常技だけの8コマの絵（横4×縦2：構え・一撃目・溜め・二撃目・戻り・溜め・決め・残心）をゲーム用にまとめる。
使い方: python3 -I fight/tools/normal.py <画像のフォルダ>...
<id>_normal.png を img/n_<id>.webp と normals.js にする。先に sheets.py でふだんの絵を取りこんでおくこと。"""
import sys, json, pathlib, importlib.util
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
here = pathlib.Path(__file__).resolve().parent; root = here.parent
spec = importlib.util.spec_from_file_location('sheets', here / 'sheets.py'); T = importlib.util.module_from_spec(spec); spec.loader.exec_module(T)
js = lambda p: json.loads(p.read_text().split('=', 1)[1].rstrip().rstrip(';')) if p.exists() else {}
base = js(root / 'sheets.js')
# 決めのコマで、技の先端がいちばん上にくるキャラ
UP = {3: {'tetsu', 'ryuji', 'bakuen'}, 1: {'kai'}}

def one(p):
    i = p.stem.replace('_normal', ''); r = T.cut(p)[1]
    if i not in base or not r: return i, [], '8人に分けられません'
    a = np.asarray(Image.open(p).convert('RGBA')); H = a.shape[0]; cells = []; qs = [c[0] for c in r[0]]
    # 列ごとの地面の高さから、宙に浮いているコマを見つける
    bot = []
    for k, q in enumerate(qs):
        row = a[:H // 2] if k < 4 else a[H // 2:]; col = a.shape[1] // 4; sl = row[:, max(0, k % 4 * col):(k % 4 + 1) * col, 3] > 100; bot.append(np.where(sl.any(1))[0][-1])
    for k, q in enumerate(qs):
        h, w = q.shape[:2]; m = q[..., 3] > 100; y, x = np.where(m); g = int(np.median(bot[k // 4 * 4:k // 4 * 4 + 4])); air = g - bot[k] if g - bot[k] > 16 else 0
        f = np.where(m[int(h * (.42 if air else .94)):int(h * .62) if air else h].any(0))[0]
        # 先端は手やけり足。踏み出した足のほうが少し前でも、手をえらぶ（足ばらいのように、はっきり前に出ているときだけ足）
        up = np.where(y < h * .68, x, -1); far = x.argmax(); j = y.argmin() if i in UP.get(k, ()) else far if x[far] - up.max() > w * .14 else up.argmax()
        cells.append((q, (f[0] + f[-1]) / 2, h + air, x[j], y[j]))
    old = np.asarray(Image.open(root / f'img/s_{i}.webp').convert('RGBA'))[..., 3] > 100
    def area(c): x, y, w, h = base[i][c + 1][:4]; return old[y:y + h, x:x + w].sum() / T.K ** 2
    z = float(np.median([np.sqrt(area(b) / (qs[n][..., 3] > 100).sum()) for n, b in ((7, 0), (0, 0), (1, 3), (6, 3), (2, 2))]))
    res = []
    for who in [i] + [c for c, s in T.CLONE.items() if s == i]:
        im = [Image.fromarray(q) for q in qs]
        if who != i: im = [T.recolor(x, who) for x in im]
        s = T.K * z; im = [x.resize((round(x.width * s), round(x.height * s)), Image.LANCZOS) for x in im]
        h0 = max(v.height for v in im[:4]) + 4; S = Image.new('RGBA', (max(sum(v.width + 4 for v in im[b:b + 4]) for b in (0, 4)), h0 + max(v.height for v in im[4:]) + 4)); meta = []
        for b in (0, 4):
            X = 0
            for k in range(b, b + 4): S.paste(im[k], (X, b and h0)); meta.append([X, b and h0, im[k].width, im[k].height] + [round(float(v) * s) for v in cells[k][1:]]); X += im[k].width + 4
        S.save(root / f'img/n_{who}.webp', quality=82, alpha_quality=90, method=4); res.append((who, [base[who][0]] + meta))
    return i, res, f'比 {z:.3f} 浮き {[k for k in range(8) if cells[k][2] > qs[k].shape[0]]}'

if __name__ == '__main__':
    out = js(root / 'normals.js')
    with ProcessPoolExecutor(4) as ex:
        for i, res, note in ex.map(one, sorted(q for d in sys.argv[1:] for q in pathlib.Path(d).rglob('*_normal.png'))):
            print(i, note, end=' / '); out.update(res)
    (root / 'normals.js').write_text('/* tools/normal.py が作る。通常技だけの8コマ。形は sheets.js と同じ */\nconst NSHEETS=' + json.dumps(out, separators=(',', ':')).replace('],"', '],\n"') + ';\n'); print('\n', len(out), '人分')
