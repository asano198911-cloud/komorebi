/* ===== 轟拳ストリート データ ===== 格闘家・ステージ・縁。数字の調整はここだけで済むようにしてある */
const EL={火:['#ff5a1f','#ffd23c'],氷:['#3fbcff','#e6fbff'],雷:['#ffd91f','#c78bff'],風:['#35d97c','#e4ffd0'],闇:['#8a3bff','#ff5fd6'],光:['#ffc93c','#fffbe0'],地:['#c98a4b','#ffe0a8']};
const TYPE={攻:{hp:9000,atk:1500,def:700,col:'#ff4a3d'},防:{hp:13500,atk:1120,def:1150,col:'#ffb21f'},技:{hp:10000,atk:1320,def:830,col:'#3f9bff'}};
const BEAT={攻:'技',技:'防',防:'攻'}; // 攻→技→防→攻 に強い
const RAR={SR:{mul:1,col:'#b25cff',rate:80},SSR:{mul:1.18,col:'#ffb52e',rate:16},UR:{mul:1.4,col:'#ff4f6d',rate:4}};
/* hair=[形,色] top=[形,色,差し色] sp.kind: one=1体 lane=縦1列 front=前列 all=全体 rand=ランダム連打 heal=味方回復 */
const FIGHTERS={
 ren:{sty:'rise',mv:'karate',win:'f',wide:1,pose:'guard',tattoo:'#ff5a1f',roll:1,wrist:'#d3322a',name:'緋堂レン',type:'攻',el:'火',rar:'SR',sex:'m',hair:['spiky','#d3322a'],eye:'#ff8a1f',skin:'#f6c9a0',top:['jacket','#1f6a70','#fff0c8'],pants:'#e0661f',sleeveless:1,band:'#ffd23c',bulk:1,text:'火花町の道場をつぶした組織を追う、熱血の拳士。',say:'拳で語ろうぜ！',sp:{name:'紅蓮昇破',kind:'one',mul:3.9,hits:7,burn:2,note:'敵1体に大ダメージ。2ターン炎上させる'}},
 yuki:{sty:'cast',mv:'mystic',win:'c',tall:1,boots:'#1f4f7a',pose:'palm',ear:'#7ae8ff',st:'ele',name:'氷室ユキ',type:'技',el:'氷',rar:'SR',sex:'f',hair:['tail','#d9f3ee'],eye:'#1fa6a0',skin:'#fbe0d2',top:['coat','#1f4f7a','#bff6ff'],pants:'#e6eef4',belt:'#1fa6a0',inner:'#2b2d3c',bulk:.84,text:'感情を凍らせた元エージェント。甘いものだけは別。',say:'……動くと、凍るよ',sp:{name:'白夜氷華',kind:'all',mul:1.35,hits:5,stun:.3,note:'敵全体を攻撃。30%で1ターン凍結'}},
 gonzo:{sty:'slam',mv:'wrestler',win:'c',wide:1,pose:'cross',mark:'岩',st:'wres',wrist:'#ffffff',name:'岩倉ゴンゾウ',type:'防',el:'地',rar:'SR',sex:'m',hair:['topknot','#4a2c1c'],eye:'#5a3a26',skin:'#d99a68',top:['tank','#e8862a','#ffffff'],pants:'#4a4f38',bulk:1.38,text:'元・力士の定食屋。店を守るためなら岩も投げる。',say:'腹が減ったら勝てんぞ！',sp:{name:'大山崩し',kind:'front',mul:1.7,hits:4,shield:.12,note:'敵の前列を攻撃し、味方全員にシールド'}},
 raika:{sty:'blink',mv:'kicker',win:'d',tall:1,boots:'#ff4f9a',skirt:.62,skc:'#3b2a7a',pose:'guard',ear:'#ff4f9a',st:'dance',roll:1,name:'鳴神ライカ',type:'攻',el:'雷',rar:'SR',sex:'f',hair:['twin','#ffd64a'],eye:'#8a4bff',skin:'#fbd9be',top:['jacket','#7a3bd6','#fff2a8'],pants:'#2b2350',bulk:.85,text:'配信で人気の蹴り技使い。電撃より口が速い。',say:'バズらせてあげる！',sp:{name:'雷華連脚',kind:'rand',mul:4.4,hits:10,note:'ランダムな敵に10連続の電撃蹴り'}},
 hayate:{sty:'blink',mv:'ninja',win:'c',wide:1,pose:'palm',st:'nin',belt:'#c8342e',sleeveless:1,wrist:'#eadfcc',name:'風間ハヤテ',type:'技',el:'風',rar:'SR',sex:'m',hair:['pony','#1f5a3c'],eye:'#28b06a',skin:'#f2c7a2',top:['gi','#22443c','#d8ffe0'],pants:'#1c2f33',scarf:'#ff5a4a',bulk:.94,text:'忍びの里を飛び出した若者。風を読んで先手を取る。',say:'風が来る。行くぞ',sp:{name:'疾風十文字',kind:'lane',mul:2.7,hits:6,defdn:2,note:'敵の縦1列を貫き、2ターン防御を下げる'}},
 mei:{sty:'cast',mv:'dancer',win:'d',wide:1,skirt:.8,pose:'palm',st:'dance',name:'白蓮メイ',type:'防',el:'光',rar:'SR',sex:'f',hair:['buns','#ff8fb8'],eye:'#e0427c',skin:'#fde0d0',top:['china','#f6ead6','#e23c5a'],pants:'#e23c5a',bulk:.82,text:'薬膳茶屋の看板娘。癒やしの気功は折り紙つき。',say:'はい、深呼吸して〜',sp:{name:'蓮華気功',kind:'heal',mul:2.6,hits:1,note:'味方全員のHPを回復し、怒りも少し増やす'}},
 max:{sty:'rush',mv:'boxer',pose:'guard',tattoo:'#ffe03a',mark:'雷',st:'box',name:'マックス・ボルト',type:'攻',el:'雷',rar:'SSR',sex:'m',hair:['mohawk','#ffe03a'],eye:'#3a7bff',skin:'#a86a44',top:['tank','#1f4fd6','#ffe03a'],pants:'#ffe03a',glove:'#e23c3c',bulk:1.22,text:'一発で停電を起こす、陽気なヘビー級王者。',say:'ビリッと来ただろ？',sp:{name:'サンダーハンマー',kind:'one',mul:5.2,hits:4,stun:.6,note:'敵1体に特大ダメージ。60%で気絶'}},
 rosa:{sty:'spin',mv:'dancer',win:'d',skirt:1.25,skc:'#0f8a6c',pose:'cool',ear:'#ffd23c',st:'dance',sleeveless:1,name:'ロザリンド',type:'技',el:'風',rar:'SSR',sex:'f',hair:['wavy','#6a349c'],eye:'#22b88a',skin:'#d9a07a',top:['suit','#0f8a6c','#ffd98a'],pants:'#0c5f54',bulk:.88,text:'踊りで敵を惑わせる旅の舞姫。負けた相手は必ずファンになる。',say:'一曲、お相手して？',sp:{name:'翠嵐の円舞',kind:'all',mul:1.55,hits:6,defdn:2,note:'敵全体を攻撃し、2ターン防御を下げる'}},
 balga:{sty:'slam',mv:'wrestler',tall:1,boots:'#f0b020',pose:'flex',st:'wres',wrist:'#ffd23c',name:'マスク・ド・バルガ',type:'防',el:'火',rar:'SSR',sex:'m',hair:['mask','#c8202c'],eye:'#ffffff',skin:'#cf9468',top:['bare','#cf9468','#ffd23c'],pants:'#c8202c',bulk:1.42,text:'正体不明の覆面レスラー。子どもには絶対に負けない。',say:'リングは燃えているか！',sp:{name:'火山落とし',kind:'front',mul:2.1,hits:3,shield:.18,burn:2,note:'敵の前列を炎上させ、味方全員にシールド'}},
 sayo:{sty:'cast',mv:'mystic',win:'c',skirt:1.5,skc:'#3a1a5a',pose:'palm',st:'ele',name:'月島サヨ',type:'技',el:'闇',rar:'SSR',sex:'f',hair:['hime','#33215c'],eye:'#d02a6a',skin:'#fbe6de',top:['kimono','#a3183f','#f7dba0'],pants:'#3a1a4a',bulk:.84,text:'月夜だけ開く古道具屋の主。影を糸のようにあやつる。',say:'影を、踏みましたね',sp:{name:'影縫い月',kind:'rand',mul:4.8,hits:8,drain:35,note:'ランダムな敵に8連撃。当たるたび怒りを奪う'}},
 jin:{sty:'blink',mv:'reaper',win:'c',pose:'cross',scar:1,st:'cool',name:'黒崎ジン',type:'攻',el:'闇',rar:'UR',sex:'m',hair:['silver','#d8d6ea'],eye:'#ff2e63',skin:'#eec5ad',top:['coat','#1b1830','#8a2be2'],pants:'#18152a',bulk:1.02,text:'かつて組織にいた最強の男。レンの兄弟子でもある。',say:'覚悟はできたか',sp:{name:'冥府爆砕',kind:'one',mul:6.6,hits:9,leech:.35,note:'敵1体に極大ダメージ。与えた35%を吸収'}},
 kai:{sty:'beam',mv:'karate',wide:1,pose:'flex',beads:'#9a1f24',tattoo:'#c8202c',wrist:'#c8202c',belt:'#c8202c',name:'獅子堂カイ',type:'攻',el:'光',rar:'UR',sex:'m',hair:['mane','#ff9a2e'],eye:'#ffb400',skin:'#e0a070',top:['bare','#e0a070','#ffffff'],pants:'#ece6f5',bulk:1.2,text:'獅子の気を宿す流浪の拳聖。よく寝て、よく笑う。',say:'でっけえのを見せてやる！',sp:{name:'天獅子咆哮',kind:'all',mul:2.35,hits:8,atkup:2,note:'敵全体に大ダメージ。味方の攻撃を2ターン上げる'}},
 zeon:{sty:'beam',mv:'reaper',win:'c',tall:1,pose:'cool',fur:'#f0e2f4',pads:'#c9962a',st:'cool',name:'冥皇ゼオン',type:'防',el:'闇',rar:'UR',sex:'m',hair:['slick','#8f2350'],eye:'#ffe03a',skin:'#d8b4b8',top:['coat','#3a0f4a','#ffcf3a'],pants:'#240a34',bulk:1.2,text:'組織「黒陽」の頂点。日食の夜に力を解き放つ。',say:'ひざまずけ、拳士ども',sp:{name:'黒陽終焉波',kind:'all',mul:1.9,hits:7,stun:.25,shield:.12,note:'敵全体を攻撃、25%で気絶。味方にシールド'}},
 /* 敵だけの顔ぶれ */
 thug:{sty:'rush',mv:'brawl',pose:'guard',name:'路地のゴロツキ',mob:1,type:'攻',el:'地',sex:'m',hair:['shades','#3a2a2a'],eye:'#222',skin:'#e0a880',top:['tank','#e8e8f0','#2a3a6a'],pants:'#2f4a7a',bulk:1.2,say:'ここは通さねえ！',sp:{name:'やけくそ乱打',kind:'one',mul:2.2,hits:4}},
 shade:{sty:'blink',mv:'ninja',win:'c',pose:'guard',st:'nin',name:'影の忍',mob:1,type:'技',el:'闇',sex:'m',hair:['hood','#3a3658'],eye:'#ff4a6a',skin:'#d8b090',top:['gi','#3a3658','#8a7bd0'],pants:'#2a2744',bulk:.92,say:'……',sp:{name:'影手裏剣',kind:'rand',mul:2.4,hits:5}},
 guard:{sty:'rush',mv:'boxer',pose:'guard',pads:'#8a94b0',st:'box',name:'黒陽の番兵',mob:1,type:'防',el:'雷',sex:'m',hair:['helm','#8a94b0'],eye:'#5affea',skin:'#8a94b0',top:['suit','#5a6484','#ffcf3a'],pants:'#3a4260',bulk:1.3,say:'排除スル',sp:{name:'電磁プレス',kind:'front',mul:1.4,hits:3}},
 dolga:{sty:'slam',mv:'wrestler',win:'c',pose:'cross',pads:'#6a6a78',st:'wres',name:'豪腕のドルガ',mob:1,type:'防',el:'地',sex:'m',hair:['bald','#a2a2b2'],eye:'#ff3a2a',skin:'#b87850',top:['jacket','#5a1a1a','#d8a03a'],pants:'#2a2026',bulk:1.5,text:'火花町をしきる用心棒。鉄骨を素手で曲げる。',say:'小僧ども、まとめて来い',sp:{name:'鉄骨砕き',kind:'front',mul:1.7,hits:3,stun:.2}},
 weiss:{sty:'cast',mv:'reaper',win:'c',tall:1,pose:'cool',fur:'#d6ecff',st:'cool',name:'氷帝ヴァイス',mob:1,type:'技',el:'氷',sex:'m',hair:['swept','#a8e4ff'],eye:'#1f6bff',skin:'#e8e4f4',top:['coat','#e8f2ff','#2f6bd6'],pants:'#24408a',bulk:1.05,text:'黒陽の幹部。湾岸倉庫を氷の城に変えた。',say:'静かに眠るといい',sp:{name:'絶対零度',kind:'all',mul:1.1,hits:5,stun:.15}}
};
Object.assign(FIGHTERS,MORE);for(const k in FIGHTERS)FIGHTERS[k].id=k;
/* 描いてもらった立ち絵を使うキャラ。tools/pics.py が書きかえる（img/<id>.webp と顔の img/f_<id>.webp） */
const PICS=['ako','amane','amina','bakuen','balga','dolga','elsa','gantz','gatto','genji','gonzo','gorota','guard','hachi','hakuun','hayate','isolde','jin','kagerou','kai','kanta','karin','kofi','konatsu','marin','max','mei','nina','nocturna','ouka','pico','raika','ren','rio','rosa','ruri','ryuga','ryuji','sayo','shade','shion','shizuku','shun','sumire','taiga','tetsu','thug','touma','tsubaki','viktor','weiss','yuki','zeon'];
const PLAYABLE=Object.keys(FIGHTERS).filter(k=>!FIGHTERS[k].mob);
/* 縁：2人がチームにいると、2人とも強くなる */
const BONDS=[{n:'炎と氷の約束',a:'ren',b:'yuki',s:'atk',v:.12},{n:'風神雷神',a:'raika',b:'hayate',s:'atk',v:.12},{n:'鉄壁の大男',a:'gonzo',b:'balga',s:'def',v:.25},{n:'月下の因縁',a:'sayo',b:'jin',s:'crit',v:.15},{n:'拳聖と王者',a:'kai',b:'max',s:'atk',v:.15},{n:'花と舞',a:'mei',b:'rosa',s:'hp',v:.18},{n:'兄弟弟子',a:'ren',b:'jin',s:'hp',v:.12},{n:'光と闇',a:'kai',b:'zeon',s:'def',v:.25}];
BONDS.push(...MOREBONDS);
const STATJP={atk:'攻撃',def:'防御',hp:'HP',crit:'会心率'};
/* waves: 'キャラ@場所' 場所0-2=前列 3-5=後列。!はボス */
const CHAPTERS=[
 {name:'火花町の夕焼け',bg:'town',st:[
  ['路地裏の洗礼',1,['thug@0 thug@2','thug@1 thug@3','thug@0 thug@1 thug@2'],'道場の帰り道、ゴロツキが道をふさぐ。'],
  ['さびれた商店街',2,['thug@1 shade@4','thug@0 thug@2 shade@4','thug@1 shade@3 shade@5'],'シャッターの影に、忍びの気配。'],
  ['定食屋を守れ',4,['thug@0 thug@1 thug@2','shade@0 shade@2 thug@4','!gonzo@1 thug@0 thug@2'],'店主は、敵とまちがえて襲ってきた。'],
  ['ネオン横丁',5,['shade@0 shade@1 shade@2','thug@0 thug@2 shade@3 shade@5','thug@0 thug@1 thug@2 shade@4'],'黒い太陽の印。組織の名は「黒陽」。'],
  ['嵐の配信者',7,['thug@0 shade@1 thug@2','shade@0 shade@2 shade@4','!raika@1 shade@3 shade@5'],'「企画です！」と言われても、蹴りは本物。'],
  ['豪腕のドルガ',9,['thug@0 thug@1 thug@2 shade@4','shade@0 shade@1 shade@2 shade@4','!dolga@1 thug@0 thug@2'],'町をしきる大男が、ついに腰を上げた。']]},
 {name:'氷の湾岸倉庫',bg:'bay',st:[
  ['凍った桟橋',11,['guard@1 shade@4','guard@0 guard@2 shade@4','guard@1 shade@0 shade@2 shade@4'],'夏なのに、海が凍っている。'],
  ['コンテナ迷路',13,['shade@0 shade@1 shade@2','guard@0 guard@2 shade@3 shade@5','guard@0 guard@1 guard@2'],'番兵の足音が、鉄の壁にひびく。'],
  ['舞姫の試し',15,['guard@1 thug@0 thug@2','shade@0 shade@1 shade@2 shade@4','!rosa@4 guard@0 guard@2'],'通りたければ、一曲踊っていけという。'],
  ['警報',17,['guard@0 guard@1 guard@2','guard@0 guard@2 shade@3 shade@4 shade@5','guard@0 guard@1 guard@2 shade@4'],'侵入に気づかれた。もう止まれない。'],
  ['停電の王者',19,['guard@0 guard@2 thug@1','guard@1 shade@3 shade@4 shade@5','!max@1 guard@0 guard@2'],'雇われた王者は、強い相手を待っていた。'],
  ['氷帝ヴァイス',22,['guard@0 guard@1 guard@2 shade@4','shade@0 shade@1 shade@2 guard@4','!weiss@4 guard@0 guard@1 guard@2'],'倉庫の奥、玉座だけが白く光る。']]},
 {name:'日食の黒陽殿',bg:'temple',st:[
  ['黒い石段',24,['shade@0 guard@1 shade@2','guard@0 guard@2 shade@4','guard@0 guard@1 guard@2 shade@3 shade@5'],'千段の石段。空が欠けはじめる。'],
  ['覆面の門番',26,['guard@0 guard@1 guard@2','thug@0 thug@1 thug@2 shade@4','!balga@1 thug@3 thug@5'],'子どもを人質に取られた男が、門に立つ。'],
  ['影の回廊',28,['shade@0 shade@1 shade@2 shade@4','shade@0 shade@2 guard@1 shade@3 shade@5','!sayo@4 shade@0 shade@1 shade@2'],'自分の影が、一つ多い。'],
  ['兄弟子',31,['guard@0 guard@1 guard@2 shade@4','shade@0 shade@1 shade@2 shade@3 shade@5','!jin@1 shade@3 shade@5'],'「帰れ、レン」。ジンは拳を下ろさない。'],
  ['砕けた大広間',34,['guard@0 guard@1 guard@2 guard@4','dolga@1 thug@0 thug@2','weiss@4 dolga@1 guard@0 guard@2'],'倒したはずの幹部たちが、再び立ちはだかる。'],
  ['冥皇ゼオン',37,['guard@0 guard@1 guard@2 shade@3 shade@5','dolga@1 weiss@4','!zeon@1 shade@0 shade@2 guard@4'],'日食が満ちた。町の夜明けは、この拳にかかっている。']]},
 {name:'夏の大武闘祭',bg:'arena',st:[
  ['開会の一番太鼓',40,['thug@0 thug@2 kofi@4','thug@0 thug@1 thug@2 kofi@4','!hachi@1 kofi@4 thug@0 thug@2'],'道場を建て直すための、町じゅうのお祭りが始まる。'],
  ['屋台通りの大さわぎ',42,['thug@0 ako@1 thug@2','ako@1 touma@4 thug@0','ako@1 touma@3 karin@5 thug@0'],'出前と花火と歌手が、まとめてぶつかった。'],
  ['予選・早い者勝ち',44,['pico@1 shade@3 shade@5','shun@0 pico@2 shade@4','rio@1 shun@0 pico@2 shade@4'],'速さじまんがそろった、にぎやかな予選。'],
  ['力くらべ',46,['taiga@1 thug@0 thug@2','gorota@1 taiga@0 thug@3','!gatto@1 gorota@0 taiga@2'],'小細工なし。正面からぶつかるだけの三回戦。'],
  ['準決勝・銀の剣',48,['kanta@1 guard@0 guard@2','ruri@4 kanta@1 guard@0','!elsa@1 ruri@4 kanta@0'],'剣を捨てた王者が、静かに礼をする。'],
  ['決勝・無敗の女王',51,['konatsu@4 marin@1 thug@0','marin@0 konatsu@3 ako@2 karin@5','!ouka@1 marin@0 konatsu@4'],'百戦無敗。その相手に、最初の一敗を。']]},
 {name:'霧の古城',bg:'castle',st:[
  ['霧の渡し舟',53,['shade@0 shade@2 genji@4','genji@1 konatsu@4 shade@0','genji@1 konatsu@3 shade@0 shade@2 shade@5'],'霧の海で、老漁師が舟を止めた。'],
  ['山小屋の夜',55,['nina@1 thug@0 thug@2','gorota@1 nina@0 shade@4','viktor@4 nina@0 gorota@1 thug@2'],'がけの上の山小屋。休む前に、もう一勝負。'],
  ['からくり門',57,['guard@0 guard@1 guard@2','ryuji@1 guard@0 guard@2 guard@4','!gantz@1 ryuji@0 guard@2'],'門番のロボには、心があるという。'],
  ['消える客人',59,['shion@4 shade@0 shade@2','kagerou@1 shade@3 shade@5','!kagerou@1 shion@4 shade@0 shade@2'],'うしろか、前か。だれもいない廊下で声がする。'],
  ['百年ぶりの茶会',61,['sumire@4 guard@1 shade@0','shion@3 sumire@5 guard@0 guard@2','!isolde@1 sumire@4 guard@0'],'城主がすすめるお茶は、夜のように黒い。'],
  ['終わらない夜',64,['shade@0 shade@1 shade@2 shion@4','tsubaki@1 shion@3 sumire@5','!nocturna@1 tsubaki@0 shade@4'],'城の屋上に、赤い幕が上がる。']]},
 {name:'竜門の火口',bg:'volcano',st:[
  ['熱砂の道',66,['amina@1 thug@0 thug@2','amina@1 shade@3 shade@5 thug@0','!amina@1 rio@0 shade@4'],'砂の上の足あとは、すぐに消えてしまう。'],
  ['かじ師の試し',68,['tetsu@1 thug@0 thug@2','touma@4 tetsu@1 guard@0','!tetsu@1 touma@4 ryuji@0'],'鉄は、たたかれて強くなる。拳も同じだという。'],
  ['日の社',70,['kanta@1 ruri@4 guard@0','kanta@0 ruri@3 karin@5 guard@2','!amane@4 kanta@1 ruri@3'],'黒い気を祓う巫女。その光は、少し熱い。'],
  ['火口の寝床',72,['taiga@0 gatto@2 thug@4','hachi@1 gatto@0 thug@2','!bakuen@1 gatto@0 hachi@2'],'炎の中で眠る大男が、目を覚ました。'],
  ['湖の竜',74,['shizuku@1 genji@4 shade@0','viktor@1 shizuku@0 genji@4','!ryuga@1 shizuku@0 viktor@4'],'かけらは六つ。竜は、自分ごと凍るつもりだ。'],
  ['黒い太陽を作った男',77,['shade@0 shade@1 shade@2 kagerou@4','bakuen@1 amane@4 guard@0 guard@2','!hakuun@4 ryuga@1 shizuku@0'],'すべての始まりに、決着をつける時が来た。']]}];
