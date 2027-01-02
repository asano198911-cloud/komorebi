/* チュートリアル。案内役リンネが、はじめて使う所で1回だけ説明する。見た印は save の tut */
(() => {
const D = LS.D, U = LS.ui, S = LS.snd, sv = LS.save, $ = U.$, el = U.el; const TOP = 'calc(max(env(safe-area-inset-top), 8px) + 2px)'; let id = 0, box = null, iv = 0;
const seen = k => !!(sv.d.tut.all || sv.d.tut[k]), mark = k => sv.put({ tut: { ...sv.d.tut, [k]: 1 } });
/* t:言葉 at:光らせる所 ok:できたか（なければ「次へ」で進む） pre:始める前の用意 */
const BASIC = b => { const me = b.me, atk = () => me.dmg, x0 = () => [me.x, me.z]; let a, p, c; return [
  { t: '<b>わたしがついてるよ！</b>まずは真ん中の赤い「攻撃」。押しつづけると、続けて斬れるよ。', at: '#bAtk', pre: () => { a = b.hits; }, ok: () => b.hits >= 3 || me.dmg > 60 },
  { t: 'いい感じ！ 次は動いてみよう。<b>戦場を指でなぞる</b>と、その方向へ走るよ。', pre: () => { p = x0(); c = 0; }, ok: () => { if (b.stick) c++; return c > 4; } },
  { t: '地面が<b class="r">赤く光ったら</b>、攻撃が来る合図。なぞって赤い所から出てね。' },
  { t: '攻撃すると、<b>特技</b>の輪がたまるよ。数字が出たら押せる合図。「雷牙一閃」を押して！', at: '.s0', pre: () => { const s = me.sk[0]; if (!s.c) { s.c = 1; } c = 0; b.usedSk = 0; }, ok: () => b.usedSk },
  { t: 'すごい！ 紫の「<b>魔法</b>」はMPを使う強い技。押して、出てきた一覧から選んでね。', at: () => $('#magic').hidden ? '#bMag' : '.mi', pre: () => { me.mr = 1; me.mp = me.mmp; b.flag.magic = 0; }, ok: () => b.flag.magic },
  { t: 'つかれたら <b>AUTO</b>。わたしたちが代わりに戦うよ。その下の <b>×1</b> を押すと、戦いが速くなる。', at: '#bAuto' },
  { t: '準備はばっちり！ <b>機兵をぜんぶ止めよう！</b>' },
]; };
const BATTLE = [
  ['unit', b => b.allies.length > 1, [{ t: '仲間が増えたね！ 下の<b>「ユニット切替」</b>か、<b>顔</b>を押すと、動かす人を変えられるよ。ほかの仲間は自分で戦ってくれる。', at: '#bUnit' }]],
  ['brk', b => b.boss.boss, [{ t: '大きいのが来た！ 名前の下の<b>BREAK</b>の線をけずりきると、ボスがしばらく倒れるよ。弱点の属性だと早くけずれる。', at: '#boss' }, { t: 'ねらう敵は<b>「ターゲット切替」</b>か、敵をじかに押して変えられるよ。', at: '#bTgt' }]],
  ['ter', b => !!b.S.terrain, [{ t: 'この場所には<b>地形効果</b>があるよ。暑い所では魔力が減るし、静かな夜は特技がたまりにくい。<b>防げる仲間</b>もいるから、編成の画面で見てみてね。' }]],
];
const MENU = {
  ark: [['ark', () => Object.keys(sv.d.ark).length, [{ t: 'これが<b>アーク</b>。古い音がこもった、ふしぎな品だよ。<b>仲間に付けて戦う</b>と、中の技を覚えられるの。' }, { t: '覚えた技は、アークを外しても<b>ずっと残る</b>よ。いろんなアークを付けかえて、たくさん覚えよう！', at: '.gr' }]]],
  arkd: [['arkd', () => 1, [{ t: '下の技を、<b>上から順に</b>覚えるよ。戦うたびに <b>AP</b> がたまって、線がいっぱいになると習得！', at: '.pr' }, { t: 'まずは<b>付けてみよう</b>。上の顔で、だれに付けるか選べるよ。', at: '.ft2 .bt:last-child' }]]],
  set: [['set', () => 1, [{ t: '覚えた技を<b>セット</b>する所だよ。特技と魔法は3つずつ。<b>パッシブ技</b>は、コストの範囲で5つまで選べるからね。' }]]],
  forge: [['forge', () => 1, [{ t: '<b>錬金所</b>では、宝箱で集めた部品から<b>装備</b>が作れるよ。まずは武器がおすすめ！', at: '.fg' }]]],
  limit: [['limit', () => 1, [{ t: 'レベルが上限になったら<b>限界突破</b>。上限が10上がって、もっと強くなれるよ。' }]]],
  home: [['home', () => 1, [{ t: '<b>ここがホーム。</b>仲間の様子を見たり、冒険の準備をしたりする所だよ。' }, { t: 'お金や石は上に出るよ。<b>スタミナ</b>は出発に使う力。時間がたつと戻るからね。', at: '.top' }, { t: '物語のつづきは、<b>この帯</b>から。さっそく行ってみよう！', at: '.ban', tap: 1 }]],
    ['ark0', () => Object.keys(sv.d.ark).length, [{ t: '<b>アーク</b>が手に入ったね！ ここで付けると、新しい技を覚えられるよ。', at: '.tabs button:nth-child(4)', tap: 1 }]],
    ['forge0', () => sv.can(D.EQ.w1s) && !Object.keys(sv.d.eq).length, [{ t: '部品が集まったよ。<b>錬金所</b>で武器を作ってみない？', at: '.fac button', tap: 1 }]],
    ['gacha0', () => sv.cleared('s1') && sv.cleared('s2') && !sv.d.ga.n, [{ t: '石がたまってきたね。<b>ガチャ</b>で、新しいアークや装備を呼べるよ。1日1回は無料！', at: '.tabs button:nth-child(5)', tap: 1 }]],
    ['event0', () => sv.cleared('s4'), [{ t: '<b>イベント</b>に参加できるようになったよ！ お祭りと、強敵と、育成のクエストがあるんだ。', at: '.bx.p' }, { t: '毎日の<b>ミッション</b>も、ここから受け取ってね。', at: '.ics button:nth-child(7)' }]],
    ['lv', () => sv.lv('solfe') >= 5, [{ t: '強くなってきたね！ 仲間は<b>レベル</b>が上がると、新しい特技や魔法を自分で覚えるよ。編成の画面でレベルを見られるよ。', at: '.tabs button:nth-child(2)' }]]],
  gacha: [['gacha', () => 1, [{ t: 'ここは<b>ガチャ</b>。ゲームで集めた<b>石</b>だけで引けるよ。本物のお金は使わないから安心してね。' }, { t: '10回引くと<b>STEP</b>が進むの。STEP 5では、最後の1回が<b>SSR以上</b>になるよ。', at: '.stp' }, { t: '出る確率は、ここで見られるよ。', at: '.gln button' }]]],
  event: [['event', () => sv.cleared('s4'), [{ t: '<b>期間限定</b>のお祭りは、1週間ごとに入れかわるよ。集めた<b>音符</b>は、交換所で品物と交換してね。' }, { t: '<b>育成</b>は曜日がわり。魂やお金、素材がたくさん集まるよ。', at: '.ptb button:nth-child(3)' }]]],
  quests: [['quests', () => 1, [{ t: '<b>クエスト</b>を選ぶ所だよ。「推奨Lv」がこちらのレベルより高いと、手ごわいから気をつけて。', at: '.qc.nx' }, { t: '王冠は<b>ミッション</b>のしるし。1つ取るごとに石がもらえるよ。', at: '.qc.nx .cw' }]],
    ['lap', () => D.QUESTS.some(q => q.st && sv.full(q.id)) && $('.qx .gold:not(.soon)'), [{ t: '王冠が3つそろったね！ これからは<b>「戦闘スキップ」</b>で、戦わずに報酬だけ受け取れるよ。', at: '.qx .gold:not(.soon)' }]]],
  party: [['party', o => !o.tab, [{ t: '<b>編成</b>の画面。仲間の絵を押すと入れかえられるよ。先頭の人を、さいしょに動かすからね。', at: '.pc' }, { t: '用意ができたら<b>「出発する」</b>！', at: '.go', tap: 1 }]]],
  arena: [['arena', () => 1, [{ t: '<b>アリーナ</b>へようこそ！ 4人対4人で、90秒の勝負だよ。' }, { t: '好きな相手を選んで、<b>陣形</b>を決めてから挑戦しよう。', at: '.af' }]]],
  arenaf: [['arenaf', o => o.k !== 'def', [{ t: '仲間を押してから、<b>置きたいマス</b>を押すと動かせるよ。', at: '.bd3.me' }, { t: '<b>前列</b>はねらわれやすいけれど、かたくなる。回復役は<b>後列</b>が安心だよ。' }]]],
  support: [['support', () => 1, [{ t: 'ここで<b>サポート</b>を1人選べるよ。回復が得意な人、守りが得意な人……困ったら回復役がおすすめ！', at: '.spc' }]]],
};
function stop() { id++; clearInterval(iv); box?.remove(); box = null; LS.game.hold = false; }
/* 手順を順に出す。最後まで見るかスキップすると true */
async function run(keys, steps, live) {
  stop(); const my = id, B = box = el('div', 'tut', `<div class="ring"></div><div class="bb" role="status"><div class="fc">${U.rinne}</div><div class="tx"><em>リンネ</em><p></p><div class="bt2"><button class="tsk">説明をスキップ</button><span></span><button class="tnx">次へ</button></div></div></div>`); $('#app').append(B);
  const ring = B.querySelector('.ring'), bb = B.querySelector('.bb'), nx = B.querySelector('.tnx'), done = () => { for (const k of [].concat(keys)) mark(k); if (my === id) stop(); };
  let skip; const skipP = new Promise(r => skip = r); B.querySelector('.tsk').onclick = async () => { S.fx('tap'); const h = LS.game.hold; LS.game.hold = true; B.style.visibility = 'hidden'; const v = await U.modal('説明をスキップ', 'チュートリアルをとばしますか？<br><small>MENUから、いつでも見直せます。</small>', [['つづける', '', 0], ['この説明だけ', 'red', 1], ['ぜんぶ', 'red', 2]]); if (my !== id) return; B.style.visibility = ''; LS.game.hold = h; if (v === 2) mark('all'); if (v) skip('skip'); };
  for (const [i, s] of steps.entries()) {
    if (my !== id) return false; s.pre?.(); B.querySelector('p').innerHTML = s.t; B.querySelector('span').textContent = `${i + 1}/${steps.length}`; const wait = !!s.ok; nx.hidden = wait; nx.textContent = i === steps.length - 1 ? 'はじめる' : '次へ'; if (!live && i === steps.length - 1) nx.textContent = s.tap ? 'わかった' : 'とじる'; B.classList.toggle('pass', wait); B.classList.toggle('tap', !!s.tap); LS.game.hold = live && !wait; S.fx('tap', .1);
    const place = () => { const A = $('#app').getBoundingClientRect(), q = typeof s.at === 'function' ? s.at() : s.at, e = q && $(q); ring.hidden = !e; B.classList.toggle('dim', !e && !wait); if (!e) { bb.style.top = live && wait ? TOP : '40%'; return; } const r = e.getBoundingClientRect(); Object.assign(ring.style, { left: r.left - A.left - 5 + 'px', top: r.top - A.top - 5 + 'px', width: r.width + 10 + 'px', height: r.height + 10 + 'px' }); if (live && wait) { bb.style.top = TOP; return; } const h = bb.offsetHeight, up = r.top - A.top - h - 16, dn = r.bottom - A.top + 16; bb.style.top = (r.top + r.height / 2 - A.top > A.height * .5 && up > 8 ? up : Math.min(dn, A.height - h - 10)) + 'px'; };
    const t = steps[i].at && !live && $(s.at); t?.scrollIntoView?.({ block: 'nearest' }); place(); clearInterval(iv); const r = await Promise.race([skipP, new Promise(res => { nx.onclick = () => { S.fx('ok'); res('next'); }; if (s.tap) ring.onclick = () => { const e = $(s.at); res('tap'); setTimeout(() => e?.click(), 0); }; else ring.onclick = null; iv = setInterval(() => { if (my !== id) return res('gone'); place(); if (wait && !LS.game.hold && s.ok()) res('ok'); }, 90); })]); clearInterval(iv);
    if (r === 'gone' || my !== id) return false; if (r === 'skip') break; if (r === 'ok') { S.fx('crown'); await U.sleep(450); }
  } done(); return true; }
LS.tut = { stop, seen, get on() { return !!box; },
  /* 戦闘が始まるとき */
  async battle(b) {
    if (b.S.id === 's0' && !seen('b')) { b.safe = 1; b.auto = false; await run('b', BASIC(b), 1); b.safe = 0; return; }
    const l = BATTLE.filter(([k, f]) => !seen(k) && f(b)); if (l.length && !(await run(l.map(a => a[0]), l.flatMap(a => a[2]), 1))) return;
    if (!seen('ult')) { const t = setInterval(() => { if (LS.game.b !== b || b.over) return clearInterval(t); if (!box && !b.cut && !b.auto && b.me.ult >= 1 && LS.game.mode === 'fight' && $('#veil').hidden) { clearInterval(t); run('ult', [{ t: '光ってる！ <b>超必殺技</b>がたまったよ。ここぞという時に押してみて！', at: '.s3' }], 1); } }, 300); }
  },
  menu(k, o) { if (!sv.cleared('s0')) return; const c = (MENU[k] || []).find(([n, f]) => !seen(n) && f(o)); if (c) setTimeout(() => { if (LS.menu.cur === k && !box && $('#veil').hidden && !$('#scr').hidden) run(c[0], c[2], 0); }, 250); },
};
})();
