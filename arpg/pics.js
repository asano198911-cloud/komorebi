/* 持ち主の絵を読みこんで、ゲームの各所で使えるようにする。読めない絵があれば、プログラムで描いた前の絵を使う */
(() => {
const D = LS.D, P = LS.pic = {}, S = Math.sin, PI = Math.PI;
let done = 0; LS.picsReady = Promise.race([new Promise(r => setTimeout(r, 15000)), Promise.all(LS.PFILES.map(n => new Promise(r => { const i = new Image(); const ok = () => { LS.picsOn?.(++done / LS.PFILES.length); r(); }; i.onload = () => { P[n] = i; ok(); }; i.onerror = ok; i.src = 'img/' + n + '.webp'; })))]);
/* 顔。小さく出すときは、顔のまわりだけを大きく見せる。mood: smile / angry / troubled */
const old = LS.portrait, cut = { solfe: [.12, .04], dolce: [.13, .0], aria: [.13, .1], grave: [.12, .1] };
LS.portrait = (id, z = 256, mood) => { const i = P[id + '-face' + (mood ? '-' + mood : '')] || P[id + '-face']; if (!i) return old(id, z); const c = document.createElement('canvas'); c.width = c.height = z; const x = c.getContext('2d'), q = z <= 200 ? .74 : 1, [a, b] = z <= 200 ? cut[id] : [0, 0]; x.imageSmoothingQuality = 'high'; x.drawImage(i, a * i.width, b * i.height, q * i.width, q * i.height, 0, 0, z, z); return c; };
/* 立ち絵。なければ null */
LS.full = id => { const i = P[id + '-full']; if (!i) return null; const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.className = 'full'; c.getContext('2d').drawImage(i, 0, 0); return c; };
/* 技ボタンの絵の名前 */
LS.skPic = (id, k) => P[`sk-${id}-${k === 'ult' ? k : D.UNITS[id].sk.indexOf(k) + 1}`];
/* ---- 戦闘の駒 ---- 1ポーズ1枚なので、上下・かたむき・のびちぢみ・左右反転で動きを付ける。[ポーズ, 上げる, かたむき, 横, 縦, 反転] */
const run = i => { const t = i / 6 * PI * 2; return ['run', 3 + 3.4 * S(t), .05 + .06 * S(t + 1), 1 + .02 * S(t), 1 - .03 * S(t)]; }, idle = i => { const t = i / 4 * PI * 2; return ['idle', 0, 0, 1 - .008 * S(t), 1 + .016 * S(t)]; };
/* 構えから技へ。a=ため, b=当たり */
const hitTo = (a, b, L = 0) => [[a, 0, -.05, 1, 1], [a, 1 + L, -.1, .98, 1.03], [b, 0, .08, 1.07, .96], [b, 0, .04, 1.03, .98], [b, 0, 0, 1, 1]], still = (...l) => l.map(n => [n, 0, 0, 1, 1]);
const BASE = { idle: [0, 1, 2, 3].map(idle), run: [0, 1, 2, 3, 4, 5].map(run), atkA: hitTo('up', 'atk'), atkB: hitTo('atk', 'cleave'), atkC: hitTo('idle', 'thrust'), atkD: [['up', 2, -.1, 1, 1.02], ['up', 7, -.16, .97, 1.05], ['atk', 0, .1, 1.1, .92], ['atk', 0, .05, 1.05, .96], ['atk', 0, 0, 1, 1]],
  skill: [['up', 1, -.06, 1, 1.02], ['up', 4, -.12, .98, 1.04], ['atk', 0, .1, 1.1, .94], ['atk', 0, .03, 1.03, .98]], spin: [['atk', 3, .05, 1, 1], ['up', 5, 0, .6, 1], ['thrust', 4, -.05, 1, 1, 1], ['up', 5, 0, .6, 1, 1]], cast: [['cleave', 1, 0, 1, 1], ['cleave', 2.4, 0, .99, 1.02]], hit: [['hit', 0, -.03, 1, 1]], ko: still('ko'), jump: [['up', 0, -.08, .97, 1.05]], win: [['win', 0, 0, 1.02, .97], ['win', 5, 0, .98, 1.04], ['win', 0, 0, 1, 1]] };
/* キャラごとの違い（宙返り、浮遊詠唱、防御、振り下ろし） */
const MV = { solfe: BASE,
  dolce: { ...BASE, atkB: hitTo('atk', 'thrust'), atkC: hitTo('thrust', 'atk'), atkD: [['up', 4, 0, 1, 1], ['flip', 12, 0, 1, 1], ['atk', 0, .1, 1.1, .92], ['atk', 0, .05, 1.05, .96], ['atk', 0, 0, 1, 1]], skill: [['up', 3, 0, 1, 1], ['flip', 10, 0, 1, 1], ['atk', 0, .1, 1.1, .94], ['atk', 0, .03, 1.03, .98]], spin: [['atk', 2, .05, 1, 1], ['flip', 9, 0, 1, 1], ['thrust', 3, 0, 1, 1, 1], ['flip', 9, 0, 1, 1, 1]], cast: [['thrust', 0, 0, 1, 1], ['thrust', 0, 0, .99, 1.02]] },
  aria: { ...BASE, spin: still('up', 'guard', 'atk', 'guard'), atkB: hitTo('guard', 'atk'), atkC: hitTo('guard', 'float', 2), cast: [['float', 4, 0, 1, 1], ['float', 6, 0, .99, 1.01]] },
  grave: { ...BASE, atkB: hitTo('atk', 'slam'), atkD: [['up', 1, -.05, 1, 1.02], ['up', 5, -.1, .98, 1.04], ['slam', 1, .06, 1.06, .96], ['atk', 0, .05, 1.05, .96], ['atk', 0, 0, 1, 1]], skill: [['up', 1, -.05, 1, 1.02], ['up', 3, -.08, .98, 1.03], ['slam', 0, .05, 1.05, .96], ['slam', 0, 0, 1, 1]], cast: [['up', 0, 0, 1, 1], ['up', 1, 0, .99, 1.02]] } };
/* コマの多い絵（img/<キャラ>-move.webp）があるときの動き。1段め a11→a12→a13 … 4段め a41→a42→（1段めの当たり）→a43。数字の絵は move-map.js */
const cut3 = n => [[`a${n}1`, 0, 0, 1, 1], [`a${n}1`, 0, -.05, .98, 1.02], [`a${n}2`, 0, .03, 1.07, .97], [`a${n}2`, 0, .01, 1.02, .99], [`a${n}3`, 0, 0, 1, 1]];
const MORE = { atkA: cut3(1), atkB: cut3(2), atkC: cut3(3), atkD: [['a41', 2, -.06, 1, 1.02], ['a42', 9, -.1, .97, 1.06], ['a12', 1, .06, 1.13, .93], ['a43', 0, .05, 1.08, .94], ['a43', 0, 0, 1, 1]], skill: [['ready', 0, -.04, .99, 1.02], ['ready', 1, -.08, .97, 1.04], ['a12', 0, .05, 1.1, .95], ['a13', 0, .02, 1.03, .98]], jump: [['a41', 0, -.08, .97, 1.05]], spin: [['a13', 3, .05, 1, 1], ['a42', 5, 0, .7, 1], ['a32', 4, -.05, 1, 1, 1], ['a42', 5, 0, .7, 1, 1]], hit: still('hurt'), ko: still('down'), win: [['win', 5, 0, .98, 1.04], ['win', 0, 0, 1.02, .97], ['stand', 0, 0, 1, 1]], guard: still('guard'), weak: [0, 1, 2, 3].map(i => ['weak', 0, 0, 1 - .006 * S(i * PI / 2), 1 + .014 * S(i * PI / 2)]) };
/* 特技ごとの4コマ（ため→出る→当たり→もどる）。どのコマを出すかは view.js の skillCel */
const m4 = (n, ...l) => l.map((f, i) => [`s${n}${i + 1}`, ...f]), Z = [0, 0, 1, 1]; Object.assign(MORE, { sk1: m4(1, [0, -.04, 1.03, .95], [2, .05, 1.06, .97], [0, .03, 1.1, .96], Z), sk2: m4(2, [0, -.03, 1.02, .97], [0, .03, 1.05, .98], [0, .05, 1.07, .97], [0, .02, 1.03, .99]), sk3: m4(3, [0, -.03, 1, 1.02], [0, 0, .98, 1.05], [0, .03, 1.08, .95], Z) });
const MOB = { crawler: { idle: i => ['idle', .8 * (1 + S(i * PI / 2)), .02 * S(i * PI / 2 + 1), 1, 1], atk: i => i < 1 ? ['idle', 0, -.1, 1, 1] : ['atk', i === 1 ? 4 : 0, i < 3 ? .1 : .03, i === 2 ? 1.06 : 1, 1] }, metro: { idle: i => ['idle', 0, .05 * S(i * PI / 2), 1, 1], atk: i => i < 1 ? ['idle', 0, -.14, 1, 1] : ['atk', 0, .14 - i * .03, 1, 1] } };
/* 超必殺技の8コマ（img/<キャラ>-ult.webp）。名前は <キャラ>U1〜U8 */ const put8 = map => { for (const id in D.UNITS) { const m = LS.MMAP?.[id + '-ult']; if (m && P[id + '-ult']) for (let i = 1; i < 9; i++) { const [x, y, w, h, ax, ay, k] = m['u' + i]; map[id + 'U' + i] = { pic: id + '-ult', x, y, w, h, ax, ay, k, dy: 0, rot: 0, sx: 1, sy: 1 }; } } };
const build = LS.buildSprites;
LS.buildSprites = () => {
  const img = P.battle; if (!img) return build(); const M = LS.PMAP, map = {}, more = {}; for (const id in LS.MMAP || {}) if (P[id + '-move']) more[id] = LS.MMAP[id]; const N = LS.ANIM = { idle: 4, run: 6, atkA: 5, atkB: 5, atkC: 5, atkD: 5, skill: 4, spin: 4, cast: 2, hit: 1, ko: 1, jump: 1, win: 3 };
  const add = (n, c, m = []) => { const [id, q] = c.split(':'), e = more[id]?.[q], [x, y, w, h, ax, ay, k] = e || M[c]; map[n] = { pic: e && id + '-move', x, y, w, h, ax, ay, k, dy: (m[1] || 0) / k, rot: m[2] || 0, sx: m[3] || 1, sy: m[4] || 1, fl: m[5] }; };
  for (const id in D.UNITS) for (const a in N) for (let i = 0; i < N[a]; i++) add(id + a + i, id + ':' + MV[id][a][i][0], MV[id][a][i]);
  /* コマの多い絵がある人は、ある分だけ入れかえる */ for (const id in more) for (const a in MORE) if (MORE[a].every(f => more[id][f[0]] || M[id + ':' + f[0]])) MORE[a].forEach((f, i) => add(id + a + i, id + ':' + f[0], f));
  for (const f in MOB) { for (const a of ['idle', 'atk']) for (let i = 0; i < 4; i++) { const m = MOB[f][a](i); add(f + a + i, f + ':' + m[0], m); } add(f + 'ko0', f + ':ko'); }
  for (const [n, c] of [['boss', 'boss'], ['bossm', 'bossm'], ['hand', 'hand'], ['fist', 'hand'], ['timp', 'timp'], ['timpm', 'timp'], ['mallet', 'mallet']]) add(n, c);
  /* あとから届いた1枚絵の敵。img/foe-<名前>.webp があれば、色ちがいの代わりに使う */ for (const id in D.FOES) { const f = D.FOES[id], i = P['foe-' + id]; if (!i || !f.art) continue; map['foe-' + id] = { x: 0, y: 0, w: i.width, h: i.height, ax: i.width / 2, ay: i.height * (f.art.eye ? .44 : .52), k: (f.art.eye ? 268 : 250) / i.height, dy: 0, rot: 0, sx: 1, sy: 1, pic: 'foe-' + id, core: f.art.eye ? [57, 12, -8] : [0, 0, 0] }; f.art = { ...f.art, b: 'foe-' + id, m: 'foe-' + id, tint: undefined, mad: 1 }; }
  if (P['organon-fist']) { const i = P['organon-fist']; map.fist = { x: 0, y: 0, w: i.width, h: i.height, ax: i.width * .52, ay: i.height * .46, k: 124 / i.height, dy: 0, rot: 0, sx: 1, sy: 1, pic: 'organon-fist' }; }
  /* 光る所の位置（胸の石、両目） */ for (const n of ['boss', 'bossm']) map[n].core = [57, 12, -8]; for (const n of ['timp', 'timpm']) map[n].core = [0, 0, 0]; /* 必殺技の4コマ。別の画像なので ult の印を付ける */ const U = P.ult && LS.UMAP; if (U) for (const c in U) { const [x, y, w, h, ax, ay, k] = U[c]; map[c.replace(':', 'ult')] = { x, y, w, h, ax, ay, k, dy: 0, rot: 0, sx: 1, sy: 1, ult: 1 }; } put8(map); return { cv: img, map, soft: 1, ult: U && P.ult };
};
})();
