/* 仮の絵をコードで描く。ドット絵の駒・ボス・顔絵・技ボタンの絵 */
window.LS = window.LS || {};
(() => {
const S = Math.sin, C = Math.cos, PI = Math.PI, rad = d => d * PI / 180;
const cl = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t;
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
/* 1色から、影〜光の5段の色を作る。影は青紫へ、光は黄みへ寄せる */
const ramps = {};
const ramp = h => ramps[h] || (ramps[h] = (() => {
  const c = hex(h), to = (t, k, w) => c.map((v, i) => Math.round(cl(mix(v * k, t[i], w), 0, 255)));
  return [to([24, 12, 44], .38, .25), to([40, 24, 80], .62, .16), to([60, 50, 110], .84, .05), c, to([255, 246, 214], 1.06, .42)];
})());

/* ---- 小さなドット絵を塗る板 ---- */
class Px {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); }
  set(x, y, c, a = 255) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = (y * this.w + x) * 4; this.d[i] = c[0]; this.d[i + 1] = c[1]; this.d[i + 2] = c[2]; this.d[i + 3] = a; }
  /* 太さの変わる棒。点も同じ関数で描く */
  cap(x1, y1, x2, y2, r1, r2, col, o = {}) {
    const R = Math.max(r1, r2) + 1.2, dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy || 1e-6, rp = ramp(col), ed = o.edge || rp[0], g = o.grow || 0, bias = o.bias || 0;
    for (let y = Math.floor(Math.min(y1, y2) - R); y <= Math.max(y1, y2) + R; y++) for (let x = Math.floor(Math.min(x1, x2) - R); x <= Math.max(x1, x2) + R; x++) {
      const t = cl(((x - x1) * dx + (y - y1) * dy) / L, 0, 1), cx = x1 + dx * t, cy = y1 + dy * t, r = mix(r1, r2, t) + g, d = Math.hypot(x - cx, y - cy);
      if (d > r) continue;
      if (o.dark) { this.set(x, y, ed); continue; }
      const nx = (x - cx) / r, ny = (y - cy) / r, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), l = -nx * .46 - ny * .6 + nz * .62 + bias;
      this.set(x, y, rp[l > .93 ? 4 : l > .5 ? 3 : l > .14 ? 2 : 1]);
    }
  }
  limb(pts, rs, col, o = {}) {
    for (let i = 0; i < pts.length - 1; i++) this.cap(...pts[i], ...pts[i + 1], rs[i], rs[i + 1], col, { ...o, dark: 1, grow: .95 });
    for (let i = 0; i < pts.length - 1; i++) this.cap(...pts[i], ...pts[i + 1], rs[i], rs[i + 1], col, o);
  }
  ball(x, y, r, col, o = {}) { this.cap(x, y, x, y, r, r, col, { ...o, dark: 1, grow: .95 }); this.cap(x, y, x, y, r, r, col, o); }
  /* 多角形。左上ほど明るい面に塗る */
  poly(p, col, o = {}) {
    const rp = ramp(col), xs = p.map(a => a[0]), ys = p.map(a => a[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const inn = (x, y) => { let c = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c ^= 1; return c; };
    const put = [];
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) if (inn(x, y)) put.push([x, y]);
    if (!o.flat) for (const [x, y] of put) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!inn(x + a, y + b)) this.set(x + a, y + b, rp[0]);
    for (const [x, y] of put) { let l = .62 - ((x - x0) / (x1 - x0 + 1) - .5) * (o.gx ?? .7) - ((y - y0) / (y1 - y0 + 1) - .5) * (o.gy ?? .7) + (o.bias || 0); if (o.fold) l += S(x * o.fold + y * .25) * .28; this.set(x, y, rp[l > .95 ? 4 : l > .55 ? 3 : l > .25 ? 2 : 1]); }
  }
  /* 外側をもう一度、濃い線で囲む */
  rim(c = [20, 12, 30]) {
    const s = this.d.slice(), w = this.w;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < w; x++) { if (s[(y * w + x) * 4 + 3]) continue; if ((x && s[(y * w + x - 1) * 4 + 3]) || (x < w - 1 && s[(y * w + x + 1) * 4 + 3]) || (y && s[((y - 1) * w + x) * 4 + 3]) || (y < this.h - 1 && s[((y + 1) * w + x) * 4 + 3])) this.set(x, y, c); }
    return this;
  }
  img() { return new ImageData(this.d, this.w, this.h); }
}

