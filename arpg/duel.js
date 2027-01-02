/* アリーナの計算：4対4、90秒。battle.js の戦いを、両方の側に使う。絵と音には触らない */
(() => {
const D = LS.D, R = D.R, DT = 1 / 60;
/* ---- 数値 ---- すべて ※推定 */
const A = D.ARENA = {
  sec: 90, hp: 130, heal: .6, take: .9, ring: .1, ult: .15,   // 制限時間、HPの倍率（レベルの差は半分にちぢめる）、回復の倍率、前列の受けるダメージ、中列の特技の速さ、後列の超必の開始量
  ultMul: 130, ultGain: .4, ultHits: 14, ultArea: 3.6, cut: 2.5, flinch: 1.1,   // 超必殺技の合計倍率、たまる速さ、回数、広さ、演出の秒、ひるみにくくなる秒
  weak: { ice: 'fire', bolt: 'ice', light: 'bolt', fire: 'light' },   // 左の属性は、右の属性に弱い
  open: 's4', day: 10, star: 5, win: 1, auto: 1.2,   // 開くクエスト、1日に報酬が出る勝ちの数、星1つの石、防衛の勝ちの石、オートのおまけ
  ROW: [['前列', '受けるダメージ −10%'], ['中列', '特技のたまる速さ +10%'], ['後列', '超必殺技の開始量 +15%']],
  STAR: ['相手のライフを半分にする', '相手のライフをすべて奪う', '終了時のライフが相手以上'],
  /* 対戦相手。コンピューターが動かす架空の人。f: [キャラ, マス, アーク] マスは 0〜11（前列の左から） */
  FOES: [
    { id: 'a1', n: 'ハヤト', msg: '速さなら負けないよ！', lv: 7, f: [['dolce', 1, 'box'], ['dolce', 2, 'box'], ['solfe', 5, 'flute'], ['aria', 10, 'bell']] },
    { id: 'a2', n: 'ツムギ', msg: '守りを固めてお待ちしています', lv: 11, f: [['grave', 1, 'drum'], ['grave', 2, 'drum'], ['aria', 9, 'string'], ['solfe', 6, 'organ']] },
    { id: 'a3', n: 'ゲンジ', msg: '雷の三重奏、受けてみよ', lv: 15, f: [['solfe', 0, 'organ'], ['solfe', 3, 'organ'], ['solfe', 5, 'drum'], ['aria', 10, 'string']] },
    { id: 'a4', n: 'ルイ', msg: '星の歌が、きみを包む', lv: 19, f: [['grave', 1, 'drum'], ['aria', 2, 'bell'], ['aria', 11, 'string'], ['dolce', 6, 'organ']] },
    { id: 'a5', n: 'カグラ', msg: '頂上の景色、見せてあげる', lv: 26, f: [['grave', 1, 'fork'], ['solfe', 2, 'baton'], ['dolce', 7, 'baton'], ['aria', 9, 'harp']] },
  ],
  coin: l => 200 + l * 60,
  team: o => o.f.map(([id, cell, ark]) => { const k = LS.grow.plain(id, o.lv); return { id, lv: o.lv, cell, ...k, mod: LS.grow.arkSt(ark, 5) }; }),
};
/* 同じ数から始めれば、同じ目が出るサイコロ */
const dice = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
class Duel extends LS.Battle {
  /* mine: 自分の4人, foe: 相手の4人, def: 自分が守る側か, log: リプレイの記録 */
  constructor(c, rng) { super({ auto: c.auto, stage: { party: [], c, mis: [], n: 'アリーナ', lv: 1 } }); this.rng = rng; }
  open(S) {
    const c = S.c; this.duel = 1; this.c = c; this.def = !!c.def; this.replay = c.log || null; this.log = []; this.n = 0; this.ri = 0; this.onlyAuto = !!c.auto; this.half = false; this.st0 = '';
    const all = [...c.mine, ...c.foe], mid = all.reduce((a, p) => a + p.lv, 0) / all.length;
    const make = (l, f) => l.map((p, i) => { const row = p.cell / 4 | 0, lane = p.cell % 4, u = this.unit(p, i, -f * (2.2 + row * 2), -3.2 + lane * 2.2, {}); u.row = row; u.f = f; const k = Math.sqrt(D.g(mid) / D.g(p.lv)); for (const a of ['mhp', 'str', 'def', 'int', 'mnd']) u[a] *= k; u.mhp = u.hp = Math.round(u.mhp * A.hp); if (row === 1) u.rk += A.ring; if (row === 2 && !u.noUlt) u.ult = Math.min(1, u.ult + A.ult); u.down = 0; u.fl = 0; return u; });
    this.mine = this.allies = make(c.mine, this.def ? 1 : -1); this.them = this.foes = make(c.foe, this.def ? -1 : 1); this.boss = this.foes[0]; this.wave = 1;
  }
  get me() { return (this.mine || this.allies)[this.ctl]; }
  isMine(u) { return this.mine.includes(u); } team(u) { return this.isMine(u) ? this.mine : this.them; }
  free(u) { return !this.isMine(u) || this.auto; }   // 超必殺技を自分の判断で使ってよいか
  life(mine) { const l = mine ? this.mine : this.them; return l.reduce((a, u) => a + u.hp, 0) / l.reduce((a, u) => a + u.mhp, 0); }
  get left() { return Math.max(0, A.sec - this.time); }
  /* 側を入れかえて計算する。あとで当たる攻撃も、同じ側で当てる */
  as(s, f) { if (!s) return f(); const { allies, foes, later } = this, tmp = this.later = []; this.allies = this.them; this.foes = this.mine; try { f(); } finally { this.allies = allies; this.foes = foes; this.later = later; for (const l of tmp) later.push({ t: l.t, f: () => this.as(1, l.f) }); } }
  /* ---- 操作の記録と再生 ---- */
  sync() { const s = this.stick, v = [this.lock ? this.lock.u : 0, s ? +s.x.toFixed(3) : 0, s ? +s.z.toFixed(3) : 0]; if (s) { s.x = v[1]; s.z = v[2]; } const k = v.join(); if (k !== this.st0) { this.st0 = k; this.log.push([this.n, 's', ...v]); } if (!this.auto) this.onlyAuto = false; }
  play1() { const L = this.replay; while (this.ri < L.length && L[this.ri][0] <= this.n) { const [, k, ...a] = L[this.ri++]; if (k === 's') { this.lock = this.them.find(u => u.u === a[0]) || null; this.stick = a[1] || a[2] ? { x: a[1], z: a[2] } : null; } else if (k === 'a') super.flipAuto(); else if (k === 'o') super.order(this.me, a[0], a[1]); else if (k === 'w') this.ctl = a[0]; } }
  order(u, k, a) { if (this.busy) return super.order(u, k, a); if (this.replay) return false; this.sync(); const r = super.order(u, k, a); if (r) this.log.push([this.n, 'o', k, a]); return r; }
  swap(i) { const t = this.mine[i]; if (i === this.ctl || !t || t.hp <= 0) return; if (!this.busy) { if (this.replay || this.cut) return; this.sync(); this.log.push([this.n, 'w', i]); } this.ctl = i; this.e('swap', { u: t }); }
  flipAuto() { if (this.replay || this.over) return; this.sync(); super.flipAuto(); this.log.push([this.n, 'a']); this.sync(); }
  nextTarget() { if (!this.replay) super.nextTarget(); }
  /* 画面の側から聞かれたときは、計算の値（狙いの記憶）を変えない */
  target(u) { if (!this.busy) { const { tg, tgT } = u; this.busy = 1; const r = this.target(u); this.busy = 0; u.tg = tg; u.tgT = tgT; return r; } if (u !== this.me || !this.lock) return super.target(u); return this.foes.includes(this.lock) && this.lock.hp > 0 ? this.lock : super.target(u); }
  heal(u, v) { super.heal(u, v * A.heal); }
  /* ---- 当てる ---- */
  strike(u, f, mul, o = {}) {
    if (f.hp <= 0 || f.inv > 0 && !o.ult) return 0; const el = o.el || u.el, atk = (o.magic ? u.int : u.str) * (1 + this.buff(u, 'atk')) * (1 - this.buff(u, 'datk')), weak = A.weak[f.el] === el, crit = LS.dice() < u.crit + this.buff(u, 'crit') + (o.crit || 0), mn = this.isMine(u);
    let v = Math.max(atk * .5, atk * R.atkK - (o.magic ? f.mnd : f.def) * (1 - this.buff(f, 'ddef')) * R.defK) * mul * (.95 + LS.dice() * .1) * (1 - this.buff(f, 'def')) * (f.row ? 1 : A.take); if (weak) v *= R.weak * .87; if (crit) v *= R.crit; v = Math.min(f.hp, Math.max(1, Math.round(v)));
    f.hp -= v; f.flash = .09; u.dmg += v; if (mn) { this.total += v; this.maxDmg = Math.max(this.maxDmg, v); } if (u === this.me) { this.hits++; this.maxHits = Math.max(this.maxHits, this.hits); this.hitT = R.combo; }
    if (!o.ult) { if (!u.noUlt) u.ult = Math.min(1, u.ult + R.ultHit * A.ultGain); if (o.normal) for (const s of u.sk) this.fill(u, s, R.hitRing); } if (!f.noUlt) f.ult = Math.min(1, f.ult + R.ultHurt * .12); if (o.debuff) this.addBuff(f, o.debuff);
    if (o.big && f.fl <= 0 && !['skill', 'cast'].includes(f.st) && f.hp > 0) { f.fl = A.flinch; f.st = 'hit'; f.stT = .26; f.act = null; f.an = 'hit'; f.kx = (u.x < f.x ? 1 : -1) * 5; }
    if (mn) this.e('hit', { u, f, v, weak, crit, el, big: o.big, normal: o.normal }); else this.e('hurt', { u: f, v, big: o.big, by: u }); if (weak) this.passive(u, 'weak'); if (crit) this.passive(u, 'crit'); this.passive(f, 'hurt'); if (f.hp > 0 && f.hp < f.mhp * .35) this.passive(f, 'low');
    if (f.hp <= 0) { Object.assign(f, { st: 'ko', act: null, an: 'ko', anT: 0, bf: [], buf: null, y: 0 }); if (this.lock === f) this.lock = null; this.e('ko', { u: f }); if (f === this.me) { const n = this.mine.find(a => a.hp > 0); if (n) this.swap(n.i); } this.judge(); }
    return v;
  }
  begin(u) { if (u.buf?.kind !== 'ult') return super.begin(u); const tg = this.target(u); u.buf = null; if (!tg || this.cut) return; this.cut = { k: 'duel', t: 0, u, tg, s: this.isMine(u) ? 0 : 1 }; u.ult = 0; u.act = null; u.st = 'idle'; u.an = 'cast'; u.anT = 0; u.y = 0; u.f = tg.x >= u.x ? 1 : -1; this.e('dult', { u, tg }); }
  tickCut(dt) { const c = this.cut, p = c.t, { u, tg } = c; c.t += dt; this.busy = 1;
    this.as(c.s, () => { for (let i = 0; i < A.ultHits; i++) { const s = 1.15 + i * .07; if (p < s && c.t >= s) { const q = u.d.ult.mul / 9 * A.ultMul / A.ultHits; for (const f of this.foesIn(tg.x, tg.z, A.ultArea)) this.strike(u, f, q * (f === tg ? 1 : .5), { ult: 1, magic: u.d.magic, big: i === A.ultHits - 1 }); this.e('dtick', { u, tg, i, end: i === A.ultHits - 1 }); } } });
    this.busy = 0; if (c.t >= A.cut || this.over) { this.cut = null; u.an = 'idle'; u.anT = 0; this.e('cutend', { c: 'duel', u }); } }
  winCheck() {} miniCheck() {}
  judge() { const me = this.life(1), op = this.life(0); if ((this.def ? me : op) <= .5) this.half = true; if (me <= 0 || op <= 0) this.finish(); }
  /* 星は攻めた側のもの。①半分 ②全部 ③終了時のライフが相手以上 */
  finish() { if (this.over) return; const me = this.life(1), op = this.life(0), a = this.def ? op : me, d = this.def ? me : op; this.stars = [this.half || d <= .5, d <= 0, a >= d]; this.win = this.def ? !this.stars[2] : this.stars[2]; this.over = 'end'; this.later = []; this.e('finish', {}); }
  tick() {
    this.busy = 1; if (this.replay) this.play1(); else this.sync(); this.boss = this.them.find(f => f.hp > 0) || this.them[0]; this.t += DT; this.time += DT; if (this.hitT > 0 && (this.hitT -= DT) <= 0) this.hits = 0; const all = [...this.mine, ...this.them];
    for (const u of all) { u.fl -= DT; for (let i = u.bf.length; i--;) if ((u.bf[i].t -= DT) <= 0) u.bf.splice(i, 1); if (u.hp > 0 && this.buff(u, 'burn')) { u.bT = (u.bT || 0) + DT; if (u.bT > 1) { u.bT = 0; const v = Math.max(1, Math.round(u.mhp * .006)); u.hp = Math.max(1, u.hp - v); this.e('dot', { u, v }); } } }
    const Q = this.later; for (let i = Q.length; i--;) if ((Q[i].t -= DT) <= 0) { const l = Q[i]; Q.splice(i, 1); l.f(); if (this.over) break; }
    /* 先に動く側を、1こまごとに入れかえて公平にする */
    if (!this.over) for (const s of this.n % 2 ? [1, 0] : [0, 1]) { this.as(s, () => { for (const u of s ? this.them : this.mine) { this.tickAlly(u); if (this.cut || this.over) return; } }); if (this.cut || this.over) break; }
    for (let i = 0; i < 8 && i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i], b = all[j]; if (a.hp <= 0 || b.hp <= 0) continue; const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz * 1.6); if (d < .7) { const q = (.7 - d) * .1, s = dx >= 0 ? 1 : -1; a.x -= s * q; b.x += s * q; } }
    this.n++; if (!this.over) { this.judge(); if (this.time >= A.sec) this.finish(); } this.st1(); this.busy = 0;
  }
  /* 計算の中で変わった値（狙いが倒れたなど）は、操作として記録しない */
  st1() { const a = this.st0.split(','); a[0] = this.lock ? this.lock.u : 0; this.st0 = a.join(); }
  update(dt) { const o = LS.dice; LS.dice = this.rng; try { super.update(dt); } finally { LS.dice = o; } }
}
/* 試合を作る。c.seed が同じで、同じ記録を流せば、同じ試合になる */
LS.duel = c => { c = { ...c, seed: c.seed ?? (Math.random() * 1e9 | 0) }; const o = LS.dice, r = LS.dice = dice(c.seed); try { return new Duel(c, r); } finally { LS.dice = o; } };
})();
