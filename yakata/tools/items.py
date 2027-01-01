"""さがす物の一覧画像（5×5、白い背景）を1つずつ切り抜いて i/<id>.webp にする。
使い方: python3 items.py 4倍にした一覧.png id,id,…（左上から25個）  （pillow numpy scipy が要る）"""
import sys, pathlib, numpy as np
from PIL import Image
from scipy import ndimage as nd
out = pathlib.Path(__file__).resolve().parent.parent / 'i'
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32); ids = sys.argv[2].split(','); H, W = a.shape[:2]
white = a.min(2) > 243
lab, n = nd.label(white)
edge = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}
bg = np.isin(lab, list(edge))
# 指のすき間などに残る白っぽいにじみも、外がわから少しだけ取る
pale = (a.min(2) > 205) & (a.max(2) - a.min(2) < 16)
bg |= nd.binary_dilation(bg, iterations=14, mask=pale | bg)
# 輪の中など、外とつながっていない白い穴もぬく（白い所が柄の物は除く）
HOLE = {'donut', 'key', 'skey', 'moon', 'lant', 'pot', 'clock', 'umb', 'caul', 'mask', 'yarn', 'spid', 'broom', 'bow', 'patch', 'ring', 'comp', 'kend', 'bell', 'flake', 'mug', 'tooth', 'scarf', 'sock', 'jest', 'crown', 'hook', 'brose', 'sun', 'sandg', 'fan', 'glove', 'pinw', 'cone', 'clov'}
fg = nd.binary_closing(~bg, iterations=3); L, m = nd.label(fg); size = nd.sum(fg, L, range(1, m + 1)); own = {}
for i, (o, s) in enumerate(zip(nd.find_objects(L), size)):
    if s < 60: continue
    cy, cx = (o[0].start + o[0].stop) / 2, (o[1].start + o[1].stop) / 2
    own.setdefault(min(4, int(cy / H * 5)) * 5 + min(4, int(cx / W * 5)), []).append(i + 1)
for k, name in enumerate(ids):
    M = np.isin(L, own[k]) & ~bg; ys, xs = np.where(M); y0, y1, x0, x1 = ys.min() - 6, ys.max() + 7, xs.min() - 6, xs.max() + 7
    y0, x0 = max(y0, 0), max(x0, 0); M = M[y0:y1, x0:x1]; c = a[y0:y1, x0:x1].copy()
    if name in ('mug', 'flake'):  # 切れはしになる湯気や糸は出さない
        q, n = nd.label(M); M = q == 1 + int(np.argmax(nd.sum(M, q, range(1, n + 1))))
    if name in HOLE:
        for l in np.unique(lab[y0:y1, x0:x1]):
            if l and l not in edge:
                q = lab[y0:y1, x0:x1] == l
                # まわりが物の色でも、純白に近く広い所だけを穴とみなす
                if q.sum() > 250 and c[q].min(1).mean() > (249.5 if name == 'sandg' else 246): M &= ~(nd.binary_dilation(q, iterations=6, mask=q | pale[y0:y1, x0:x1]) if name != 'sandg' else q)
    # ふちの白いにじみをとる：輪郭のすぐ外側へは、内側の色をのばす
    al = nd.gaussian_filter(nd.binary_erosion(M, iterations=2).astype(np.float32), 1.6)
    core = nd.binary_erosion(M, iterations=5); i = nd.distance_transform_edt(~core, return_distances=False, return_indices=True); ring = ~core; f = c[i[0], i[1]]
    d = nd.distance_transform_edt(M)[..., None]; c = np.where(ring[..., None] & (d < 5), np.minimum(c, f * .5 + c * .5), c); c = np.where((d == 0), f, c)
    if name == 'cand':  # 炎のまわりの光は、白地をぬいて半透明にする
        t = int(al.shape[0] * .42); k = np.clip((252 - c[:t].min(2)) / 90, 0, 1); u = int(al.shape[0] * .355); k[u:] = np.where(c[u:t].min(2) > 200, k[u:], 1); al[:t] *= k; c[:t] = np.where(k[..., None] < 1, np.clip(255 - (255 - c[:t]) / np.maximum(k[..., None], .12), 90, 255), c[:t])
    h, w = al.shape; S = int(max(h, w) * 1.06); q = np.zeros((S, S, 4), np.uint8); oy, ox = (S - h) // 2, (S - w) // 2
    q[oy:oy + h, ox:ox + w] = np.dstack([c, al * 255]).clip(0, 255).astype(np.uint8)
    im = Image.fromarray(q, 'RGBA'); p = Image.fromarray((np.asarray(im).astype(np.float32) * np.dstack([np.asarray(im)[..., 3:] / 255.] * 3 + [np.ones((S, S, 1))])).astype(np.uint8), 'RGBA').resize((384, 384), Image.LANCZOS)
    r = np.asarray(p).astype(np.float32); r[..., :3] = np.where(r[..., 3:] > 0, r[..., :3] * 255 / np.maximum(r[..., 3:], 1), 0)
    Image.fromarray(r.clip(0, 255).astype(np.uint8), 'RGBA').save(out / f'{name}.webp', quality=90, method=6)
print(len(ids), '個')
