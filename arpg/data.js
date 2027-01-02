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
      n: 'ソルフェ', t: '雷鳴の剣士', el: 'bolt', lv: 100, hp: 19840, mp: 262, str: 1710, def: 1240, int: 920, mnd: 980, spd: 7.4, crit: .24, reach: 2.1, resistHeat: 1,
      combo: [['atkA', .36, [.15], 1, .7], ['atkB', .36, [.15], 1, .6], ['atkC', .4, [.14, .22], .75, 1.1], ['atkD', .62, [.3, .36, .42], 1.05, 1.2]],
      sk: ['boltEdge', 'boltRush', 'boltStorm'], ult: { n: '終奏・雷帝交響剣', mul: 8.4 }, mg: ['spark', 'brave'],
      ps: ['openTune', 'weakEye', 'critPulse', 'heat'],
    },
    dolce: {
      n: 'ドルチェ', t: '紅蓮の双刃', el: 'fire', lv: 100, hp: 15420, mp: 214, str: 1580, def: 1010, int: 1060, mnd: 900, spd: 8.6, crit: .34, reach: 1.7,
      combo: [['atkA', .26, [.1, .15], .55, .6], ['atkB', .26, [.1, .15], .55, .6], ['atkC', .28, [.1, .16], .6, .9], ['spin', .36, [.08, .17, .26], .5, .5], ['atkD', .5, [.24, .3, .36], .85, 1]],
      sk: ['fireDance', 'fireCross', 'fireWheel'], ult: { n: '終奏・紅蓮輪舞曲', mul: 11.5 }, mg: ['flare', 'haste'],
      ps: ['quickTrig', 'critPulse', 'danger'],
    },
    aria: {
      n: 'アリア', t: '星詠みの歌姫', el: 'light', lv: 100, hp: 12860, mp: 618, str: 980, def: 1060, int: 1690, mnd: 1820, spd: 6.8, crit: .14, reach: 6.5, magic: 1, healer: 1,
      combo: [['atkA', .44, [.2], 1, 0], ['atkB', .44, [.2], 1, 0], ['atkC', .54, [.22, .32], .8, 0]],
      sk: ['lightRain', 'lightWave', 'lightSong'], ult: { n: '終奏・天星の聖歌', mul: 11.5 }, mg: ['cure', 'protect', 'holy'],
      ps: ['healEcho', 'openTune', 'guard'],
    },
    grave: {
      n: 'グラーヴェ', t: '氷河の守護槍', el: 'ice', lv: 120, hp: 27960, mp: 384, str: 1760, def: 1620, int: 1100, mnd: 1280, spd: 6.2, crit: .18, reach: 2.7, support: 1, friend: 'カナタ',
      combo: [['atkC', .44, [.16, .24], .75, .9], ['atkA', .46, [.2], 1.35, .6], ['atkC', .42, [.14, .22], .75, .9], ['atkD', .72, [.36, .42, .48], 1.15, 1.2]],
      sk: ['iceLance', 'iceQuake', 'iceGuard'], ult: { n: '終奏・氷河の葬送曲', mul: 8.2 }, mg: ['frost', 'breakdef'],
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
  },
  /* ---- 敵 ---- */
  FOES: {
    organon: { n: 'オルガノン', lv: 110, hp: 18240000, str: 1900, def: 900, weak: ['bolt', 'ice'], resist: ['dark'], brk: 1, boss: 1, r: 3.6, rz: 2.2, pos: [0, 5.4] },
    crawler: { n: '機兵クローラ', lv: 90, hp: 380000, str: 980, def: 600, weak: ['bolt', 'ice'], resist: [], r: .9, rz: .6, spd: 2.6, reach: 1.9 },
    metro: { n: '浮遊機メトロ', lv: 90, hp: 290000, str: 900, def: 500, weak: ['bolt', 'fire'], resist: [], r: .7, rz: .5, spd: 1.8, reach: 7 },
  },
  BOSSAI: { gap: [1.1, 2.1], summon: [.84, .4], ultAt: .56, ultCut: .45, brkPer: .0019, brkWeak: 1.6, adds: ['crawler', 'metro', 'crawler'] },   // ※推定
  STAGE: { n: '灼砂の大地', q: '1-1-7 砂に眠る音', party: ['solfe', 'dolce', 'aria', 'grave'], boss: 'organon', open: ['metro', 'crawler'], terrain: { n: '極暑', d: 'MP上限減少', mp: .75 } },
  MISSION: [{ n: '魔法を使用する', k: 'magic' }, { n: 'BREAKさせる', k: 'brk' }, { n: '誰も倒れずにクリア', k: 'noko' }],
  STORY: [
    ['', '灼砂の大地。古代の機械兵器が眠るという、音のない砂漠——'],
    ['ソルフェ', '……止まれ。砂の下から、歌が聞こえる。'],
    ['ドルチェ', '歌？　風の音でしょ。それより暑すぎ……。'],
    ['アリア', 'いいえ、パイプの音です。千年前に滅びた、オルガノンの——'],
    ['グラーヴェ', '来るぞ。全員、武器を取れ！'],
  ],
};
