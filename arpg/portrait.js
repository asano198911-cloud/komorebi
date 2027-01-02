/* 顔絵（仮）。髪は先の細い束をたくさん重ねて描く */
(() => {
const PI = Math.PI;
const mixc = (a, b, t) => { const p = LS.hex(a), q = LS.hex(b); return 'rgb(' + p.map((v, i) => Math.round(v + (q[i] - v) * t)) + ')'; };
function lock(x, x0, y0, x1, y1, w, bend, col, o = {}) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, mx = x0 + dx * .45 + nx * bend, my = y0 + dy * .45 + ny * bend;
  x.beginPath(); x.moveTo(x0 - nx * w * .5, y0 - ny * w * .5); x.quadraticCurveTo(mx - nx * w * .72, my - ny * w * .72, x1, y1); x.quadraticCurveTo(mx + nx * w * .72, my + ny * w * .72, x0 + nx * w * .5, y0 + ny * w * .5); x.closePath();
  const g = x.createLinearGradient(x0, y0, x1, y1), d = o.d || 0; g.addColorStop(0, mixc(col, '#140a24', .34 + d)); g.addColorStop(.38, mixc(col, '#fff6dc', d ? 0 : .3)); g.addColorStop(.6, mixc(col, '#201038', d)); g.addColorStop(1, mixc(col, '#1a0c30', .42 + d)); x.fillStyle = g; x.fill();
  x.strokeStyle = mixc(col, '#120820', .72); x.lineWidth = o.lw || 1.5; x.stroke();
}
function eye(x, cx, cy, s, c, P) {
  const w = P.fem ? 17 : 15.5, h = P.fem ? 12.5 : P.old ? 6.5 : 8.6; x.save(); x.translate(cx, cy); x.scale(s, 1);
  x.beginPath(); x.moveTo(-w, 2); x.quadraticCurveTo(-w * .3, -h * 1.15, w * .95, -h * .35); x.quadraticCurveTo(w * .9, h * .8, w * .2, h); x.quadraticCurveTo(-w * .6, h * .95, -w, 2); x.closePath(); x.save(); x.fillStyle = '#fbf6f2'; x.fill(); x.clip();
  const g = x.createLinearGradient(0, -h, 0, h); g.addColorStop(0, mixc(c, '#0a0618', .78)); g.addColorStop(.55, c); g.addColorStop(1, mixc(c, '#ffffff', .55)); x.fillStyle = g; x.beginPath(); x.ellipse(1, 0, h * .78, h * 1.06, 0, 0, 7); x.fill(); x.fillStyle = '#0c0616'; x.beginPath(); x.ellipse(1, 0, h * .32, h * .5, 0, 0, 7); x.fill();
  x.fillStyle = '#fff'; x.beginPath(); x.ellipse(1 - h * .32 * s, -h * .42, h * .25, h * .32, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(30,10,40,.35)'; x.fillRect(-w, -h * 1.1, w * 2, h * .55); x.restore();
  x.strokeStyle = '#1c0e1c'; x.lineCap = 'round'; x.lineWidth = P.fem ? 3.6 : 3; x.beginPath(); x.moveTo(-w, 2); x.quadraticCurveTo(-w * .3, -h * 1.15, w * 1.02, -h * .35); x.stroke(); if (P.fem) { x.lineWidth = 2.4; x.beginPath(); x.moveTo(w * .8, -h * .5); x.lineTo(w * 1.3, -h * .95); x.moveTo(w * .95, -h * .2); x.lineTo(w * 1.36, -h * .4); x.stroke(); } x.lineWidth = 1.3; x.beginPath(); x.moveTo(-w * .3, h); x.quadraticCurveTo(w * .4, h * 1.1, w * .8, h * .3); x.stroke();
  x.strokeStyle = mixc(P.hair, '#140a20', P.old ? .25 : .5); x.lineWidth = P.fem ? 3 : P.old ? 6.5 : 4.6; x.beginPath(); x.moveTo(-w * .95, -h - (P.fem ? 7 : 4)); x.quadraticCurveTo(0, -h - (P.fem ? 14 : 10), w * 1.1, -h - (P.fem ? 8 : 9)); x.stroke(); x.restore();
}
const P = {
  solfe: { hair: '#b9c8e6', skin: '#f6cfae', eye: '#2f8fd8', coat: '#26366e', trim: '#e8b83c', bg: '#3a64c8' },
  dolce: { hair: '#8a3488', skin: '#f9d4b8', eye: '#d8642a', coat: '#b3232f', trim: '#f0c25a', bg: '#c8402a', fem: 1 },
  aria: { hair: '#8fd8b4', skin: '#fbdfca', eye: '#3aa884', coat: '#f0ebda', trim: '#d9a83a', bg: '#c8a84a', fem: 1 },
  grave: { hair: '#eceae4', skin: '#a86b48', eye: '#4ab4e0', coat: '#3c6ea8', trim: '#cfd8e6', bg: '#2a6a9a', old: 1 },
};
LS.portrait = (id, size = 256) => {
  const p = P[id], c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); x.scale(size / 256, size / 256); x.lineJoin = 'round';
  const K = (a, b, d, e, w, n, o) => lock(x, a, b, d, e, w, n, p.hair, o), line = mixc(p.skin, '#3a1020', .72), cx = 128;
  /* 後ろ髪 */
  if (id === 'solfe') for (const [a, b, d, e, w, n] of [[90, 70, 44, 128, 44, 10], [86, 60, 30, 88, 42, 8], [92, 48, 46, 34, 40, 6], [166, 70, 212, 128, 44, -10], [170, 60, 226, 86, 42, -8], [160, 46, 208, 30, 40, -6], [120, 40, 92, 4, 42, 6], [140, 40, 158, 2, 42, -6], [100, 90, 66, 156, 40, 8], [158, 90, 190, 154, 40, -8]]) K(a, b, d, e, w, n, { d: .22 });
  if (id === 'dolce') { for (const [a, b, d, e, w, n] of [[176, 42, 238, 120, 46, -26], [180, 40, 226, 190, 50, -34], [174, 46, 202, 232, 44, -30], [184, 40, 250, 168, 34, -28]]) K(a, b, d, e, w, n, { d: .1 }); K(100, 60, 62, 150, 52, 12, { d: .25 }); K(150, 60, 190, 140, 50, -10, { d: .25 }); }
  if (id === 'aria') for (const [a, b, d, e, w, n] of [[94, 60, 34, 248, 70, 20], [88, 70, 58, 262, 60, 12], [162, 60, 222, 248, 70, -20], [168, 70, 198, 262, 60, -12], [84, 90, 20, 200, 40, 14], [172, 90, 236, 200, 40, -14]]) K(a, b, d, e, w, n, { d: .14 });
  if (id === 'grave') for (const s of [-1, 1]) K(cx + s * 40, 70, cx + s * 62, 140, 40, -s * 8, { d: .2 });
  /* 体 */
  const wide = id === 'grave' ? 1.3 : p.fem ? .86 : 1, cg = x.createLinearGradient(40, 180, 210, 256); cg.addColorStop(0, mixc(p.coat, '#ffffff', .25)); cg.addColorStop(.5, p.coat); cg.addColorStop(1, mixc(p.coat, '#10081e', .5));
  x.fillStyle = cg; x.strokeStyle = mixc(p.coat, '#0c0616', .8); x.lineWidth = 2.4; x.beginPath(); x.moveTo(cx - 24, 190); x.bezierCurveTo(cx - 60 * wide, 200, cx - 92 * wide, 212, cx - 104 * wide, 262); x.lineTo(cx + 104 * wide, 262); x.bezierCurveTo(cx + 92 * wide, 212, cx + 60 * wide, 200, cx + 24, 190); x.closePath(); x.fill(); x.stroke();
  /* 首 */
  x.fillStyle = mixc(p.skin, '#6a2038', .28); x.strokeStyle = line; x.lineWidth = 2; const nw = id === 'grave' ? 31 : p.fem ? 17 : 22; x.beginPath(); x.moveTo(cx - nw, 150); x.lineTo(cx - nw - 2, 196); x.quadraticCurveTo(cx, 226, cx + nw + 2, 196); x.lineTo(cx + nw, 150); x.fill(); x.stroke();
  /* えりと飾り */
  const col = (s, c2) => { x.beginPath(); x.moveTo(cx + s * (nw + 3), 178); x.lineTo(cx + s * 4, 236); x.lineTo(cx + s * 30, 250); x.lineTo(cx + s * (nw + 32), 196); x.closePath(); x.fillStyle = c2; x.fill(); x.lineWidth = 2.4; x.strokeStyle = mixc(p.coat, '#0c0616', .8); x.stroke(); x.beginPath(); x.moveTo(cx + s * 9, 234); x.lineTo(cx + s * 30, 245); x.lineTo(cx + s * (nw + 27), 199); x.lineWidth = 3.4; x.strokeStyle = p.trim; x.stroke(); };
  col(-1, mixc(p.coat, '#ffffff', .16)); col(1, mixc(p.coat, '#10081e', .22));
  const gem = (a, b, r, c2) => { x.fillStyle = p.trim; x.strokeStyle = '#3a200c'; x.lineWidth = 2; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); x.stroke(); const g = x.createRadialGradient(a - r * .3, b - r * .3, 1, a, b, r * .7); g.addColorStop(0, '#fff'); g.addColorStop(.4, c2); g.addColorStop(1, mixc(c2, '#100820', .6)); x.fillStyle = g; x.beginPath(); x.arc(a, b, r * .66, 0, 7); x.fill(); };
  gem(cx, 238, 11, id === 'solfe' ? '#38d6d0' : id === 'dolce' ? '#ff6a2a' : id === 'aria' ? '#6ab8ff' : '#8fe4ff');
  if (id === 'grave') for (const s of [-1, 1]) { const g = x.createRadialGradient(cx + s * 100 - 14, 200, 6, cx + s * 100, 220, 50); g.addColorStop(0, '#fff'); g.addColorStop(.4, '#b8c6da'); g.addColorStop(1, '#4a566e'); x.fillStyle = g; x.beginPath(); x.ellipse(cx + s * 102, 226, 42, 32, s * .3, 0, 7); x.fill(); x.stroke(); }
  /* 顔 */
  const jw = p.fem ? 40 : p.old ? 52 : 45, ch = p.fem ? 172 : p.old ? 180 : 178, fg = x.createLinearGradient(80, 80, 180, 170); fg.addColorStop(0, mixc(p.skin, '#fff8ea', .4)); fg.addColorStop(.55, p.skin); fg.addColorStop(1, mixc(p.skin, '#8a3040', .3));
  for (const s of [-1, 1]) { x.fillStyle = p.skin; x.strokeStyle = line; x.lineWidth = 2; x.beginPath(); x.ellipse(cx + s * (jw + 5), 122, 7, 13, s * -.15, 0, 7); x.fill(); x.stroke(); }
  x.fillStyle = fg; x.beginPath(); x.moveTo(cx - jw - 2, 84); x.bezierCurveTo(cx - jw - 5, 126, cx - jw + 3, 142, cx - 28, 160); x.quadraticCurveTo(cx - 12, ch, cx, ch); x.quadraticCurveTo(cx + 12, ch, cx + 28, 160); x.bezierCurveTo(cx + jw - 3, 142, cx + jw + 5, 126, cx + jw + 2, 84); x.quadraticCurveTo(cx, 30, cx - jw - 2, 84); x.fill(); x.stroke();
  x.fillStyle = 'rgba(232,96,90,.2)'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * 27, 140, 11, 5.5, 0, 0, 7); x.fill(); }
  const ew = p.fem ? 22.5 : 23; for (const s of [-1, 1]) eye(x, cx + s * ew, 122, s, p.eye, p);
  x.strokeStyle = line; x.lineWidth = 1.9; x.beginPath(); x.moveTo(cx + 2, 128); x.quadraticCurveTo(cx + (p.fem ? 4 : 7), 139, cx - 1, 142); x.stroke(); x.strokeStyle = mixc(p.skin, '#6a1028', .75); x.lineWidth = 2.3; x.beginPath(); x.moveTo(cx - 9, 154); x.quadraticCurveTo(cx + 1, id === 'dolce' ? 161 : 156.5, cx + 11, id === 'dolce' ? 151 : 153); x.stroke(); if (p.fem) { x.strokeStyle = 'rgba(214,70,90,.75)'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(cx - 4, 157.5); x.quadraticCurveTo(cx + 1, 159.5, cx + 6, 157); x.stroke(); }
  /* 前髪 */
  if (id === 'solfe') for (const a of [[92, 46, 72, 138, 26, 8], [166, 46, 186, 136, 26, -8], [104, 36, 84, 112, 30, 8], [152, 36, 176, 108, 30, -6], [112, 32, 100, 110, 30, 6], [146, 32, 158, 106, 28, -4], [122, 28, 122, 118, 32, 10], [136, 28, 143, 104, 28, -6], [110, 40, 54, 70, 30, 4], [150, 38, 204, 66, 30, -4], [118, 34, 78, 22, 30, 5], [140, 34, 184, 18, 30, -5], [128, 36, 128, 6, 32, 4]]) K(...a);
  if (id === 'dolce') { for (const a of [[92, 50, 74, 174, 24, 8], [164, 50, 182, 166, 24, -8], [100, 42, 82, 122, 30, 8], [158, 42, 176, 118, 30, -8], [108, 34, 104, 112, 32, 8], [124, 30, 124, 108, 32, 6], [140, 32, 146, 110, 32, -6], [150, 36, 164, 112, 30, -8]]) K(...a); for (const a of [[90, 60, 150, 20, 40, -16], [110, 34, 180, 36, 40, -12]]) K(...a); gem(180, 40, 11, '#ff6a2a'); }
  if (id === 'aria') { for (const a of [[90, 54, 66, 206, 28, 10], [166, 54, 190, 206, 28, -10], [98, 44, 80, 138, 30, 10], [158, 44, 176, 136, 30, -10], [122, 30, 88, 108, 38, 12], [134, 30, 168, 106, 38, -12], [126, 28, 112, 106, 30, 6], [130, 28, 142, 104, 28, -6]]) K(...a); x.strokeStyle = '#5a3a10'; x.lineWidth = 8; x.beginPath(); x.moveTo(78, 74); x.quadraticCurveTo(128, 50, 178, 74); x.stroke(); x.strokeStyle = '#f0cf6a'; x.lineWidth = 4.6; x.stroke(); gem(128, 62, 11, '#6ab8ff'); }
  if (id === 'grave') { for (const a of [[84, 74, 78, 120, 22, 4], [172, 74, 178, 120, 22, -4], [90, 66, 120, 34, 44, -10], [166, 66, 136, 32, 44, 10], [100, 54, 86, 84, 30, 4], [156, 54, 170, 84, 30, -4], [112, 50, 150, 26, 44, -6], [128, 50, 104, 26, 44, 6]]) K(...a); for (const a of [[84, 128, 100, 186, 24, -4], [172, 128, 156, 186, 24, 4], [98, 158, 112, 212, 26, -3], [158, 158, 144, 212, 26, 3], [114, 164, 122, 222, 26, 0], [142, 164, 134, 222, 26, 0], [128, 166, 128, 228, 28, 0], [126, 146, 94, 162, 15, 5], [130, 146, 162, 162, 15, -5]]) K(...a); x.strokeStyle = '#7a3a30'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(176, 96); x.lineTo(160, 138); x.stroke(); }
  return c;
};
LS.PCOL = P;
})();
