/* 自動行動。味方の仲間・AUTO・敵の考え方 */
(() => {
const D = LS.D, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], DT = 1 / 60;
const inDanger = (b, u) => b.shots.find(s => s.t < s.at && s.at - s.t < .95 && (s.k === 'line' ? Math.abs(u.z - s.z) < s.r + .2 : Math.hypot(u.x - s.x, (u.z - s.z)) < s.r + .2));
function ally(b, u) {
  const me = u === b.me; const d = inDanger(b, u);
  if (d && u.ai.dodge === undefined) u.ai.dodge = Math.random() < .55 ? 1 : 0; if (!d) u.ai.dodge = undefined;
  if (d && u.ai.dodge) { const a = d.k === 'line' ? 0 : Math.sign(u.x - d.x) || 1; b.step(u, u.x + a * 3, d.k === 'line' ? (u.z > d.z ? u.z + 2 : u.z - 2) : u.z - .6); return; }
  if (u.ai.t > 0) { if (u.ai.go) b.order(u, 'atk'); return; } u.ai.t = rnd(.12, .34); u.ai.go = 1;
  const L = b.allies, hurt = L.filter(a => a.hp > 0 && a.hp < a.mhp * .58).length, dead = L.some(a => a.hp <= 0), tg = b.target(u), has = k => u.d.mg.includes(k), boss = b.boss;
  if (me && u.ult >= 1 && boss.hp > boss.mhp * .02 && b.time > 4) return b.order(u, 'ult');
  if (u.mr >= 1) {
    if (has('cure') && (dead || hurt >= 2 || L.some(a => a.hp > 0 && a.hp < a.mhp * .36)) && b.order(u, 'magic', 'cure')) return;
    for (const k of u.d.mg) { const m = D.MAGIC[k]; if (m.t === 'buff' && !b.buff(u, m.buff[0]) && Math.random() < .5 && b.order(u, 'magic', k)) return; if (m.t === 'debuff' && tg && !b.buff(tg, m.debuff[0]) && Math.random() < .4 && b.order(u, 'magic', k)) return; if (m.t === 'atk' && tg && u.mp > m.mp * (u.d.healer ? 3 : 1.4) && Math.random() < (u.d.healer ? .3 : .12) && b.order(u, 'magic', k)) return; }
  }
  const o = u.sk.map((s, i) => i).filter(i => u.sk[i].c > 0).filter(i => { const s = D.SK[u.d.sk[i]]; if (s.heal) return hurt >= 1; if (!s.hits) return !b.buff(u, s.buff[0]); return !!tg; });
  if (o.length && Math.random() < .5 && b.order(u, 'skill', pick(o))) return;
  if (tg) b.order(u, 'atk');
}
/* 敵の攻撃は、床に予告を出してから当てる。shots の形：k=circle/line, at=当たる時刻 */
function shot(b, f, o) { const s = { t: 0, f, ...o }; b.shots.push(s); b.e('tele', { s }); return s; }
function foe(b, f) {
  if (!f.boss) return minion(b, f);
  const A = b.A, N = { slam: '巨腕・フォルテ', pipe: 'パイプバラージ', line: '断罪のスコア', ...f.d.act }, h = f.hp / f.mhp, mad = f.ulted ? .72 : 1;
  for (let i = b.shots.length; i--;) { const s = b.shots[i]; s.t += DT; if (s.t >= s.at && !s.done) { s.done = 1; b.e('boom', { s }); for (const u of b.allies) if (u.hp > 0 && (s.k === 'line' ? Math.abs(u.z - s.z) < s.r : Math.hypot(u.x - s.x, u.z - s.z) < s.r)) b.hurt(s.f, u, s.mul, { big: s.big }); } if (s.t > s.at + .3) b.shots.splice(i, 1); }
  if (f.act) { f.act.t += DT; if (f.act.t > f.act.dur) { f.act = null; f.an = 'idle'; } return; }
  if ((f.think -= DT) > 0) return; f.think = rnd(...A.gap) * mad;
  const L = b.live(b.allies); if (!L.length) return;
  if (!f.ulted && h < A.ultAt) { f.ulted = 1; f.hold = 1; b.cut = { k: 'boss', t: 0 }; b.shots = []; b.e('bossult', {}); return; }
  if (f.sum < A.summon.length && h < A.summon[f.sum]) { f.sum++; f.act = { k: 'call', t: 0, dur: 1.2 }; b.e('foeact', { f, n: '機兵召集' }); A.adds.forEach((k, i) => b.later.push({ t: .5 + i * .2, f: () => b.e('spawn', { u: b.foe(k, rnd(-7, 7), rnd(-3, 1)) }) })); return; }
  const r = Math.random();
  if (r < .4) { const t = pick(L), i = t.x < f.x ? 0 : 1; f.act = { k: 'slam', t: 0, dur: 1.7, i, x: t.x, z: t.z }; shot(b, f, { k: 'circle', x: t.x, z: t.z, r: 1.9, at: 1.05, mul: .95, big: 1, fx: 'slam' }); b.e('foeact', { f, n: N.slam }); }
  else if (r < .75) { f.act = { k: 'pipe', t: 0, dur: 1.9 }; L.forEach((u, i) => shot(b, f, { k: 'circle', x: u.x, z: u.z, r: 1.35, at: 1.0 + i * .14, mul: .72, big: 1, fx: 'beam' })); for (let i = 0; i < 3; i++) shot(b, f, { k: 'circle', x: rnd(-7, 7), z: rnd(-3.5, 2.5), r: 1.35, at: 1.1 + i * .16, mul: .72, big: 1, fx: 'beam' }); b.e('foeact', { f, n: N.pipe }); }
  else { const z = pick(L).z; f.act = { k: 'line', t: 0, dur: 1.9 }; shot(b, f, { k: 'line', x: 0, z, r: .8, at: 1.15, mul: 1.1, big: 1, fx: 'line' }); b.e('foeact', { f, n: N.line }); }
}
function minion(b, f) {
  if (f.act) { f.act.t += DT; f.an = 'atk'; if (!f.act.did && f.act.t > .55) { f.act.did = 1; const t = f.act.tg; if (f.id === 'metro') b.e('fshot', { f, tg: t }); b.later.push({ t: f.id === 'metro' ? .22 : 0, f: () => { if (t.hp > 0 && f.hp > 0 && b.dist(f, t) < f.d.reach + 1.2) b.hurt(f, t, .42); } }); } if (f.act.t > .95) { f.act = null; f.an = 'idle'; f.st = 'idle'; f.think = rnd(1.1, 2.4); } return; }
  const L = b.live(b.allies); if (!L.length) return; f.tT = (f.tT || 0) - DT; if (!f.tg || f.tg.hp <= 0 || f.tT < 0) { f.tg = pick(L); f.tT = 4; }
  const t = f.tg, d = b.dist(f, t); f.think -= DT; if (d > f.d.reach * .85) { b.step(f, t.x + (f.x < t.x ? -1 : 1) * f.d.reach * .7, t.z); f.an = 'idle'; f.anT += DT; } else { f.f = t.x > f.x ? 1 : -1; f.st = 'idle'; if (f.think <= 0) { f.st = 'atk'; f.anT = 0; f.act = { t: 0, tg: t }; } }
}
LS.ai = { ally, foe };
})();