const STAGES=CHAPTERS.flatMap((c,i)=>c.st.map((s,j)=>({ch:i,no:j,id:i*6+j,name:s[0],lv:s[1],waves:s[2],text:s[3],bg:c.bg,boss:s[2][2].includes('!')})));
/* エリート：同じ場所・番号は100から */
const ELITE=STAGES.map(s=>({...s,id:100+s.id,elite:1,lv:s.id<18?Math.round(38+s.id*3.2):110+(s.id-18)*5})),stageBy=i=>i>=100?ELITE[i-100]:STAGES[i];
const MISSIONS=[
 ['win','クエストに勝つ',[1,5,15,30,60,100,160],i=>({gem:150+i*50})],['sp','必殺技を決める',[5,30,100,250],i=>({gem:150,scroll:3+i*2})],
 ['perfect','PERFECTを出す',[1,10,40,100],i=>({gem:200+i*50})],['up','格闘家を強化する',[3,20,60,150],i=>({coin:5000*(i+1)**2})],
 ['pull','格闘家をスカウト',[10,30,60,120],i=>({gem:300})],['star','クエストの★を集める',[6,18,36,54,80,108],i=>({gem:300+i*200})],['tower','百人塔をのぼる',[5,15,30,60],i=>({gem:300,scroll:5})]];
