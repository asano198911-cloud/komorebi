/* 立体の部品：立ち絵のドットに厚みを付けた「フィギュア」と、回る地球儀 */
(() => {
const D = LS.D, cl = (v, a, b) => v < a ? a : v > b ? b : v, still = matchMedia('(prefers-reduced-motion:reduce)').matches, FW = 208, FH = 312, R = 20, STEP = 1, T = 11, made = {};
/* 輪郭からの近さで、ふくらみの高さを決める。高さごとに1枚の板に分け、重ねて描くと立体に見える（色は元の絵のまま、明るさだけ変える） */
function slices(id) {
  if (made[id]) return made[id]; const im = LS.pic[id + '-full'] || LS.pic['cf-' + id]; if (!im) return null; const c = document.createElement('canvas'); c.width = FW; c.height = FH; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, FW, FH); const s = x.getImageData(0, 0, FW, FH), N = FW * FH, d = new Float32Array(N), h = new Float32Array(N); let bot = 0;
  for (let i = 0; i < N; i++) { d[i] = s.data[i * 4 + 3] > 120 ? 1e3 : 0; if (d[i]) bot = i / FW | 0; }
  const at = (X, Y) => X < 0 || Y < 0 || X >= FW || Y >= FH ? 0 : d[Y * FW + X]; for (let y = 0; y < FH; y++) for (let X = 0; X < FW; X++) { const i = y * FW + X; if (d[i]) d[i] = Math.min(d[i], at(X - 1, y) + 1, at(X, y - 1) + 1, at(X - 1, y - 1) + 1.41, at(X + 1, y - 1) + 1.41); } for (let y = FH - 1; y >= 0; y--) for (let X = FW - 1; X >= 0; X--) { const i = y * FW + X; if (d[i]) d[i] = Math.min(d[i], at(X + 1, y) + 1, at(X, y + 1) + 1, at(X + 1, y + 1) + 1.41, at(X - 1, y + 1) + 1.41); }
  for (let i = 0; i < N; i++) { const q = Math.min(R, d[i]); h[i] = Math.sqrt(2 * R * q - q * q) / R * T; } const L = [];
  for (let z = -T; z <= T; z += STEP) { const o = x.createImageData(FW, FH); for (let i = 0; i < N; i++) if (d[i] && h[i] >= Math.abs(z) - .5) { const X = i % FW, g = X > 1 && i > FW * 2 ? cl((h[i] - h[i - 2] + h[i] - h[i - FW * 2]) * .02, -.1, .1) : 0, b = z < 0 ? .5 + (z + T) / T * .2 : z + STEP > h[i] ? .9 + .1 * h[i] / T + g : .74; for (let k = 0; k < 3; k++) o.data[i * 4 + k] = s.data[i * 4 + k] * b; o.data[i * 4 + 3] = 255; } const v = document.createElement('canvas'); v.width = FW; v.height = FH; v.getContext('2d').putImageData(o, 0, 0); L.push({ z, v }); }
  return made[id] = { L, bot };
}
const COL = { solfe: '255,214,70', dolce: '255,110,50', aria: '255,240,170', grave: '120,205,255' }; for (const id of D.CAST) COL[id] = LS.hex(D.EL[D.UNITS[id].el].c).join();
/* o.size: 高さの何割で立たせるか  o.foot: 足の位置（0〜1）  o.base: 台座  返り値の canvas は、横になぞると回る */
LS.fig = (id, o = {}) => {
  let S = slices(id); if (!S) { if (!D.UNITS[id]?.cast) return null; LS.need([id], 'cf-').then(() => S = slices(id)); } const c = document.createElement('canvas'); c.className = 'fig'; const x = c.getContext('2d'), col = COL[id] || '255,255,255', size = o.size || .8, foot = o.foot || .9; let th = -.5, v = 0, drag = null, moved = 0, last = 0, W = 0, H = 0, idle = 0, t = 0; c.look = 0;
  c.addEventListener('pointerdown', e => { drag = e.clientX; moved = 0; c.setPointerCapture?.(e.pointerId); }); c.addEventListener('pointermove', e => { if (drag === null) return; const q = e.clientX - drag; drag = e.clientX; moved += Math.abs(q); th = cl(th + q * .011, -.85, .85); v = q * .011; idle = 0; }); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) c.addEventListener(k, () => { drag = null; }); c.addEventListener('click', e => { if (moved > 8) { e.stopPropagation(); e.preventDefault(); } });
  const draw = now => {
    if (!c.isConnected) { LS.game && (LS.game.look = 0); return; } requestAnimationFrame(draw); if (now - last < 30) return; const dt = Math.min(.1, (now - last) / 1000); last = now; if (!S) return; t += still ? 0 : dt; idle += dt;
    const w = c.clientWidth, h = c.clientHeight, r = Math.min(2, devicePixelRatio || 1); if (!w || !h) return; if (W !== w || H !== h) { W = w; H = h; c.width = w * r; c.height = h * r; }
    if (drag === null) { th = cl(th + v, -.85, .85); v *= .9; if (idle > .8) th += ((still ? -.25 : Math.sin(t * .7) * .5) - th) * Math.min(1, dt * 2.2); } if (o.base) LS.game.look = th;
    const k = h * size / FH, cx = w / 2, fy = h * foot, C = Math.cos(th), s = Math.sin(th), P = .3, rx = Math.min(w * .36, FW * k * .62), ry = rx * P; x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, w, h); x.imageSmoothingEnabled = true;
    if (o.base) base(x, cx, fy, rx, ry, th, t, col); notes(x, cx, fy, rx, k, t, col, -1, o);
    x.save(); x.translate(cx, fy + 2); x.scale(1, P); x.fillStyle = '#0008'; x.beginPath(); x.arc(-8 * k, 0, rx * .6, 0, 7); x.filter = 'none'; x.fill(); x.restore();
    for (const { z, v } of S.L) x.setTransform(r * k * C, r * k * s * .06, 0, r * k, r * (cx + z * k * s), r * (fy - z * k * .1)), x.drawImage(v, -FW / 2, -S.bot - 1); x.setTransform(r, 0, 0, r, 0, 0); notes(x, cx, fy, rx, k, t, col, 1, o);
  };
  requestAnimationFrame(draw); return c;
};
/* 石の台座。上の面の目もりも、いっしょに回る */
function base(x, cx, y, rx, ry, th, t, col) {
  const tier = (R, top, H, a, b) => { const q = R * ry / rx, g = x.createLinearGradient(cx - R, 0, cx + R, 0); g.addColorStop(0, a); g.addColorStop(.28, '#cfd6ea'); g.addColorStop(.5, a); g.addColorStop(1, b); x.fillStyle = g; x.beginPath(); x.ellipse(cx, top, R, q, 0, Math.PI, 0, true); x.lineTo(cx + R, top + H); x.ellipse(cx, top + H, R, q, 0, 0, Math.PI); x.closePath(); x.fill(); x.strokeStyle = '#0a0e1c'; x.lineWidth = 1; x.stroke();
    for (let i = 0; i < 24; i++) { const u = i / 24 * 6.283 + th; if (Math.sin(u) < .05) continue; const X = cx + Math.cos(u) * R, Y = top + Math.sin(u) * q; x.strokeStyle = '#0a0e1c70'; x.beginPath(); x.moveTo(X, Y + 2); x.lineTo(X, Y + H - 1); x.stroke(); }
    const f = x.createRadialGradient(cx - R * .4, top - q * .5, 2, cx, top, R); f.addColorStop(0, '#9aa6c6'); f.addColorStop(1, '#3a4468'); x.fillStyle = f; x.beginPath(); x.ellipse(cx, top, R, q, 0, 0, 7); x.fill(); x.strokeStyle = '#f0d488'; x.lineWidth = 2; x.stroke(); };
  const g = x.createRadialGradient(cx, y, 4, cx, y, rx * 1.5); g.addColorStop(0, `rgba(${col},.5)`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(cx - rx * 1.6, y - rx * 1.5, rx * 3.2, rx * 2.6);
  tier(rx * 1.16, y + 15, 12, '#4a5478', '#141a30'); tier(rx, y, 13, '#5c6890', '#1a2240');
  x.save(); x.translate(cx, y); x.scale(1, ry / rx); x.rotate(-th); x.strokeStyle = `rgba(${col},${.65 + .25 * Math.sin(t * 2.4)})`; x.lineWidth = 2; for (const q of [.86, .6]) { x.beginPath(); x.arc(0, 0, rx * q, 0, 7); x.stroke(); } for (let i = 0; i < 12; i++) { x.rotate(Math.PI / 6); x.beginPath(); x.moveTo(rx * .6, 0); x.lineTo(rx * (i % 3 ? .7 : .86), 0); x.stroke(); } x.restore();
}
/* まわりを回る音符。後ろ側は先に、前側はあとに描く */
function notes(x, cx, fy, rx, k, t, col, side, o) { if (!o.base) return; for (let i = 0; i < 7; i++) { const a = t * .6 + i * .9, z = Math.sin(a); if (z * side <= 0) continue; const X = cx + Math.cos(a) * rx * 1.25, Y = fy - (.14 + (i * .37 % 1) * .74) * FH * k + z * 12 + Math.sin(t * 1.3 + i) * 6, s = 1 + z * .35; x.globalAlpha = .55 + z * .4; x.fillStyle = `rgb(${col})`; x.shadowColor = `rgb(${col})`; x.shadowBlur = 8; x.font = `700 ${17 * s}px serif`; x.fillText(i % 2 ? '♪' : '♫', X, Y); x.shadowBlur = 0; x.globalAlpha = 1; } }

/* ---- 地球儀 ---- 地図を球にはりつけて回す。雲は別の速さで流れる */
let gtex = null; function globeTex(w) {
  if (gtex) return gtex; const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(w, 0, 0, W / 2, H); x.translate(W, 0); x.scale(-1, 1); x.drawImage(w, 0, 0, W / 2, H); const map = new Uint32Array(x.getImageData(0, 0, W, H).data.buffer), cw = 256, ch = 128, cloud = new Uint8Array(cw * ch);
  const n = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return s - Math.floor(s); }, sm = q => q * q * (3 - 2 * q), no = (X, Y, p) => { const a = Math.floor(X), b = Math.floor(Y), u = sm(X - a), v = sm(Y - b), m = q => (q % p + p) % p; return (n(m(a), b) * (1 - u) + n(m(a + 1), b) * u) * (1 - v) + (n(m(a), b + 1) * (1 - u) + n(m(a + 1), b + 1) * u) * v; };
  for (let y = 0; y < ch; y++) for (let X = 0; X < cw; X++) { const q = no(X / 32, y / 12, 8) * .55 + no(X / 16, y / 6, 16) * .3 + no(X / 8, y / 4, 32) * .15; cloud[y * cw + X] = cl((q - .52) * 5, 0, .85) * 255; } return gtex = { map, cloud, W, H, cw, ch };
}
LS.globe = (c, world) => {
  const Z = c.width = c.height = 216, x = c.getContext('2d'), T = globeTex(world), im = x.createImageData(Z, Z), o = new Uint32Array(im.data.buffer), id = [], U = [], V = [], sh = [], r = Z / 2 - 1, tl = .32, ct = Math.cos(tl), st = Math.sin(tl);
  for (let y = 0; y < Z; y++) for (let X = 0; X < Z; X++) { const a = (X - r) / r, b = (y - r) / r, q = a * a + b * b; if (q > 1) continue; const z = Math.sqrt(1 - q), Y = b * ct - z * st, zz = b * st + z * ct; id.push(y * Z + X); U.push((Math.atan2(a, zz) / 3.4 + 1) * 512); V.push(cl((Math.asin(cl(Y, -1, 1)) / 2.7 + .5) * 512, 0, 511) | 0); sh.push(cl((-a * .5 - b * .62 + z * .72) * .9 + .42, .3, 1.25) * 256 | 0); }
  let t = 0, last = 0; const f = now => { if (last && !c.isConnected) return; requestAnimationFrame(f); if (now - last < 45) return; const dt = last ? Math.min(.1, (now - last) / 1000) : .03; last = now; if (!still) t += dt; else if (t) return; else t = .01; const a = Math.sin(t * .22) * 120 + 20, k = t * 5;
    for (let i = 0, n = id.length; i < n; i++) { const u = (U[i] + a) & 1023, p = T.map[V[i] * 1024 + u], w = T.cloud[(V[i] >> 2) * 256 + ((U[i] + k >> 2) & 255)], s = sh[i], m = 255 - w; let R = ((p & 255) * m + 250 * w >> 8) * s >> 8, G = ((p >> 8 & 255) * m + 252 * w >> 8) * s >> 8, B = ((p >> 16 & 255) * m + 255 * w >> 8) * s >> 8; o[id[i]] = 0xff000000 | (B > 255 ? 255 : B) << 16 | (G > 255 ? 255 : G) << 8 | (R > 255 ? 255 : R); } x.putImageData(im, 0, 0); };
  requestAnimationFrame(f);
};
})();
