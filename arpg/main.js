/* 戦闘まわりの流れ：タイトル → (menu.js) → 物語 → 登場 → 戦闘 → 結果 → (menu.js) */
(() => {
const D = LS.D, U = LS.ui, V = LS.view, F = LS.fx, S = LS.snd, $ = U.$, el = U.el, cl = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
let b = null, mode = 'title', mt = 0, paused = false, lastT = 0, speed = 1, avg = 16, run = 0, rw = null; const G = LS.game = { get b() { return b; }, get mode() { return mode; }, get mt() { return mt; }, get fps() { return 1000 / avg; }, set speed(v) { speed = v; }, errs: [], q: 'q3', scene: null, set mode(v) { mode = v; mt = 0; } };
addEventListener('error', e => G.errs.push(e.message)); addEventListener('unhandledrejection', e => G.errs.push(String(e.reason)));
/* ---- 画面の大きさ ---- 9:16の枠を中央に置き、余った上下は空と操作台でうめる */
function size() {
  const vw = innerWidth, vh = innerHeight, W = Math.min(vw, Math.floor(vh * 9 / 16)), H = W * 16 / 9, q = getComputedStyle(document.documentElement), sb = parseFloat(q.getPropertyValue('--sb')) || 0; const ex = vh - H, y = ex - Math.min(ex / 2, Math.max(sb, 14) + 8);
  const A = $('#app'); A.style.width = W + 'px'; A.style.height = vh + 'px'; A.style.setProperty('--u', W / 100 + 'px'); $('#box').style.top = y + 'px'; $('#box').style.height = H + 'px'; $('#deckbg').style.height = vh - y - H * .65 + 'px'; V.size(W, vh, H, y, Math.min(devicePixelRatio || 1, 2.5));
}
/* ---- 出来事を、絵・画面・音へ配る ---- */
const ES = { bolt: 'bolt', fire: 'fire', ice: 'ice', light: 'light' };
function events() {
  const l = b.ev; b.ev = []; for (const e of l) { F.on(e, b); const me = e.u === b.me;
    switch (e.k) {
      case 'hit': if (me) for (const k of D.STAGE.mis) if (k.startsWith('hits') && b.did(k)) mission(k); if (!e.ult) { S.fx(e.crit ? 'crit' : me && e.normal ? 'slash' : 'hit', e.crit ? .09 : me ? .03 : .07); if (e.big && !e.normal) S.fx(ES[e.el], .1); } break;
      case 'swing': if (me) S.fx('swing'); break; case 'shot': S.fx('swing', .12); break; case 'skill': U.name(e.sk.n); S.fx('skill', .1); break; case 'skfire': if (e.sk.heal) S.fx('heal'); else if (e.sk.buff) S.fx('charge1'); break; case 'cast': S.fx('cast', .2); break;
      case 'spell': U.name(e.m.n); S.fx(e.m.t === 'heal' ? 'heal' : ES[e.m.el] || 'skill'); mission('magic'); break; case 'foeact': U.name(e.n, 1); S.fx('warn'); break;
      case 'passive': U.passive(e.n); break; case 'hurt': U.hurt(e.u.i); S.fx('hurt', .07); break; case 'heal': U.heal(e.u.i, e.v); break; case 'charge': if (me) { U.pop(e.i); S.fx('charge1', .1); } break;
      case 'boom': S.fx(e.s.fx === 'slam' ? 'slam' : 'boom', .08); break; case 'die': if (!e.u.boss) S.fx('die'); break; case 'break': S.fx('brk'); U.big('<span>BREAK!</span>', 'bst b', 1300); mission('brk'); break;
      case 'ko': U.toast(e.u.n + ' が倒れた'); S.fx('boom'); break; case 'swap': S.fx('swap'); U.closeMagic(); break; case 'ult': mission('ult'); U.hush(); U.closeMagic(); S.duck(.35); setTimeout(() => b && b.cut && U.big(`<small>${e.u.d.t} ${e.u.n}</small>${e.u.d.ult.n}`, 'un', 2000), 700); break; case 'bossult': U.hush(); U.closeMagic(); S.duck(.35); U.name(b.boss.d.act?.ult || '最終楽章・天墜', 1); break; case 'cutend': S.duck(1); break;
      case 'win': win(); break; case 'lose': lose(); break;
    } }
}
const mDone = {}; function mission(k) { if (mDone[k]) return; mDone[k] = 1; if (D.STAGE.mis.includes(k)) U.toast('ミッション達成：' + D.mis(k)); }
/* ---- 毎フレーム ---- */
function frame(now) {
  requestAnimationFrame(frame); let dt = Math.min(.05, (now - lastT) / 1000 || .016); const raw = now - lastT; lastT = now; if (raw < 200) avg = avg * .95 + raw * .05; F.q = cl(F.q + (avg > 21 ? -.01 : avg < 18 ? .004 : 0), .3, 1); if (paused) return;
  for (let i = 1; i < speed; i++) step(dt, false); step(dt, true);
}
function step(dt, draw) {
  mt += dt; if (mode === 'title' || mode === 'story' || mode === 'menu') return draw && backdrop(dt); if (!b) return; const cut = b.cut;
  b.update(dt); events(); if (!b) return; F.update(b.stop > 0 ? dt * .25 : dt * (b.slow < 1 ? .15 : 1)); F.tickLater(dt);
  if (!draw) return; if (b.cut) { F[b.cut.k === 'ult' ? 'cutUlt' : 'cutBoss'](b, b.cut, dt, S.fx); U.frame(b, dt); return; } if (cut) V.follow(b, dt, 1);
  V.sky = 0; if (mode === 'intro') intro(dt); else if (mode === 'win') { for (const f of b.foes) if (!f.boss) f.stT += dt; winCam(dt); } else V.follow(b, dt); if (b.shots.length === 0 && V.sunA < 1) V.sunA = Math.min(1, V.sunA + dt);
  if (!V.begin(dt)) return; V.field(b, mode === 'intro' ? { by: G.by, a: 1, noBoss: G.by > 30 } : {}); F.draw(b, dt); F.numbers(dt); V.end(); U.frame(b, dt);
}
function backdrop(dt) { const c = V.cam, t = mt; V.sky = 0; V.zoom = 1; V.sunA = 1; V.sun = [-.16, .2]; if (mode === 'menu') return menuBack(dt, t); V.night = mode === 'story' && D.STAGE.night ? 1 : 0; if (mode === 'title') { Object.assign(c, { x: Math.sin(t * .05) * 30, y: 3, z: t * .8, p: -.12, f: .8, hc: .5 }); } else Object.assign(c, { x: t * 1.4, y: 2.4, z: t * .5, p: -.13, f: .9, hc: .52 }); if (!V.begin(dt)) return; const s = V.W / 390, y = V.y0 + V.H * .735;
  ['grave', 'aria', 'dolce', 'solfe'].forEach((id, i) => { const x = V.W * (.24 + i * .16) + (mode === 'story' ? Math.sin(t * .6 + i) * 5 : 0), w = mode === 'story' && storyStop ? 'idle' : 'run', yy = y + (i % 2) * 12 * s; V.spr('glow', x, yy, 62 * s, 16 * s, { c: [0, 0, 0], a: .5 }); V.pix(id + w + ((t * (w === 'run' ? 9 : 5) + i * 1.7 | 0) % (w === 'run' ? 6 : 4)), x, yy, 1.5 * s, {}); if (w === 'run' && Math.random() < .12) F.add({ n: 'smoke', scr: 1, x: x - 16, y: yy - 2, vx: -50, vy: 24, life: .8, s0: 14, s1: 50, c: [.9, .66, .42], a: .5, add: 0 }); }); F.update(dt); for (const p of F.P) if (p.scr) { const k = p.t / p.life; V.spr(p.n, p.x, p.y, mix(p.s0, p.s1, k), mix(p.s0, p.s1, k), { c: p.c, a: p.a * (1 - k) }); } V.end(); }
/* メニューのうしろ。ゆっくり動く景色と、舞う火の粉 */
function menuBack(dt, t) { const s = G.scene, c = V.cam; if (!s) return; V.night = s.night; const home = s.k === 'home'; V.sun = home ? [-.16, .2] : [.2, .15]; Object.assign(c, { x: Math.sin(t * .04) * 24, y: 3, z: t * .5, p: -.1, f: .8, hc: home ? .62 : .16 }); if (!V.begin(dt)) return; const k = V.W / 390;
  if (Math.random() < (home ? .3 : .16)) F.add({ n: 'glow', scr: 1, x: Math.random() * V.W, y: V.VH * (.4 + Math.random() * .6), vx: 12 + Math.random() * 22, vy: 30 + Math.random() * 50, life: 3, s0: 5 + Math.random() * 9, s1: 2, c: s.night ? [.5, .75, 1] : [1, .62, .25], a: .9, add: 1 });
  F.update(dt); for (const p of F.P) if (p.scr) { const q = p.t / p.life, z = mix(p.s0, p.s1, q) * k; V.spr(p.n, p.x + Math.sin(p.t * 2 + p.s0) * 12, p.y, z, z, { c: p.c, a: p.a * Math.sin(Math.PI * q), add: p.add }); } V.end(); }
/* ---- 物語 ---- */
let storyStop = false;
function story() { return new Promise(done => {
  mode = 'story'; mt = 0; storyStop = false; F.clear(); const E = $('#story'), P = $('#stBox p'); let i = -1, n = 0, tm, fin = false; E.hidden = false;
  const end = () => { if (fin) return; fin = true; clearInterval(tm); E.hidden = true; done(); }, show = () => { const [w, s] = D.STAGE.story[i]; storyStop = i > 0; $('#stBox b').textContent = w; n = 0; clearInterval(tm); tm = setInterval(() => { n++; P.textContent = s.slice(0, n); if (n >= s.length) clearInterval(tm); }, 38); };
  const next = () => { if (i >= 0 && n < D.STAGE.story[i][1].length) { n = 1e3; clearInterval(tm); P.textContent = D.STAGE.story[i][1]; return; } if (++i >= D.STAGE.story.length) return end(); S.fx('tap'); show(); };
  E.onclick = e => { if (e.target.id === 'stSkip') { S.fx('tap'); U.modal('SKIP', 'ストーリーをスキップしますか？', [['キャンセル', 'red', 0], ['はい', '', 1]]).then(v => v && end()); } else if (e.target.id === 'stLog') { S.fx('tap'); const d = el('div'); D.STAGE.story.slice(0, i + 1).forEach(([w, s]) => { const p = el('p', 'lg'); const t = el('b'); t.textContent = w; p.append(t, s); d.append(p); }); U.modal('LOG', d, [['CLOSE', '', 0]]); } else next(); }; next(); }); }
/* ---- 戦闘の始まり ---- */
async function start(withStory) {
  const id = ++run, d = LS.save.d; rw = null; D.STAGE = D.stage(G.q, LS.save.party(), d.sup); await U.fade(true); $('#title').hidden = true; $('#result').hidden = true; $('#scr').hidden = true; $('#hud').hidden = true; $('#deckbg').hidden = true; b = null; S.bgm(null);
  if (withStory) { const p = story(); U.fade(false); await p; await U.fade(true); } U.load(1); await U.sleep(450); if (id !== run) return;
  F.clear(); V.flash = null; V.sh = 0; V.sun = [-.16, .2]; V.night = D.STAGE.night ? 1 : 0; for (const k in mDone) delete mDone[k]; b = new LS.Battle({ auto: LS.save.d.auto, ...G.opt }); U.build(b); G.by = 99; mode = 'intro'; mt = 0; introAt = {}; Object.assign(V.cam, { x: 0, y: 7, z: -14, p: -.62, f: .62, hc: .3 }); $('#hud').hidden = false; $('#deckbg').hidden = false; U.load(0); S.bgm('battle'); U.fade(false);
}
let introAt = {};
function intro(dt) {
  const T = D.T, c = V.cam, at = (s, k, f) => { if (mt >= s && !introAt[k]) { introAt[k] = 1; f(); } }, t1 = T.introSky, t2 = t1 + T.introBoss;
  if (mt < t1) { const k = ease(cl(mt / (t1 * .8), 0, 1)); c.p = mix(-.62, .02, k); c.y = mix(8, 4.4, k); c.z = mix(-22, -15, k); c.x = mix(-5, 0, k); c.f = .66; c.hc = mix(.3, .42, k); V.zoom = 1; }
  else if (mt < t2) { const k = ease(cl((mt - t1) / T.introBoss, 0, 1)); c.p = mix(.0, .03, k); c.x = mix(1.5, 0, k); c.y = 3.6; c.z = mix(-5.6, -4.8, k); c.f = .66; c.hc = .42; G.by = (1 - ease(cl((mt - t1) / .55, 0, 1))) * 14; }
  else { G.by = 0; V.follow(b, dt * 1.7); }
  at(.35, 'ter', () => { const s = D.STAGE.terrain; if (!s) return; U.big(`<span>${s.n[0]}</span><span>${s.n[1]}</span><small>${s.d}</small>`, 'ter ' + s.c, 2500); S.fx('terrain'); });
  at(1.35, 'shi', () => { const l = b.allies.filter(u => u.im); if (!l.length) return; U.big(`<svg viewBox="-60 -60 120 120"><g fill="#9adcff22" stroke="#bfeeff"><path stroke-width="3" d="M0-54 47-27v54L0 54-47 27v-54z"/><path stroke-width="1" d="M0-44 38-22v44L0 44-38 22v-44z"/><path stroke-width="2" d="M0-33 29-16v32L0 33-29 16v-32z"/></g></svg><b>無効</b><i>${l.map(u => u.n).join('・')}</i>`, 'shi', 1300); S.fx('shield'); l.forEach(u => b.passive(u, 'terrain')); });
  at(t1, 'boss', () => { $('#boss').classList.remove('off'); S.fx('rise'); F.shake(10); }); at(t1 + .5, 'land', () => { S.fx('slam'); F.shake(16); for (let i = 0; i < 6; i++) F.dust((i - 2.5) * 2, 3.4, 2, undefined, 1.8); });
  at(t2, 'go', () => { U.big('<span>Battle Start</span>', 'bst', T.start * 1e3); S.fx('start'); });
  at(t2 + .75, 'play', () => { mode = 'fight'; b.playing = true; for (const u of b.allies) b.passive(u, 'start'); });
}
/* ---- 勝ち負け ---- */
function win() { rw = LS.save.win(D.STAGE, b); G.paid = 0; mode = 'win'; mt = 0; winAt = {}; U.closeMagic(); S.bgm(null); S.duck(1); F.flash([1, 1, 1], .9, .5); }
let winAt = {};
function winCam(dt) { const at = (s, k, f) => { if (mt >= s && !winAt[k]) { winAt[k] = 1; f(); } }, B = b.boss, c = V.cam, T = D.T.death;
  if (mt < T) { const k = 1 - Math.exp(-dt * 2.4); c.x = mix(c.x, B.x, k); c.y = mix(c.y, 4.2, k); c.z = mix(c.z, B.z - 13, k); c.p = mix(c.p, .03, k); c.hc = mix(c.hc, .4, k); G.by = 0; for (let i = 0; i < 24; i++) at(.2 + i * .13, 'x' + i, () => { const x = B.x + (Math.random() - .5) * 8, y = 1 + Math.random() * 7; F.P.length < 600 && (F.add({ n: 'star', x, y, z: B.z - 1.5, s0: 2, s1: 6.5, life: .3, c: [1, .7, .25], key: 1 }), F.flames(x, B.z - 1.5, 5, 1.2, 3.6), F.rocks(x, y, B.z - 1.5, 5, [.6, .6, .72], 9)); S.fx('boom', .12); F.shake(8); });
    at(3.35, 'end', () => { F.flash([1, 1, 1], 1, .9); S.fx('ultEnd'); B.goneFx = 1; for (let i = 0; i < 8; i++) { F.dust(B.x + (i - 4) * 1.2, B.z, 3, [.5, .4, .36], 2.4); F.rocks(B.x + (i - 4), 4, B.z, 6, [.6, .6, .72], 13); } F.add({ n: 'ring', x: B.x, y: 4, z: B.z - 1, s0: 2, s1: 26, life: .9, c: [1, .85, .5], key: 1 }); F.shake(28); }); }
  else { at(T, 'pose', () => { $('#boss').classList.add('off'); S.bgm('win'); b.allies.forEach((u, i) => { u.x = [-.9, .9, -2.5, 2.5][i]; u.z = [0, .5, 1, 1.1][i]; u.y = 0; u.f = i % 2 ? -1 : 1; if (u.hp <= 0) u.hp = 1; u.st = 'win'; u.an = 'win'; u.anT = 0; }); Object.assign(c, { x: 0, y: 2.8, z: -10.5, p: .1, f: .72, hc: .33 }); F.P = []; }); b.allies.forEach(u => u.anT += dt); c.z = mix(c.z, -9, dt * .8); if (Math.random() < .2) F.notes((Math.random() - .5) * 6, .6, 1, [1, .9, .5], 1); }
  at(T + D.T.win, 'res', result); }
async function result() {
  const id = run, t = b.time, st = D.STAGE, w = rw, R = $('#result'), al = b.allies, mx = Math.max(...al.map(u => u.dmg), 1), best = b.maxDmg, tot = al.reduce((a, u) => a + u.dmg, 0); await U.fade(true); if (id !== run) return; mode = 'result'; $('#hud').hidden = true; $('#deckbg').hidden = true;
  const head = () => { R.innerHTML = `<h2>RESULT</h2><div class="q"><small>${st.n}</small><b>${st.q}</b></div>`; R.scrollTop = 0; }, row = (n, v, c = '') => ['coin', el('div', 'rw ' + c, `<span>${n}</span><b>${v}</b>`)], h3 = n => [null, el('h3', '', n)], f = n => n.toLocaleString();
  /* 1つずつ出す。画面を押すと残りを一度に出す */
  const play = async (A, btns) => { let fast = false; const sk = () => { fast = true; }; R.addEventListener('pointerdown', sk); for (const [s, e, after] of A) { if (id !== run) return; R.append(e); if (s && !fast) { S.fx(s); await U.sleep(after ? 300 : 130); } after?.(); if (!fast) R.scrollTop = 1e5; } R.removeEventListener('pointerdown', sk); const ft = el('div', 'ft'); for (const [n, c, g] of btns) { const q = el('button', 'bt ' + c, n); q.onclick = () => { S.fx('ok'); g(); }; ft.append(q); } R.append(ft); if (!fast) R.scrollTop = 1e5; };
  head(); R.hidden = false; const A = [row('お金', '+' + f(w.coin)), row('EXP', '+' + f(w.exp)), row('青い魂', '+' + w.blue, 'bl')]; if (w.red) A.push(row('赤い魂', '+' + w.red, 're')); A.push(row('CLEAR TIME', `${t / 60 | 0}:${(t % 60).toFixed(1).padStart(4, '0')}`)); if (w.rec) A.push([null, el('span', 'rec', 'NEW RECORD!')]);
  A.push(h3('ミッション情報')); st.mis.forEach((k, i) => { const e = el('div', 'ms', `<span>${D.mis(k)}</span>`); A.push([w.got[i] ? 'crown' : 'tap', e, () => { if (w.got[i]) { e.classList.add('on'); e.append(el('em', '', w.fresh[i] ? `石+${D.G.crown}　CLEAR` : 'CLEAR')); } }]); });
  if (w.first) A.push(row('はじめてのクリア', '石 +' + D.G.clear, 'go')); if (w.comp) A.push(row('3つの王冠をそろえた', '石 +' + D.G.comp, 'go'));
  const box = el('div', 'box', '<i></i>'); A.push(h3('手に入れた品物'), ['charge1', box, () => { box.classList.add('op'); S.fx('full'); for (const [k, n] of w.box) box.append(el('span', '', LS.menu.item(k) + `<small>${D.ITEMS[k].n}</small><b>×${n}</b>`)); }]);
  if (w.up) A.push(row('ランクアップ！　スタミナ回復', 'RANK ' + LS.save.d.rank, 'go'));
  const two = () => { head(); const B = [row('TOTALダメージ', f(tot)), row('最大ダメージ', f(best)), h3('仲間のはたらき')]; for (const u of al) { const e = el('div', 'dm'); e.append(LS.portrait(u.id, 88), el('span', '', u.n + `<small>${u.sup ? 'SUPPORT ' + u.sup : 'EXP +' + f(w.exp)}</small>`), el('div', 'bar', `<i style="transform:scaleX(${u.dmg / mx});background:${D.EL[u.el].c}"></i>`), el('b', '', (u.dmg / 1e4).toFixed(0) + '万')); B.push(['tap', e]); } play(B, [['もう一度', 'red', () => LS.menu.sortie()], ['クエスト一覧へ', '', () => leave()]]); };
  U.fade(false); await U.sleep(200); if (id === run) play(A, [['次へ', '', two]]);
}
function leave() { const p = D.STAGE.place, n = LS.save.next(); LS.menu.go(n && n.place !== p && rw?.first ? 'map' : 'quests', { place: p }); }
async function lose() { const id = run; mode = 'lose'; refund(); U.closeMagic(); S.bgm(null); S.fx('lose'); await U.sleep(1700); if (id !== run) return; const v = await U.modal('GAME OVER', '全員が倒れてしまった……', [['クエスト一覧へ', 'red', 0], ['もう一度', '', 1]]); if (id !== run) return; v ? LS.menu.sortie() : leave(); }
/* 負けたとき、あきらめたときは、使ったスタミナを返す */
function refund() { if (G.paid) { LS.save.back(G.paid); G.paid = 0; } }
function quit() { run++; refund(); paused = false; b = null; F.clear(); V.flash = null; V.sh = 0; S.duck(1); for (const k of ['#hud', '#deckbg', '#result', '#story', '#title']) $(k).hidden = true; U.load(0); }
async function title() { run++; await U.fade(true); b = null; mode = 'title'; mt = 0; F.clear(); V.flash = null; V.sh = 0; $('#hud').hidden = true; $('#deckbg').hidden = true; $('#result').hidden = true; $('#story').hidden = true; $('#scr').hidden = true; $('#title').hidden = false; S.bgm('title'); U.fade(false); }
/* ---- 操作 ---- */
function input() {
  const go = (k, a) => { if (!b || !b.playing || b.cut) return false; if (b.auto && k === 'atk') return b.order(b.me, k, a); return b.order(b.me, k, a); };
  const hold = (e, f, rep) => { let t; const up = () => { clearInterval(t); e.classList.remove('hit'); }; e.addEventListener('pointerdown', ev => { ev.preventDefault(); e.setPointerCapture?.(ev.pointerId); e.classList.add('hit'); f(); if (rep) { clearInterval(t); t = setInterval(f, 90); } }); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(k, up); e.addEventListener('click', ev => { if (ev.detail === 0) f(); }); };
  hold($('#bAtk'), () => go('atk'), true); document.querySelectorAll('.sk').forEach((e, i) => hold(e, () => { if (!(i < 3 ? go('skill', i) : go('ult'))) S.fx('no', .15); })); hold($('#bTgt'), () => { if (b && !b.cut) { b.nextTarget(); S.fx('swap'); } }); hold($('#bUnit'), () => b && !b.cut && b.nextUnit()); hold($('#bMag'), () => { if (!b || b.cut || !b.playing || b.over) return; if (b.me.mr < 1 || b.me.hp <= 0) return S.fx('no'); S.fx('tap'); U.openMagic(b, k => { if (!go('magic', k)) S.fx('no'); }); });
  $('#bAuto').addEventListener('pointerdown', () => { if (!b) return; b.auto = !b.auto; b.stick = null; b.me.buf = null; LS.save.put({ auto: b.auto }); S.fx('ok'); }); $('#bMenu').addEventListener('click', menu);
  const cv = $('#cv'); let st = null; cv.addEventListener('pointerdown', e => { if (!b || !b.playing) return; st = { id: e.pointerId, x: e.clientX, y: e.clientY, m: 0 }; cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', e => { if (!st || e.pointerId !== st.id || !b) return; const dx = e.clientX - st.x, dy = e.clientY - st.y, L = Math.hypot(dx, dy); if (L > 12) { st.m = 1; b.stick = { x: dx / L, z: -dy / L }; } if (L > 60) { st.x = e.clientX - dx / L * 60; st.y = e.clientY - dy / L * 60; } });
  const end = e => { if (!st || e.pointerId !== st.id) return; if (b) { b.stick = null; if (!st.m && e.type === 'pointerup' && b.playing && !b.cut) { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let bst = null, bd = 60; for (const f of b.foes) if (f.hp > 0) { const p = V.proj(f.x, f.boss ? 4.5 : .9, f.z), d = Math.hypot(p.x - x, p.y - y) - (f.boss ? 80 : 0); if (d < bd) { bd = d; bst = f; } } if (bst) { b.lock = bst; S.fx('swap'); } } } st = null; }; cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  const K = { j: () => go('atk'), ' ': () => go('atk'), 1: () => go('skill', 0), 2: () => go('skill', 1), 3: () => go('skill', 2), 4: () => go('ult'), Tab: () => b && b.nextUnit(), t: () => b && b.nextTarget() }, held = {}; const mv = () => { if (b) { const x = (held.d || held.ArrowRight ? 1 : 0) - (held.a || held.ArrowLeft ? 1 : 0), z = (held.w || held.ArrowUp ? 1 : 0) - (held.s || held.ArrowDown ? 1 : 0); b.stick = x || z ? { x, z } : null; } };
  addEventListener('keydown', e => { if (!b || !b.playing || !$('#veil').hidden) return; held[e.key] = 1; mv(); if (K[e.key] && !(document.activeElement?.tagName === 'BUTTON' && e.key === ' ')) { K[e.key](); e.preventDefault(); } }); addEventListener('keyup', e => { if (held[e.key]) { delete held[e.key]; mv(); } });
  $('#tGo').addEventListener('click', () => { S.unlock(); S.fx('start'); LS.menu.go('home'); }); addEventListener('pointerdown', S.unlock, { passive: true }); addEventListener('pointerup', S.unlock, { passive: true }); addEventListener('contextmenu', e => e.preventDefault()); for (const k of ['gesturestart', 'dblclick']) addEventListener(k, e => e.preventDefault(), { passive: false });
  document.addEventListener('visibilitychange', () => { S.pause(document.hidden); if (document.hidden && mode === 'fight' && $('#veil').hidden) menu(); }); addEventListener('resize', size); addEventListener('orientationchange', () => setTimeout(size, 200));
}
async function menu() { if (!b || paused || b.over) return; S.fx('tap'); paused = true; const d = U.sliders(el('div')); d.append(el('p', '', '<small>戦場をなぞると移動、敵をタップすると狙いを変えられます。</small>')); const v = await U.modal('MENU', d, [['あきらめる', 'red', 1], ['つづける', '', 0]]); if (v) leave(); else paused = false; }
/* ---- 起動 ---- */
const r = document.documentElement.style; r.setProperty('--st', '0'); const pr = el('div'); pr.style.cssText = 'position:fixed;visibility:hidden;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)'; document.body.append(pr); const pc = getComputedStyle(pr); r.setProperty('--st', parseFloat(pc.paddingTop) || 0); r.setProperty('--sb', parseFloat(pc.paddingBottom) || 0);
try { V.init($('#cv')); size(); input(); $('#hud').hidden = true; $('#deckbg').hidden = true; $('#title').hidden = false; S.bgm('title'); requestAnimationFrame(frame); } catch (e) { G.errs.push(e.message); $('#title').hidden = false; $('#tGo').hidden = true; $('#tMsg').textContent = 'この端末では表示できませんでした：' + e.message; }
if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => { });
G.start = start; G.title = title; G.quit = quit;
})();
