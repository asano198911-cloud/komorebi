"""高精細にした背景の、つぶれた小さな顔を描きなおす。体、髪、服、構図は作者の絵のまま。
使い方: python3 faces.py <ステージ> 4倍の絵.png 出力.png    座標はもとの絵（1184×845）の画素
1人 = [中心x, 中心y, 半径x, 半径y, 顔の向き(-1左〜1右), 表情, しるし]
表情: s ほほえみ / o 大きく笑う / c 目を閉じて笑う / n まじめ / u びっくり    しるし: p 横顔, w 白い顔, v 牙, g めがね, h まゆなし, f 位置を自動で合わせない, k 決まった肌の色, b ひげ（口を描かない）"""
import sys, json, pathlib, math, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from scipy.spatial import ConvexHull
K, Q = 4, 4  # もとの絵からの倍率、描くときの細かさ
def fit(a, x, y, rx, ry, g):
    """肌の続いている所をさがし、顔の中心、大きさ、肌の色、ぬる範囲を決める"""
    r = int(max(rx, ry) * K * 1.5); X0, Y0 = max(int(x * K) - r, 0), max(int(y * K) - r, 0); q = a[Y0:int(y * K) + r, X0:int(x * K) + r].astype(np.float32); h, w = q.shape[:2]
    Y, X = np.mgrid[0:h, 0:w]; E = np.hypot((X + X0 - x * K) / (rx * K), (Y + Y0 - y * K) / (ry * K)); l = q @ np.array([.3, .59, .11], np.float32)
    ok = E < 1.05
    if 'w' not in g: ok &= (q[..., 0] > q[..., 2] + 14) & (q[..., 0] >= q[..., 1])  # 肌は赤みがある
    if ok.sum() < 60: ok = E < 1
    t = np.percentile(l[ok], 58); c = np.median(q[ok & (l >= t)], 0); M = (np.abs(q - c).max(2) < 52) & (E < 1.2)
    if 'k' in g: c = np.array([224, 180, 152], np.float32)
    k = max(2, int(min(rx, ry) * K * .24)); M = nd.binary_fill_holes(nd.binary_closing(np.pad(M, k + 2), nd.generate_binary_structure(2, 1), iterations=k))[k + 2:-k - 2, k + 2:-k - 2]; M = nd.binary_opening(M, iterations=max(2, k // 2)); L, n = nd.label(M)
    if 'f' in g or not n: return x * K, y * K, rx * K, ry * K, c, None
    z = nd.sum(E < .9, L, range(1, n + 1)); M = L == 1 + int(np.argmax(z)); M &= E < 1.15; ys, xs = np.where(M)
    if len(xs) < .35 * math.pi * rx * ry * K * K: return x * K, y * K, rx * K, ry * K, c, None
    if 'p' not in g:  # くちもとなどが輪郭の線につながっていても、顔としてまとめてぬる
        H = ConvexHull(np.c_[xs, ys]); im = Image.new('1', (w, h)); ImageDraw.Draw(im).polygon([(int(xs[v]), int(ys[v])) for v in H.vertices], fill=1); M = np.array(im)
    u0, u1 = np.percentile(xs, [2, 98]); v0, v1 = np.percentile(ys, [2, 98]); full = np.zeros(a.shape[:2], bool); full[Y0:Y0 + h, X0:X0 + w] = M
    return (u0 + u1) / 2 + X0, (v0 + v1) / 2 + Y0, max((u1 - u0) / 2 * 1.03, rx * K * .7), max((v1 - v0) / 2 * 1.03, ry * K * .7), c, full
def face(a, f):
    x, y, rx, ry, d, e, *g = f; g = g[0] if g else ''; cx, cy, RX, RY, c, full = fit(a, x, y, rx, ry, g)
    x0, y0, x1, y1 = int(cx - RX - 8), int(cy - RY - 8), int(cx + RX + 8), int(cy + RY + 8); x0, y0 = max(x0, 0), max(y0, 0); q = a[y0:y1, x0:x1].astype(np.float32); h, w = q.shape[:2]
    Y, X = np.mgrid[0:h, 0:w]; X = (X + .5 + x0 - cx) / RX; Y = (Y + .5 + y0 - cy) / RY; R = np.hypot(X, Y)
    s = 1 + .035 * (-X * .6 - Y * .8) - .05 * np.clip(Y - .5, 0, 1); base = np.clip(c * s[..., None], 0, 255)
    if 'w' not in g:
        for sx in (-1, 1):
            if 'p' in g and sx * d < 0: continue
            b = np.exp(-(((X - sx * .52 - d * .22) / .26) ** 2 + ((Y - .3) / .2) ** 2))[..., None] * .34; base = base * (1 - b) + np.array([c[0], c[1] * .66, c[2] * .6]) * b
    m = np.clip((1 - R) * min(RX, RY) / 3.2, 0, 1)[..., None]
    if full is not None: m = np.clip(nd.distance_transform_edt(np.pad(full[y0:y1, x0:x1], 1))[1:-1, 1:-1] / 3.2, 0, 1)[..., None]
    q = q * (1 - m) + base * m
    o = Image.new('RGBA', (w * Q, h * Q), (0, 0, 0, 0)); D = ImageDraw.Draw(o); u = min(RX, RY) * Q; ink = (46, 26, 24, 255); lw = max(2, int(u * .1))
    P = lambda px, py: ((cx - x0 + px * RX) * Q, (cy - y0 + py * RY) * Q)
    def line(pts, wd=lw, col=ink):
        D.line(pts, fill=col, width=int(wd), joint='curve')
        for a_, b_ in (pts[0], pts[-1]): D.ellipse([a_ - wd / 2, b_ - wd / 2, a_ + wd / 2, b_ + wd / 2], fill=col)
    arc = lambda mx, my, hw, hh, wd=lw: line([(P(mx, my)[0] + hw * u * t, P(mx, my)[1] + hh * u * (1 - t * t)) for t in np.linspace(-1, 1, 15)], wd)
    ex = [(.38 * d, 1)] if 'p' in g else [(-.36 + .26 * d, 1 - .12 * max(d, 0)), (.36 + .26 * d, 1 + .12 * min(d, 0))]; ey = -.08
    for i, (px, sc) in enumerate(ex):
        a_, b_ = P(px, ey)
        if e == 'c': arc(px, ey, .17, -.16)
        else:
            ew, eh = .115 * u * sc, (.175 if e != 'u' else .2) * u; D.ellipse([a_ - ew, b_ - eh, a_ + ew, b_ + eh], fill=ink); hr = u * .045; D.ellipse([a_ - ew * .35 - hr, b_ - eh * .45 - hr, a_ - ew * .35 + hr, b_ - eh * .45 + hr], fill=(255, 255, 255, 235))
        if 'g' in g: r = .27 * u; D.ellipse([a_ - r, b_ - r, a_ + r, b_ + r], outline=(70, 48, 40, 255), width=max(2, int(u * .055)))
        elif 'h' not in g: arc(px, ey - .4, .15, -.07, lw * .75)
    nx, ny = P(.32 * d if 'p' not in g else .62 * d, .2); line([(nx, ny - u * .04), (nx + (u * .07 if d >= 0 else -u * .07), ny + u * .04)], lw * .6, (120, 66, 50, 255))
    mx, my = (.26 * d if 'p' not in g else .42 * d), .46
    if 'b' not in g:
        if e in 'sc': arc(mx, my, .22, .12, lw * .85)
        elif e == 'n': arc(mx, my + .08, .14, .01, lw * .85)
        elif e == 'u': a_, b_ = P(mx, my + .08); D.ellipse([a_ - u * .1, b_ - u * .13, a_ + u * .1, b_ + u * .13], fill=(110, 36, 34, 255), outline=ink, width=max(1, int(lw * .5)))
        else:
            a_, b_ = P(mx, my - .04); n = [(a_ + math.cos(t) * u * .24, b_ + math.sin(t) * u * .27) for t in np.linspace(0, math.pi, 20)]; D.polygon(n, fill=(126, 38, 36, 255)); D.ellipse([a_ - u * .12, b_ + u * .12, a_ + u * .12, b_ + u * .24], fill=(226, 120, 110, 255)); line(n + [n[0]], lw * .6)
        if 'v' in g:
            a_, b_ = P(mx, my + .1)
            for s_ in (-1, 1): D.polygon([(a_ + s_ * u * .15 - u * .05, b_), (a_ + s_ * u * .15 + u * .05, b_), (a_ + s_ * u * .15, b_ + u * .15)], fill=(255, 255, 255, 255), outline=ink)
    o = np.asarray(o.resize((w, h), Image.LANCZOS)).astype(np.float32); al = o[..., 3:] / 255; rgb = np.asarray(o)[..., :3]
    a[y0:y1, x0:x1] = (q * (1 - al) + rgb * al).clip(0, 255).astype(np.uint8)
if __name__ == '__main__':
    n, i, o = sys.argv[1:4]; a = np.array(Image.open(i).convert('RGB')); L = json.loads((pathlib.Path(__file__).parent / 'faces.json').read_text()).get(n, [])
    for f in L: face(a, f)
    Image.fromarray(a).save(o, compress_level=1); print(n, len(L), '人')
    if len(sys.argv) > 4:  # 前と後を並べた確認用の一覧
        b = Image.open(i).convert('RGB'); A = Image.fromarray(a); W = 6; S = Image.new('RGB', (W * 310, -(-len(L) // W) * 172)); D = ImageDraw.Draw(S)
        for k, f in enumerate(L):
            r = 14 * K; c = (int(f[0] * K - r), int(f[1] * K - r), int(f[0] * K + r), int(f[1] * K + r)); X, Y = k % W * 310, k // W * 172
            for j, m in enumerate((b, A)): S.paste(m.crop(c).resize((150, 150), 3), (X + j * 151, Y))
            D.text((X + 4, Y + 153), f'{k}: {f[0]},{f[1]}', fill=(255, 255, 0))
        S.save(sys.argv[4])
