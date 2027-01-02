/* 保存は端末の中だけ。進み具合の計算（スタミナ・報酬・ランク）もここ */
(() => {
const K = 'lastsymphonia-v2', OLD = 'lastsymphonia-v1', D = LS.D, G = D.G, now = () => Date.now(), num = (v, a) => Number.isFinite(v) ? v : a;
const def = () => ({ bgm: .6, se: .8, auto: false, wins: 0, coin: 0, stone: 50, blue: 0, red: 0, rank: 1, rexp: 0, st: G.stMax, stAt: 0, q: {}, items: {}, uexp: {}, parties: [['solfe'], ['solfe'], ['solfe']], pi: 0, sup: 'kanata', home: 'solfe', spd: 1, ark: {}, eq: {}, eqn: 0, ap: {}, set: {}, lb: {}, arena: {}, ga: {}, mi: {}, login: {}, gift: {}, buy: {}, talk: {}, evs: {}, chr: {}, gfx: 0, calm: !!globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches, tut: {}, skip: { story: false, intro: false, cut: false, win: false } });
/* 仲間になったキャラ。物語で加わる */
const own = () => D.OWN.filter((id, i) => !i || d.chr?.[id] || D.QUESTS.some(q => q.join === id && d.q[q.id]?.c)), crew = () => own().filter(i => D.CORE.includes(i));
const d = def(); let ok = true;
/* こわれた値が入っていても、遊べる形に直して読む */
function load() { let o = {}; try { const t = localStorage.getItem(K); if (t) o = JSON.parse(t) || {}; else { const p = JSON.parse(localStorage.getItem(OLD) || '{}') || {}; o = { bgm: p.bgm, se: p.se }; } } catch { } /* v1は強さの基準がちがうので、音量だけ引きつぐ */ const b = def(); for (const k in b) { const v = o[k], t = b[k]; d[k] = v == null || typeof v !== typeof t || Array.isArray(v) !== Array.isArray(t) ? t : typeof t === 'number' ? num(v, t) : v; }
  d.parties = b.parties.map((p, i) => { const l = Array.isArray(d.parties[i]) ? [...new Set(d.parties[i].filter(u => own().includes(u)))].slice(0, 3) : []; return l.length ? l : p; }); d.pi = d.parties[d.pi] ? d.pi : 0; if (!own().includes(d.home)) d.home = b.home; fix(); if (d.sup && !D.SUPPORTS.some(s => s.id === d.sup)) d.sup = b.sup; }
/* 育成の値を、遊べる形に整える。アークは、クリアずみのクエストの分をここで渡す（前からの保存でも受け取れる） */
function fix() { const int = (v, a, b) => Number.isFinite(v) ? Math.max(a, Math.min(b, v | 0)) : a, O = D.OWN; for (const k in d.ark) { const a = d.ark[k]; if (!D.ARKS[k] || !a || typeof a !== 'object') delete d.ark[k]; else d.ark[k] = { lv: int(a.lv, 1, D.RAR[D.ARKS[k].r].max), u: O.includes(a.u) ? a.u : '', x: int(a.x, 0, D.GACHA.lap) }; }
  for (const q of D.QUESTS) if (q.ark && d.q[q.id]?.c && !d.ark[q.ark]) d.ark[q.ark] = { lv: 1, u: '', x: 0 }; for (const k in d.eq) { const e = d.eq[k]; if (!e || !D.EQ[e.k]) delete d.eq[k]; else d.eq[k] = { k: e.k, p: int(e.p, 0, 10), u: O.includes(e.u) ? e.u : '' }; }
  for (const id in d.chr) if (!D.RANK[id] || !d.chr[id] || typeof d.chr[id] !== 'object') delete d.chr[id]; else d.chr[id] = { x: int(d.chr[id].x, 0, D.GACHA.lap) };
  for (const id in d.ap) if (!d.ap[id] || typeof d.ap[id] !== 'object') delete d.ap[id]; for (const id in d.set) if (!d.set[id] || typeof d.set[id] !== 'object') delete d.set[id]; for (const id in d.lb) d.lb[id] = int(d.lb[id], 0, D.LB.length); }
const write = () => { try { localStorage.setItem(K, JSON.stringify(d)); ok = true; } catch { ok = false; } };
load();
const S = LS.save = { d, write, get ok() { return ok; }, put(o) { Object.assign(d, o); write(); }, reset() { Object.assign(d, def()); write(); },
  stMax: () => G.stMax + Math.floor((d.rank - 1) / 2),
  /* 時間でスタミナを戻す。left=次の1まで残り秒 */
  stamina() { const m = S.stMax(), t = now(), sec = G.stSec * 1e3; if (d.stAt > t) d.stAt = t; if (d.st >= m) { d.stAt = t; return { n: d.st, m, left: 0 }; } const g = Math.floor((t - d.stAt) / sec); if (g > 0) { d.st = Math.min(m, d.st + g); d.stAt += g * sec; write(); } return { n: d.st, m, left: d.st >= m ? 0 : Math.ceil((sec - (t - d.stAt)) / 1e3) }; },
  pay(n) { if (S.stamina().n < n) return false; d.st -= n; write(); return true; }, back(n) { d.st += n; write(); }, refill() { if (d.stone < G.refill) return false; d.stone -= G.refill; d.st += S.stMax(); write(); return true; },
  cleared: id => !!d.q[id]?.c, open(id) { const i = D.QUESTS.findIndex(q => q.id === id), n = D.QUESTS[i].need; if (n) return n.every(S.cleared); return i <= 0 || S.cleared(D.QUESTS[i - 1].id); }, next: () => D.QUESTS.find(q => !q.ex && S.open(q.id) && !S.cleared(q.id)) || null, full: id => (d.q[id]?.m || []).filter(Boolean).length === 3,
  party: () => d.parties[d.pi], own, crew, lv: id => Math.min(S.cap(id), D.lvOf(d.uexp[id] || 0).lv), cap: id => LS.grow.cap(d.lb[id] || 0), exp(id, n) { d.uexp[id] = Math.min((d.uexp[id] || 0) + n, LS.grow.total(S.cap(id))); },
  /* ---- 育成 ---- */
  arkOf: id => Object.keys(d.ark).find(k => d.ark[k].u === id) || '', eqOf: (id, t) => Object.keys(d.eq).find(k => d.eq[k].u === id && D.EQ[d.eq[k].k].t === t) || '', apOf: (id, k) => d.ap[id]?.[k] || 0,
  known(id) { const s = new Set(); for (const k in d.ap[id] || {}) if (D.ARKS[k]) D.ARKS[k].ps.slice(0, LS.grow.got(k, d.ap[id][k])).forEach(p => s.add(p)); for (const p of LS.grow.innate(id, 999)) s.delete(p); return [...s]; },
  cost: id => LS.grow.cost(S.lv(id), d.lb[id] || 0),
  /* いまのセット。足りない所は、覚えた技で自動でうめる */
  set(id) { const g = LS.grow, lv = S.lv(id), c = d.set[id] || {}, f = (l, k) => { const a = (Array.isArray(l) ? l : []).filter((v, i, z) => k.includes(v) && z.indexOf(v) === i).slice(0, 3); for (const v of k) if (a.length < 3 && !a.includes(v)) a.push(v); return a; }, K = S.known(id); let n = S.cost(id); const ps = (Array.isArray(c.ps) ? c.ps : []).filter((v, i, z) => K.includes(v) && z.indexOf(v) === i && (n -= D.PS[v].c) >= 0).slice(0, g.PSMAX); return { sk: f(c.sk, g.learn(id, 'sk', lv)), mg: f(c.mg, g.learn(id, 'mg', lv)), ps }; },
  setTo(id, o) { d.set[id] = { ...S.set(id), ...o }; write(); },
  kit(id) { const g = LS.grow, s = S.set(id), a = S.arkOf(id), L = [{}]; if (a) L.push(g.arkSt(a, d.ark[a].lv, d.ark[a].x)); for (const t of ['w', 'a', 'r']) { const e = S.eqOf(id, t); if (e) L.push(g.eqSt(d.eq[e].k, d.eq[e].p)); } for (const p of [...g.innate(id, S.lv(id)), ...s.ps]) if (D.PS[p].add) L.push(D.PS[p].add); const b = (d.lb[id] || 0) * .04 + (d.chr[id]?.x || 0) * D.GACHA.cup; if (b) L.push({ hp: b, mp: b, str: b, def: b, int: b, mnd: b }); return { ...s, mod: g.sum(...L) }; },
  stat: id => D.stat(id, S.lv(id), 1, S.kit(id).mod), power(id) { const q = S.stat(id), m = S.kit(id).mod; return Math.round(q.hp * .35 + q.def * 2 + Math.max(q.str, q.int) * 9 * (1 + (m.crit || 0) * .5 + (m.ring || 0) * .4)); },
  /* 支払い。足りなければ何もしない */
  can: c => (c.coin || 0) <= d.coin && (c.blue || 0) <= d.blue && (c.red || 0) <= d.red && Object.entries(c.mat || {}).every(([k, n]) => (d.items[k] || 0) >= n),
  buy(c) { if (!S.can(c)) return false; d.coin -= c.coin || 0; d.blue -= c.blue || 0; d.red -= c.red || 0; for (const k in c.mat || {}) d.items[k] -= c.mat[k]; return true; },
  wear(id, k) { for (const a in d.ark) if (d.ark[a].u === id) d.ark[a].u = ''; if (k) d.ark[k].u = id; write(); }, equip(id, t, k) { const o = S.eqOf(id, t); if (o) d.eq[o].u = ''; if (k) d.eq[k].u = id; write(); },
  /* おすすめ装備：空いている物の中から、いちばん戦力が上がる組を選ぶ。ほかの仲間の物は取らない */
  best(id) { const pick = (l, on) => { let b = '', v = -1; for (const k of l) { on(k); const q = S.power(id); if (q > v) { v = q; b = k; } } on(b); }; for (const t of ['w', 'a', 'r']) pick(['', ...Object.keys(d.eq).filter(k => { const e = D.EQ[d.eq[k].k]; return e.t === t && D.fits(e, id) && (!d.eq[k].u || d.eq[k].u === id); })], k => S.equip(id, t, k)); pick(['', ...Object.keys(d.ark).filter(k => !d.ark[k].u || d.ark[k].u === id)], k => S.wear(id, k)); },
  arkUp(k) { const c = LS.grow.arkUp(k, d.ark[k].lv); if (!c || !S.buy(c)) return false; d.ark[k].lv++; write(); return true; }, eqUp(k) { const c = LS.grow.eqUp(d.eq[k].k, d.eq[k].p); if (!c || !S.buy(c)) return false; d.eq[k].p++; write(); return true; },
  make(k) { const a = D.ARKMAT[k]; if (a ? d.ark[k] || !S.buy(a) : !S.buy(D.EQ[k])) return ''; if (a) { d.ark[k] = { lv: 1, u: '', x: 0 }; write(); return k; } const n = 'e' + ++d.eqn; d.eq[n] = { k, p: 0, u: '' }; write(); return n; },
  sell(k) { const e = d.eq[k]; if (!e || e.u) return 0; const v = Math.round(D.EQ[e.k].coin * .3); delete d.eq[k]; d.coin += v; write(); return v; },
  upCost: (id, n) => { const l = S.lv(id), t = Math.min(l + n, S.cap(id)); return t <= l ? null : { to: t, blue: Math.ceil((LS.grow.total(t) - (d.uexp[id] || 0)) / LS.grow.BLUE) }; }, lvUp(id, n) { const c = S.upCost(id, n); if (!c || !S.buy({ blue: c.blue })) return null; const a = S.lv(id); d.uexp[id] = Math.max(d.uexp[id] || 0, LS.grow.total(c.to)); write(); return D.learned(a, c.to, id); },
  lbUp(id) { const n = d.lb[id] || 0, c = D.LB[n]; if (!c || S.lv(id) < S.cap(id) || !S.buy(c)) return false; d.lb[id] = n + 1; write(); return true; },
  /* ---- アリーナ ---- 陣形は [キャラ, マス] の並び。こわれていたら、はじめの形に直す */
  arena() { const a = d.arena, O = own(), day = new Date().toDateString(), dflt = { grave: 1, solfe: 2, dolce: 5, aria: 10 }; for (const k of ['atk', 'def']) { const used = new Set(), l = (Array.isArray(a[k]) ? a[k] : []).filter(p => Array.isArray(p) && O.includes(p[0]) && Number.isInteger(p[1]) && p[1] >= 0 && p[1] < 12 && !used.has(p[0]) && !used.has(p[1]) && used.add(p[0]) && used.add(p[1])).slice(0, 4); for (const id of O) if (l.length < 4 && !l.some(p => p[0] === id)) { let c = dflt[id] ?? 0; while (l.some(p => p[1] === c)) c = (c + 1) % 12; l.push([id, c]); } a[k] = l; } if (!a.rec || typeof a.rec !== 'object') a.rec = {}; if (a.day !== day) { a.day = day; a.n = 0; a.dw = 0; } a.n = num(a.n, 0); a.auto = !!a.auto; return a; },
  arenaTeam: k => S.arena()[k].map(([id, cell]) => ({ id, lv: S.lv(id), cell, ...S.kit(id) })),
  /* 試合のあとに1回だけ。星は初めて取った分だけ石になる */
  duelEnd(o, b) { const a = S.arena(), A = D.ARENA, r = { coin: 0, stone: 0, fresh: [0, 0, 0] }; if (b.def) { if (b.win && !a.dw) { a.dw = 1; r.stone = A.win; } } else { const c = Array.isArray(a.rec[o.id]) ? a.rec[o.id] : [0, 0, 0]; r.fresh = b.stars.map((s, i) => s && !c[i]); a.rec[o.id] = c.map((v, i) => v || b.stars[i] ? 1 : 0); r.stone = r.fresh.filter(Boolean).length * A.star; if (b.win) { if (a.n < A.day) { r.auto = b.onlyAuto; r.coin = Math.round(A.coin(o.lv) * (b.onlyAuto ? A.auto : 1)); } a.n++; } } d.coin += r.coin; d.stone += r.stone; write(); return r; },
  supOK: () => S.cleared(D.SUPAT),
  /* 勝ったときに1回だけ呼ぶ。もらった物を返す */
  win(s, b) { const o = d.q[s.id] || (d.q[s.id] = { c: 0, m: [0, 0, 0], best: 0 }), first = !o.c, was = S.full(s.id), got = s.mis.map(k => b.did(k)), gem = D.gem(s), r = { ...s.rw, gem, first, stone: 0, got, fresh: got.map((g, i) => g && !o.m[i]), rec: !o.best || b.time < o.best, box: s.box.map(([k, n]) => [k, n + (Math.random() * 2 | 0)]), up: 0 };
    o.c++; if (r.rec) o.best = b.time; o.m = o.m.map((v, i) => v || (got[i] ? 1 : 0)); if (first) r.stone += gem.clear; r.stone += r.fresh.filter(Boolean).length * gem.crown; if (!was && S.full(s.id)) { r.comp = 1; r.stone += gem.comp; }
    d.coin += r.coin; d.blue += r.blue; d.red += r.red; d.stone += r.stone; d.wins++; for (const [k, n] of r.box) d.items[k] = (d.items[k] || 0) + n; r.lv = {}; r.learn = []; const top = Math.max(...Object.values(d.uexp), 0);
    for (const id of own()) { if (first && s.join === id) continue; const a = S.lv(id); S.exp(id, r.exp); const z = S.lv(id); r.lv[id] = [a, z]; if (z > a) r.learn.push(...D.learned(a, z, id).map(t => D.UNITS[id].n + '：' + t)); }   // ひかえの仲間にも同じだけ入る
    r.ap = LS.grow.ap(s); r.ark = {}; for (const id of S.party()) { const k = S.arkOf(id); if (!k) continue; const kn = S.known(id), m = d.ap[id] || (d.ap[id] = {}), a = LS.grow.got(k, m[k]), full = LS.grow.apNeed(k)[5]; m[k] = Math.min(full, (m[k] || 0) + r.ap); const z = LS.grow.got(k, m[k]), nw = S.known(id).filter(p => !kn.includes(p)); r.ark[id] = { k, a, z, nw };
      for (const p of nw) { const c = S.set(id); if (c.ps.length < LS.grow.PSMAX && c.ps.reduce((t, q) => t + D.PS[q].c, 0) + D.PS[p].c <= S.cost(id)) d.set[id] = { ...c, ps: [...c.ps, p] }; } }   // 覚えた技は、空きがあれば自動でセット
    if (first && s.ark) { if (S.addArk(s.ark).fresh) r.newArk = s.ark; }
    if (first && s.join) { r.join = s.join; d.uexp[s.join] = top + r.exp; for (const p of d.parties) if (p.length < 3) p.push(s.join); }
    S.stamina(); d.rexp += r.rexp; while (d.rexp >= d.rank * G.rankExp) { d.rexp -= d.rank * G.rankExp; d.rank++; r.up++; d.st += S.stMax(); } write(); return r; },
};
})();