/* ---- 味方の駒 ---- */
const FW = 128, FH = 118, GX = 54, GY = 98;
const dir = (x, y, a, l) => [x + S(rad(a)) * l, y + C(rad(a)) * l];   // 0=下 90=前 180=上
const LOOK = {
  solfe: { hair: '#c9d6ee', skin: '#f2c6a0', coat: '#26366e', trim: '#e8b83c', in: '#f4f1e6', leg: '#3a3f58', boot: '#7a4c2c', cape: '#1f8f8a', glow: '#ffe14a', weap: 'great', hs: 'spike', w: 1 },
  dolce: { hair: '#7a2c78', skin: '#f6cdae', coat: '#b3232f', trim: '#f0c25a', in: '#2a2030', leg: '#f6cdae', boot: '#2c2434', cape: null, glow: '#ff7a2a', weap: 'twin', hs: 'tail', w: .84, fem: 1 },
  aria: { hair: '#8fd8b4', skin: '#f9d8bf', coat: '#f3efe2', trim: '#d9a83a', in: '#5f86c8', leg: '#f3efe2', boot: '#c99a4a', cape: '#dfe9f6', glow: '#fff2a8', weap: 'staff', hs: 'long', w: .82, fem: 1, robe: 1 },
  grave: { hair: '#f0eee8', skin: '#a86b48', coat: '#3c6ea8', trim: '#cfd8e6', in: '#2a3550', leg: '#4a566e', boot: '#39425a', cape: '#7a2230', glow: '#8fe4ff', weap: 'lance', hs: 'beard', w: 1.28 },
};
/* 姿勢 [腰x,腰y,体の傾き,頭, 前腕(肩,ひじ), 後腕(肩,ひじ), 前足(もも,ひざ), 後足(もも,ひざ), 武器の角度, 布のゆれ] */
function pose(k, i, n, w) {
  const p = i / n, s = S(p * 2 * PI), c = C(p * 2 * PI), two = w === 'great' || w === 'lance';
  const rest = w === 'great' ? 62 : w === 'lance' ? 158 : w === 'staff' ? 172 : 70;
  switch (k) {
    case 'idle': return [0, s * .8, 6, 0, 34, 42 + s * 4, two ? 44 : -16, two ? 40 : 46, 22, 20, -22, 12, rest + s * 3, s * 3];
    case 'run': return [0, -Math.abs(c) * 3, 24, -8, two ? 20 : s * -52, 60, two ? 34 : s * 52, 60, s * 52, 30 - c * 34, -s * 52, 30 + c * 34, w === 'staff' ? 120 : 285, -16 + s * 5];
    case 'atkA': { const q = [0, .15, .62, .9, 1][i], a = mix(205, 48, q); return [q * 5, 1 + q * 2, mix(-10, 28, q), -q * 8, a, 12, a - 14, 20, mix(8, 46, q), mix(10, 40, q), mix(-10, -46, q), 10, a + (two ? 6 : 0), mix(6, -14, q)]; }
    case 'atkB': { const q = [0, .2, .65, .92, 1][i], a = mix(18, 196, q); return [3 + q * 4, 3 - q * 4, mix(30, -12, q), 0, a, 10, a - 16, 16, mix(48, 20, q), mix(44, 12, q), -38, 14, a + 4, mix(-10, 12, q)]; }
    case 'atkC': { const q = [0, .1, .7, 1, 1][i], a = mix(-50, 92, q); return [q * 11 - 3, 2 + q * 3, mix(-4, 36, q), -q * 12, a, mix(70, 2, q), a - 10, mix(60, 10, q), mix(10, 62, q), mix(20, 56, q), mix(-12, -58, q), 6, mix(70, 92, q), -q * 18]; }
    case 'atkD': { const q = [0, .1, .6, .95, 1][i], a = mix(212, 30, q), up = [8, 16, 12, 0, 0][i]; return [q * 7, -up + (i > 2 ? 5 : 0), mix(-20, 42, q), -q * 12, a, 8, a - 10, 12, i > 2 ? 62 : 40, i > 2 ? 66 : 84, i > 2 ? -46 : -14, i > 2 ? 22 : 70, a + 2, mix(18, -10, q)]; }
    case 'skill': { const a = [150, 178, 190, 182][i]; return [0, [2, 0, -2, 0][i], [10, -6, -12, -8][i], [0, -6, -12, -8][i], a, 10, two ? a - 10 : 60 + i * 22, 20, 30, 24, -30, 16, a + 2, 6 + i * 4]; }
    case 'spin': { const a = 90 + i * 90; return [3, 2, 16, 0, a, 6, a + 180, 6, 44, 40, -44, 20, a, S(a) * 16]; }
    case 'cast': return [0, s * .8 - 1, -4, -10, 112 + s * 4, 26, 74 - s * 4, 40, 16, 12, -16, 10, 176 + s * 4, 8 + s * 5];
    case 'hit': return [-4, 1, -22, 18, 60, 30, 40, 30, 34, 10, -6, 30, 30, 12];
    case 'ko': return [-8, 15, -74, -10, 150, 10, 200, 10, 78, 8, 64, 20, 96, 6];
    case 'jump': return [0, -4, 14, -8, 150, 20, two ? 140 : -40, 30, 70, 90, 10, 80, 160, 14];
    case 'win': return [0, i ? 0 : 1, i ? -6 : 2, i ? -8 : 0, i ? 176 : 40, 6, i ? -28 : 20, 62, 18, 6, -18, 6, i ? 180 : 60, 4 + i * 3];
  }
}
const ANIM = { idle: 4, run: 6, atkA: 5, atkB: 5, atkC: 5, atkD: 5, skill: 4, spin: 4, cast: 2, hit: 1, ko: 1, jump: 1, win: 3 };
function weapon(g, L, hx, hy, a) {
  const P = (l, o) => { const q = dir(hx, hy, a, l); return [q[0] + C(rad(a)) * o, q[1] - S(rad(a)) * o]; };
  if (L.weap === 'great') {
    g.limb([P(-9, 0), P(3, 0)], [1.1, 1.1], '#6a4a34'); g.limb([P(3, -4.5), P(3, 4.5)], [1.4, 1.4], L.trim);
    g.poly([P(4, -3.4), P(30, -4.2), P(40, 0), P(30, 4.2), P(4, 3.4)], '#b9c6dc', { gx: .4 });
    g.limb([P(6, 0), P(32, 0)], [.7, .5], L.glow, { bias: .6, edge: [150, 110, 30] }); g.ball(...P(2, 0), 1.5, '#38d6d0', { bias: .3 });
  } else if (L.weap === 'twin') {
    g.limb([P(-3, 0), P(3, 0)], [1, 1], '#4a3040'); g.limb([P(3, -2.6), P(3, 2.6)], [1, 1], L.trim);
    g.poly([P(4, -1.6), P(13, -3), P(21, 1.5), P(12, 2), P(4, 1.6)], '#e8c8c0', { gx: .4 }); g.limb([P(5, 1), P(16, 1.4)], [.5, .4], L.glow, { bias: .6, edge: [150, 50, 20] });
  } else if (L.weap === 'staff') {
    g.limb([P(-22, 0), P(18, 0)], [1, 1], '#b58a3c'); g.limb([P(18, 0), P(20, -4.5), P(33, -4.5)], [1.1, 1.1, 1], '#f0d68a'); g.limb([P(18, 0), P(20, 4.5), P(33, 4.5)], [1.1, 1.1, 1], '#f0d68a');
    g.ball(...P(25, 0), 2.2, '#9fe8ff', { bias: .4 });
  } else {
    g.limb([P(-24, 0), P(26, 0)], [1.2, 1.2], '#4a5878'); g.poly([P(22, -4), P(30, -6.5), P(44, 0), P(30, 6.5), P(22, 4)], '#cfe6f6', { gx: .4 }); g.limb([P(26, 0), P(38, 0)], [.8, .5], L.glow, { bias: .6, edge: [40, 90, 140] });
  }
}
function frame(id, k, i) {
  const L = LOOK[id], g = new Px(FW, FH), [hx, hy, lean, hd, as, ae, bs, be, lh, lk, mh, mk, wa, sw] = pose(k, i, ANIM[k], L.weap), W = L.w, big = W > 1.1;
  const UL = 10, LL = 11, TL = big ? 15.5 : 14, hipY = GY - UL - LL + 1 + hy, hip = [GX + hx, hipY], up = (x, y, l) => dir(x, y, 180 - lean, l);
  const ch = up(...hip, TL), neck = up(...hip, TL + 2), sh = up(...hip, TL - 2), ha = 180 - lean - hd;
  const head = dir(neck[0], neck[1], ha, 6.6), leg = (a, b, o) => { const kx = [hip[0] + o, hip[1]], q = dir(...kx, a, UL), r = dir(...q, a - b, LL), f = [r[0] + 3.4, r[1] + .6]; return [kx, q, r, f]; };
  const arm = (a, b, o) => { const s = [sh[0] + o, sh[1]], q = dir(...s, a, 8), r = dir(...q, a + b, 8); return [s, q, r]; };
  const draw = { leg: (l, bias) => { const t = L.robe ? 1.9 : big ? 3.2 : 2.5; g.limb([l[0], l[1], l[2]], [t + .5, t, t - .5], L.leg, { bias }); g.limb([dir(...l[2], 180, 5), l[2]], [t, t], L.boot, { bias }); g.limb([l[2], l[3]], [t - .2, 1.6], L.boot, { bias }); if (big || L.weap === 'great') g.ball(...l[1], 2, L.trim, { bias }); } };
  const la = leg(lh, lk, 1), lb = leg(mh, mk, -1), aa = arm(as, ae, big ? 2 : 1), ab = arm(bs, be, big ? -4 : -2.5);
  /* 後ろの布と髪 */
  if (L.cape) { const b = up(...hip, TL - 1), wv = (j, l) => [b[0] - 3 - j + sw * -.9 * l / 24 - l * .22, b[1] + l]; g.poly([[b[0] + 2, b[1] - 1], [b[0] - 5 * W, b[1] - 1], wv(5 * W, 12), wv(8 * W, L.robe ? 27 : 25), wv(3, L.robe ? 29 : 23), wv(-3 * W, 25)], L.cape, { fold: .9, gx: .3 }); }
  if (L.hs === 'long') { const q = head; g.poly([[q[0] - 1, q[1] - 6], [q[0] - 7, q[1] - 2], [q[0] - 9 - sw * .3, q[1] + 10], [q[0] - 11 - sw * .7, q[1] + 25], [q[0] - 5 - sw * .6, q[1] + 22], [q[0] - 1 - sw * .3, q[1] + 24], [q[0] + 1, q[1] + 6]], L.hair, { fold: 1.1, gx: .3 }); }
  if (L.hs === 'tail') { const q = head; g.limb([[q[0] - 5, q[1] - 5], [q[0] - 12 - sw * .2, q[1] - 2], [q[0] - 14 - sw * .6, q[1] + 10], [q[0] - 12 - sw, q[1] + 21]], [2.6, 3.4, 3, .8], L.hair); g.ball(q[0] - 6, q[1] - 5, 1.6, L.trim); }
  const sleeve = L.robe ? 3 : big ? 3.4 : 2.3;
  const A = (q, b) => { g.limb([q[0], q[1]], [sleeve, sleeve - .3], L.coat, { bias: b }); g.limb([q[1], q[2]], [L.robe ? 3 : sleeve - .5, L.robe ? 3.4 : 1.9], L.weap === 'twin' ? L.skin : L.coat, { bias: b }); g.ball(...q[2], big ? 2.3 : 1.7, big || L.weap === 'great' ? L.boot : L.skin, { bias: b }); };
  A(ab, -.28); if (L.weap === 'twin') weapon(g, L, ...ab[2], wa - 46);
  draw.leg(lb, -.3); draw.leg(la, 0);
  /* 体 */
  const tw = (big ? 6.2 : L.fem ? 3.7 : 4.8); g.limb([hip, ch], [tw * (L.fem ? .9 : .84), tw], L.coat);
  const mid = up(...hip, TL * .5); g.limb([[mid[0] + 1.4, mid[1] + 1], [ch[0] + 1.8, ch[1] + 1]], [1, 1.5], L.in, { bias: .1 });
  const sk = (l, w1, w2, c, f) => { const kx = mix(la[1][0], lb[1][0], .5); g.poly([[hip[0] - tw, hip[1] - 2], [hip[0] + tw, hip[1] - 2], [Math.max(la[1][0], lb[1][0]) + w1, hip[1] + l], [kx, hip[1] + l + 1], [Math.min(la[1][0], lb[1][0]) - w2 - sw * .2, hip[1] + l - 1]], c, { fold: f, gx: .4 }); };
  if (L.robe) { sk(19, 3, 5, L.coat, .9); g.limb([[hip[0] + 1, hip[1]], [mix(hip[0], la[1][0], .8) + 1, hip[1] + 17]], [1.5, 2], L.in); } else if (L.fem) sk(8, 2, 4, L.coat, 1.2); else sk(big ? 9 : 11, 1, 4, L.coat, .8);
  g.limb([[hip[0] - tw + .6, hip[1] - 1.5], [hip[0] + tw - .6, hip[1] - 1.5]], [1, 1], L.trim);
  /* 頭 */
  const h = head, f = (x, y) => { const a = rad(-(lean + hd) * -1); return [h[0] + x * C(a) - y * S(a) * 1, h[1] + x * S(a) + y * C(a)]; };
  g.limb([neck, head], [2, 2], L.skin, { bias: -.3 }); g.ball(...f(.8, .6), 5.8, L.skin, { bias: .2 });
  const dot = (x, y, c) => { const q = f(x, y); g.set(Math.round(q[0]), Math.round(q[1]), hex(c)); };
  if (k === 'ko' || k === 'hit') { for (const x of [2, 3, 5]) dot(x, 1, '#3a2030'); } else { dot(2, 0, '#2a1830'); dot(2, 1, '#2c4a7a'); dot(2, 2, '#1e2c50'); dot(5, 0, '#2a1830'); dot(5, 1, '#2c4a7a'); dot(5, 2, '#1e2c50'); dot(3, 1, '#ffffff'); } dot(4, 4, '#a85a4a');
  const H = (pts, o) => g.poly(pts.map(q => f(...q)), L.hair, { gx: .5, gy: .6, bias: .12, ...o });
  if (L.hs === 'spike') { H([[6, -2], [4, -3], [3, 0], [1, -3], [-1, 1], [-3, -1], [-4, 4], [-7, 5], [-6, 2], [-10, 2], [-7, -1], [-11, -4], [-7, -5], [-8, -9], [-3, -8], [-1, -12], [2, -8], [6, -9], [6, -5], [9, -4]]); }
  if (L.hs === 'tail') { H([[6.5, -1], [5, -3], [3, 0], [1, -3], [-1, 3], [-3, 0], [-5, 6], [-7, 1], [-7, -4], [-3, -7.5], [2, -7.5], [6, -5]]); }
  if (L.hs === 'long') { H([[7, 2], [5, -3], [2, -1], [0, -3], [-2, 5], [-5, 9], [-7, 2], [-7, -4], [-3, -7.5], [2, -7.5], [6, -5]]); g.limb([f(-5, -5), f(6, -4)], [.9, .9], L.trim, { bias: .3 }); g.ball(...f(4.5, -5), 1.4, '#7ad0ff', { bias: .4 }); }
  if (L.hs === 'beard') { H([[6, -3], [3, -4], [-2, -3], [-4, 3], [-7, 2], [-6.5, -5], [-2, -7.5], [3, -7.5], [6, -5]]); H([[6, 3], [3, 3], [1, 3], [-3, 1], [-3, 5], [1, 9], [5, 8]]); dot(4, 5, '#7a3a30'); }
  /* 武器と前の腕 */
  const hnd = aa[2]; if (L.weap === 'great' || L.weap === 'lance') weapon(g, L, ...hnd, wa); else weapon(g, L, ...hnd, wa);
  A(aa, .06); if (big) { g.ball(aa[0][0], aa[0][1] - 1, 4.4, L.trim); g.ball(ab[0][0] - 1, ab[0][1] - 1, 3.4, L.trim, { bias: -.25 }); } else if (L.weap === 'great') g.ball(aa[0][0], aa[0][1] - .5, 3, L.trim);
  return g.rim();
}

