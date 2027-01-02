/* 保存は端末の中だけ。進み具合の計算（スタミナ・報酬・ランク）もここ */
(() => {
const K = 'lastsymphonia-v2', OLD = 'lastsymphonia-v1', D = LS.D, G = D.G, now = () => Date.now(), num = (v, a) => Number.isFinite(v) ? v : a;
const def = () => ({ bgm: .6, se: .8, auto: false, wins: 0, coin: 0, stone: 50, blue: 0, red: 0, rank: 1, rexp: 0, st: G.stMax, stAt: 0, q: {}, items: {}, uexp: {}, parties: [['solfe'], ['solfe'], ['solfe']], pi: 0, sup: 'kanata', home: 'solfe', spd: 1, tut: {}, skip: { story: false, intro: false, cut: false, win: false } });
/* 仲間になったキャラ。物語で加わる */
const own = () => D.OWN.filter((id, i) => !i || D.QUESTS.some(q => q.join === id && d.q[q.id]?.c));
const d = def(); let ok = true;
/* こわれた値が入っていても、遊べる形に直して読む */
function load() { let o = {}; try { const t = localStorage.getItem(K); if (t) o = JSON.parse(t) || {}; else { const p = JSON.parse(localStorage.getItem(OLD) || '{}') || {}; o = { bgm: p.bgm, se: p.se }; } } catch { } /* v1は強さの基準がちがうので、音量だけ引きつぐ */ const b = def(); for (const k in b) { const v = o[k], t = b[k]; d[k] = v == null || typeof v !== typeof t || Array.isArray(v) !== Array.isArray(t) ? t : typeof t === 'number' ? num(v, t) : v; }
  d.parties = b.parties.map((p, i) => { const l = Array.isArray(d.parties[i]) ? [...new Set(d.parties[i].filter(u => own().includes(u)))].slice(0, 3) : []; return l.length ? l : p; }); d.pi = d.parties[d.pi] ? d.pi : 0; if (!own().includes(d.home)) d.home = b.home; if (d.sup && !D.SUPPORTS.some(s => s.id === d.sup)) d.sup = b.sup; }
const write = () => { try { localStorage.setItem(K, JSON.stringify(d)); ok = true; } catch { ok = false; } };
load();
const S = LS.save = { d, get ok() { return ok; }, put(o) { Object.assign(d, o); write(); }, reset() { Object.assign(d, def()); write(); },
  stMax: () => G.stMax + Math.floor((d.rank - 1) / 2),
  /* 時間でスタミナを戻す。left=次の1まで残り秒 */
  stamina() { const m = S.stMax(), t = now(), sec = G.stSec * 1e3; if (d.stAt > t) d.stAt = t; if (d.st >= m) { d.stAt = t; return { n: d.st, m, left: 0 }; } const g = Math.floor((t - d.stAt) / sec); if (g > 0) { d.st = Math.min(m, d.st + g); d.stAt += g * sec; write(); } return { n: d.st, m, left: d.st >= m ? 0 : Math.ceil((sec - (t - d.stAt)) / 1e3) }; },
  pay(n) { if (S.stamina().n < n) return false; d.st -= n; write(); return true; }, back(n) { d.st += n; write(); }, refill() { if (d.stone < G.refill) return false; d.stone -= G.refill; d.st += S.stMax(); write(); return true; },
  cleared: id => !!d.q[id]?.c, open(id) { const i = D.QUESTS.findIndex(q => q.id === id); return i === 0 || S.cleared(D.QUESTS[i - 1].id); }, next: () => D.QUESTS.find(q => S.open(q.id) && !S.cleared(q.id)) || null, full: id => (d.q[id]?.m || []).filter(Boolean).length === 3,
  party: () => d.parties[d.pi], own, lv: id => D.lvOf(d.uexp[id] || 0).lv, supOK: () => S.cleared(D.SUPAT),
  /* 勝ったときに1回だけ呼ぶ。もらった物を返す */
  win(s, b) { const o = d.q[s.id] || (d.q[s.id] = { c: 0, m: [0, 0, 0], best: 0 }), first = !o.c, was = S.full(s.id), got = s.mis.map(k => b.did(k)), r = { ...s.rw, first, stone: 0, got, fresh: got.map((g, i) => g && !o.m[i]), rec: !o.best || b.time < o.best, box: s.box.map(([k, n]) => [k, n + (Math.random() * 2 | 0)]), up: 0 };
    o.c++; if (r.rec) o.best = b.time; o.m = o.m.map((v, i) => v || (got[i] ? 1 : 0)); if (first) r.stone += G.clear; r.stone += r.fresh.filter(Boolean).length * G.crown; if (!was && S.full(s.id)) { r.comp = 1; r.stone += G.comp; }
    d.coin += r.coin; d.blue += r.blue; d.red += r.red; d.stone += r.stone; d.wins++; for (const [k, n] of r.box) d.items[k] = (d.items[k] || 0) + n; r.lv = {}; r.learn = []; const top = Math.max(...Object.values(d.uexp), 0);
    for (const id of own()) { if (first && s.join === id) continue; const a = S.lv(id); d.uexp[id] = (d.uexp[id] || 0) + r.exp; const z = S.lv(id); r.lv[id] = [a, z]; if (z > a) r.learn.push(...D.learned(a, z, id).map(t => D.UNITS[id].n + '：' + t)); }   // ひかえの仲間にも同じだけ入る
    if (first && s.join) { r.join = s.join; d.uexp[s.join] = top + r.exp; for (const p of d.parties) if (p.length < 3) p.push(s.join); }
    S.stamina(); d.rexp += r.rexp; while (d.rexp >= d.rank * G.rankExp) { d.rexp -= d.rank * G.rankExp; d.rank++; r.up++; d.st += S.stMax(); } write(); return r; },
};
})();
