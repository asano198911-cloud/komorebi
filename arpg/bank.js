/* 段階5の計算：ガチャ、ミッション、交換、ログインボーナス、プレゼント。画面には触らない */
(() => {
const D = LS.D, S = LS.save, d = S.d, G = D.GACHA, obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, int = (v, a, b) => Number.isFinite(v) ? Math.max(a, Math.min(b, v | 0)) : a;
/* ---- 日と週 ---- 端末の時計の0時、月曜の0時で変わる */
const dayNo = () => { const t = new Date(); return Math.floor(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5); }, weekNo = () => Math.floor((dayNo() + 3) / 7);
/* ---- こわれた保存を直す ---- */
const counts = o => { const r = {}; for (const k in obj(o)) r[k] = int(o[k], 0, 1e9); return r; };
function tidy() {
  const g = d.ga = obj(d.ga); g.step = int(g.step, 0, G.step.length - 1); g.n = int(g.n, 0, 1e9); g.pt = int(g.pt, 0, 1e9); g.day = int(g.day, 0, 1e9);
  const m = d.mi = obj(d.mi), t = dayNo(), w = weekNo(); if (m.day !== t) { m.day = t; m.d = {}; m.dg = {}; } if (m.week !== w) { m.week = w; m.w = {}; m.wg = {}; } for (const k of ['d', 'w', 'a', 'dg', 'wg', 'ag']) m[k] = counts(m[k]);
  const l = d.login = obj(d.login); l.n = int(l.n, 0, 1e9); l.day = int(l.day, 0, 1e9); d.gift = counts(d.gift); d.talk = counts(d.talk); d.evs = counts(d.evs); d.buy = obj(d.buy); for (const k in d.items) d.items[k] = int(d.items[k], 0, 1e9);
}
const { write } = S; Object.assign(S, { dayNo, weekNo, tidy });
/* ---- もらう ---- {coin,stone,blue,red,items,ark,eq,st} */
const over = (r, n = 1) => { const v = G.over[r] * n; d.items.echo = (d.items.echo || 0) + v; return v; };
S.addArk = k => { const a = d.ark[k], r = D.ARKS[k].r; if (!a) { d.ark[k] = { lv: 1, u: '', x: 0 }; return { fresh: 1 }; } if (a.x < G.lap) return { x: ++a.x }; return { echo: over(r) }; };
/* 仲間。はじめてなら、いちばん育っている仲間と同じ経験値で加わる。同じ人は5回まで重なる */
S.addChr = id => { const c = d.chr[id]; if (!c) { d.uexp[id] = Math.max(d.uexp[id] || 0, Math.min(LS.grow.total(S.cap(id)), ...[Math.max(0, ...Object.values(d.uexp))])); d.chr[id] = { x: 0 }; for (const p of d.parties) if (p.length < 3) p.push(id); return { fresh: 1 }; } if (c.x < G.lap) return { x: ++c.x }; return { echo: over(D.RANK[id]) }; };
/* 同じ装備は、専用の武器なら1本、ほかは4つまで。こえた分は、持っている物の強化（+1）になる */
S.addEq = k => { const e = D.EQ[k], l = Object.keys(d.eq).filter(i => d.eq[i].k === k); if (l.length < (e.u ? 1 : 4)) { const i = 'e' + ++d.eqn; d.eq[i] = { k, p: 0, u: '' }; return { fresh: l.length ? 0 : 1, one: 1 }; } const i = l.sort((a, b) => d.eq[a].p - d.eq[b].p)[0]; if (d.eq[i].p < 10) return { p: ++d.eq[i].p }; return { echo: over(e.r || 'R') }; };
S.give = g => { let r = null; for (const k of ['coin', 'stone', 'blue', 'red']) d[k] += g[k] || 0; for (const k in g.items || {}) d.items[k] = (d.items[k] || 0) + g.items[k]; if (g.chr) r = S.addChr(g.chr); if (g.ark) r = S.addArk(g.ark); if (g.eq) r = S.addEq(g.eq); if (g.st) { S.stamina(); d.st += S.stMax(); } return r; };
/* ---- ガチャ ---- */
const roll = t => { let v = Math.random() * 100; for (const r of ['UR', 'SSR', 'SR', 'R']) if ((v -= t[r]) < 0) return r; return t.R ? 'R' : t.SR ? 'SR' : 'SSR'; };
S.freePull = () => d.ga.day !== dayNo();
S.pullCost = k => k === 'free' ? 0 : k === 'one' ? G.one : G.step[d.ga.step];
S.pull = k => { tidy(); const c = S.pullCost(k); if (d.stone < c || (k === 'free' && !S.freePull())) return null; d.stone -= c; if (k === 'free') d.ga.day = dayNo(); const n = k === 'ten' ? 10 : 1, st = d.ga.step, out = { list: [], step: st, bonus: 0 };
  for (let i = 0; i < n; i++) { const r = roll(n === 10 && i === 9 ? (st === 4 ? G.last5 : G.last) : G.rate), p = G.pool[r], [t, id] = p[Math.random() * p.length | 0].split(':'); out.list.push({ t, k: id, r, ...(t === 'a' ? S.addArk(id) : t === 'c' ? S.addChr(id) : S.addEq(id)) }); }
  if (n === 10) { out.bonus = G.bonus[st] || 0; d.items.echo = (d.items.echo || 0) + out.bonus; d.ga.step = (st + 1) % G.step.length; } d.ga.n += n; d.ga.pt += n; write(); return out; };
/* ---- ミッション ---- */
S.note = (k, n = 1) => { tidy(); for (const o of ['d', 'w', 'a']) d.mi[o][k] = (d.mi[o][k] || 0) + n; };
const have = { clear: () => d.mi.a.clear || 0, crown: () => Object.values(d.q).reduce((a, q) => a + (q.m || []).filter(Boolean).length, 0), lv: () => S.lv('solfe'), ark: () => Object.keys(d.ark).length, ps: () => S.own().reduce((a, i) => a + S.known(i).length, 0), pull: () => d.ga.n, star: () => Object.values(obj(d.arena.rec)).flat().filter(Boolean).length, lb: () => Object.values(d.lb).reduce((a, n) => a + n, 0) };
S.missions = t => { tidy(); const m = d.mi; if (t === 'all') return D.MISSION.all.map(([n, tx, k, l, s], i) => { const c = m.ag['a' + i] || 0, j = Math.min(c, l.length - 1), q = k === 'q', v = q ? +S.cleared(l[j]) : have[k](), z = q ? 1 : l[j]; return { id: 'a' + i, t: tx.replace('$', q ? D.QUESTS.find(a => a.id === l[j]).n : z), v: Math.min(v, z), n: z, g: { stone: s[j] }, got: c >= l.length, ok: c < l.length && v >= z, pg: [Math.min(c + 1, l.length), l.length] }; });
  const c = t === 'day' ? m.d : m.w, g = t === 'day' ? m.dg : m.wg, L = D.MISSION[t]; return L.map(a => { const v = a.k === 'all' ? L.filter(b => b.k !== 'all' && (c[b.k] || 0) >= b.n).length : c[a.k] || 0; return { ...a, v: Math.min(v, a.n), got: !!g[a.id], ok: !g[a.id] && v >= a.n }; }); };
S.claim = (t, id) => { const a = S.missions(t).find(q => q.id === id); if (!a || !a.ok) return null; const g = d.mi[{ day: 'dg', week: 'wg', all: 'ag' }[t]]; g[id] = (g[id] || 0) + 1; S.give(a.g); write(); return a.g; };
S.claimAll = t => { const o = []; for (let i = 0; i < 60; i++) { const a = S.missions(t).find(q => q.ok); if (!a) break; o.push(S.claim(t, a.id)); } return o; };
S.todo = () => ['day', 'week', 'all'].some(t => S.missions(t).some(a => a.ok));
/* ---- ログイン、プレゼント ---- */
S.loginNew = () => S.cleared('s0') && d.login.day !== dayNo(); S.loginTake = () => { if (!S.loginNew()) return null; const i = d.login.n % D.LOGIN.length; d.login.day = dayNo(); d.login.n++; S.give(D.LOGIN[i]); write(); return { i, g: D.LOGIN[i] }; };
S.gifts = () => D.GIFTS.filter(([id, , f]) => !d.gift[id] && f(S)).map(([id, t, , g]) => ({ id, t, g })); S.giftTake = id => { const l = S.gifts().filter(a => !id || a.id === id); for (const a of l) { d.gift[a.id] = 1; S.give(a.g); } write(); return l.map(a => a.g); };
/* ---- 交換所 ---- t: note echo pt coin stone */
const purse = { note: [() => d.items.note || 0, v => d.items.note -= v], echo: [() => d.items.echo || 0, v => d.items.echo -= v], pt: [() => d.ga.pt, v => d.ga.pt -= v], coin: [() => d.coin, v => d.coin -= v], stone: [() => d.stone, v => d.stone -= v] }, per = p => p === 'day' ? dayNo() : p === 'week' ? weekNo() : 0;
S.have = t => purse[t][0]();
S.left = a => { if (!a.n) return Infinity; const b = d.buy[a.id]; return Array.isArray(b) && b[0] === per(a.per) ? Math.max(0, a.n - int(b[1], 0, 1e6)) : a.n; };
S.goods = t => D.MART[t].map(a => ({ ...a, g: a.g.ark === 'event' ? { ark: S.event().ark } : a.g, left: S.left(a) }));
S.trade = (t, id) => { const a = S.goods(t).find(q => q.id === id); if (!a || !a.left || S.have(t) < a.p) return null; purse[t][1](a.p); if (a.n) d.buy[id] = [per(a.per), a.n - a.left + 1]; const r = S.give(a.g) || {}; write(); return { g: a.g, ...r }; };
/* ---- イベント ---- */
S.event = () => D.EVENTS[weekNo() % D.EVENTS.length]; S.eventLeft = () => { const t = new Date(), e = new Date(t.getFullYear(), t.getMonth(), t.getDate() + 7 - (t.getDay() + 6) % 7); return Math.max(0, e - t); };
S.trainOn = q => q.days.includes(new Date().getDay());
S.playable = q => S.open(q.id) && (!q.ev || q.kind === 'try' || q.kind === 'meet' || (q.kind === 'train' ? S.trainOn(q) : S.event().id === q.kind));
/* ---- 数える ---- もとの関数に、ミッションの数えを足す */
const wrap = (k, f) => { const o = S[k]; S[k] = (...a) => { const r = o(...a); f(r, ...a); return r; }; };
wrap('win', (r, q, b) => { S.note('clear'); if (q.boss && b.did('brk')) S.note('brk'); if (b.did('ult')) S.note('ult'); if (q.ev) S.note('event'); if (r.first && q.bonus) { S.give(q.bonus); r.bonus = q.bonus; } write(); });
wrap('duelEnd', () => { S.note('arena'); write(); }); for (const k of ['arkUp', 'eqUp', 'lvUp', 'make', 'lbUp']) wrap(k, r => { if (r) { S.note('grow'); write(); } });
wrap('reset', tidy); tidy(); write();
})();