/* ---- 手下の機械 ---- */
function crawler(i, k) {
  const g = new Px(96, 72), cx = 48, cy = 42, t = i / 4 * 2 * PI, atk = k === 'atk', leg = (x, ph, b) => { const l = S(t + ph) * 3, y = k === 'ko' ? 8 : 0; g.limb([[cx + x * .4, cy + 2 + y], [cx + x * .9, cy - 9 + l * .5 + y], [cx + x * 1.25 + l, cy + 21]], [3, 2.4, 1.1], '#7b6a58', { bias: b }); g.ball(cx + x * .9, cy - 9 + l * .5 + y, 2.6, '#c9a24a', { bias: b }); };
  const y = k === 'ko' ? 9 : atk ? [-4, -7, 3, 1][i] : S(t) * 1.2;
  leg(-24, 0, -.3); leg(22, 2, -.3); g.cap(cx, cy + y, cx, cy + y, 13, 13, '#4b4658', { dark: 1, grow: 1 });
  g.limb([[cx - 12, cy + 1 + y], [cx + 9, cy - 1 + y]], [10, 8.5], '#5a5870'); g.limb([[cx - 16, cy - 4 + y], [cx - 2, cy - 10 + y]], [3, 3], '#c9a24a');
  for (let j = 0; j < 3; j++) g.limb([[cx - 14 + j * 6, cy - 8 + y], [cx - 19 + j * 6, cy - 20 - j * 2 + y]], [2, 2.3], '#a8814a');
  g.ball(cx + 13, cy + y, 5.4, '#3a3648'); g.ball(cx + 14.5, cy + y, 3.1, atk ? '#ffd24a' : '#ff5a3c', { bias: .45 });
  leg(-15, 3.4, .1); leg(30, 1, .1); return g.rim();
}
function metro(i, k) {
  const g = new Px(72, 88), cx = 36, a = k === 'ko' ? 60 : S(i / 4 * 2 * PI) * 30, y = k === 'atk' ? -2 : 0;
  g.limb([[cx - 17, 52 + y], [cx - 25, 60 + y], [cx - 21, 70 + y]], [2, 2, 1], '#8a7a62', { bias: -.2 }); g.limb([[cx + 17, 52 + y], [cx + 25, 60 + y], [cx + 21, 70 + y]], [2, 2, 1], '#8a7a62');
  g.poly([[cx - 8, 20 + y], [cx + 8, 20 + y], [cx + 18, 64 + y], [cx - 18, 64 + y]], '#5d5a74', { gx: .9 }); g.poly([[cx - 4, 27 + y], [cx + 4, 27 + y], [cx + 10, 55 + y], [cx - 10, 55 + y]], '#241f34');
  const top = dir(cx, 56 + y, 180 + a, 42), w = dir(cx, 56 + y, 180 + a, 29); g.limb([[cx, 56 + y], top], [1, 1], '#f0d68a'); g.ball(...w, 4, '#e0a83a'); g.ball(cx, 57 + y, 4.4, k === 'atk' ? '#fff0a0' : '#5ae0ff', { bias: .45 });
  g.limb([[cx - 19, 65 + y], [cx + 19, 65 + y]], [2.2, 2.2], '#c9a24a'); g.poly([[cx - 9, 69 + y], [cx + 9, 69 + y], [cx, 80 + y]], '#8a7a62'); return g.rim();
}

