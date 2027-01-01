"""当たったときの絵・戦闘演出の絵（2048x1024、4x2の8コマ）を、ゲーム用の img/v_*.webp にする。
黒い背景の絵は、明るさから透明度を作る（重ねたときの光り方は元の絵と同じになる）。
使い方: python3 -I fight/tools/fx.py <画像のフォルダ>"""
import pathlib, sys
import numpy as np
from PIL import Image
src = pathlib.Path(sys.argv[1]); out = pathlib.Path(__file__).resolve().parent.parent / 'img'
CELL = {'critical': 384, 'ko': 384, 'super': 384, 'land': 320}  # ほかの共通演出は 256、当たりの絵は 384
HAZE = {'petal': (70, 170)}  # うすい霧が残っている絵は、ごく薄い所だけ消す
yy, xx = np.mgrid[0:512, 0:512]; d = np.minimum(np.minimum(xx, 511 - xx), np.minimum(yy, 511 - yy))
edge = np.clip(d / 14, 0, 1)  # コマの端に触れている光が、線になって見えないように
for p in sorted(src.glob('*.png')):
    kind, name = p.stem.split('_', 1); im = Image.open(p); assert im.size == (2048, 1024), p
    a = np.asarray(im.convert('RGBA')).astype(np.float32); rgb, al = a[..., :3], a[..., 3]
    if im.mode != 'RGBA':
        m = rgb.max(2); al = np.clip((m - 4) * 255 / 251, 0, 255); rgb = np.where(m[..., None] > 0, rgb * 255 / np.maximum(m, 1)[..., None], 0)
    else:
        lo, hi = HAZE.get(name, (6, 30)); t = np.clip((al - lo) / (hi - lo), 0, 1); al = al * t * t * (3 - 2 * t)
    n = CELL.get(name, 384 if kind == 'hit' else 256); o = Image.new('RGBA', (n * 4, n * 2))
    for i in range(8):
        y, x = i // 4 * 512, i % 4 * 512; A = al[y:y+512, x:x+512] * edge; C = rgb[y:y+512, x:x+512]
        pm = np.dstack([C * A[..., None] / 255, A]); z = np.asarray([np.asarray(Image.fromarray(pm[..., k]).resize((n, n), Image.LANCZOS)) for k in range(4)]).clip(0, 255)
        q = np.maximum(z[3], .5); cell = np.dstack([*(np.minimum(255, z[k] * 255 / q) for k in range(3)), z[3]]).round().astype(np.uint8); cell[z[3] < 1] = 0
        o.paste(Image.fromarray(cell, 'RGBA'), (i % 4 * n, i // 4 * n))
    f = out / f'v_{name}.webp'; o.save(f, 'WEBP', quality=80, alpha_quality=85, method=5); print(f.name, o.size, f.stat().st_size // 1024, 'KB')
