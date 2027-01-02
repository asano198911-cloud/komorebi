/* 育成のデータと計算：アーク・パッシブ技・装備・限界突破。数値はすべて ※推定 */
(() => {
const D = LS.D, P = D.PS;
/* ---- パッシブ技 ---- c: セットに使うコスト d: 説明。on:'stat' はいつも効く（add の割合だけ上がる） */
Object.assign(P.openTune, { c: 6, d: '戦闘の始まりに、特技が早くたまる' }); Object.assign(P.weakEye, { c: 6, d: '弱点をつくと攻撃が上がる' }); Object.assign(P.critPulse, { c: 6, d: '会心が出ると会心率が上がる' }); Object.assign(P.quickTrig, { c: 5, d: '特技を使うと動きが速くなる' }); Object.assign(P.healEcho, { c: 5, d: '攻撃を受けるとHPを少し回復' }); Object.assign(P.guard, { c: 5, d: '攻撃を受けると守りが上がる' }); Object.assign(P.danger, { c: 7, d: 'HPが減ると攻撃が大きく上がる' }); Object.assign(P.heat, { c: 3, d: '地形「極暑」を防ぐ' }); Object.assign(P.quiet, { c: 3, d: '地形「静寂」を防ぐ' });
const st = (n, c, d, add) => ({ n, c, d, add, on: 'stat', cd: 999 });
Object.assign(P, {
  hp1: st('命の調べ', 3, 'HP +6%', { hp: .06 }), hp2: st('命の交響', 6, 'HP +14%', { hp: .14 }), str1: st('力の調べ', 3, '攻撃 +5%', { str: .05 }), str2: st('力の交響', 6, '攻撃 +11%', { str: .11 }), int1: st('知恵の調べ', 3, '魔力 +5%', { int: .05 }), int2: st('知恵の交響', 6, '魔力 +11%', { int: .11 }), def1: st('守りの調べ', 3, '防御 +8%', { def: .08 }), def2: st('守りの交響', 5, '防御 +18%', { def: .18 }), mp1: st('泉の調べ', 3, 'MP +15%', { mp: .15 }),
  crit1: st('するどい耳', 4, '会心率 +5%', { crit: .05 }), crit2: st('研ぎすまされた耳', 7, '会心率 +10%', { crit: .1 }), brk1: st('打ち砕く拍', 4, 'BREAKのけずり +15%', { brk: .15 }), brk2: st('粉砕の拍', 7, 'BREAKのけずり +30%', { brk: .3 }), ring1: st('早弾き', 5, '特技のたまる速さ +10%', { ring: .1 }), ult1: st('高まる序奏', 5, '超必殺技ゲージ 開始時 +15%', { ult: .15 }),
  mend: { n: '詠唱の余韻', c: 5, d: '魔法を使うと、しばらくHPが回復し続ける', on: 'magic', cd: 14, buff: ['regen', .02, 8] }, shout: { n: '勝ちどき', c: 5, d: '戦闘の始まりに攻撃が上がる', on: 'start', cd: 999, buff: ['atk', .12, 15] }, rush: { n: '追い風の足', c: 4, d: '戦闘の始まりに動きが速くなる', on: 'start', cd: 999, buff: ['spd', .15, 15] },
});
/* ---- 追加の特技 ---- 絵は同じ属性の技のものを使う */
Object.assign(D.SK, {
  boltFang: { n: '雷轟牙', el: 'bolt', dur: 1.1, from: .36, to: .86, hits: 6, mul: 3.7, area: 3, mv: 'leap', an: 'slash', fx: 'boltEdge', big: 1 }, boltCage: { n: '雷鎖の檻', el: 'bolt', dur: 1.45, from: .46, to: 1.3, hits: 10, mul: 2.2, area: 4.2, mv: 'stay', an: 'call', fx: 'boltStorm', big: 1, debuff: ['ddef', .15, 10] },
  fireTwin: { n: '双焔乱舞', el: 'fire', dur: 1.45, from: .18, to: 1.28, hits: 16, mul: 1.65, area: 2.6, mv: 'rush', an: 'spin', fx: 'fireDance' }, fireBloom: { n: '紅蓮花', el: 'fire', dur: 1.25, from: .4, to: 1.1, hits: 8, mul: 3, area: 3.8, mv: 'stay', an: 'call', fx: 'fireWheel', big: 1, debuff: ['burn', .5, 10] },
  lightHymn: { n: '加護の讃歌', el: 'light', dur: 1.1, from: .5, to: .5, hits: 0, mul: 0, area: 0, mv: 'stay', an: 'call', fx: 'lightSong', buff: ['def', .25, 12] }, lightNova: { n: '極光のフィナーレ', el: 'light', dur: 1.4, from: .46, to: 1.26, hits: 10, mul: 2.9, area: 4, mv: 'stay', an: 'call', fx: 'lightRain', magic: 1, big: 1 },
  iceFang: { n: '氷牙連突', el: 'ice', dur: 1.3, from: .28, to: 1.06, hits: 12, mul: 2, area: 2.8, mv: 'dash', an: 'slash', fx: 'iceLance', big: 1 }, iceTomb: { n: '白銀の墓標', el: 'ice', dur: 1.35, from: .5, to: 1.14, hits: 8, mul: 3.1, area: 4, mv: 'leap', an: 'slash', fx: 'iceQuake', big: 1, debuff: ['datk', .15, 10] },
});
for (const [id, a, m] of [['solfe', ['boltFang', 'boltCage'], ['breakdef', 'haste']], ['dolce', ['fireTwin', 'fireBloom'], ['breakdef', 'brave']], ['aria', ['lightHymn', 'lightNova'], ['haste']], ['grave', ['iceFang', 'iceTomb'], ['protect', 'cure']]]) { D.UNITS[id].sk.push(...a); D.UNITS[id].mg.push(...m); }
Object.assign(D.LEARN, { sk: [1, 5, 9, 13, 18], mg: [1, 4, 10, 16] });
/* ---- アーク ---- st: 最大Lvのときの上がり幅 ps: 順に覚える6つ。1人に1つ、同じアークは1つだけ */
const RAR = D.RAR = { R: { c: '#6fb4e8', max: 10, ap: 1, cost: 1, n: 1 }, SR: { c: '#e8c04a', max: 15, ap: 1.4, cost: 1.6, n: 2 }, SSR: { c: '#f08a4a', max: 20, ap: 2, cost: 2.4, n: 3 }, UR: { c: '#e86ad0', max: 25, ap: 2.8, cost: 3.5, n: 4 } };
D.AP = [10, 20, 32, 46, 62, 80];   // 1つ覚えるごとに要るAP（レア度の倍率がかかる）
D.ARKS = {
  box: { n: '砂のオルゴール', r: 'R', d: 'ふたを開けると、失くした歌が少しだけ聞こえる。', st: { hp: .06, str: .04 }, ps: ['hp1', 'str1', 'openTune', 'def1', 'crit1', 'quickTrig'] },
  bell: { n: '陽炎の鈴', r: 'R', d: '熱い風の中でだけ鳴る鈴。', st: { def: .08, hp: .05 }, ps: ['heat', 'def1', 'hp1', 'guard', 'mp1', 'brk1'] },
  metro: { n: '月夜の振り子', r: 'R', d: '機兵が千年、数え続けた拍子。', st: { str: .05, int: .05 }, ps: ['quiet', 'int1', 'str1', 'ring1', 'mp1', 'rush'] },
  flute: { n: '旅人の木笛', r: 'R', d: '旅先で子どもがくれた、手づくりの笛。', st: { int: .06, mp: .1 }, ps: ['mp1', 'int1', 'hp1', 'healEcho', 'mend', 'quiet'] },
  shell: { n: '潮騒の貝', r: 'R', d: '耳に当てると、遠い海が歌っている。', st: { hp: .08 }, ps: ['hp1', 'def1', 'healEcho', 'heat', 'guard', 'hp2'] },
  drum: { n: 'ティンパニの心臓', r: 'SR', d: 'いまも静かに拍を打つ、機兵の核。', st: { str: .09, def: .07 }, ps: ['str1', 'brk1', 'shout', 'guard', 'danger', 'str2'] },
  string: { n: '夜想の弦', r: 'SR', d: '月の光を張った一本の弦。', st: { int: .09, mp: .12 }, ps: ['int1', 'mend', 'ring1', 'mp1', 'healEcho', 'int2'] },
  horn: { n: '砂塵の角笛', r: 'SR', d: '砂漠の守備隊が、帰り道を知らせた音。', st: { hp: .1, str: .07 }, ps: ['hp1', 'rush', 'weakEye', 'crit1', 'brk1', 'hp2'] },
  organ: { n: '千年管オルガノン', r: 'SSR', d: '大機兵の胸に残っていた、さいごのパイプ。', st: { str: .12, hp: .1, int: .08 }, ps: ['str1', 'brk1', 'weakEye', 'def2', 'ult1', 'brk2'] },
  harp: { n: '双子星の竪琴', r: 'SSR', d: '二つの星が、かわるがわる弦をはじく。', st: { int: .13, mp: .15, hp: .08 }, ps: ['int1', 'healEcho', 'ring1', 'mend', 'int2', 'hp2'] },
  baton: { n: '終楽章の指揮棒', r: 'UR', d: '千年ぶりに、最後の一音を振り下ろした棒。', st: { str: .15, int: .15, crit: .04 }, ps: ['openTune', 'critPulse', 'ult1', 'ring1', 'crit2', 'str2'] },
  fork: { n: '始まりの音叉', r: 'UR', d: '世界で最初に鳴った音を、まだ覚えている。', st: { hp: .15, str: .12, int: .12, def: .1 }, ps: ['shout', 'danger', 'hp2', 'int2', 'def2', 'crit2'] },
};
/* ---- 装備 ---- t: weapon は u のキャラだけ。st: +0のときの上がり幅（+10で2倍） */
const W = (u, n, t, s, mat, coin) => ({ t: 'w', u, n, st: s, lv: t, mat, coin });
D.EQ = {
  w1s: W('solfe', '旅立ちの大剣', 1, { str: .05 }, { screw: 3 }, 300), w2s: W('solfe', '砂鉄の大剣', 5, { str: .1 }, { gear: 4, screw: 4 }, 1200), w3s: W('solfe', '月銀の雷剣', 12, { str: .16, crit: .03 }, { reed: 3, pipe: 2, gear: 4 }, 4000),
  w1d: W('dolce', '拾いものの双刃', 1, { str: .05 }, { screw: 3 }, 300), w2d: W('dolce', '歯車の双刃', 5, { str: .09, crit: .02 }, { gear: 4, screw: 4 }, 1200), w3d: W('dolce', '月銀の焔刃', 12, { str: .15, crit: .04 }, { reed: 3, pipe: 2, gear: 4 }, 4000),
  w1a: W('aria', '木の音叉杖', 1, { int: .05 }, { screw: 3 }, 300), w2a: W('aria', '砂鉄の音叉杖', 5, { int: .1 }, { gear: 4, screw: 4 }, 1200), w3a: W('aria', '月銀の星杖', 12, { int: .16, mp: .1 }, { reed: 3, pipe: 2, gear: 4 }, 4000),
  w1g: W('grave', '古い守備隊の槍', 1, { str: .05 }, { screw: 3 }, 300), w2g: W('grave', '砂鉄の氷槍', 5, { str: .09, hp: .03 }, { gear: 4, screw: 4 }, 1200), w3g: W('grave', '月銀の氷槍', 12, { str: .15, hp: .06 }, { reed: 3, pipe: 2, gear: 4 }, 4000),
  a1: { t: 'a', n: '旅人の上着', lv: 1, st: { hp: .05, def: .05 }, mat: { screw: 2 }, coin: 200 }, a2: { t: 'a', n: '歯車の胸当て', lv: 5, st: { hp: .09, def: .12 }, mat: { gear: 3, screw: 3 }, coin: 1000 }, a3: { t: 'a', n: '月銀のよろい', lv: 12, st: { hp: .15, def: .18 }, mat: { reed: 3, pipe: 1, gear: 3 }, coin: 3500 },
  r1: { t: 'r', n: 'ねじの指輪', lv: 1, st: { crit: .02 }, mat: { screw: 3 }, coin: 250 }, r2: { t: 'r', n: '早鐘の腕輪', lv: 5, st: { ring: .06 }, mat: { gear: 3, screw: 2 }, coin: 900 }, r3: { t: 'r', n: '打ち手の小手', lv: 5, st: { brk: .12 }, mat: { gear: 4 }, coin: 900 }, r4: { t: 'r', n: '終楽章の首飾り', lv: 12, st: { ult: .1, str: .05, int: .05 }, mat: { star: 1, reed: 2 }, coin: 5000 },
};
D.EQT = { w: '武器', a: '防具', r: '飾り' };
D.ARKMAT = { flute: { mat: { screw: 6 }, coin: 800 }, shell: { mat: { gear: 4, reed: 1 }, coin: 1500 } };   // 錬金所で作れるアーク
/* ---- 限界突破 ---- 1回で上限レベル+10、全能力+4%、コスト+4 */
D.LB = [{ red: 15, coin: 3000, mat: { pipe: 2 } }, { red: 40, coin: 8000, mat: { pipe: 3, star: 1 } }, { red: 80, coin: 16000, mat: { reed: 6, star: 2 } }, { red: 140, coin: 30000, mat: { pipe: 6, star: 3 } }, { red: 220, coin: 50000, mat: { reed: 10, star: 5 } }];
const SN = D.SN = { hp: 'HP', mp: 'MP', str: '攻撃', def: '防御', int: '魔力', mnd: '精神', crit: '会心率', brk: 'BREAK', ring: '特技の速さ', ult: '超必の開始量' };
const G = LS.grow = {
  BLUE: 20, PSMAX: 5,   // 青い魂1つぶんの経験値、セットできるパッシブの数
  cap: lb => 20 + lb * 10, total(l) { let t = 0; for (let i = 1; i < l; i++) t += D.need(i); return t; }, cost: (lv, lb) => 10 + Math.floor(lv * .5) + lb * 4,
  apNeed(k) { const m = RAR[D.ARKS[k].r].ap; let s = 0; return D.AP.map(v => s += Math.round(v * m)); }, got(k, ap = 0) { return G.apNeed(k).filter(v => ap >= v).length; },
  arkSt(k, lv, x = 0) { const a = D.ARKS[k], m = RAR[a.r].max, q = (.4 + .6 * (lv - 1) / (m - 1)) * (1 + x * D.LAPUP), o = {}; for (const s in a.st) o[s] = a.st[s] * q; return o; }, arkUp(k, lv) { const r = RAR[D.ARKS[k].r]; return lv >= r.max ? null : { blue: Math.round((1 + lv * .5) * r.cost), coin: Math.round(60 * lv * r.cost) }; },
  eqSt(k, p) { const o = {}, a = D.EQ[k]; for (const s in a.st) o[s] = a.st[s] * (1 + p * .1); return o; }, eqUp(k, p) { if (p >= 10) return null; const t = D.EQ[k].lv, m = t < 5 ? 'screw' : t < 12 ? 'gear' : 'reed'; return { coin: Math.round((60 + t * 40) * (p + 1)), mat: { [m]: 1 + (p / 3 | 0) } }; },
  ap: q => Math.round((8 + q.lv * 2) * (q.boss ? 1.5 : 1)),
  learn(id, t, lv) { const k = t === 'sk' ? 'sk' : 'mg'; return D.UNITS[id][k].filter((_, i) => lv >= D.LEARN[k][i]); },
  sum(...l) { const o = {}; for (const a of l) for (const k in a) o[k] = (o[k] || 0) + a[k]; return o; }, txt: o => Object.entries(o).map(([k, v]) => `${SN[k]} +${(v * 100).toFixed(v * 100 % 1 > .05 && v < .2 ? 1 : 0)}%`),
  innate: (id, lv) => D.UNITS[id].ps.filter((k, j) => P[k].on === 'terrain' || lv >= D.LEARN.ps[j]),
  /* 決まった仕上がり（サポート、ゲスト、試算用） */
  plain: (id, lv) => ({ sk: G.learn(id, 'sk', lv).slice(0, 3), mg: G.learn(id, 'mg', lv).slice(0, 3), ps: [], mod: {} }),
};
/* ---- 再演 ---- 第1章のあとに挑む強敵。育てた力をためす */
const ex = (id, place, n, d, o) => ({ id, place, no: '再演', n, d, ex: 1, ...o });
D.QUESTS.push(
  ex('x1', 'sand', '砂塵の足音・急', '楽団の残響が、あの日の演奏をくり返す。\n太鼓の拍は、前よりずっと速い。', { lv: 17, st: 5, boss: 'timpani', open: ['crawler', 'metro', 'crawler'], hp: 3.5, str: 2.1, mis: ['brk', 'noko', 'time:60'], rw: { coin: 3000, exp: 4600, rexp: 110, blue: 60, red: 30 }, box: [['gear', 4], ['pipe', 2], ['star', 1]] }),
  ex('x2', 'sand', '砂に眠る音・破', '大流砂の底で、古い音がまた目を覚ます。\nこんどの歌は、怒っている。', { lv: 23, st: 6, boss: 'organon', open: ['metro', 'crawler', 'metro'], hp: 2.2, str: 1.65, ter: 'heat', mis: ['brk', 'noko', 'hits:120'], rw: { coin: 5000, exp: 7600, rexp: 140, blue: 90, red: 50 }, box: [['pipe', 3], ['gear', 4], ['star', 1]] }),
  ex('x3', 'moon', '千年の終楽章・アンコール', '客席から、ひとりぶんの拍手がきこえた。\n楽団は、もう一度だけ立ち上がる。', { lv: 29, st: 7, boss: 'requiem', open: ['metro', 'metro', 'crawler', 'metro'], hp: 2, str: 1.6, ter: 'quiet', night: 1, mis: ['brk', 'noko', 'hits:180'], rw: { coin: 8000, exp: 12000, rexp: 180, blue: 130, red: 80 }, box: [['reed', 4], ['pipe', 3], ['star', 2]] }));
for (const [q, k] of [['s1', 'box'], ['s2', 'drum'], ['s3', 'bell'], ['s4', 'organ'], ['s5', 'metro'], ['s6', 'string'], ['s7', 'baton'], ['x1', 'horn'], ['x2', 'harp'], ['x3', 'fork']]) D.QUESTS.find(a => a.id === q).ark = k;   // はじめてのクリアでもらえる
for (const s of D.SUPPORTS) s.ark = { kanata: 'drum', minato: 'box', shiori: 'string', renji: 'organ' }[s.id];
})();
