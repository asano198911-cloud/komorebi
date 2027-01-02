/* 数値はすべてここ。※推定 = 参考動画から確かめられなかった仮の値 */
window.LS = window.LS || {};
LS.D = {
  title: 'ラストシンフォニア',
  /* ---- 全体の決まり ---- */
  R: {
    weak: 1.5,          // ※推定 弱点の倍率
    resist: .6,         // ※推定 耐性の倍率
    crit: 1.5,          // ※推定 会心の倍率
    breakSec: 8,        // ※推定 BREAKで倒れている秒数
    breakMul: 1.5,      // ※推定 BREAK中のダメージ倍率
    skillSec: 10,       // ※推定 特技1回分がたまる秒数
    skillMax: 3,        // ※推定 ためられる回数
    hitRing: .012,      // ※推定 通常攻撃1ヒットでたまる特技の量（1=1回分）
    magicSec: 4,        // ※推定 魔法を続けて使えるまでの秒数
    magicSlow: .06,     // ※推定 魔法の一覧を開いている間の時間の速さ
    ultStart: .45,      // ※推定 戦闘が始まるときの超必殺技ゲージ
    ultHit: .0034,       // ※推定 1ヒットでたまる超必殺技ゲージ
    ultHurt: .02,       // ※推定 攻撃を受けたときにたまる量
    ultSec: .006,       // ※推定 1秒ごとに自然にたまる量
    mpSec: 2.2,         // ※推定 1秒ごとのMP回復
    stopN: .04, stopS: .09, stopL: .12,   // ※推定 当たった瞬間に止まる秒（通常・強い・とても強い）
    combo: 1.3,         // ※推定 HITSの数字が消えるまでの秒数
    buffer: .5,         // ※推定 先行入力を覚えておく秒数
    atkK: 4.9, defK: 2.1,  // ダメージ =（攻撃×atkK − 防御×defK）× 技の倍率
    field: { x: 11, z0: -4.2, z1: 4.6 },
  },
  /* ---- 演出の長さ（秒）。動画での目安 ---- */
  T: { introSky: 3.2, introBoss: 1.7, start: 1.3, bossUlt: 9, ult: 15, death: 4.2, win: 2.6 },
  EL: {
    fire: { n: '火', c: '#ff6a2a', c2: '#ffd24a' }, ice: { n: '氷', c: '#62c8ff', c2: '#e6fbff' }, wood: { n: '樹', c: '#5fd84a', c2: '#e2ff9a' },
    bolt: { n: '雷', c: '#ffd92e', c2: '#fffbd0' }, light: { n: '光', c: '#fff0a0', c2: '#ffffff' }, dark: { n: '闇', c: '#a04aff', c2: '#e6b8ff' }, none: { n: '無', c: '#dfe6f4', c2: '#ffffff' },
  },
  /* 効果：k=種類 v=強さ。g=味方に良い */
  BUFF: {
    atk: { n: '攻', c: '#d8432c', up: 1 }, def: { n: '守', c: '#3474d8', up: 1 }, spd: { n: '速', c: '#2ca870', up: 1 }, regen: { n: '癒', c: '#48b83a', up: 1 }, crit: { n: '会', c: '#d89a22', up: 1 }, ring: { n: '技', c: '#a03cc8', up: 1 },
    ddef: { n: '守', c: '#4a4a86', up: 0 }, datk: { n: '攻', c: '#6a3a6a', up: 0 }, burn: { n: '炎', c: '#c84a1a', up: 0 }, shock: { n: '痺', c: '#b8a01a', up: 0 }, chill: { n: '凍', c: '#3a8ab8', up: 0 }, slow: { n: '遅', c: '#555e78', up: 0 },
  },
  /* ---- 魔法 ---- t: atk / heal / buff / debuff */
  MAGIC: {
    spark: { n: 'サンダーコード', el: 'bolt', mp: 38, t: 'atk', mul: 2.2, hits: 6, area: 3, d: '敵のまわりに雷を6回落とす' },
    brave: { n: 'ブレイブノート', el: 'light', mp: 30, t: 'buff', buff: ['atk', .25, 15], d: '味方全員の攻撃を上げる' },
    flare: { n: 'フレアカデンツァ', el: 'fire', mp: 42, t: 'atk', mul: 2.6, hits: 6, area: 3.4, d: '大きな火柱で焼く', debuff: ['burn', .5, 8] },
    haste: { n: 'プレスト', el: 'wood', mp: 32, t: 'buff', buff: ['spd', .25, 15], d: '味方全員の動きを速くする' },
    cure: { n: 'ヒールアリア', el: 'light', mp: 46, t: 'heal', heal: .34, d: '味方全員のHPを回復し、倒れた味方を起こす' },
    protect: { n: 'プロテクション', el: 'light', mp: 34, t: 'buff', buff: ['def', .3, 15], d: '味方全員の受けるダメージを減らす' },
    holy: { n: 'ルクスフォール', el: 'light', mp: 52, t: 'atk', mul: 3, hits: 7, area: 3, d: '空から光の柱を落とす' },
    frost: { n: 'グラシアレ', el: 'ice', mp: 40, t: 'atk', mul: 2.4, hits: 6, area: 3.2, d: '氷の柱でつらぬく', debuff: ['chill', .1, 8] },
    breakdef: { n: 'ディスコード', el: 'dark', mp: 36, t: 'debuff', debuff: ['ddef', .2, 15], area: 4, d: '敵の守りを下げる' },
  },
  /* ---- 味方 ----
     通常攻撃 combo: [コマ, 長さ, 当たる時刻[], 倍率, 前進]  特技 sk: 下の SK */
  UNITS: {
    solfe: {
      n: 'ソルフェ', t: '雷鳴の剣士', el: 'bolt', lv: 100, hp: 19840, mp: 262, str: 1710, def: 1240, int: 920, mnd: 980, spd: 7.4, crit: .24, reach: 2.1, resist: 'heat',
      combo: [['atkA', .36, [.15], 1, .7], ['atkB', .36, [.15], 1, .6], ['atkC', .4, [.14, .22], .75, 1.1], ['atkD', .62, [.3, .36, .42], 1.05, 1.2]],
      sk: ['boltEdge', 'boltRush', 'boltStorm'], ult: { n: '終奏・雷帝交響剣', mo: ['喚雷の序奏', '迅雷の飛天', '天雷の斬撃', '雷帝交響剣'], mul: 8.4 }, mg: ['spark', 'brave'],
      ps: ['openTune', 'weakEye', 'critPulse', 'heat'],
    },
    dolce: {
      n: 'ドルチェ', t: '紅蓮の双刃', el: 'fire', lv: 100, hp: 15420, mp: 214, str: 1580, def: 1010, int: 1060, mnd: 900, spd: 8.6, crit: .34, reach: 1.7,
      combo: [['atkA', .26, [.1, .15], .55, .6], ['atkB', .26, [.1, .15], .55, .6], ['atkC', .28, [.1, .16], .6, .9], ['spin', .36, [.08, .17, .26], .5, .5], ['atkD', .5, [.24, .3, .36], .85, 1]],
      sk: ['fireDance', 'fireCross', 'fireWheel'], ult: { n: '終奏・紅蓮輪舞曲', mo: ['紅蓮の炎舞', '烈火の旋風', '螺旋双刃斬', '紅蓮輪舞曲'], mul: 11.5 }, mg: ['flare', 'haste'],
      ps: ['quickTrig', 'critPulse', 'danger'],
    },
    aria: {
      n: 'アリア', t: '星詠みの歌姫', el: 'light', lv: 100, hp: 12860, mp: 618, str: 980, def: 1060, int: 1690, mnd: 1820, spd: 6.8, crit: .14, resist: 'quiet', reach: 6.5, magic: 1, healer: 1,
      combo: [['atkA', .44, [.2], 1, 0], ['atkB', .44, [.2], 1, 0], ['atkC', .54, [.22, .32], .8, 0]],
      sk: ['lightRain', 'lightWave', 'lightSong'], ult: { n: '終奏・天星の聖歌', mo: ['聖唱の祈祷', '光芒の昇天', '天星の導き', '天星の聖歌'], mul: 11.5 }, mg: ['cure', 'protect', 'holy'],
      ps: ['healEcho', 'openTune', 'guard', 'quiet'],
    },
    grave: {
      n: 'グラーヴェ', t: '氷河の守護槍', el: 'ice', lv: 100, hp: 27960, mp: 384, str: 1760, def: 1620, int: 1100, mnd: 1280, spd: 6.2, crit: .18, reach: 2.7,
      combo: [['atkC', .44, [.16, .24], .75, .9], ['atkA', .46, [.2], 1.35, .6], ['atkB', .42, [.14, .22], .75, .9], ['atkD', .72, [.36, .42, .48], 1.15, 1.2]],
      sk: ['iceLance', 'iceQuake', 'iceGuard'], ult: { n: '終奏・氷河の葬送曲', mo: ['氷河の闘気', '氷槍の猛進', '凍土の崩撃', '氷河の葬送曲'], mul: 8.2 }, mg: ['frost', 'breakdef'],
      ps: ['guard', 'danger', 'weakEye'],
    },
  },
  /* ---- 特技 ---- hits: 当たる回数, from〜to: 当たる時間, area: 広さ, mv: 動き(dash/leap/stay) fx: 演出名 */
  SK: {
    boltEdge: { n: '雷牙一閃', el: 'bolt', dur: 1.0, from: .28, to: .78, hits: 8, mul: 2.3, area: 2.6, mv: 'dash', an: 'slash', fx: 'boltEdge', big: 1, debuff: ['shock', .1, 8] },
    boltRush: { n: '迅雷連舞', el: 'bolt', dur: 1.5, from: .2, to: 1.34, hits: 14, mul: 1.65, area: 2.4, mv: 'rush', an: 'rush', fx: 'boltRush' },
    boltStorm: { n: '天雷招来', el: 'bolt', dur: 1.5, from: .5, to: 1.36, hits: 12, mul: 2.3, area: 4.4, mv: 'stay', an: 'call', fx: 'boltStorm', big: 1, buff: ['atk', .15, 12, 1] },
    fireDance: { n: '火炎輪舞', el: 'fire', dur: 1.2, from: .16, to: 1.02, hits: 14, mul: 1.5, area: 2.5, mv: 'rush', an: 'spin', fx: 'fireDance' },
    fireCross: { n: '紅蓮十字', el: 'fire', dur: 1.05, from: .36, to: .84, hits: 8, mul: 2.5, area: 2.8, mv: 'leap', an: 'slash', fx: 'fireCross', big: 1, debuff: ['burn', .5, 8] },
    fireWheel: { n: '焔の小夜曲', el: 'fire', dur: 1.3, from: .4, to: 1.16, hits: 10, mul: 2, area: 3.6, mv: 'stay', an: 'call', fx: 'fireWheel', buff: ['crit', .2, 12] },
    lightRain: { n: '星屑のアリア', el: 'light', dur: 1.4, from: .46, to: 1.3, hits: 12, mul: 1.9, area: 3.8, mv: 'stay', an: 'call', fx: 'lightRain', magic: 1 },
    lightWave: { n: '光輪のコード', el: 'light', dur: 1.2, from: .4, to: 1, hits: 8, mul: 2.6, area: 3, mv: 'stay', an: 'call', fx: 'lightWave', magic: 1, debuff: ['datk', .15, 10] },
    lightSong: { n: '癒しの子守歌', el: 'light', dur: 1.1, from: .5, to: .5, hits: 0, mul: 0, area: 0, mv: 'stay', an: 'call', fx: 'lightSong', heal: .24, buff: ['regen', .025, 10] },
    iceLance: { n: '氷槍穿孔', el: 'ice', dur: 1.15, from: .3, to: .9, hits: 9, mul: 2.3, area: 2.8, mv: 'dash', an: 'slash', fx: 'iceLance', big: 1, debuff: ['chill', .1, 8] },
    iceQuake: { n: '凍土崩落', el: 'ice', dur: 1.3, from: .48, to: 1.08, hits: 8, mul: 2.7, area: 3.8, mv: 'leap', an: 'slash', fx: 'iceQuake', big: 1 },
    iceGuard: { n: '氷壁の前奏', el: 'ice', dur: 1.0, from: .5, to: .5, hits: 0, mul: 0, area: 0, mv: 'stay', an: 'call', fx: 'iceGuard', buff: ['def', .3, 14] },
  },
  /* ---- パッシブ ---- on: 発動のきっかけ cd: 次まで */
  PS: {
    openTune: { n: '開幕の調べ', on: 'start', cd: 999, buff: ['ring', .5, 12] },
    weakEye: { n: '弱点看破', on: 'weak', cd: 9, buff: ['atk', .12, 8] },
    critPulse: { n: '会心の鼓動', on: 'crit', cd: 10, buff: ['crit', .12, 8] },
    quickTrig: { n: '早鐘の指先', on: 'skill', cd: 9, buff: ['spd', .15, 7] },
    healEcho: { n: '癒しの残響', on: 'hurt', cd: 8, heal: .06 },
    guard: { n: '鉄壁の構え', on: 'hurt', cd: 11, buff: ['def', .2, 8] },
    danger: { n: '逆境の旋律', on: 'low', cd: 20, buff: ['atk', .3, 12] },
    heat: { n: '暑さ無効', on: 'terrain', cd: 999 },
    quiet: { n: '静寂無効', on: 'terrain', cd: 999 },
  },
  /* ---- 敵 ---- */
  FOES: {
    organon: { n: 'オルガノン', lv: 110, hp: 18240000, str: 1900, def: 900, weak: ['bolt', 'ice'], resist: ['dark'], brk: 1, boss: 1, r: 3.6, rz: 2.2, pos: [0, 5.4] },
    timpani: { n: 'ティンパニ', lv: 90, hp: 7200000, str: 1500, def: 800, weak: ['bolt', 'ice'], resist: ['fire'], brk: 1, boss: 1, r: 3, rz: 2, pos: [0, 5.4], art: { b: 'timp', m: 'timpm', h: 'mallet', f: 'mallet', core: 18, eye: 0 }, ai: { ultAt: 0, summon: [.6], adds: ['crawler', 'crawler'], brkPer: .0034 }, act: { slam: '大打・スフォルツァンド', pipe: 'ドラムロール', line: '一拍の断層' } },
    nocturne: { n: 'ティンパニ・ノクターン', lv: 105, hp: 17600000, str: 1900, def: 900, weak: ['light', 'fire'], resist: ['ice'], brk: 1, boss: 1, r: 3, rz: 2, pos: [0, 5.4], art: { b: 'timp', m: 'timpm', h: 'mallet', f: 'mallet', core: 18, eye: 0, tint: [.66, .74, 1.25] }, ai: { ultAt: .45, adds: ['metro', 'metro'], brkPer: .0021 }, act: { slam: '月面強打', pipe: '銀のドラムロール', line: '無音の断層', ult: '夜想・月落とし' } },
    requiem: { n: 'オルガノン・レクイエム', lv: 115, hp: 24800000, str: 2050, def: 950, weak: ['light', 'bolt'], resist: ['dark', 'fire'], brk: 1, boss: 1, r: 3.6, rz: 2.2, pos: [0, 5.4], art: { b: 'boss', m: 'bossm', h: 'hand', f: 'fist', core: 74, eye: 1, tint: [.78, .62, 1.05] }, ai: { gap: [.9, 1.8], summon: [.86, .6, .3], ultAt: .6, ultCut: .5, adds: ['crawler', 'metro', 'metro'] }, act: { slam: '葬送・フォルティシモ', pipe: 'レクイエムバラージ', line: '終止線', ult: '終楽章・千年落星' } },
    crawler: { n: '機兵クローラ', lv: 90, hp: 380000, str: 980, def: 600, weak: ['bolt', 'ice'], resist: [], r: .9, rz: .6, spd: 2.6, reach: 1.9 },
    metro: { n: '浮遊機メトロ', lv: 90, hp: 290000, str: 900, def: 500, weak: ['bolt', 'fire'], resist: [], r: .7, rz: .5, spd: 1.8, reach: 7 },
  },
  BOSSAI: { gap: [1.1, 2.1], summon: [.84, .4], ultAt: .56, ultCut: .45, brkPer: .0019, brkWeak: 1.6, adds: ['crawler', 'metro', 'crawler'] },   // ※推定
  /* ---- 地形効果 ---- mp: MP上限の倍率 ring: 特技のたまる速さ res: 防げるパッシブ */
  TERRAIN: {
    heat: { n: '極暑', d: 'MP上限減少', mp: .75, c: '' },
    quiet: { n: '静寂', d: '特技がたまりにくい', ring: .7, c: 'q' },
  },
  /* ---- ミッション ---- k: 条件（: のあとは数字） */
  MIS: { magic: '魔法を使用する', brk: 'BREAKさせる', noko: '誰も倒れずにクリア', ult: '超必殺技を使用する', time: '$秒以内にクリア', hits: '$HITS以上つなげる' },
  /* ---- 場所 ---- x,y: 地図の上の位置(%) */
  PLACES: [
    { id: 'sand', n: '灼砂の大地', sub: '第1章 1節', x: 29, y: 67, night: 0 },
    { id: 'moon', n: '月影の砂海', sub: '第1章 2節', x: 55, y: 42, night: 1 },
    { id: 'wood', n: '響きの樹海', sub: '第2章', x: 74, y: 70, soon: 1 },
    { id: 'snow', n: '白銀の音階', sub: '第3章', x: 66, y: 17, soon: 1 },
  ],
  /* ---- 物語とクエスト ----
     序章：音の消えた村 → 1節：仲間が集まり、砂の底の機兵を止める → 2節：機兵の正体と、終わらない曲
     lv: 敵の強さ（推奨レベル） boss: 大型ボス / waves: 小さな敵が順に出る hp,str: 敵の倍率 st: スタミナ
     story: 戦う前 after: はじめて勝ったあと join: 仲間になる guest: 物語で手を貸す人 報酬は ※推定 */
  QUESTS: [
    { id: 's0', place: 'sand', no: '序章', n: '音の消えた村', d: '一夜にして、すべての音が消えた故郷。\n砂の中から、見たことのない機械が現れる。', lv: 1, st: 0, waves: [['crawler'], ['crawler', 'crawler']], hp: .3, str: 1.2, join: 'dolce', mis: ['magic', 'noko', 'time:180'], rw: { coin: 100, exp: 60, rexp: 10, blue: 2, red: 0 }, box: [['screw', 1]],
      story: [['', 'この世界では、すべてのものに音がある。\n風にも、砂にも、人の心にも。'], ['', 'その夜、砂漠のはずれの小さな村から、\n——音が消えた。'], ['ソルフェ', '……母さん？　どうして、口だけ動いて……。', 'troubled'], ['ソルフェ', '声が聞こえない。だれの声も。\n聞こえるのは——砂の下の、歌だけだ。', 'troubled'], ['リンネ', 'やっと届いた！　ねえ、わたしの声、聞こえる？'], ['ソルフェ', '音叉が……しゃべった？'], ['リンネ', 'わたしはリンネ、音叉の精。\n村の音は、古代の機兵に持っていかれたの。'], ['リンネ', '来るよ！　だいじょうぶ、戦い方は教えるから！']],
      after: [['ソルフェ', '……止まった。これが、機兵。'], ['ドルチェ', 'うっそ、1人で倒しちゃった？　やるじゃん！', 'smile'], ['ソルフェ', 'だれだ。', 'angry'], ['ドルチェ', 'あたしはドルチェ。遺跡の部品を集めてる旅人。\nその歌ってやつ、砂漠の奥から聞こえるんでしょ？', 'smile'], ['ドルチェ', 'だったら道案内、いるよね。決まり！', 'smile'], ['リンネ', 'にぎやかになりそうだね、ソルフェ。']] },
    { id: 's1', place: 'sand', no: '1-1-1', n: '流砂の出会い', d: '歌をたどって砂漠へ。\n流砂のそばで、だれかが機兵に囲まれている。', lv: 2, st: 1, waves: [['crawler', 'crawler'], ['metro', 'crawler']], hp: .5, str: 1.3, join: 'aria', mis: ['magic', 'noko', 'time:45'], rw: { coin: 200, exp: 150, rexp: 20, blue: 4, red: 0 }, box: [['screw', 2]],
      story: [['ドルチェ', 'うえぇ、砂ばっかり。ほんとにこっち？', 'troubled'], ['ソルフェ', '近い。……歌に、別の声が混じってる。'], ['アリア', 'お願い、落ち着いて。あなたたちは、\nこんなことをする子では……きゃっ！', 'troubled'], ['ドルチェ', '女の子が機兵に話しかけてる!?'], ['ソルフェ', '助けるぞ。', 'angry']],
      after: [['アリア', 'ありがとうございます。私はアリア。\n古い譜面を読む、星詠みの歌い手です。', 'smile'], ['アリア', 'あの機兵たちは、何かを演奏しようとしています。\n譜面の名は「千年の終楽章」。'], ['ソルフェ', '演奏のために、村の音を奪ったのか。', 'angry'], ['アリア', '……確かめたいんです。一緒に行かせてください。', 'troubled']] },
    { id: 's2', place: 'sand', no: '1-1-2', n: '砂塵の足音', d: 'どん、どん、と砂が鳴る。\n太鼓の機兵が、軍勢に拍子を刻んでいる。', lv: 3, st: 2, boss: 'timpani', open: ['crawler'], guest: 'grave', hp: .36, str: .6, mis: ['magic', 'noko', 'time:40'], rw: { coin: 350, exp: 350, rexp: 30, blue: 6, red: 0 }, box: [['gear', 1], ['screw', 2]],
      story: [['ドルチェ', 'ねえ、さっきから足音ついてきてない？', 'troubled'], ['ソルフェ', '足音じゃない。……太鼓だ。', 'troubled'], ['グラーヴェ', '伏せろ、若いの！　そいつは拍子で地面を割る！', 'angry'], ['アリア', 'おじいさん、あぶない！', 'troubled'], ['グラーヴェ', 'ふん。30年、こやつらを追っておるわ。\n足元の赤い光を見ろ。光ったら離れるのだ！', 'angry']],
      after: [['グラーヴェ', 'わしはグラーヴェ。昔、砂漠の守備隊におった。'], ['グラーヴェ', '部下は皆、砂の底の大機兵に音を奪われた。\n……名を、オルガノンという。', 'troubled'], ['ソルフェ', '村の音も、そこにあるのか。'], ['グラーヴェ', 'おそらくな。わしの槍、しばらく貸してやろう。', 'smile'], ['リンネ', 'これからは、サポートで助けてもらえるよ！']] },
    { id: 's3', place: 'sand', no: '1-1-3', n: '灼ける進軍', d: '機兵の列が、大流砂へ向かっている。\n大地の熱が、魔力をじわじわ奪う。', lv: 5, st: 2, waves: [['crawler', 'metro'], ['crawler', 'crawler', 'metro'], ['metro', 'crawler', 'metro', 'crawler']], hp: .8, str: 1.7, ter: 'heat', mis: ['magic', 'noko', 'hits:30'], rw: { coin: 500, exp: 740, rexp: 40, blue: 10, red: 2 }, box: [['gear', 2], ['screw', 2]],
      story: [['アリア', 'この暑さ、ふつうではありません。\n大地そのものが熱を出しています。', 'troubled'], ['ドルチェ', 'あれ見て！　機械がぞろぞろ歩いてる！'], ['グラーヴェ', '集めた音を、オルガノンへ運んでおるのだ。'], ['ソルフェ', 'なら、ここで止める。', 'angry']],
      after: [['アリア', '見てください。機兵の中に、小さな光が……。', 'troubled'], ['リンネ', '音のかけらだ。だれかの笑い声が入ってる。'], ['ドルチェ', '……ちゃんと返してあげなきゃね。', 'troubled']] },
    { id: 's4', place: 'sand', no: '1-1-4', n: '砂に眠る音', d: '大流砂の底。千年眠っていた大機兵が、\nいま目を覚ます。', lv: 7, st: 3, boss: 'organon', open: ['metro', 'crawler'], hp: .62, str: .85, ter: 'heat', join: 'grave', mis: ['ult', 'brk', 'noko'], rw: { coin: 900, exp: 1300, rexp: 60, blue: 20, red: 6 }, box: [['pipe', 1], ['gear', 2]],
      story: [['', '大流砂の底には、風の音さえなかった。'], ['ソルフェ', '……止まれ。砂の下から、歌が聞こえる。'], ['アリア', 'パイプの音です。千年前に滅びた、\nオルガノンの——'], ['グラーヴェ', '30年ぶりだな、化け物め。', 'angry'], ['ソルフェ', '返してもらうぞ。村の音も、\nあんたの仲間の音も。', 'angry'], ['グラーヴェ', '来るぞ。全員、武器を取れ！', 'angry']],
      after: [['リンネ', '音が……帰っていく！　空いっぱいに！'], ['グラーヴェ', '……聞こえる。あいつらの、笑い声が。', 'smile'], ['ソルフェ', '村にも、届いているはずだ。', 'smile'], ['アリア', '待ってください。オルガノンの歌が、\nまだ続いています。……月の方角から。'], ['グラーヴェ', 'ならば、わしも行こう。もう1人の旅は飽きた。', 'smile']] },
    { id: 's5', place: 'moon', no: '1-2-1', n: '足音のない砂丘', d: '月の砂海では、足音さえ砂に消える。\n静けさの中、振り子の機兵が数を数えている。', lv: 9, st: 3, waves: [['metro', 'metro'], ['metro', 'crawler', 'metro'], ['metro', 'metro', 'metro', 'crawler']], hp: 1.1, str: 2, ter: 'quiet', night: 1, mis: ['magic', 'noko', 'hits:40'], rw: { coin: 1100, exp: 1900, rexp: 70, blue: 24, red: 8 }, box: [['reed', 1], ['screw', 3]],
      story: [['', '月影の砂海。ここでは、足音さえ砂に吸われて消える。'], ['ドルチェ', '（ねえ、あたしの声、ちゃんと聞こえてる？）', 'troubled'], ['アリア', '静かすぎます。音が、食べられているみたい。', 'troubled'], ['ソルフェ', 'かすかに、かちかちと鳴ってる。囲まれてるぞ。', 'angry']],
      after: [['アリア', 'この子たち、数を数えていました。\n……千年ぶんの、拍子を。', 'troubled'], ['ドルチェ', '千年も？　だれに聞かせるために？']] },
    { id: 's6', place: 'moon', no: '1-2-2', n: '月影の番人', d: '音の消えた砂丘で、\n月色の太鼓が侵入者を待つ。', lv: 11, st: 4, boss: 'nocturne', open: ['metro', 'metro'], hp: .62, str: .9, ter: 'quiet', night: 1, mis: ['ult', 'noko', 'time:60'], rw: { coin: 1500, exp: 2600, rexp: 85, blue: 32, red: 14 }, box: [['reed', 1], ['gear', 3]],
      story: [['グラーヴェ', '見ろ、砂漠で倒した太鼓と同じ型だ。'], ['アリア', 'でも、襲ってきません。\n……後ろの扉を、守っているだけ。'], ['ソルフェ', '通してくれ。俺たちは、歌の続きを聴きに来た。'], ['リンネ', 'だめ、構えてる！　来るよ！']],
      after: [['アリア', '扉に文字が。「ここは楽屋。出番を待つ者の部屋」'], ['ドルチェ', '楽屋って……じゃあ機兵って、もしかして。'], ['アリア', 'はい。兵器ではなく——楽団だったんです。', 'troubled']] },
    { id: 's7', place: 'moon', no: '1-2-3', n: '千年の終楽章', d: '砕いたはずの機兵が、月の下でよみがえる。\n終わらない曲に、終わりを。', lv: 13, st: 5, boss: 'requiem', open: ['metro', 'crawler', 'metro'], hp: .9, str: .95, ter: 'quiet', night: 1, mis: ['brk', 'noko', 'hits:90'], rw: { coin: 2500, exp: 4000, rexp: 120, blue: 50, red: 24 }, box: [['reed', 2], ['pipe', 2], ['star', 1]],
      story: [['アリア', '千年前、この楽団は世界のために演奏していました。\nでも、最後の一音の前に、滅びてしまった。', 'troubled'], ['ソルフェ', 'だから音を集めていたのか。\n曲を、終わらせるために。'], ['ドルチェ', 'そんなの……かわいそうじゃん。', 'troubled'], ['グラーヴェ', 'ならば、わしらが聴き届けてやろう。最後の一音まで。', 'smile'], ['ソルフェ', 'ああ。——始めよう、終楽章を。']],
      after: [['', '最後の一音が、月へのぼっていった。'], ['アリア', '……聞こえましたか。「ありがとう」って。', 'smile'], ['ソルフェ', 'ああ。いい曲だった。', 'smile'], ['リンネ', '待って、ソルフェ。わたしの音叉が震えてる。\n東の樹海から——別の旋律！'], ['ドルチェ', 'えっ、楽団ってほかにもいるの!?'], ['グラーヴェ', 'ふっ。旅は、まだ第1楽章というわけか。', 'smile'], ['', '第1章「千年の終楽章」 完\n第2章「響きの樹海」へつづく']] },
  ],
  /* ---- サポート ---- ゲームの中で作った架空の仲間 */
  SUPPORTS: [
    { id: 'kanata', n: 'カナタ', u: 'grave', plus: 2, mul: 1, msg: '前は任せて。氷の槍で支えるよ', ago: '5分前' },
    { id: 'minato', n: 'ミナト', u: 'dolce', plus: 1, mul: 1.05, msg: '火力たりてる？', ago: '18分前' },
    { id: 'shiori', n: 'シオリ', u: 'aria', plus: 1, mul: 1.05, msg: '回復はおまかせください', ago: '1時間前' },
    { id: 'renji', n: 'レンジ', u: 'solfe', plus: 2, mul: 1, msg: '雷こそ最強', ago: '3時間前' },
  ],
  ITEMS: { gear: { n: '砂鉄の歯車', c: '#b98a4a' }, screw: { n: '機兵のねじ', c: '#9aa6bc' }, pipe: { n: '古代のパイプ', c: '#e8b83c' }, reed: { n: '月銀のリード', c: '#8fc8ff' }, star: { n: '終楽章の星', c: '#ff8ad8' } },
  OWN: ['solfe', 'dolce', 'aria', 'grave'],   // 仲間になるキャラ。はじめは先頭の1人だけ
  SUPAT: 's2',   // このクエストのあと、サポートを選べる
  /* ---- 進み具合の数値 ---- すべて ※推定 */
  G: { stMax: 15, stSec: 180, rankExp: 60, crown: 5, clear: 20, comp: 20, refill: 10 },
  gem: q => q.lite ? { clear: 5, crown: 1, comp: 2 } : LS.D.G,   // 石の数。育成クエストは少なめ
  LINES: {
    solfe: ['……いい風だ。遠くまで音が届く。', '剣の手入れは済んでいる。いつでも行ける。', '静かに。……いや、何でもない。'],
    dolce: ['ねえねえ、次はどこ行く？', 'じっとしてるの苦手なんだよね！', '髪、乱れてない？　だいじょうぶ？'],
    grave: ['若いの、飯は食ったか。', '槍の手入れは、心の手入れよ。', '静かな夜は、昔の仲間を思い出すわい。'],
    aria: ['古い譜面を見つけたんです。読んでみますね。', '無理はしないでくださいね。', 'この杖、音叉なんですよ。ほら、いい音。'],
  },
  /* ---- 育ち方 ---- すべて ※推定。UNITS と FOES の能力は「Lv100のときの値」で、Lv1ではその0.6%から始まる */
  g(l) { return .006 + .994 * Math.pow((Math.min(l, 120) - 1) / 99, 1.6); },
  need: l => Math.round(30 * Math.pow(l, 1.5)),   // 次のレベルまでの経験値
  lvOf(e) { let l = 1; while (l < 100 && e >= this.need(l)) e -= this.need(l++); return { lv: l, e, n: this.need(l) }; },
  LEARN: { sk: [1, 5, 9], ult: 7, mg: [1, 4, 10], ps: [2, 6, 10, 1] },   // 覚えるレベル（特技1〜3、超必殺技、魔法、パッシブ）
  stat(id, lv, m = 1, mod = {}) { const d = this.UNITS[id], k = this.g(lv) * m, o = { mp: Math.round(d.mp * (.36 + .64 * Math.min(1, (lv - 1) / 99)) * m) }; for (const a of ['hp', 'str', 'def', 'int', 'mnd']) o[a] = Math.max(1, Math.round(d[a] * k)); for (const a in o) if (mod[a]) o[a] = Math.round(o[a] * (1 + mod[a])); return o; },
  learned(a, b, id) { const L = this.LEARN, u = this.UNITS[id], r = [], t = l => l > a && l <= b; u.sk.forEach((k, i) => t(L.sk[i]) && r.push('特技「' + this.SK[k].n + '」')); if (t(L.ult)) r.push('超必殺技「' + u.ult.n + '」'); u.mg.forEach((k, i) => t(L.mg[i]) && r.push('魔法「' + this.MAGIC[k].n + '」')); return r; },
  /* いまの戦い。クエスト・編成・サポートから組み立てる。lv(id) は仲間のレベル */
  stage(qid, party, sup, lv, kit = () => ({})) { const q = this.QUESTS.find(a => a.id === qid); lv ||= () => q.lv; const top = Math.max(...party.map(lv)), s = this.SUPPORTS.find(a => a.id === sup), P = party.map(id => ({ id, lv: lv(id), ...kit(id) })); if (s) P.push({ id: s.u, sup: s.n, lv: top + s.plus, mul: s.mul, mod: s.ark && LS.grow.arkSt(s.ark, 5) }); else if (q.guest && sup === undefined) P.push({ id: q.guest, sup: 'GUEST', lv: top + 2 });
    return { ...q, q: q.no + ' ' + q.n, n: this.PLACES.find(p => p.id === q.place).n, party: P, terrain: this.TERRAIN[q.ter] }; },
  mis(k) { const [a, n] = k.split(':'); return this.MIS[a].replace('$', n); },
};
LS.D.STAGE = LS.D.stage('s4', ['solfe', 'dolce', 'aria'], 'kanata');
