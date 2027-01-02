/* 案内：遊び方の一覧、冒険ナビ（いまのおすすめ）、負けたときの助言、画質と見え方の設定 */
(() => {
const D = LS.D, U = LS.ui, S = LS.snd, sv = LS.save, d = sv.d, el = U.el, M = LS.menu, { B, head, foot, back, top, ic, SC } = M.kit;
/* ---- 遊び方 ---- [分け方, [題, 説明]...] */
const HELP = [
  ['戦闘の基本', ['動く・攻撃する', '戦場を指でなぞると走ります。赤い「攻撃」は、押しつづけると続けて斬れます。遠い敵には自分で走り寄ります。'], ['敵の攻撃をよける', '地面が赤く光ったら、攻撃が来る合図です。赤い所から出ればあたりません。'], ['特技', '攻撃すると、丸い輪がたまります。輪が1周すると、まん中の数字（使える回数）が1つ増えます。'], ['魔法', 'まん中の紫のボタンです。MPを使います。一覧を開いている間は、時間がとてもゆっくりになります。'], ['超必殺技', '攻撃しても、攻撃を受けてもたまります。右下のゲージがいっぱいになると使えます。']],
  ['ボスに勝つ', ['BREAK', 'ボスのHPの下にある橙色の線です。けずりきるとボスがしばらく倒れ、与えるダメージが増えます。'], ['弱点', 'WEAK と出る属性が弱点です。ダメージが1.5倍になり、BREAKも早くけずれます。'], ['地形効果', '場所ごとの特別な決まりです。編成の画面に、防げる仲間の名前が出ます。'], ['操作する人を変える', '下の「ユニット切替」か、仲間の顔を押します。ほかの仲間は自分で戦います。'], ['AUTO と速さ', '右上のAUTOで、操作する人も自動になります。その下のボタンで、1倍から3倍まで速くできます。']],
  ['強くなる', ['レベル', 'クエストに勝つと上がります。「育成」のイベントは、経験値や魂がたくさん手に入ります。'], ['アーク', '仲間に付けて戦うとAPがたまり、中の技を上から順に覚えます。覚えた技は、外しても使えます。'], ['装備', '錬金所で、宝箱から出た部品を使って作ります。同じ部品で＋10まで強くできます。'], ['限界突破', 'レベルが上限になったら、ユニットの画面でできます。上限が10上がります。'], ['技のセット', '特技と魔法は3つずつ、パッシブ技は5つまで選べます。パッシブ技にはコストの上限があります。']],
  ['集める', ['石', '王冠、ミッション、ログインボーナス、贈り物などで集まります。ガチャとスタミナの回復に使います。本物のお金は使いません。'], ['ガチャ', '10回引くごとにSTEPが進みます。1日1回は無料です。出る確率は、ガチャの画面の「確率と出る物」で見られます。'], ['スタミナ', 'クエストの出発に使います。時間がたつと戻ります。負けたときと、あきらめたときは戻ってきます。'], ['戦闘スキップ', '王冠が3つそろったクエストは、戦わずに報酬だけ受け取れます。'], ['交換所', '祭りの音符、響きのかけら、召喚の音を、品物と交換できます。']],
  ['困ったとき', ['進み具合の保存', 'この端末の中だけに、自動で保存されます。Safariの履歴とデータを消すと、いっしょに消えます。'], ['音が出ない', 'iPhoneが消音になっていないか、MENUの「曲」と「効果音」が0でないかを確かめてください。'], ['動きが重い', 'MENUの「画質」を「かるい」にしてください。「自動」でも、重いときは少しずつ軽くします。'], ['光やゆれが苦手', 'MENUの「ゆれと光をひかえめに」を入れてください。']],
];
let at = 0;
const list = () => { const w = el('div', 'hlp'), t = el('div', 'hpt'), b = el('div', 'hpb'); const fill = () => { [...t.children].forEach((e, i) => { e.classList.toggle('on', i === at); e.setAttribute('aria-pressed', i === at); }); b.innerHTML = HELP[at].slice(1).map(([h, x]) => `<h4>${h}</h4><p>${x}</p>`).join(''); b.scrollTop = 0; }; HELP.forEach(([n], i) => t.append(B('', n, () => { at = i; fill(); }, { fx: 'tap' }))); w.append(t, b); fill(); return w; };
SC.help = () => { const e = el('main', 'pl'); e.append(head('遊び方'), list()); return [top(), e, foot(back('home'))]; };

/* ---- 冒険ナビ ---- いまできることを、大事な順に */
const lvOf = () => { const p = sv.party(); return Math.round(p.reduce((a, id) => a + sv.lv(id), 0) / p.length); };
const nav = () => {
  const L = [], n = sv.next(), lv = lvOf(), add = (i, t, x, go) => L.push({ i, t, x, go }), bell = M.bell;
  if (n) add('star', `物語のつづき「${n.n}」`, lv < n.lv - 2 ? `推奨Lv ${n.lv}。いまの平均は Lv ${lv}。少し育ててから行くと安心です。` : `推奨Lv ${n.lv}。いまの平均は Lv ${lv} なので、挑戦できます。`, () => M.go('quests', { place: n.place }));
  if (bell.login()) add('gift', 'ログインボーナス', '今日の分を受け取れます。', () => M.go('home').then(() => M.login())); if (bell.mission()) add('list', 'ミッションの報酬', '受け取れる報酬があります。', () => M.go('mission')); if (bell.gift()) add('mail', 'プレゼント', '受け取っていない品物があります。', () => M.go('gift')); if (sv.cleared('s0') && sv.freePull()) add('gacha', '無料のガチャ', '今日の1回がまだ残っています。', () => M.go('gacha'));
  const bare = sv.party().find(id => !sv.arkOf(id)); if (bare && Object.values(d.ark).some(a => !a.u)) add('ark', `${D.UNITS[bare].n}にアークを付ける`, '使っていないアークがあります。付けるだけで強くなり、技も覚えます。', () => M.go('ark'));
  const top1 = sv.own().find(id => sv.lv(id) >= sv.cap(id) && D.LB[d.lb[id] || 0]); if (top1) add('unit', `${D.UNITS[top1].n}の限界突破`, `レベルが上限の${sv.cap(top1)}になっています。${sv.can(D.LB[d.lb[top1] || 0]) ? '素材もそろっています。' : '素材を集めましょう。'}`, () => M.go('limit', { id: top1 }));
  const mk = Object.keys(D.EQ).find(k => D.EQ[k].mat && !Object.values(d.eq).some(e => e.k === k) && sv.can(D.EQ[k])); if (mk) add('flask', `「${D.EQ[mk].n}」を作る`, '部品がそろっています。錬金所で作れます。', () => M.go('forge'));
  if (sv.cleared('s4')) { if (n && lv < n.lv - 2 || !n && lv < 30) add('unit', '育成のクエスト', '今日の曜日のクエストで、経験値や魂を集められます。', () => M.go('event', { tab: 'train' })); if (bell.event()) add('star', `祭り「${sv.event().n}」`, 'まだクリアしていないクエストがあります。', () => M.go('event')); }
  if (bell.tavern()) add('cup', '酒場の会話', '新しい話が聞けます。', () => M.go('tavern')); const cr = D.QUESTS.filter(q => !q.ev && !q.ex && sv.cleared(q.id) && !sv.full(q.id)); if (cr.length) add('star', '王冠を集める', `王冠がそろっていないクエストが${cr.length}つあります。そろえると石がもらえ、戦闘スキップも使えます。`, () => M.go('quests', { place: cr[0].place }));
  if (!L.length) add('sword', 'アリーナ', 'できることは全部終わっています。腕だめしをどうぞ。', () => M.go(sv.cleared(D.ARENA.open) ? 'arena' : 'map')); return L.slice(0, 6); };
SC.navi = () => { const e = el('main', 'pl'), b = el('div', 'bd sc'); nav().forEach((a, i) => { const r = el('div', 'nv' + (i ? '' : ' on'), `<span>${ic(a.i)}</span><div><b>${a.t}</b><small>${a.x}</small></div>`); r.append(B('bt' + (i ? '' : ' gold'), '行く', a.go)); b.append(r); }); e.append(head('冒険ナビ', 'いまのおすすめ'), b); return [top(), e, foot(back('home'), B('bt sm', '遊び方', () => M.go('help')))]; };

/* ---- 負けたときの助言 ---- いまの編成を見て、直せる所を2つまで。[言葉, 行き先の名前, 行き先] */
const lose = b => { const L = [], q = b.S, P = sv.party(), lv = lvOf(), un = Object.values(d.ark).some(a => !a.u), boss = b.boss?.boss && b.boss;
  if (q.lv && lv < q.lv) L.push([`推奨Lv ${q.lv}に対して、いまの平均は Lv ${lv} です。`, sv.cleared('s4') ? '育成へ' : '', () => M.go('event', { tab: 'train' })]);
  const bare = P.find(id => !sv.arkOf(id)); if (bare && un) L.push([`${D.UNITS[bare].n}にアークが付いていません。`, 'アークへ', () => M.go('ark')]);
  const noeq = P.find(id => !sv.eqOf(id, 'w')), fr = noeq && Object.keys(D.EQ).some(k => D.EQ[k].mat && sv.can(D.EQ[k])); if (fr) L.push(['作れる装備があります。', '錬金所へ', () => M.go('forge')]);
  if (boss) { const w = boss.d.weak, good = sv.own().filter(id => w.includes(D.UNITS[id].el)); if (good.length && !P.some(id => good.includes(id))) L.push([`弱点は${w.map(e => D.EL[e].n).join('と')}です。${D.UNITS[good[0]].n}を入れると有利です。`, '編成へ', () => M.go('party', { tab: 1 })]); }
  if (!b.allies.some(u => u.mg.some(k => D.MAGIC[k]?.t === 'heal'))) L.push(['回復できる仲間がいません。', sv.supOK() ? 'サポートを変える' : '', () => M.go('support')]);
  if (!L.length) L.push(['地面の赤い光から出ると、受けるダメージが大きく減ります。', '', null]); return L.slice(0, 2); };

/* ---- 見え方の設定 ---- */
U.looks = b => { const w = el('div', 'gfx', '<b>画質</b>'), r = el('div'); [['自動', 0], ['きれい', 1], ['かるい', 2]].forEach(([n, v]) => { const e = el('button', d.gfx === v ? 'on' : '', n); e.type = 'button'; e.setAttribute('aria-pressed', d.gfx === v); e.onclick = () => { sv.put({ gfx: v }); S.fx('tap'); for (const c of r.children) { c.classList.toggle('on', c === e); c.setAttribute('aria-pressed', c === e); } LS.game.look2(); }; r.append(e); }); w.append(r); const l = el('label', 'ck', `<input type="checkbox"${d.calm ? ' checked' : ''}><i></i><span>ゆれと光をひかえめに</span>`); l.firstChild.onchange = e => { sv.put({ calm: e.target.checked }); LS.game.look2(); S.fx('tap'); }; b.append(w, l); return b; };
LS.guide = { nav, lose, list, HELP };
})();
