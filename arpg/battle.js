/* 戦闘の計算だけ。絵と音には触らず、出来事を B.ev に流す */
(() => {
const D = LS.D, R = D.R, cl = (v, a, b) => v < a ? a : v > b ? b : v, rnd = (a, b) => a + LS.dice() * (b - a), pick = a => a[LS.dice() * a.length | 0]; LS.dice = Math.random;   // 対戦では、同じ試合を再現できるサイコロに入れかえる
const DT = 1 / 60;
class Battle {
  constructor(o = {}) {
    this.ev = []; this.t = 0; this.time = 0; this.ctl = 0; this.auto = !!o.auto; this.slow = 1; this.stop = 0; this.cut = null; this.over = null; this.acc = 0; this.hits = 0; this.hitT = 0; this.maxDmg = 0; this.total = 0; this.flag = { magic: 0, brk: 0, noko: 1, ult: 0 }; this.allies = []; this.foes = []; this.shots = []; this.later = []; this.uid = 1; this.stick = null; this.lock = null; this.playing = false; this.hpMul = o.hpMul || 1; this.foeMul = o.foeMul || 1; this.maxHits = 0;
    const S = this.S = o.stage || D.STAGE, tr = S.terrain || {}, px = [[-4.4, -.6], [-5.6, 1.3], [-7.2, -.2], [-5.4, -2.4]];
    this.hpMul *= S.hp || 1; this.foeMul *= S.str || 1;
    S.party.forEach((p, i) => this.allies.push(this.unit(p, i, ...px[i], tr))); this.open(S);
  }
  unit({ id, sup, lv, mul = 1, ...kit }, i, x, z, tr) { const S = this.S, d = D.UNITS[id], K = { ...LS.grow.plain(id, lv), ...kit }, ps = [...new Set([...LS.grow.innate(id, lv), ...(K.ps || [])])], M = K.mod || {}, im = S.ter && (d.resist === S.ter || ps.includes(S.ter)), q = D.stat(id, lv, mul, M), mm = Math.round(q.mp * (im ? 1 : tr.mp || 1)), L = D.LEARN; return { u: this.uid++, i, id, d, sup, lv, im, noUlt: lv < L.ult, mg: K.mg, skl: [0, 1, 2].map(j => K.sk[j] || null), crit: d.crit + (M.crit || 0), brk: 1 + (M.brk || 0), rk: (im ? 1 : tr.ring || 1) * (1 + (M.ring || 0)), ally: 1, n: d.n, el: d.el, x, z, y: 0, f: 1, hp: q.hp, mhp: q.hp, mp: mm, mmp: mm, str: q.str, def: q.def, int: q.int, mnd: q.mnd, r: .4, rz: .3, st: 'idle', stT: 0, an: 'idle', anT: LS.dice(), sk: [0, 1, 2].map(j => ({ c: 0, r: 0, lock: K.sk[j] ? 0 : L.sk[j] })), ult: lv < L.ult ? 0 : Math.min(1, R.ultStart + (M.ult || 0)), mr: 1, bf: [], ps: ps.map(k => ({ k, cd: 0 })), combo: 0, cT: 0, buf: null, bufT: 0, act: null, inv: 0, ai: { t: rnd(0, .4), off: i }, dmg: 0, frz: 0, flash: 0, kx: 0 }; }
  open(S) {
    this.g = D.g(S.lv); this.wave = 0; if (!S.boss) this.nextWave(); else this.boss = this.foe(S.boss, ...D.FOES[S.boss].pos); (S.open || []).forEach((k, i) => this.foe(k, 2 + i * 3.4 - (i > 1 ? 7 : 0), i ? -1.6 : 1.2));
    this.A = { ...D.BOSSAI, ...this.boss.d.ai };
  }
  /* 小さな敵だけの戦い。全部倒すと次の組が出る */
  nextWave() { const l = this.S.waves[this.wave++], n = l.map((k, i) => this.foe(k, 2.6 + (i % 2) * 2.6 + (i >> 1) * .8, [1.4, -1.2, 3, -2.8][i % 4])); this.boss = n[0]; if (this.wave > 1) { this.lock = null; for (const f of n) this.e('spawn', { u: f }); this.e('wave', { n: this.wave, m: this.S.waves.length }); } }
  miniCheck() { if (this.S.boss || this.over) return; const l = this.live(this.foes); if (l.length) { if (this.boss.hp <= 0) this.boss = l[0]; return; } if (this.wave < this.S.waves.length) { if (!this.wait) { this.wait = 1; this.later.push({ t: .7, f: () => { this.wait = 0; this.nextWave(); } }); } return; } this.over = 'win'; this.later = []; this.e('win'); }
  foe(k, x, z) { const d = D.FOES[k], hp = Math.round(d.hp * this.g * this.hpMul), f = { u: this.uid++, id: k, d, n: d.n, boss: d.boss, x, z, y: 0, f: -1, hp, mhp: hp, str: d.str * this.g * this.foeMul, def: d.def * this.g, r: d.r, rz: d.rz, st: 'idle', stT: 0, an: 'idle', anT: LS.dice(), bf: [], brk: 1, down: 0, act: null, frz: 0, flash: 0, kx: 0, think: rnd(1.2, 2.4), ph: 0, sum: 0, hands: [{ x: -4.6, y: 3.6, z: 3.6 }, { x: 4.6, y: 3.6, z: 3.6 }] }; this.foes.push(f); return f; }
  e(k, o) { this.ev.push({ k, ...o }); }
  team() { return this.allies; }
  get me() { return this.allies[this.ctl]; }
  live(a) { return a.filter(u => u.hp > 0); }
  buff(u, k) { let v = 0; for (const b of u.bf) if (b.k === k) v = Math.max(v, b.v); return v; }
  addBuff(u, [k, v, t]) { const b = u.bf.find(b => b.k === k); if (b) { b.v = Math.max(b.v, v); b.t = Math.max(b.t, t); } else u.bf.push({ k, v, t }); this.e('buff', { u, key: k }); }
  passive(u, on) { if (!u.ally || u.hp <= 0) return; for (const p of u.ps) { const d = D.PS[p.k]; if (d.on !== on || p.cd > 0) continue; p.cd = d.cd; if (d.buff) this.addBuff(u, d.buff); if (d.heal) this.heal(u, u.mhp * d.heal); this.e('passive', { u, n: d.n }); } }
  heal(u, v) { if (u.hp <= 0) return; v = Math.round(v * rnd(.96, 1.04)); u.hp = Math.min(u.mhp, u.hp + v); this.e('heal', { u, v }); }
  dist(a, b) { return Math.hypot(Math.max(0, Math.abs(a.x - b.x) - b.r), Math.max(0, Math.abs(a.z - b.z) - b.rz)); }
  foesIn(x, z, rad) { return this.foes.filter(f => f.hp > 0 && !f.gone && Math.hypot(Math.max(0, Math.abs(f.x - x) - f.r), Math.max(0, Math.abs(f.z - z) - f.rz)) <= rad); }

  /* ---- 味方 → 敵 ---- */
  strike(u, f, mul, o = {}) {
    if (f.hp <= 0) return 0; const el = o.el || u.el, atk = (o.magic ? u.int : u.str) * (1 + this.buff(u, 'atk')), weak = f.d.weak.includes(el), res = f.d.resist.includes(el), crit = LS.dice() < u.crit + this.buff(u, 'crit') + (o.crit || 0);
    let v = Math.max(1, atk * R.atkK - f.def * (1 - this.buff(f, 'ddef')) * R.defK) * mul * rnd(.95, 1.05); if (weak) v *= R.weak; if (res) v *= R.resist; if (crit) v *= R.crit; if (f.down > 0) v *= R.breakMul; if (f.boss && this.cut?.k !== 'ult' && f.hold) v *= .2; v = Math.round(v);
    f.hp = Math.max(f.keep ? 1 : this.safe ? Math.ceil(f.mhp * .4) : 0, f.hp - v); f.flash = .09; u.dmg += v; this.total += v; this.maxDmg = Math.max(this.maxDmg, v); if (u === this.me && !(o.ult && f !== this.boss)) { this.hits++; this.maxHits = Math.max(this.maxHits, this.hits); this.hitT = R.combo; }
    if (!o.ult) { u.ult = Math.min(1, u.ult + R.ultHit); if (o.normal) for (const s of u.sk) this.fill(u, s, R.hitRing); }
    if (o.debuff) this.addBuff(f, o.debuff);
    if (f.boss && f.down <= 0 && f.hp > 0 && !o.ult) { f.brk -= this.A.brkPer * u.brk * Math.sqrt(mul) * (weak ? this.A.brkWeak : 1) * (o.normal ? 1 : .8); if (f.brk <= 0) { f.brk = 0; f.down = R.breakSec; f.act = null; f.st = 'down'; this.flag.brk = 1; this.e('break', { u: f }); this.stop = Math.max(this.stop, R.stopL * 2); } }
    if (!f.boss) { if (!o.ult) { f.frz = Math.max(f.frz, o.big ? R.stopS : R.stopN); f.kx = (u.x < f.x ? 1 : -1) * (o.big ? 9 : 5); if (f.st !== 'atk' || o.big) { f.st = 'hit'; f.stT = .28; f.act = null; } } }
    this.e('hit', { u, f, v, weak, crit, el, big: o.big, normal: o.normal, ult: o.ult, px: o.px }); if (weak) this.passive(u, 'weak'); if (crit) this.passive(u, 'crit');
    if (f.hp <= 0) { f.st = 'ko'; f.stT = 0; f.an = 'ko'; if (this.lock === f) this.lock = null; this.e('die', { u: f }); if (f.boss && !o.ult) this.winCheck(); if (!f.boss) this.miniCheck(); }
    return v;
  }
  /* ---- 敵 → 味方 ---- */
  hurt(f, u, mul, o = {}) {
    if (u.hp <= 0 || (u.inv > 0 && !o.cut)) return; let v = o.cut ? u.mhp * o.cut * rnd(.9, 1.1) * (1 - this.buff(u, 'def') * .6) : Math.max(1, f.str * (1 - this.buff(f, 'datk')) * 3.4 - u.def * 1.3) * mul * rnd(.92, 1.08) * (1 - this.buff(u, 'def')); v = Math.round(v);
    u.hp = Math.max(o.cut ? 1 : this.safe ? Math.ceil(u.mhp * .5) : 0, u.hp - v); u.flash = .12; if (!o.cut) u.ult = Math.min(1, u.ult + R.ultHurt); this.e('hurt', { u, v, big: o.big }); this.passive(u, 'hurt'); if (u.hp > 0 && u.hp < u.mhp * .35) this.passive(u, 'low');
    if (u.hp <= 0) { u.st = 'ko'; u.act = null; u.an = 'ko'; u.anT = 0; u.bf = []; u.buf = null; this.flag.noko = 0; this.e('ko', { u }); if (!this.live(this.allies).length) { this.over = 'lose'; this.e('lose'); } else if (u === this.me) { const n = this.allies.find(a => a.hp > 0); this.swap(n.i); } }
    else if (!o.cut && o.big && u.st !== 'skill' && u.st !== 'cast') { u.st = 'hit'; u.stT = .4; u.act = null; u.an = 'hit'; u.kx = (f.x < u.x ? 1 : -1) * 7; }
  }
  fill(u, s, v) { if (s.lock) return; v *= u.rk; if (s.c >= R.skillMax) { s.r = 0; return; } s.r += v; if (s.r >= 1) { s.c++; s.r = s.c >= R.skillMax ? 0 : s.r - 1; this.e('charge', { u, i: u.sk.indexOf(s) }); } }

  /* ---- 命令。画面と自動行動の両方がここを通る ---- */
  order(u, kind, arg) { if (kind === 'skill' && u?.sk[arg]?.c > 0) this.usedSk = 1; if (!u || u.hp <= 0 || this.cut || this.over || !this.playing) return false;
    if (kind === 'skill' && u.sk[arg].c < 1) return false; if (kind === 'magic') { const m = D.MAGIC[arg]; if (u.mp < m.mp || u.mr < 1) return false; } if (kind === 'ult') { if (u.ult < 1 || !this.boss || this.boss.hp <= 0) return false; }
    if (u.buf?.kind !== kind) u.chase = 0; u.buf = { kind, arg }; u.bufT = R.buffer; u.walk = null; return true; }
  swap(i) { if (i === this.ctl || !this.allies[i] || this.allies[i].hp <= 0) return; this.ctl = i; this.e('swap', { u: this.me }); }
  flipAuto() { this.auto = !this.auto; this.stick = null; this.me.buf = null; }
  nextUnit() { const n = this.allies.length; for (let k = 1; k < n; k++) { const i = (this.ctl + k) % n; if (this.allies[i].hp > 0) return this.swap(i); } }
  nextTarget() { const l = this.live(this.foes).filter(f => !f.gone); if (!l.length) return; const c = this.target(this.me); this.lock = l[(l.indexOf(c) + 1) % l.length]; this.e('lock', { u: this.lock }); }
  target(u) { const l = this.foes.filter(f => f.hp > 0 && !f.gone); if (!l.length) return null; if (u === this.me && this.lock && l.includes(this.lock)) return this.lock; if (u.tg && l.includes(u.tg) && u.tgT > 0) return u.tg;
    let b = null, bd = 1e9; for (const f of l) { const d = this.dist(u, f) + (f.boss ? (u.i % 2 ? 2.5 : 0) : 0); if (d < bd) { bd = d; b = f; } } u.tg = b; u.tgT = 2; return b; }

  begin(u) {   // 先行入力を技に変える
    const b = u.buf, tg = this.target(u); if (!b) return;
    if (b.kind === 'ult') { u.buf = null; if (this.cut) return; this.cut = { k: 'ult', t: 0, u }; this.flag.ult = 1; this.hits = 0; u.ult = 0; u.act = null; u.st = 'idle'; this.e('ult', { u }); return; }
    if (b.kind === 'magic') { const m = D.MAGIC[b.arg]; u.buf = null; if (u.mp < m.mp) return; u.mp -= m.mp; u.mr = 0; u.st = 'cast'; u.act = { m, k: b.arg, t: 0, dur: .75, tg }; u.an = 'cast'; u.anT = 0; if (tg) u.f = tg.x >= u.x ? 1 : -1; this.e('cast', { u, m }); return; }
    const sk = b.kind === 'skill' ? D.SK[u.skl[b.arg]] : null; if (!tg && !(sk && !sk.hits)) { u.buf = null; return; }
    const need = sk ? (sk.hits ? (sk.mv === 'stay' ? 7.5 : sk.mv === 'rush' ? u.d.reach + .6 : 4.5) : 99) : u.d.reach;
    if (tg && this.dist(u, tg) > need) { u.bufT = Math.max(u.bufT, .1); u.chase = (u.chase || 0) + DT; if (u.chase > 2.5) { u.buf = null; u.chase = 0; } this.walkTo(u, tg); return; }
    u.chase = 0; u.buf = null; if (tg && Math.abs(tg.x - u.x) > .3) u.f = tg.x >= u.x ? 1 : -1;
    if (sk) { u.sk[b.arg].c--; u.st = 'skill'; u.act = { sk, t: 0, dur: sk.dur / (1 + this.buff(u, 'spd') * .5), n: 0, tg, x0: u.x, z0: u.z }; u.inv = Math.max(u.inv, .35); u.combo = 0; this.e('skill', { u, sk, tg }); this.passive(u, 'skill'); }
    else { const c = u.d.combo[u.combo % u.d.combo.length]; u.st = 'atk'; u.act = { c, i: u.combo, t: 0, n: 0, tg }; u.an = c[0]; u.anT = 0; u.combo = (u.combo + 1) % u.d.combo.length; u.cT = 1; this.e('swing', { u, i: u.act.i, last: u.combo === 0, an: c[0], dur: c[1] }); }
  }
  walkTo(u, tg, px, pz) { const gx = px ?? tg.x + cl(u.x - tg.x, -tg.r, tg.r) * .8 + (u.x < tg.x ? -.5 : .5) * (tg.boss ? 0 : 1) * u.d.reach * .7 + (tg.boss ? (u.i - 1.5) * .5 : 0), gz = pz ?? (tg.boss ? tg.z - tg.rz - .5 - (u.i % 3) * .45 : tg.z + (u.i % 2 ? -.25 : .25)); return this.step(u, gx, gz); }
  step(u, gx, gz) { const dx = gx - u.x, dz = gz - u.z, d = Math.hypot(dx, dz); if (d < .12) { if (u.st === 'run') { u.st = 'idle'; u.an = 'idle'; } return true; } const s = (u.ally ? u.d.spd : u.d.spd) * (1 + this.buff(u, 'spd')) * (1 - this.buff(u, 'slow')) * DT, k = Math.min(1, s / d); u.x += dx * k; u.z += dz * k; if (Math.abs(dx) > .05) u.f = dx > 0 ? 1 : -1; if (u.st !== 'run') { u.st = 'run'; u.an = 'run'; u.anT = 0; } u.ran = 1; return false; }
  bound(u) { const f = R.field; u.x = cl(u.x, -f.x, f.x); u.z = cl(u.z, f.z0, f.z1); if (this.boss && this.boss.boss && this.boss.hp > 0 && u.ally) { const b = this.boss; if (u.z > b.z - b.rz - .35 && Math.abs(u.x - b.x) < b.r + 2) u.z = b.z - b.rz - .35; } }

  castNow(u) { const m = u.act.m, tg = u.act.tg && u.act.tg.hp > 0 ? u.act.tg : this.target(u); this.flag.magic = 1; this.e('spell', { u, m, tg }); this.passive(u, 'magic');
    if (m.t === 'heal') { for (const a of this.allies) { if (a.hp <= 0) { if (this.duel) continue; a.hp = 1; a.st = 'idle'; a.an = 'idle'; this.e('revive', { u: a }); } this.heal(a, a.mhp * m.heal * (.7 + u.d.mnd / 6000)); } }
    else if (m.t === 'buff') for (const a of this.live(this.allies)) this.addBuff(a, m.buff);
    else if (tg) { const x = tg.x, z = tg.z; if (m.t === 'debuff') { for (const f of this.foesIn(x, z, m.area)) { this.addBuff(f, m.debuff); this.strike(u, f, 1.2, { el: m.el, magic: 1 }); } } else for (let i = 0; i < m.hits; i++) this.later.push({ t: .12 + i * .1, f: () => { for (const f of this.foesIn(x, z, m.area)) this.strike(u, f, m.mul, { el: m.el, magic: 1, big: 1, debuff: i ? null : m.debuff }); } }); } }

  /* ---- 1/60秒ずつ進める ---- */
  tickAlly(u) {
    for (const p of u.ps) p.cd -= DT; if (u.hp <= 0) return; u.ai.t -= DT; u.inv -= DT; u.tgT -= DT; u.mr = Math.min(1, u.mr + DT / R.magicSec); u.mp = Math.min(u.mmp, u.mp + R.mpSec * DT * (u.d.healer ? 2.6 : 1)); u.ult = u.noUlt ? 0 : Math.min(1, u.ult + R.ultSec * DT); for (const s of u.sk) this.fill(u, s, DT / R.skillSec * (1 + this.buff(u, 'ring') + this.buff(u, 'spd') * .5));
    const rg = this.buff(u, 'regen'); if (rg) { u.rgT = (u.rgT || 0) + DT; if (u.rgT > 1) { u.rgT = 0; this.heal(u, u.mhp * rg); } }
    if (u.frz > 0) { u.frz -= DT; return; } u.anT += DT; u.ran = 0; if (u.cT > 0 && (u.cT -= DT) <= 0) u.combo = 0; if (Math.abs(u.kx) > .1) { u.x += u.kx * DT; u.kx *= .86; }
    if (u.bufT > 0) { u.bufT -= DT; if (u.bufT <= 0 && !u.chase) u.buf = null; }
    const human = u === this.me && !this.auto;
    if (u.st === 'hit') { if ((u.stT -= DT) <= 0) { u.st = 'idle'; u.an = 'idle'; } }
    else if (u.st === 'cast') { u.act.t += DT; if (u.act.t >= u.act.dur) { this.castNow(u); u.st = 'rec'; u.stT = .25; u.act = null; } }
    else if (u.st === 'rec') { if ((u.stT -= DT) <= 0) { u.st = 'idle'; u.an = 'idle'; } }
    else if (u.st === 'atk') { const a = u.act, c = a.c, sp = 1 + this.buff(u, 'spd') * .7; a.t += DT * sp; if (a.t < c[1] * .4 && a.tg && this.dist(u, a.tg) > .5) u.x += u.f * c[4] * DT / (c[1] * .4);
      while (a.n < c[2].length && a.t >= c[2][a.n]) { a.n++; const last = u.combo === 0; const go = () => { const l = this.foes.filter(f => f.hp > 0 && !f.gone && this.dist(u, f) <= u.d.reach + .7 && (u.d.reach < 4 || f === a.tg)).slice(0, 3); for (const f of l) this.strike(u, f, c[3], { normal: 1, magic: u.d.magic, big: last && a.n === c[2].length }); if (l.length) { u.frz = last ? R.stopS : R.stopN; if (u === this.me && last) this.stop = Math.max(this.stop, R.stopS); } }; if (u.d.reach > 4) { this.e('shot', { u, tg: a.tg }); this.later.push({ t: .16, f: go }); } else go(); }
      if (u.buf && u.buf.kind !== 'atk' && a.t > .06) { u.st = 'idle'; this.begin(u); } else if (a.t >= c[1]) { u.st = 'idle'; u.act = null; if (u.buf) this.begin(u); else u.an = 'idle'; } }
    else if (u.st === 'skill') { const a = u.act, s = a.sk, p = a.t / a.dur; a.t += DT; const tt = a.t / a.dur * s.dur, tg = a.tg && a.tg.hp > 0 ? a.tg : (a.tg = this.target(u));
      if (tg && s.mv !== 'stay') { const side = u.f > 0 ? -1 : 1, gx = tg.boss ? cl(u.x, tg.x - tg.r, tg.x + tg.r) : tg.x + side * 1.1, gz = tg.boss ? tg.z - tg.rz - .4 : tg.z - .05; if (s.mv === 'rush') { u.x += (gx + Math.sin(a.t * 17) * 1.3 - u.x) * .2; u.z += (gz - u.z) * .16; u.f = Math.cos(a.t * 17) > 0 ? 1 : -1; } else if (tt < s.from + .05) { u.x += (gx - u.x) * .15; u.z += (gz - u.z) * .15; } if (s.mv === 'leap') u.y = Math.max(0, Math.sin(cl(tt / (s.from + .04), 0, 1) * Math.PI) * 2.6); }
      u.an = s.an === 'call' ? (tt < s.from ? 'cast' : 'skill') : s.an === 'spin' ? 'spin' : s.an === 'rush' ? ['atkA', 'atkB', 'atkC'][(a.t * 6 | 0) % 3] : tt < s.from - .1 ? (s.mv === 'leap' ? 'jump' : 'skill') : 'atkD';
      if (!a.did && tt >= s.from) { a.did = 1; if (s.heal) for (const q of this.live(this.allies)) this.heal(q, q.mhp * s.heal); if (s.buff) for (const q of s.buff[3] ? [u] : this.live(this.allies)) this.addBuff(q, s.buff); this.e('skfire', { u, sk: s, tg }); }
      while (a.n < s.hits && tt >= s.from + (s.to - s.from) * a.n / Math.max(1, s.hits - 1)) { const end = a.n === s.hits - 1; a.n++; const cx = s.mv === 'stay' && tg ? tg.x : u.x + u.f * .8, cz = s.mv === 'stay' && tg ? tg.z : u.z, l = this.foesIn(cx, cz, s.area); for (const f of l) this.strike(u, f, s.mul * (end ? 1.5 : 1), { el: s.el, magic: s.magic, big: 1, debuff: a.n === 1 ? s.debuff : null }); if (l.length && u === this.me) { if (end) this.stop = Math.max(this.stop, R.stopL); else if (a.n === 1) this.stop = Math.max(this.stop, R.stopS); } this.e('sktick', { u, sk: s, n: a.n, end, x: cx, z: cz }); }
      if (a.t >= a.dur) { u.st = 'idle'; u.an = 'idle'; u.act = null; u.y = 0; } else if (u.buf && u.buf.kind === 'ult' && p > .5) { u.y = 0; u.st = 'idle'; this.begin(u); } }
    else { if (human) { if (u.buf) this.begin(u); else if (this.stick && (this.stick.x || this.stick.z)) { const s = this.stick; u.walk = null; this.step(u, u.x + s.x * 3, u.z + s.z * 3); } else if (u.st === 'run') { u.st = 'idle'; u.an = 'idle'; } } else { if (!u.buf) LS.ai.ally(this, u); if (u.buf) this.begin(u); } if (u.st === 'run' && !u.ran) { u.st = 'idle'; u.an = 'idle'; } }
    this.bound(u);
  }
  tickFoe(f) {
    f.stT2 = (f.stT2 || 0) + DT; if (f.hp <= 0) { f.stT += DT; if (!f.boss && f.stT > .7 && !f.gone) { f.gone = 1; this.e('gone', { u: f }); } return; }
    for (const b of f.bf) if (b.k === 'burn') { f.bT = (f.bT || 0) + DT; if (f.bT > 1) { f.bT = 0; const v = Math.max(1, Math.round(f.mhp * (f.boss ? .0012 : .02))); f.hp = Math.max(1, f.hp - v); this.e('dot', { u: f, v }); } }
    if (f.frz > 0) { f.frz -= DT; return; } f.anT += DT; if (Math.abs(f.kx) > .1) { f.x += f.kx * DT; f.kx *= .84; }
    if (f.down > 0) { if ((f.down -= DT) <= 0) { f.brk = 1; f.st = 'idle'; f.think = 1; this.e('rise', { u: f }); } return; }
    if (f.st === 'hit') { if ((f.stT -= DT) <= 0) { f.st = 'idle'; f.an = 'idle'; } return; }
    LS.ai.foe(this, f); if (!f.boss) this.bound(f);
  }
  tick() {
    this.t += DT; this.time += DT; if (this.hitT > 0 && (this.hitT -= DT) <= 0) this.hits = 0;
    for (const u of [...this.allies, ...this.foes]) for (let i = u.bf.length; i--;) if ((u.bf[i].t -= DT) <= 0) u.bf.splice(i, 1);
    for (let i = this.later.length; i--;) if ((this.later[i].t -= DT) <= 0) { const l = this.later[i]; this.later.splice(i, 1); l.f(); if (this.over) break; }
    for (const u of this.allies) { this.tickAlly(u); if (this.cut || this.over) return; } for (const f of [...this.foes]) { this.tickFoe(f); if (this.cut || this.over) return; }
    for (const a of this.allies) for (const b of this.allies) if (a.u < b.u && a.hp > 0 && b.hp > 0) { const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz * 1.6); if (d < .7) { const q = (.7 - d) * .1, s = dx >= 0 ? 1 : -1; a.x -= s * q; b.x += s * q; } }
    this.foes = this.foes.filter(f => !f.gone);
  }
  /* ミッションの条件を満たしたか */
  did(k) { const [a, n] = k.split(':'); return a === 'time' ? this.time <= +n : a === 'hits' ? this.maxHits >= +n : !!this.flag[a]; }
  winCheck() { if (!this.S.boss) return this.miniCheck(); if (this.boss.hp <= 0 && !this.over) { this.over = 'win'; for (const f of this.foes) if (!f.boss && f.hp > 0) { f.hp = 0; f.st = 'ko'; f.an = 'ko'; f.stT = 0; } this.later = []; this.e('win'); } }
  /* 絵の側が毎フレーム呼ぶ。dt は本物の秒 */
  update(dt) {
    for (const u of [...this.allies, ...this.foes]) if (u.flash > 0) u.flash -= dt; if (!this.playing || this.over) return;
    if (this.cut) { this.tickCut(dt); return; }
    if (this.stop > 0) { this.stop -= dt; return; }
    this.acc += Math.min(dt, .1) * this.slow; while (this.acc >= DT) { this.acc -= DT; this.tick(); if (this.cut || this.over || this.stop > 0) { this.acc = 0; break; } }
  }
  tickCut(dt) {
    const c = this.cut, p = c.t; c.t += dt; const at = s => p < s && c.t >= s;
    if (c.k === 'ult') { const u = c.u, m = u.d.ult.mul, hit = (k, n) => { this.boss.keep = k; if (this.boss.hp > 0) this.strike(u, this.boss, m * n, { ult: 1, crit: .15, magic: u.d.magic }); };
      for (const s of [5.5, 6.1]) if (at(s)) hit(1, 1.6); for (let i = 0; i < 22; i++) if (at(7 + i * .105)) hit(1, .9); for (let i = 0; i < 24; i++) if (at(10.3 + i * .1)) hit(1, i === 23 ? 3 : 1.05);
      if (at(13.4)) { for (const f of this.live(this.foes)) if (!f.boss) this.strike(u, f, m * 6, { ult: 1 }); }
      if (c.t >= D.T.ult) { const b = this.boss; b.keep = 0; this.cut = null; this.hitT = R.combo; this.e('cutend', { c: 'ult', u }); if (b.hp <= 1) { b.hp = 0; b.st = 'ko'; b.stT = 0; b.an = 'ko'; this.winCheck(); } } }
    else { for (let i = 0; i < 10; i++) if (at(4.5 + i * .2)) for (const u of this.live(this.allies)) this.hurt(this.boss, u, 0, { cut: this.A.ultCut / 10 * this.foeMul }); if (c.t >= D.T.bossUlt) { this.cut = null; this.boss.hold = 0; this.boss.think = 2; this.e('cutend', { c: 'boss' }); } }
  }
}
LS.Battle = Battle; LS.DT = DT;
})();