/* ---- ボス「古代機兵オルガノン」：パイプオルガンの後光、仮面、宙に浮く両手 ---- */
const BW = 300, BH = 300;
function bossBody(mad) {
  const g = new Px(BW, BH), cx = 150, cy = 158, gold = '#d2a03c', iron = '#565a74', eye = mad ? '#ff4a3a' : '#59e6ff';
  for (let s = 0; s < 2; s++) for (let i = 11; i >= 0; i--) { const sd = s ? 1 : -1, a = 180 + sd * (8 + i * 9.2), l = 138 - Math.abs(i - 3) * 8.5, p0 = dir(cx, cy, a, 46), p1 = dir(cx, cy, a, l), r = 6.6 - i * .18;
    g.limb([p0, p1], [r * .7, r], i % 3 ? '#a8b0c4' : gold, { bias: s ? -.14 : .06 }); g.limb([dir(cx, cy, a, l - 7), dir(cx, cy, a, l - 5)], [r + .9, r + .9], gold, { bias: s ? -.1 : .1 }); const m = dir(cx, cy, a, l + 1); g.cap(...m, ...m, r - 2.2, r - 2.2, '#1c1830', { bias: -1 }); const q = dir(cx, cy, a, l - 26); g.cap(...q, ...dir(cx, cy, a, l - 32), 1.9, 1.4, eye, { bias: .5 }); }
  for (let i = 0; i < 40; i++) { const a = i * 9, p = dir(cx, cy, a, 52); g.cap(...p, ...p, 4.4, 4.4, iron, { dark: 1, grow: 1 }); } for (let i = 0; i < 40; i++) { const a = i * 9, p = dir(cx, cy, a, 52); g.cap(...p, ...p, 4.4, 4.4, i % 5 ? iron : gold); }
  /* 首と胸 */
  g.poly([[cx - 20, cy + 40], [cx + 20, cy + 40], [cx + 58, cy + 62], [cx + 46, cy + 92], [cx, cy + 138], [cx - 46, cy + 92], [cx - 58, cy + 62]], iron, { gx: .9 });
  g.poly([[cx - 52, cy + 62], [cx - 10, cy + 54], [cx - 12, cy + 84], [cx - 42, cy + 90]], '#c4cad8'); g.poly([[cx + 52, cy + 62], [cx + 10, cy + 54], [cx + 12, cy + 84], [cx + 42, cy + 90]], '#9aa2b8');
  for (let i = 0; i < 4; i++) g.limb([[cx - 22 + i * 4, cy + 98 + i * 9], [cx + 22 - i * 4, cy + 98 + i * 9]], [2.4, 2.4], i % 2 ? gold : '#7a7f98');
  g.ball(cx, cy + 74, 14, gold); g.ball(cx, cy + 74, 10, '#2a2444'); g.ball(cx, cy + 74, 7.4, eye, { bias: .5 });
  for (const s of [-1, 1]) { g.limb([[cx + s * 58, cy + 66], [cx + s * 80, cy + 60]], [11, 15], iron, { bias: s > 0 ? -.15 : .05 }); g.ball(cx + s * 82, cy + 60, 15, gold, { bias: s > 0 ? -.12 : .05 }); g.ball(cx + s * 82, cy + 60, 7, '#3a3654'); g.ball(cx + s * 82, cy + 60, 3.6, eye, { bias: .5 }); }
  /* 仮面 */
  g.poly([[cx - 36, cy - 34], [cx, cy - 50], [cx + 36, cy - 34], [cx + 38, cy + 4], [cx + 20, cy + 38], [cx, cy + 52], [cx - 20, cy + 38], [cx - 38, cy + 4]], '#e2dccb', { gx: .95, gy: .5 });
  g.poly([[cx - 2, cy - 48], [cx + 2, cy - 48], [cx + 5, cy + 16], [cx, cy + 22], [cx - 5, cy + 16]], gold); g.poly([[cx - 36, cy - 34], [cx, cy - 50], [cx + 36, cy - 34], [cx + 30, cy - 26], [cx, cy - 38], [cx - 30, cy - 26]], gold);
  for (const s of [-1, 1]) { g.poly([[cx + s * 8, cy + 2], [cx + s * 30, cy - 12], [cx + s * 31, cy - 3], [cx + s * 12, cy + 9]], '#1b1428', { bias: -.4 }); g.limb([[cx + s * 14, cy + 2], [cx + s * 27, cy - 6]], [1.5, 2], eye, { bias: .7, edge: [20, 40, 80] }); g.limb([[cx + s * 24, cy + 8], [cx + s * 15, cy + 32]], [1.2, .8], mad ? '#b02a2a' : '#8a7f9c', { bias: -.1 }); }
  for (let i = -3; i <= 3; i++) g.limb([[cx + i * 3.6, cy + 28 - Math.abs(i)], [cx + i * 3.2, cy + 37 - Math.abs(i) * 1.6]], [1, .8], '#3a3044');
  g.limb([[cx, cy - 52], [cx, cy - 72]], [5, 1.2], gold); g.ball(cx, cy - 50, 5, eye, { bias: .4 }); return g.rim();
}
function bossHand(fist) {
  const g = new Px(120, 130), gold = '#d2a03c', iron = '#656a86';
  g.poly([[36, 6], [84, 6], [92, 48], [28, 48]], iron, { gx: .9 }); g.limb([[32, 46], [88, 46]], [5, 5], gold); g.limb([[38, 10], [82, 10]], [3.6, 3.6], gold); for (let i = 0; i < 3; i++) g.limb([[46 + i * 14, 18], [46 + i * 14, 38]], [3, 3.6], '#b6bdd0');
  g.ball(60, 66, 21, iron);
  for (let i = 0; i < 4; i++) { const x = 34 + i * 17; fist ? g.limb([[x, 72], [x, 90], [x + 2, 94]], [8, 8.6, 7], i % 2 ? '#7c829e' : '#8c93b0') : g.limb([[mix(60, x, .7), 76], [x + (i - 1.5) * 4, 98], [x + (i - 1.5) * 4, 120]], [7.4, 6.4, 2.4], i % 2 ? '#7c829e' : '#8c93b0'); g.ball(fist ? x : x + (i - 1.5) * 4, fist ? 80 : 98, 4.4, gold); }
  g.limb([[38, 62], [22, 76], [fist ? 34 : 14, 94]], [7, 7, 4], '#7c829e'); g.ball(60, 64, 9, gold); g.ball(60, 64, 5.6, '#59e6ff', { bias: .5 }); return g.rim();
}

