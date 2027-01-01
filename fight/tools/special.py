"""必殺技だけの8コマの絵（横4×縦2：ため・踏みこみ・一撃目・二撃目・溜め直し・決め・頂点・着地）をゲーム用にまとめる。
使い方: python3 -I fight/tools/special.py <画像のフォルダ>...
<id>_special.png を img/x_<id>.webp にし、切り抜き位置を specials.js に足す（ほかのキャラの分は残す）。先に sheets.py でふだんの絵を取りこんでおくこと。"""
import sys, json, pathlib, importlib.util
import numpy as np
from PIL import Image
here = pathlib.Path(__file__).resolve().parent; root = here.parent
spec = importlib.util.spec_from_file_location('sheets', here / 'sheets.py'); T = importlib.util.module_from_spec(spec); spec.loader.exec_module(T)
js = lambda p: json.loads(p.read_text().split('=', 1)[1].rstrip().rstrip(';')) if p.exists() else {}
# 宙に浮いているコマ（0から数える）。書いていないキャラは、ずっと地面に立っている
AIR = {'yuki': (6,), 'gatto': (5,), 'nina': (5,), **{k: (5, 6) for k in 'ren balga gonzo hayate kagerou kai konatsu pico raika rio shizuku shun taiga touma'.split()},
       **{k: (6,) for k in 'ako amane amina hachi karin kofi rosa ryuga sayo tsubaki'.split()}}
# 決めのコマで、技の先端がいちばん上にくるキャラ。ほかは、いちばん前
UP = set('ren yuki amane pico ryuga touma karin genji rio tsubaki nocturna sumire'.split())
base = js(root / 'sheets.js'); out = js(root / 'specials.js')

def one(p):
    i = p.stem.replace('_special', '')
    if i not in base: return print('ふだんの絵がありません:', i)
    r = T.cut(p)[1]
    if not r: return print('8人に分けられません:', i)
    cells = []; air = AIR.get(i, ())
    for k, (q, *_r) in enumerate(r[0]):
        h, w = q.shape[:2]; m = q[..., 3] > 100; y, x = np.where(m)
        # 立っているコマは両足のまん中、宙にいるコマは腰を中心にする
        f = np.where(m[int(h * (.42 if k in air else .94)):int(h * .62) if k in air else h].any(0))[0]
        j = y.argmin() if k in (5, 6) and i in UP else x.argmax()
        cells.append((q, (f[0] + f[-1]) / 2, h, x[j], y[j]))
    # 一撃目のコマと、ふだんのパンチの面積をくらべて、体の大きさをそろえる
    x, y, w, h = base[i][4][:4]; old = np.asarray(Image.open(root / f'img/s_{i}.webp').convert('RGBA'))[y:y + h, x:x + w, 3]
    z = float(np.sqrt((old > 100).sum() / (cells[2][0][..., 3] > 100).sum() / T.K ** 2)); print(i, '体の大きさの比', round(z, 3))
    z = min(1.05, z) if z > 1.08 else z if z < .955 else 1.  # 小さな差や、低い構えのせいで大きく出た値は使わない
    im = [Image.fromarray(q).resize((round(q.shape[1] * T.K * z), round(q.shape[0] * T.K * z)), Image.LANCZOS) for q, *_ in cells]
    h0 = max(v.height for v in im[:4]) + 4; s = Image.new('RGBA', (max(sum(v.width + 4 for v in im[a:a + 4]) for a in (0, 4)), h0 + max(v.height for v in im[4:]) + 4)); meta = []
    for a in (0, 4):
        X = 0
        for k in range(a, a + 4):
            s.paste(im[k], (X, a and h0)); meta.append([X, a and h0, im[k].width, im[k].height] + [round(float(v) * T.K * z) for v in cells[k][1:]]); X += im[k].width + 4
    s.save(root / f'img/x_{i}.webp', quality=82, alpha_quality=90, method=4); out[i] = [base[i][0]] + meta

if __name__ == '__main__':
    for p in sorted(q for d in sys.argv[1:] for q in pathlib.Path(d).rglob('*_special.png')): one(p)
    (root / 'specials.js').write_text('/* tools/special.py が作る。必殺技だけの8コマ。形は sheets.js と同じ */\nconst XSHEETS=' + json.dumps(out, separators=(',', ':')).replace('],"', '],\n"') + ';\n'); print(len(out), '人分')
