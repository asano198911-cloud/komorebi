/* 戦闘の前後の画面：ホーム → 地図 → クエスト一覧 → サポート → 編成 */
(() => {
const D = LS.D, U = LS.ui, S = LS.snd, V = LS.view, $ = U.$, el = U.el, sv = LS.save, d = sv.d, root = $('#scr'), f = n => n.toLocaleString(), mmss = s => `${String(s / 60 | 0).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
const M = LS.menu = { cur: null }; let busy = false, place = 'sand', quest = D.QUESTS[0];
/* ---- 小さな絵 ---- 24×24 */
const P = {
  coin: '<circle cx="12" cy="12" r="9" fill="#e8b33c" stroke="#6a4408" stroke-width="1.5"/><path d="M9 7v8a2 2 0 1 1-1.500-2M9 8l6-1.500v7a2 2 0 1 1-1.500-2" fill="none" stroke="#6a4408" stroke-width="1.600"/>', stone: '<path d="M12 2l7 6-3 13H8L5 8z" fill="#7ae4ff" stroke="#0a4a6a" stroke-width="1.400"/><path d="M12 2l-2.500 7L12 21l2.500-12z" fill="#e8fcff"/>',
  blue: '<path d="M12 2c5 6 7 9 7 13a7 7 0 0 1-14 0c0-4 4-6 7-13z" fill="#4a9cff" stroke="#0a2460" stroke-width="1.300"/><circle cx="10" cy="15" r="3" fill="#d4ecff"/>', red: '<path d="M12 2c5 6 7 9 7 13a7 7 0 0 1-14 0c0-4 4-6 7-13z" fill="#ff5a4a" stroke="#5a0a10" stroke-width="1.300"/><circle cx="10" cy="15" r="3" fill="#ffdcd0"/>',
  gift: '<path d="M4 11h16v10H4zM3 7h18v4H3zM11 7h2v14h-2zM12 7C9 1 4 3 7 7zM12 7c3-6 8-4 5 0z"/>', friend: '<path d="M8 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM1 21c0-5 3-8 7-8s7 3 7 8zM17 6a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM16 14c4-1 7 2 7 7h-6z"/>', news: '<path d="M3 9v6h4l8 5V4L7 9zM17 8c3 2 3 6 0 8z"/>', mail: '<path d="M2 5h20L12 13zM2 7v12h20V7l-10 8z"/>', film: '<path d="M3 5h18v14H3zM10 9v6l5-3z" fill-rule="evenodd"/>', navi: '<path d="M12 1a11 11 0 1 0 .1 0zM16 8l-3 6-5 2 3-6z" fill-rule="evenodd"/>', list: '<path d="M4 3h16v18H4zM7 7v2h10V7zM7 11v2h10v-2zM7 15v2h6v-2z" fill-rule="evenodd"/>', bag: '<path d="M8 7V5a4 4 0 0 1 8 0v2h4l1 14H3L4 7zM10 7h4V5a2 2 0 0 0-4 0z" fill-rule="evenodd"/>',
  flask: '<path d="M9 2h6v2l-1 1v5l6 9c1 2 0 3-2 3H6c-2 0-3-1-2-3l6-9V5L9 4z"/>', box: '<path d="M2 8l10-5 10 5v11l-10 4-10-4zM12 12l8-4M12 12v9M12 12L4 8" stroke="#123" stroke-width="1.200"/>', cup: '<path d="M4 5h12v3h3a3 3 0 0 1 0 8h-3v5H4z"/>', spot: '<path d="M12 1a8 8 0 0 1 8 8c0 6-8 14-8 14S4 15 4 9a8 8 0 0 1 8-8zm0 5a3 3 0 1 0 .1 0z" fill-rule="evenodd"/>', swap: '<path d="M7 3v4h13v4H7v4L1 9zM17 21v-4H4v-3h13v-3l6 5z"/>',
  sword: '<path d="M19 2l3 3L11 16l-3-3zM6 12l6 6-2 2-2-2-4 4-2-2 4-4-2-2z"/>', guild: '<path d="M4 2h16v11c0 5-8 9-8 9s-8-4-8-9zM12 5l-2 4H7l3 3-1 4 3-2 3 2-1-4 3-3h-3z" fill-rule="evenodd"/>', star: '<path d="M12 1l3 8h8l-6 5 2 8-7-5-7 5 2-8-6-5h8z"/>', multi: '<path d="M12 2a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM5 21c0-6 3-9 7-9s7 3 7 9zM4 6a3 3 0 1 1 0 5zM20 6a3 3 0 1 0 0 5z"/>',
  home: '<path d="M12 2l11 10h-3v9h-6v-6h-4v6H4v-9H1z"/>', team: '<path d="M4 3h7v8H4zM13 3h7v8h-7zM4 13h7v8H4zM13 13h7v8h-7z"/>', unit: '<path d="M12 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM2 22c0-6 4-9 10-9s10 3 10 9z"/>', ark: '<path d="M12 1l9 6v10l-9 6-9-6V7zM12 6l-5 3v6l5 3 5-3V9z" fill-rule="evenodd"/>', gacha: '<path d="M12 1l2.500 7.500L22 12l-7.500 2.500L12 23l-2.500-8.500L2 12l7.500-3.500z"/>', shop: '<path d="M3 3h18l2 7H1zM3 12h18v9H3zM6 14v7h4v-7z" fill-rule="evenodd"/>', map: '<path d="M1 5l7-3 8 3 7-3v17l-7 3-8-3-7 3zM8 4v13M16 6v13" stroke="#123" stroke-width="1.200"/>', back: '<path d="M14 3v5h8v8h-8v5L2 12z"/>', next: '<path d="M10 3v5H2v8h8v5l12-9z"/>',
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
M.item = k => `<svg class="it" viewBox="0 0 24 24" aria-hidden="true"><g fill="${D.ITEMS[k].c}" stroke="#1a1020" stroke-width="1.200">${{ gear: '<path d="M10 1h4l1 3 3 1 3-1 2 3-2 3v3l2 3-3 3-3-1-3 1-1 3h-3l-1-3-3-1-3 1-2-3 2-3v-3L1 7l3-3 3 1 2-1zM12 8a4 4 0 1 0 .1 0z" fill-rule="evenodd"/>', screw: '<path d="M6 2h12v5H6zM9 7h6v11l-3 5-3-5zM9 10l6 2M9 14l6 2"/>', pipe: '<path d="M3 22V9h4v13zM10 22V2h4v20zM17 22V6h4v16z"/>', reed: '<path d="M8 22V9c0-5 3-8 4-8s4 3 4 8v13zM8 14h8"/>', star: P.star }[k]}</g></svg>`;
/* ---- 部品 ---- */
const B = (c, h, fn, o = {}) => { const e = el('button', c, h); if (o.label) e.setAttribute('aria-label', o.label); e.onclick = () => { if (busy) return; S.fx(o.fx || 'ok'); fn(e); }; return e; };
const soon = (n, k) => U.modal(n, `ここは段階${k}で作ります。`, [['とじる', '', 0]]);
const SB = (c, h, n, k) => B(c + ' soon', h, () => soon(n, k), { label: n, fx: 'tap' });
const pct = { st: 0 };
function top() {
  const t = el('header', 'top', `<div class="rk"><small>RANK</small><b></b><i></i></div><div class="mo">${['coin', 'stone', 'blue', 'red'].map(k => `<span>${ic(k)}<b data-k="${k}"></b></span>`).join('')}</div><div class="st"><em>スタミナ</em><div class="bar"><i></i></div><b></b><small></small></div>`);
  t.append(B('mn', 'MENU', menu, { fx: 'tap' })); t.querySelector('.st').onclick = () => { S.fx('tap'); refill(); }; return t; }
function tick() {
  const t = root.querySelector('.top'); if (!t || root.hidden) return; const s = sv.stamina(), q = (a, v) => { const e = t.querySelector(a); if (e.textContent !== v) e.textContent = v; };
  q('.rk b', String(d.rank)); t.querySelector('.rk i').style.transform = `scaleX(${Math.min(1, d.rexp / (d.rank * D.G.rankExp))})`; for (const k of ['coin', 'stone', 'blue', 'red']) q(`[data-k=${k}]`, f(d[k])); q('.st b', `${s.n}/${s.m}`); q('.st small', s.left ? '回復まで ' + mmss(s.left) : '満タン'); t.querySelector('.st i').style.transform = `scaleX(${Math.min(1, s.n / s.m)})`; }
setInterval(tick, 500);
async function refill() { const s = sv.stamina(); if (d.stone < D.G.refill) return U.modal('スタミナ', `いま ${s.n}/${s.m}。時間がたつと回復します。<br><small>石が${D.G.refill}個あると、すぐに回復できます（いま${d.stone}個）</small>`, [['とじる', '', 0]]); if (await U.modal('スタミナ回復', `石を${D.G.refill}個使って、スタミナを${s.m}回復しますか？<br><small>いまの石 ${d.stone}個 ／ スタミナ ${s.n}</small>`, [['やめる', 'red', 0], ['回復する', '', 1]])) { if (sv.refill()) { S.fx('heal'); tick(); } } }
async function menu() {
  const b = U.skips(U.sliders(el('div'))), tg = el('button', 'wipe', 'チュートリアルをもう一度見る'); tg.onclick = () => { S.fx('ok'); sv.put({ tut: {} }); $('#veil').hidden = true; show(M.cur, { place }); }; b.append(tg, el('p', '', `<small>${sv.ok ? '進み具合は、この端末の中だけに保存されます。' : 'この端末では保存できません。閉じると進み具合が消えます。'}</small>`)); const w = el('button', 'wipe', 'はじめからやり直す'); let done = false; b.append(w);
  w.onclick = async () => { done = true; S.fx('no'); if (await U.modal('はじめからやり直す', '進み具合、お金、石、品物がすべて消えます。<br>元には戻せません。', [['やめる', '', 0], ['消す', 'red', 1]])) { sv.reset(); S.vol(); LS.game.title(); } };
  const v = await U.modal('MENU', b, [['タイトルへ', 'red', 1], ['とじる', '', 0]]); if (v && !done) LS.game.title(); }
const head = (t, s = '') => el('h2', 'hd', `<span>${t}</span>${s ? `<small>${s}</small>` : ''}`);
const foot = (...b) => { const e = el('footer', 'ft2'); e.append(...b); return e; };
const back = (to, o) => B('bt red sm', ic('back') + '戻る', () => M.go(to, o), { fx: 'no' });
const crowns = m => `<span class="cw" aria-label="王冠${(m || []).filter(Boolean).length}個">${[0, 1, 2].map(i => `<i class="${m && m[i] ? 'on' : ''}">♛</i>`).join('')}</span>`;
const pc = {}, face = (id, z) => { const k = id + z, s = pc[k] || (pc[k] = LS.portrait(id, z)), c = el('canvas'); c.width = c.height = z; c.getContext('2d').drawImage(s, 0, 0); return c; };
const eli = e => `<u class="el" style="background:${D.EL[e].c}">${D.EL[e].n}</u>`;

/* ---- ホーム ---- */
const SC = {};
SC.home = () => {
  LS.game.scene = { k: 'home', night: 0 }; const e = el('main', 'home'), id = d.home, u = D.UNITS[id], n = sv.next();
  const a = B('art', '', () => talk(), { label: u.n + 'に話しかける', fx: 'tap' }); a.append(face(id, 900)); const say = el('div', 'say'); let ti = 0; const talk = () => { const L = D.LINES[id]; say.innerHTML = `<b>${u.n}</b>${L[ti++ % L.length]}`; say.classList.remove('on'); void say.offsetWidth; say.classList.add('on'); };
  const ics = el('div', 'ics'); ics.append(SB('', ic('gift') + '<small>ログイン</small>', 'ログインボーナス', 5), SB('', ic('friend') + '<small>フレンド</small>', 'フレンド', 5), SB('', ic('news') + '<small>お知らせ</small>', 'お知らせ', 5), SB('', ic('mail') + '<small>プレゼント</small>', 'プレゼント', 5), SB('', ic('film') + '<small>動画</small>', '動画', 5),
    B('', ic('navi') + '<small>冒険ナビ</small>' + (n ? '<em>!</em>' : ''), () => n ? M.go('quests', { place: n.place }) : U.modal('冒険ナビ', '第1章はすべてクリアしました。<br>王冠集めに挑戦してみましょう。', [['とじる', '', 0]])), SB('', ic('list') + '<small>ミッション</small>', 'ミッション', 5), B('', ic('bag') + '<small>所持品</small>', () => M.go('items')));
  const ch = B('chg', ic('swap') + 'キャラ変更', () => { const o = sv.own(); if (o.length < 2) return U.modal('キャラ変更', '物語を進めて仲間が増えると、ホームのキャラを変えられます。', [['とじる', '', 0]]); d.home = o[(o.indexOf(id) + 1) % o.length]; sv.put({}); show('home'); });
  const nm = el('div', 'hnm', `<small>${u.t}</small>${u.n}`);
  const ban = B('ban', n ? `<small>${n.no}　Next STORY</small><b>${n.n}</b>` : '<small>第1章</small><b>すべてクリア！</b>', () => M.go('quests', { place: n ? n.place : 'moon' }));
  const fa = el('div', 'fac'); for (const [i, t, k] of [['flask', '錬金所', 3], ['box', '倉庫', 3], ['cup', '酒場', 5], ['spot', 'スポット', 5], ['swap', '交換所', 5]]) fa.append(SB('', `<span>${ic(i)}</span><small>${t}</small>`, t, k));
  const mid = el('div', 'mid'), l = el('div'), r = el('div'); l.append(SB('bx r', ic('sword') + 'アリーナ', 'アリーナ', 4), SB('bx g', ic('guild') + 'ギルド', 'ギルド', 5)); r.append(SB('bx p', ic('star') + 'イベント', 'イベント', 5), SB('bx b', ic('multi') + 'マルチ', 'マルチ', 5)); mid.append(l, B('wm', `<canvas width="240" height="240"></canvas><span>ワールド<br>マップ</span>${n ? '<em>!</em>' : ''}`, () => M.go('map'), { label: 'ワールドマップ' }), r);
  e.append(a, ics, nm, ch, say, ban, fa, mid); const x = mid.querySelector('.wm canvas').getContext('2d'); x.drawImage(world(), 40, 200, 640, 640, 0, 0, 240, 240);
  return [top(), e, tabs('home')];
};
const tabs = on => { const t = el('nav', 'tabs'); for (const [k, n, i, g] of [['home', 'ホーム', 'home'], ['party', '編成', 'team'], ['unit', 'ユニット', 'unit', 3], ['ark', 'アーク', 'ark', 3], ['gacha', 'ガチャ', 'gacha', 5], ['shop', 'ショップ', 'shop', 5]]) { const h = ic(i) + `<small>${n}</small>`, b = g ? SB('', h, n, g) : B('', h, () => on !== k && M.go(k, { tab: 1 })); if (on === k) { b.classList.add('on'); b.setAttribute('aria-current', 'page'); } t.append(b); } return t; };

/* ---- ワールドマップ ---- 大陸をコードで描く（1回だけ） */
let wcv; function world() {
  if (wcv) return wcv; const W = 720, H = 900, c = wcv = el('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H), o = im.data, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mx = (a, b, t) => a + (b - a) * t;
  const rn = (i, j) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; }, no = (a, b) => { const i = Math.floor(a), j = Math.floor(b), s = t => t * t * (3 - 2 * t), u = s(a - i), v = s(b - j); return mx(mx(rn(i, j), rn(i + 1, j), u), mx(rn(i, j + 1), rn(i + 1, j + 1), u), v); }, fb = (a, b, n) => { let s = 0, m = .5; for (let k = 0; k < n; k++) { s += no(a, b) * m; a = a * 2.03 + 7; b = b * 2.03 + 3; m *= .5; } return s; };
  const h = new Float32Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const u = i / W, v = j / H, q = Math.hypot((u - .5) / .47, (v - .46) / .45), g = Math.hypot((u - .2) / .16, (v - .9) / .07); h[j * W + i] = fb(u * 5 + 3, v * 6 + 1, 5) * 1.15 + .42 - Math.pow(q, 2.4) * .72 + Math.max(0, .5 - g * .5) * .7 - .46; }
  const C = { sand: [[226, 160, 84], [176, 104, 50]], moon: [[112, 122, 190], [58, 62, 124]], wood: [[92, 156, 74], [40, 92, 56]], snow: [[236, 242, 252], [150, 170, 206]] };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i, a = h[k], u = i / W * 100, v = j / H * 100; let r, g, b;
    if (a > 0) { let t = 0, R = 0, G = 0, Bl = 0; const w = fb(u * .14, v * .14, 3) * 16 - 7, hi = cl(a * 2.1); for (const p of D.PLACES) { const z = 1 / Math.pow(Math.hypot(u - p.x + w, (v - p.y) * 1.2 + w) + 2, 5), q = C[p.id]; t += z; R += mx(q[0][0], q[1][0], hi) * z; G += mx(q[0][1], q[1][1], hi) * z; Bl += mx(q[0][2], q[1][2], hi) * z; }
      const L = (h[k] - (h[k + 3 + W * 3] ?? h[k])) * 15, s = cl(.92 + L, .38, 1.55), e = a < .018 ? 1.25 : 1; r = R / t * s * e; g = G / t * s * e; b = Bl / t * s * e; if (a > .5) { const m = cl((a - .5) * 6) * .7; r = mx(r, 245 * s, m); g = mx(g, 248 * s, m); b = mx(b, 255 * s, m); } }
    else { const up = h[k - W * 9] ?? -1, n = no(u * .5, v * 1.9), q = cl(-a * 2.6); r = mx(44, 10, q) + n * 12; g = mx(132, 36, q) + n * 18; b = mx(176, 88, q) + n * 22; if (a > -.02) { r += 60; g += 60; b += 50; } if (up > 0) { const z = .45 + n * .2; r = 110 * z; g = 78 * z; b = 62 * z; } }
    o[k * 4] = r; o[k * 4 + 1] = g; o[k * 4 + 2] = b; o[k * 4 + 3] = 255; }
  x.putImageData(im, 0, 0);
  for (let i = 0; i < 60; i++) { const u = rn(i, 1) * W, v = rn(i, 2) * H, r = 26 + rn(i, 3) * 60, e = Math.hypot(u / W - .5, v / H - .46); if (e < .42) continue; const g = x.createRadialGradient(u, v, 0, u, v, r); g.addColorStop(0, '#fff6'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.save(); x.translate(0, v * .5); x.scale(1, .5); x.beginPath(); x.arc(u, v, r, 0, 7); x.fill(); x.restore(); }
  return c; }
SC.map = () => {
  const e = el('main', 'map'), w = el('div', 'mp'), n = sv.next(), at = D.PLACES.find(p => p.id === (n ? n.place : 'moon')); const c = el('canvas'); c.width = 720; c.height = 900; c.getContext('2d').drawImage(world(), 0, 0); w.append(c);
  const isOpen = p => !p.soon && sv.open(D.QUESTS.find(q => q.place === p.id).id);
  D.PLACES.slice(1).forEach((p, i) => { const a = D.PLACES[i], on = isOpen(p), L = Math.hypot(p.x - a.x, p.y - a.y), K = Math.round(L / 2.6); for (let k = 2; k < K - 1; k++) { const t = k / K, s = el('i', 'dt' + (on ? ' on' : '')); s.style.left = a.x + (p.x - a.x) * t + Math.sin(t * 3.14) * (i % 2 ? -5 : 5) + '%'; s.style.top = a.y + (p.y - a.y) * t + Math.sin(t * 6.28) * 2 + '%'; s.style.animationDelay = -t * 1.6 + 's'; w.append(s); } });
  for (const p of D.PLACES) { const qs = D.QUESTS.filter(q => q.place === p.id), op = isOpen(p), done = qs.length && qs.every(q => sv.cleared(q.id)), nx = n && n.place === p.id, b = B('orb ' + p.id + (op ? '' : ' lock'), `<span class="gl"></span><b>${p.n}</b><small>${op ? `${qs.filter(q => sv.cleared(q.id)).length}/${qs.length}` : p.soon ? '準備中' : '未開放'}</small>${done ? '<em class="c">CLEAR</em>' : op && !qs.some(q => sv.cleared(q.id)) ? '<em class="n">NEW</em>' : ''}${nx ? '<i>Next STORY</i>' : ''}`, () => { if (op) return M.go('quests', { place: p.id }); U.modal(p.n, p.soon ? 'この先の物語は、段階5で作ります。' : `「${D.PLACES[0].n}」をすべてクリアすると行けます。`, [['とじる', '', 0]]); }); b.style.left = p.x + '%'; b.style.top = p.y + '%'; w.append(b); }
  e.append(w); const go = p => e.scrollTo({ left: w.offsetWidth * p.x / 100 - e.clientWidth / 2, top: w.offsetHeight * p.y / 100 - e.clientHeight / 2 }); M.after = () => go(at);
  /* マウスでも、つかんで動かせる */ let m = null; e.onpointerdown = v => { if (v.pointerType === 'mouse') m = [v.clientX + e.scrollLeft, v.clientY + e.scrollTop]; }; e.onpointermove = v => { if (m && v.buttons) { e.scrollLeft = m[0] - v.clientX; e.scrollTop = m[1] - v.clientY; } else m = null; };
  const loc = async () => { const b = el('div', 'loc'); let pick = null; for (const p of D.PLACES) { const x = el('button', 'bt', p.n); x.disabled = !isOpen(p); x.onclick = () => { S.fx('ok'); $('#veil').hidden = true; M.go('quests', { place: p.id }); }; b.append(x); } U.modal('ロケーション', b, [['とじる', 'red', 0]]); };
  const t = el('nav', 'tabs five'); t.append(B('', ic('home') + '<small>ホーム</small>', () => M.go('home')), B('', ic('next') + '<small>最新クエスト</small>', () => M.go('quests', { place: at.id })), SB('', ic('map') + '<small>マップ切替</small>', 'マップ切替', 5), B('', ic('spot') + '<small>ロケーション</small>', loc), SB('', ic('star') + '<small>イベント</small>', 'イベント', 5));
  const h = head('ワールドマップ'); h.classList.add('ov'); const wrap = el('div', 'mw'); wrap.append(e, h); return [top(), wrap, t];
};

/* ---- クエスト一覧 ---- */
SC.quests = o => {
  if (o.place) place = o.place; const p = D.PLACES.find(a => a.id === place), qs = D.QUESTS.filter(q => q.place === place), nx = sv.next(); LS.game.scene = { k: 'quest', night: p.night };
  const e = el('main', 'ql'), sc = el('div', 'vw', `<small>${p.sub}</small><b>${p.n}</b>`), L = el('div', 'ls');
  for (const q of qs) { const op = sv.open(q.id), t = D.TERRAIN[q.ter], r = d.q[q.id], b = B('qc' + (op ? '' : ' lock'), `<span class="no">${q.no}</span><b class="qn">${op ? q.n : '？？？'}</b>${sv.full(q.id) ? '<em class="c">COMPLETE</em>' : r ? '<em class="c">CLEAR</em>' : op ? '<em class="n">NEW</em>' : ''}<p>${op ? q.d.replace('\n', '<br>') : 'ひとつ前のクエストをクリアすると開きます。'}</p><div class="qi"><span>推奨Lv <b>${q.lv}</b></span><span class="tr">${t ? '地形：' + t.n : '地形：なし'}</span><span>スタミナ <b>${q.st}</b></span>${crowns(r?.m)}</div>`, () => { if (!op) return; quest = q; M.go(sv.supOK() ? 'support' : 'party'); }, { fx: op ? 'ok' : 'no' }); if (!op) b.setAttribute('aria-disabled', 'true'); if (nx === q) b.classList.add('nx'); L.append(b); if (r) { const w = el('div', 'qx'); w.append(B('bt', '物語を読む', () => LS.game.read(q), { fx: 'tap' })); if (q.st) { const k = B('bt gold', '戦闘スキップ', () => lap(q)); if (!sv.full(q.id)) k.classList.add('soon'); w.append(k); } L.append(w); } }
  e.append(sc, L); return [top(), e, foot(back('map'), B('bt sm', ic('home') + 'ホーム', () => M.go('home')))];
};

/* ---- 周回スキップ ---- 王冠が3つそろったクエストは、戦わずに報酬をもらえる */
async function lap(q) {
  if (!sv.full(q.id)) return U.modal('戦闘スキップ', '王冠を3つそろえると、戦わずに報酬だけを受け取れます。', [['とじる', '', 0]]);
  const s = sv.stamina(), mx = Math.min(10, s.n / q.st | 0); if (!mx) return refill();
  const n = await U.modal('戦闘スキップ', `「${q.n}」を戦わずにクリアします。<br><small>1回のスタミナ ${q.st} ／ いま ${s.n}</small>`, [['やめる', 'red', 0], ['1回', '', 1], ...(mx > 1 ? [[`${mx}回`, 'gold', mx]] : [])]); if (!n || !sv.pay(q.st * n)) return;
  const T = { coin: 0, exp: 0, blue: 0, red: 0 }, box = {}, a0 = sv.own().map(i => [i, sv.lv(i)]), learn = []; let up = 0; for (let i = 0; i < n; i++) { const r = sv.win(q, { time: d.q[q.id].best, did: () => true }); for (const k in T) T[k] += r[k]; for (const [k, v] of r.box) box[k] = (box[k] || 0) + v; up += r.up; learn.push(...r.learn); }
  S.fx('full'); show('quests', {}); const lv = a0.filter(([i, l]) => sv.lv(i) > l).map(([i, l]) => `${D.UNITS[i].n} Lv ${l} → ${sv.lv(i)}`);
  U.modal(`${n}回クリア`, `<div class="lap"><p><span>お金</span><b>+${f(T.coin)}</b></p><p><span>EXP</span><b>+${f(T.exp)}</b></p><p><span>青い魂</span><b>+${T.blue}</b></p>${T.red ? `<p><span>赤い魂</span><b>+${T.red}</b></p>` : ''}${Object.entries(box).map(([k, v]) => `<p><span>${D.ITEMS[k].n}</span><b>×${v}</b></p>`).join('')}</div>${[...lv, ...learn, ...(up ? ['ランクアップ！ RANK ' + d.rank] : [])].map(t => `<small class="lu">${t}</small>`).join('')}`, [['とじる', '', 0]]); }

/* ---- サポート選択 ---- */
const supLv = s => Math.max(...sv.party().map(sv.lv)) + s.plus;
SC.support = () => {
  const e = el('main', 'pl'), L = el('div', 'ls'); const pick = id => { sv.put({ sup: id }); M.go('party'); };
  for (const s of D.SUPPORTS) { const u = D.UNITS[s.u], sl = supLv(s), b = B('spc' + (d.sup === s.id ? ' on' : ''), `<span class="ph"></span><div><b>${u.n}</b>${eli(u.el)}<span class="lv">Lv ${sl}</span><p>「${s.msg}」</p><small>${s.n}　最終プレイ ${s.ago}</small></div><em>HP ${f(D.stat(s.u, sl, s.mul).hp)}<br>${u.healer ? '回復役' : u.hp > 2e4 ? '守り役' : '攻め役'}</em>`, () => pick(s.id)); b.querySelector('.ph').append(face(s.u, 176)); L.append(b); }
  L.append(B('bt no' + (d.sup ? '' : ' on'), 'サポートを使用しない', () => pick('')), el('p', 'nt', 'サポートは、ゲームの中で作った架空の仲間です。')); e.append(head('サポート選択', quest.no + ' ' + quest.n), L); return [top(), e, foot(back('quests'))];
};

/* ---- 編成 ---- */
SC.party = o => {
  const tab = !!o.tab, e = el('main', 'pt'), tb = el('div', 'ptb'), P = sv.party(), s = sv.supOK() && D.SUPPORTS.find(a => a.id === d.sup), q = quest, t = D.TERRAIN[q.ter]; d.parties.forEach((_, i) => { const b = B(i === d.pi ? 'on' : '', '編成' + (i + 1), () => { sv.put({ pi: i }); show('party', o); }, { fx: 'tap' }); tb.append(b); });
  const row = el('div', 'cds'), card = (id, sp, i) => { const u = D.UNITS[id], gst = sp === 'g', lv = gst ? Math.max(...P.map(sv.lv)) + 2 : sp ? supLv(sp) : sv.lv(id), st = D.stat(id, lv, sp && !gst ? sp.mul : 1), xp = sp ? null : D.lvOf(d.uexp[id] || 0), b = B('pc', `<span class="ph"></span>${sp ? `<i class="sup">${gst ? 'GUEST' : 'SUPPORT'}</i>` : i ? '' : '<i class="sup ld">リーダー</i>'}<b>${u.n}</b><span class="lv">${eli(u.el)}Lv ${lv}</span>${xp ? `<div class="xp" title="次のレベルまで"><i style="transform:scaleX(${xp.e / xp.n})"></i></div>` : ''}<div class="hm"><span>HP</span><b>${f(st.hp)}</b><span>MP</span><b>${f(st.mp)}</b></div><div class="ak">アーク<br>（段階3）</div>`, () => gst ? U.modal(u.n, '物語で、この戦いだけ手を貸してくれます。', [['とじる', '', 0]]) : sp ? (tab ? soonSup() : M.go('support')) : choose(i), { label: u.n + (sp ? '（サポート）' : 'を入れかえる') }); b.style.setProperty('--e', D.EL[u.el].c); b.querySelector('.ph').append(face(id, 260)); return b; };
  const soonSup = () => U.modal('サポート', 'サポートは、クエストへ出発するときに選べます。', [['とじる', '', 0]]);
  for (let i = 0; i < 3; i++) row.append(P[i] ? card(P[i], null, i) : B('pc em', '<span>＋</span>', () => choose(i), { label: '仲間を入れる' })); const gs = !tab && !sv.supOK() && q.guest; row.append(gs ? card(gs, 'g', 3) : !sv.supOK() ? B('pc em', '<span>🔒</span><small>サポート</small>', () => U.modal('サポート', `「${D.QUESTS.find(a => a.id === D.SUPAT).n}」をクリアすると、サポートに助けてもらえます。`, [['とじる', '', 0]]), { label: 'サポート（まだ使えない）', fx: 'no' }) : s ? card(s.u, s, 3) : B('pc em', '<span>−</span><small>サポート<br>なし</small>', () => tab ? soonSup() : M.go('support'), { label: 'サポートを選ぶ' }));
  const choose = async i => { const b = el('div', 'chs'); b.append(el('p', '', 'だれを入れますか？')); let close; for (const id of sv.own()) { const u = D.UNITS[id], at = P.indexOf(id), x = el('button', at === i ? 'on' : '', `<b>${u.n}</b><small>Lv ${sv.lv(id)}　${at === i ? '編成中' : at >= 0 ? (i < P.length ? '入れかえ' : '編成ずみ') : '入れる'}</small>`); x.prepend(face(id, 176)); x.onclick = () => { if (at >= 0 && i >= P.length) return S.fx('no'); if (at >= 0) { [P[i], P[at]] = [P[at], P[i]]; } else P[i < P.length ? i : P.length] = id; S.fx('swap'); close(); }; b.append(x); } if (P.length > 1 && i < P.length) { const x = el('button', 'bt red', '外す'); x.onclick = () => { P.splice(i, 1); S.fx('no'); close(); }; b.append(x); } close = () => { $('#veil').hidden = true; sv.put({}); show('party', o); }; U.modal('仲間の入れかえ', b, [['とじる', '', 0]]); };
  e.append(head('編成', tab ? '' : q.no + ' ' + q.n), tb, row, SB('bt sm eq', 'スキル・装備変更', 'スキル・装備変更', 3)); if (!tab) { const im = [...P.map(id => D.UNITS[id]), ...(s ? [D.UNITS[s.u]] : [])].filter(u => q.ter && u.resist === q.ter); e.append(el('div', 'inf', `<div><span>推奨Lv</span><b>${q.lv}</b></div><div><span>地形</span><b>${t ? `${t.n}　${t.d}` : 'なし'}</b></div>${t ? `<div><span>無効にできる仲間</span><b>${im.map(u => u.n).join('・') || 'いない'}</b></div>` : ''}<div><span>敵の弱点</span><b>${[...new Set((q.boss ? [q.boss] : q.waves.flat()).flatMap(k => D.FOES[k].weak))].map(eli).join('')}</b></div><h4>ミッション</h4>${q.mis.map((k, i) => `<p class="${d.q[q.id]?.m[i] ? 'on' : ''}"><i>♛</i>${D.mis(k)}</p>`).join('')}`)); }
  return tab ? [top(), e, tabs('party')] : [top(), e, foot(back(sv.supOK() ? 'support' : 'quests'), B('bt gold go', `出発する<small>スタミナ ${q.st}</small>`, () => M.sortie(), { fx: 'start' }))];
};

/* ---- 所持品 ---- */
SC.items = () => { const e = el('main', 'pl'), g = el('div', 'its'), l = Object.keys(D.ITEMS).filter(k => d.items[k]); for (const k of l) g.append(el('div', '', `${M.item(k)}<small>${D.ITEMS[k].n}</small><b>×${d.items[k]}</b>`)); if (!l.length) g.append(el('p', 'nt', 'まだ何も持っていません。<br>クエストをクリアすると手に入ります。')); e.append(head('所持品'), g, el('p', 'nt', '集めた品物は、段階3の育成で使えるようになります。')); return [top(), e, foot(back('home'))]; };

/* ---- 画面の切りかえ ---- */
function show(k, o = {}) { M.cur = k; M.after = null; if (k === 'map') LS.game.scene = null; else if (!['home', 'quests'].includes(k)) LS.game.scene = null; const l = SC[k](o); root.className = 's-' + k; root.replaceChildren(...l); root.hidden = false; tick(); M.after?.(); LS.tut.menu(k, o); }
M.go = async (k, o = {}) => { if (busy) return; busy = true; try { const far = root.hidden; LS.tut.stop(); await U.fade(true, far ? 350 : 130); if (far) { U.load(1); await U.sleep(380); } LS.game.quit(); if (LS.game.mode !== 'menu') LS.game.mode = 'menu'; S.bgm('home'); show(k, o); U.load(0); await U.fade(false, far ? 350 : 130); } finally { busy = false; } };
/* 出発。スタミナを払って戦闘へ。物語は、まだクリアしていないクエストへ編成から出るときだけ */
M.sortie = async () => { const q = D.QUESTS.find(a => a.id === (M.cur === 'party' && !root.hidden ? quest.id : LS.game.q)); const again = root.hidden; if (busy) return; LS.tut.stop(); if (!sv.pay(q.st)) { if (root.hidden) { await M.go('party'); } return refill(); } quest = q; LS.game.q = q.id; LS.game.paid = q.st; busy = true; try { await LS.game.start(!again && !sv.cleared(q.id)); } finally { busy = false; } };
M.show = show;
})();