/* ---- ボス「ティンパニ」：釜形の太鼓の体、大きな一つ目、宙に浮くばち ---- */
function timpBody(mad) {
  const g = new Px(BW, BH), cx = 150, cy = 158, gold = '#d2a03c', cop = '#a8583a', iron = '#565a74', eye = mad ? '#ff4a3a' : '#ffc84a', bowl = (x, y, w, h, c, o) => g.poly(Array.from({ length: 19 }, (_, i) => { const a = PI * i / 18; return [x - C(a) * w, y + Math.pow(S(a), .8) * h]; }), c, { gx: .95, gy: .55, ...o });
  for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { const a = 180 + s * (24 + i * 17), p = dir(cx, cy - 20, a, 70), q = dir(cx, cy - 20, a, 134 - i * 12), r = dir(...q, a - s * 38, 20); g.limb([p, q, r], [8 - i, 6 - i * .7, 1.4], i % 2 ? '#a8b0c4' : gold, { bias: s > 0 ? -.14 : .06 }); g.ball(...q, 5.4, iron); } }
  for (const [x, b] of [[-46, -.1], [46, -.25], [0, .05]]) { g.limb([[cx + x, cy + 66], [cx + x * 1.5, cy + 100], [cx + x * 1.15, cy + 132]], [9, 7, 2], iron, { bias: b }); g.ball(cx + x * 1.5, cy + 100, 8, gold, { bias: b }); }
  for (const s of [-1, 1]) { const x = cx + s * 104, y = cy + 2; g.limb([[cx + s * 70, cy + 20], [x, y + 12]], [9, 9], iron); bowl(x, y, 31, 40, cop, { bias: s > 0 ? -.16 : .05 }); g.limb([[x - 30, y - 1], [x + 30, y - 1]], [5, 5], gold, { bias: s > 0 ? -.1 : .05 }); g.limb([[x - 24, y - 6], [x + 24, y - 6]], [3.4, 3.4], '#e2dccb'); g.ball(x, y + 18, 7, '#2a2444'); g.ball(x, y + 18, 4, eye, { bias: .5 }); }
  bowl(cx, cy - 26, 90, 124, cop); for (const s of [-1, 1]) for (const k of [30, 62]) { g.limb([[cx + s * k, cy - 20], [cx + s * k * .86, cy + (k > 40 ? 34 : 64)]], [3.2, 2.2], gold, { bias: s > 0 ? -.15 : .05 }); }
  g.poly(Array.from({ length: 26 }, (_, i) => [cx + C(i / 13 * PI) * 84, cy - 36 + S(i / 13 * PI) * 15]), '#e2dccb', { gx: .5, gy: .3 }); g.limb([[cx - 88, cy - 28], [cx - 50, cy - 18], [cx, cy - 15], [cx + 50, cy - 18], [cx + 88, cy - 28]], [7, 7.6, 8, 7.6, 7], gold); for (let i = -3; i <= 3; i++) g.ball(cx + i * 26, cy - 15 - Math.abs(i) * 4, 5, iron);
  /* 一つ目と歯 */
  g.ball(cx, cy + 18, 31, gold); g.ball(cx, cy + 18, 26, '#1b1428'); g.ball(cx, cy + 18, 17, eye, { bias: .25, edge: [60, 20, 20] }); g.ball(cx, cy + 18, 7, '#fff6d8', { bias: .6 });
  g.poly([[cx - 40, cy - 8], [cx, cy + 6], [cx + 40, cy - 8], [cx + 34, cy + 4], [cx, cy + 15], [cx - 34, cy + 4]], iron, { gx: .9 });
  for (let i = -3; i <= 3; i++) g.poly([[cx + i * 10 - 5, cy + 58 - Math.abs(i) * 3], [cx + i * 10 + 5, cy + 58 - Math.abs(i) * 3], [cx + i * 9, cy + 74 - Math.abs(i) * 4]], '#e2dccb'); return g.rim();
}
function mallet() { const g = new Px(90, 150); g.limb([[45, 6], [45, 96]], [4, 5.4], '#8a5a34'); for (const y of [14, 50, 74]) g.limb([[39, y], [51, y]], [3.4, 3.4], '#d2a03c'); g.ball(45, 112, 25, '#d8d0c0'); g.limb([[21, 112], [34, 116], [56, 116], [69, 112]], [3, 3.4, 3.4, 3], '#a8402c'); return g.rim(); }

/* ---- 大きな板に全部ならべる ---- */
LS.buildSprites = () => {
  const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 2048; const x = cv.getContext('2d'), map = {}; let px = 0, py = 0, rh = 0;
  const add = (n, p, ax, ay) => { const im = p.img(); if (px + im.width > 2048) { px = 0; py += rh; rh = 0; } x.putImageData(im, px, py); map[n] = { x: px, y: py, w: im.width, h: im.height, ax, ay }; px += im.width; rh = Math.max(rh, im.height); };
  add('boss', bossBody(0), 150, 158); add('bossm', bossBody(1), 150, 158); add('hand', bossHand(0), 60, 64); add('fist', bossHand(1), 60, 64); add('timp', timpBody(0), 150, 158); add('timpm', timpBody(1), 150, 158); add('mallet', mallet(), 45, 84); px = 0; py += rh; rh = 0;
  for (const id in LOOK) for (const k in ANIM) for (let i = 0; i < ANIM[k]; i++) add(id + k + i, frame(id, k, i), GX, GY);
  px = 0; py += rh; rh = 0;
  for (const k of ['idle', 'atk']) for (let i = 0; i < 4; i++) { add('crawler' + k + i, crawler(i, k), 48, 64); add('metro' + k + i, metro(i, k), 36, 84); }
  add('crawlerko0', crawler(0, 'ko'), 48, 64); add('metroko0', metro(0, 'ko'), 36, 84);
  LS.ANIM = ANIM; return { cv, map, end: py + rh };
};
LS.Px = Px; LS.hex = hex; LS.ramp = ramp;
})();
