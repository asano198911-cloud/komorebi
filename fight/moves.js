/* ===== 通常攻撃の締めの技 ===== id:[技名, 動き, 使う型, 当たったときの形]
 動き: rush=踏みこんで突進 / jump=跳んで叩きつけ / shot=間合いを取って飛ばす */
const NORMAL={
 ren:['灼熱正拳','rush','straight','flame'],yuki:['霜の指先','shot','palm','snow'],gonzo:['岩盤プレス','jump','hammer','rock'],raika:['電光ハイキック','rush','round','bolt'],hayate:['かまいたち','shot','slash','wind'],
 mei:['白蓮掌','rush','palm','petal'],max:['ボルトフック','rush','hook','bolt'],rosa:['花風スピン','rush','spin','petal'],balga:['マグマボディプレス','jump','hammer','flame'],sayo:['影の針','shot','palm','moon'],
 jin:['黒爪','rush','slash','claw'],kai:['金獅子落とし','jump','hammer','sun'],zeon:['蝕の波','shot','palm','moon'],thug:['どんぐりパンチ','rush','hook','star'],shade:['闇苦無','shot','slash','cross'],
 guard:['鋼鉄タックル','rush','tackle','gear'],dolga:['瓦礫落とし','jump','hammer','rock'],weiss:['氷の指揮','shot','slash','snow'],
 taiga:['イノシシ当たり','rush','tackle','star'],konatsu:['しぶき蹴り','jump','axe','drop'],tetsu:['大槌の一打','jump','hammer','flame'],ruri:['早矢','shot','straight','wind'],kofi:['太鼓ステップ','jump','axe','note'],
 sumire:['筆のしみ','shot','slash','drop'],gorota:['丸太ラリアット','rush','lariat','leaf'],pico:['弱弱強パンチ','rush','straight','star'],shun:['手すり越えキック','rush','fly','wind'],marin:['放水正拳','shot','straight','drop'],
 kanta:['鐘つき掌底','rush','palm','sun'],rio:['かかと風車','jump','axe','wind'],ako:['熱々岡持ちアタック','rush','tackle','flame'],genji:['波切り手刀','rush','slash','drop'],nina:['ピッケル落とし','jump','hammer','rock'],
 touma:['線香花火','shot','palm','star'],karin:['マイクパフォーマンス','shot','rise','note'],ryuji:['スパナフック','rush','hook','gear'],shion:['トランプ投げ','shot','slash','cross'],elsa:['銀のサーブル','rush','straight','claw'],
 gatto:['角突き','rush','tackle','star'],tsubaki:['椿の扇','rush','back','petal'],gantz:['排熱パンチ','rush','straight','gear'],ouka:['桜ストレート','rush','straight','petal'],kagerou:['残像の裏','rush','knee','moon'],
 isolde:['茨のむち','shot','back','leaf'],hachi:['雷太鼓割り','jump','hammer','bolt'],amina:['砂の舞い','rush','spin','wind'],viktor:['重い一手','jump','hammer','snow'],amane:['鈴の光','shot','rise','sun'],
 bakuen:['溶岩肘','jump','hammer','flame'],nocturna:['薔薇の一礼','shot','back','petal'],ryuga:['竜の爪','rush','slash','claw'],shizuku:['稲妻膝','rush','knee','bolt'],hakuun:['雲押し','shot','palm','wind']};
const NMK={rush:'突進',jump:'ジャンプ',shot:'飛び道具'};
const NCOMBO={
 ren:["空手の刻み突き → 中段蹴り → 灼熱正拳","rush",["jab","round","upper"],[132,1.72,1.34,42,68,8,14,0,0,32,19,0,176],"back",""],
 yuki:["氷の針 → 冷気の払い → 霜の指先","cast",["palm","slash","palm"],[168,1.12,1.5,72,88,0,0,0,0,0,0,0,120],"still","needle"],
 gonzo:["すり足の張り手 → 肩ぶつかり → 岩盤プレス","heavy",["palm","tackle","lariat"],[238,0.95,1.08,105,132,16,25,0,0,20,14,64,258],"walk",""],
 raika:["跳ねるローキック → 膝蹴り → 電光ハイキック","leap",["low","knee","spin"],[122,1.62,1.45,38,50,8,18,9,22,18,18,0,168],"hop",""],
 hayate:["疾風の手刀 → 返し刃 → かまいたち","cast",["slash","back","slash"],[102,1.65,1.9,36,50,0,0,0,0,0,0,0,100],"still","blade"],
 mei:["気功の返し掌 → 円を描く手刀 → 白蓮掌","slide",["back","slash","palm"],[174,1.15,1.34,82,90,5,8,0,0,17,10,0,215],"slide",""],
 max:["クイックジャブ → ボディブロー → ボルトフック","weave",["jab","straight","upper"],[145,2.18,1.66,24,38,5,13,0,0,27,10,0,160],"back",""],
 rosa:["舞踏の払い → 回転蹴り → 花風スピン","slide",["back","round","rise"],[177,1.22,1.13,79,90,7,12,0,9,24,12,0,215],"spin",""],
 balga:["肩からの突進 → ラリアット → マグマボディプレス","heavy",["tackle","lariat","hammer"],[240,1.02,0.94,100,118,26,22,0,0,22,16,100,255],"walk",""],
 sayo:["影糸の指先 → 袖の払い → 影の針","cast",["back","palm","slash"],[198,1.1,1.3,84,110,0,0,0,0,0,0,0,125],"still","thread"],
 jin:["間合いを消す爪 → 逆手の爪 → 黒爪","blink",["slash","back","rise"],[100,1.52,1.74,44,58,13,21,0,0,35,19,0,142],"blink",""],
 kai:["豪快なアッパー → 回し蹴り → 金獅子落とし","leap",["upper","round","hammer"],[168,1.16,1.26,79,85,17,15,17,25,18,20,96,230],"hop",""],
 zeon:["暗黒の波 → 手を払う衝撃 → 蝕の波","cast",["palm","back","rise"],[232,0.97,1.1,110,105,0,0,0,0,0,0,0,145],"still","orb"],
 thug:["大振り → 足払い → どんぐりパンチ","rush",["straight","low","tackle"],[157,1.13,1.17,55,70,10,14,0,0,20,10,0,190],"back",""],
 shade:["影の手裏剣 → 斜めの投げ → 闇苦無","cast",["back","slash","back"],[125,1.48,1.42,58,60,0,0,0,0,0,0,0,125],"still","cross"],
 guard:["装甲の前進 → 肘打ち → 鋼鉄タックル","heavy",["straight","hook","hammer"],[196,1.06,1.12,75,102,18,10,0,0,22,25,0,225],"walk",""],
 dolga:["ハンマーフィスト → 重い裏拳 → 瓦礫落とし","heavy",["hammer","back","tackle"],[255,0.96,1.05,112,126,22,20,0,0,22,16,64,272],"walk",""],
 weiss:["指先の氷刃 → 指揮者の払い → 氷の指揮","cast",["straight","back","slash"],[214,1.12,1.25,95,80,0,0,0,0,0,0,0,145],"still","frost"],
 taiga:["低い肩タックル → 膝突き → イノシシ当たり","heavy",["tackle","knee","hook"],[154,1.28,1.35,46,68,28,18,0,0,30,32,0,210],"back",""],
 konatsu:["波乗りの足払い → 回転蹴り → しぶき蹴り","slide",["low","spin","round"],[162,1.26,1.19,65,80,5,18,0,16,14,13,66,215],"slide",""],
 tetsu:["鍛冶の横打ち → 打ち上げ → 大槌の一打","heavy",["hook","upper","hammer"],[223,0.94,1.02,98,116,14,18,0,0,20,14,42,252],"walk",""],
 ruri:["早い一矢 → 低い二の矢 → 早矢","cast",["straight","palm","straight"],[152,1.4,1.65,63,66,0,0,0,0,0,0,0,115],"still","arrow"],
 kofi:["太鼓のリズムで膝 → 肘の振り下ろし → 太鼓ステップ","leap",["knee","hammer","back"],[152,1.35,1.08,54,105,13,14,22,8,15,18,67,200],"hop",""],
 sumire:["墨の点 → 筆払い → 筆のしみ","cast",["jab","slash","back"],[195,1.2,1.33,90,82,0,0,0,0,0,0,0,135],"still","ink"],
 gorota:["斧を振る横打ち → 肩当て → 丸太ラリアット","heavy",["back","tackle","hammer"],[216,1.01,1.2,100,85,17,22,0,0,30,18,0,244],"walk",""],
 pico:["超速ジャブ → 逆のジャブ → 弱弱強パンチ","weave",["jab","jab","hook"],[105,2.45,2.2,22,28,5,10,0,0,12,14,0,142],"back",""],
 shun:["助走から膝 → 踏み切り蹴り → 手すり越えキック","leap",["knee","round","fly"],[108,1.55,1.5,52,42,15,19,27,20,25,23,0,160],"hop",""],
 marin:["掌から水圧 → 正拳の水弾 → 放水正拳","cast",["palm","straight","hook"],[170,1.22,1.55,72,66,0,0,0,0,0,0,0,120],"still","water"],
 kanta:["合掌からの掌打 → 低い掌底 → 鐘つき掌底","slide",["palm","palm","hammer"],[190,1.1,1.02,85,95,6,12,0,0,24,16,0,222],"slide",""],
 rio:["カポエイラの回転足払い → 飛び蹴り → かかと風車","weave",["spin","fly","axe"],[156,1.28,1.35,50,64,17,18,12,32,15,15,93,218],"spin",""],
 ako:["配達ダッシュ → フック → 膝 → 熱々岡持ちアタック","rush",["hook","knee","upper"],[121,1.63,1.52,45,40,13,19,0,13,18,22,0,175],"back",""],
 genji:["舟をこぐ掌 → 返し手刀 → 波切り手刀","slide",["palm","back","slash"],[206,1.05,1.19,90,100,4,10,0,0,19,9,0,250],"slide",""],
 nina:["踏み込み前蹴り → 肘 → ピッケル落とし","heavy",["fly","hook","hammer"],[177,1.2,1.27,62,90,13,16,12,0,19,15,84,225],"hop",""],
 touma:["小さな火花の投げ → 打ち上げ → 線香花火","cast",["back","rise","palm"],[140,1.46,1.25,64,92,0,0,0,0,0,0,0,118],"still","spark"],
 karin:["歌の波 → ステップの指差し → マイクパフォーマンス","cast",["palm","back","rise"],[184,1.19,1.32,96,88,0,0,0,0,0,0,0,130],"still","sound"],
 ryuji:["整備士の重いジャブ → アッパー → スパナフック","heavy",["straight","upper","hook"],[187,1.18,1.08,67,94,9,13,0,0,28,17,0,223],"walk",""],
 shion:["カードを弾く → 扇状に投げる → トランプ投げ","cast",["back","jab","slash"],[138,1.68,1.58,42,60,0,0,0,0,0,0,0,112],"still","cards"],
 elsa:["フェンシングの短い突き → 長い突き → 銀のサーブル","slide",["jab","straight","slash"],[135,1.81,1.41,43,68,12,24,0,0,20,26,0,181],"back",""],
 gatto:["牛の角を突き上げ → 横腕 → 角突き","heavy",["upper","lariat","hammer"],[210,1.02,1.15,88,106,19,24,0,0,29,30,0,243],"walk",""],
 tsubaki:["舞台の袖払い → 円弧の手刀 → 椿の扇","slide",["palm","slash","spin"],[184,1.18,1.27,78,82,7,13,0,0,24,14,0,231],"spin",""],
 gantz:["ピストン正拳 → 装甲肘 → 排熱パンチ","heavy",["straight","hook","tackle"],[207,1.24,1.06,54,115,15,18,0,0,24,22,0,231],"walk",""],
 ouka:["リードジャブ → 右クロス → 桜ストレート","weave",["jab","straight","hook"],[135,1.96,1.48,30,56,8,17,0,0,24,21,0,170],"back",""],
 kagerou:["幻影の足払い → すれ違い手刀 → 残像の裏","blink",["low","slash","back"],[95,1.62,1.75,38,48,10,19,0,0,20,26,0,140],"blink",""],
 isolde:["茨の芽 → 鞭の弧 → 茨のむち","cast",["slash","palm","back"],[220,1.13,1.25,108,95,0,0,0,0,0,0,0,150],"still","thorn"],
 hachi:["太鼓の右打ち → 左の振り下ろし → 雷太鼓割り","heavy",["hammer","hook","upper"],[235,1.08,0.99,92,120,16,19,0,0,23,20,76,245],"walk",""],
 amina:["砂を払う手刀 → 舞いの回し蹴り → 砂の舞い","weave",["slash","round","back"],[165,1.34,1.17,63,77,10,14,0,8,21,15,0,210],"spin",""],
 viktor:["棋士の一手・掌押し → 強いチョップ → 重い一手","heavy",["palm","slash","hammer"],[260,0.89,1.01,120,125,9,17,0,0,17,10,32,270],"walk",""],
 amane:["鈴のきらめき → 浄化の円 → 鈴の光","cast",["palm","rise","palm"],[210,1.03,1.15,106,112,0,0,0,0,0,0,0,148],"still","sun"],
 bakuen:["溶岩のハンマー → 突き上げ → 溶岩肘","heavy",["hammer","upper","tackle"],[221,1.08,1.16,92,105,24,20,0,0,25,23,62,250],"walk",""],
 nocturna:["歌劇の投げ手 → 薔薇の払い → 薔薇の一礼","cast",["back","slash","rise"],[191,1.18,1.32,88,92,0,0,0,0,0,0,0,135],"still","rose"],
 ryuga:["竜爪の引っかき → 掌底 → 竜の爪","slide",["back","palm","slash"],[154,1.45,1.16,58,82,12,18,0,0,29,17,0,207],"slide",""],
 shizuku:["高速の回し蹴り → 飛び膝 → 稲妻膝","blink",["round","fly","knee"],[90,1.73,1.68,32,45,14,24,9,26,15,26,0,136],"blink",""],
 hakuun:["柔らかな掌押し → 円を描く払い → 雲押し","cast",["palm","spin","palm"],[226,0.91,1.04,114,105,0,0,0,0,0,0,0,156],"still","cloud"]
};

/* 固有通常連撃：同じ3回のダメージイベントを、53種の振り付けで演じ分ける。 */
const comboOf=id=>{const [desc,entry,moves,n,ret,shot]=NCOMBO[id]||NCOMBO.thug;
 const [approach,s1,s2,g1,g2,d1,d2,h1,h2,wind,push,fhop,retMs]=n;
 return{desc,entry,moves,approach,rate:[s1,s2],gap:[g1,g2],step:[d1,d2],hop:[h1,h2],wind,push,fhop,retMs,ret,shot,flight:Math.round(90+approach*.24)}};
const COMBO_SHOTS={
 // 弾数は絵だけ。実際の命中・会心・怒りは一撃につき1回。
 needle:[1,12,0,5],blade:[2,17,18,9],thread:[3,9,5,13],orb:[1,24,0,0],cross:[2,15,20,11],frost:[2,14,12,15],
 arrow:[1,11,0,6],ink:[3,16,24,12],water:[3,16,9,9],spark:[3,11,35,16],sound:[2,17,5,11],cards:[3,12,18,15],
 thorn:[3,14,25,13],sun:[2,19,8,13],rose:[3,13,31,24],cloud:[1,22,14,3]
};
function comboShot(u,t,ms,p,i=0){const q=COMBO_SHOTS[p.shot]||[1,17,0,0],mk=NORMAL[u.id][3],f=i===2?1.27:1,r=q[1]*f,el=u.f.el,d=u.dir;
 sfx('whoosh');const count=opt('vlite')?1:Math.min(4,q[0]+(i===2&&q[0]===1?1:0));
 const own=sheets.has(u.id),tip=own?artTip(u.id,u.anim,u.at):null,ox=tip?u.x+d*tip[0]*u.sc:u.x+d*34,oy=tip?u.y-u.lift-(u.hz||0)+tip[1]*u.sc:mid(u)-6;
 fx('streak',ox,oy,el,{ms,tx:t.x-d*12,ty:mid(t)});
 for(let j=0;j<count;j++){const k=j-(count-1)/2,off=k*q[3],arc=q[2]?((i===1?-1:1)*q[2]+k*10):k*5;
  fx('fly',ox+d*Math.abs(k)*2,oy+off*.35,el,{ms,tx:t.x-d*12,ty:mid(t)+off,r:r*(1-Math.abs(k)*.12),arc,m:mk,grow:p.shot==='orb'||p.shot==='cloud'})}
 fx('charge',tip?ox:u.x+d*26,oy,el,{ms:100,r:r*.8})
}
const comboHop=(u,h,ms)=>{if(h>0){u.hop=h;u.hopT=0;u.hopMs=Math.max(80,ms)}};
async function comboApproach(u,t,p,px){const ms=p.approach,py=t.y+1;u.rate=1;
 if(p.entry==='cast'){play(u,nArtMove(u,4,'power'));fx('charge',u.x+u.dir*22,mid(u),u.f.el,{ms});await wait(ms);return}
 sfx('whoosh');u.ghost=p.entry==='heavy'?70:ms+65;play(u,p.entry==='slide'?'hop':'run');
 if(p.entry==='heavy'){landFx(u,.55);await tween(u,{x:px,y:py},ms,k=>k*k);landFx(u,.75)}
 else if(p.entry==='blink'){fx('blink',u.x,mid(u),u.f.el,{ms:150});dashFx(u,1.16);await tween(u,{x:px,y:py},ms,k=>1-(1-k)**4);fx('blink',u.x,mid(u),u.f.el,{ms:145})}
 else if(p.entry==='leap'){comboHop(u,34,ms);dashFx(u,.8);await tween(u,{x:px,y:py},ms,k=>k)}
 else if(p.entry==='weave'){const x=u.x+(px-u.x)*.58;await tween(u,{x,y:py-7},ms*.58,k=>1-(1-k)**2);await tween(u,{x:px,y:py},ms*.42,k=>k);dashFx(u,.65)}
 else{dashFx(u,p.entry==='slide'?.55:.95);await tween(u,{x:px,y:py},ms,p.entry==='slide'?(k=>k):(k=>1-(1-k)**2.4))}
}
async function comboReturn(u,hx,hy,p){const ms=p.retMs;u.rate=1;
 if(p.ret==='still'){play(u,nArtMove(u,5,'idle'));await wait(ms);return}
 if(p.ret==='walk'){play(u,'run');await tween(u,{x:hx,y:hy},ms,k=>k)}
 else if(p.ret==='blink'){fx('blink',u.x,mid(u),u.f.el,{ms:150});play(u,'run');u.ghost=ms;await tween(u,{x:hx,y:hy},ms,k=>1-(1-k)**4);fx('blink',hx,hy-48*u.sc,u.f.el,{ms:130})}
 else if(p.ret==='spin'){play(u,'spin');u.rate=ANIM.spin.ms/ms;comboHop(u,13,ms);u.ghost=ms*.7;await tween(u,{x:hx,y:hy},ms,k=>1-(1-k)**2)}
 else if(p.ret==='slide'){play(u,'hop');await tween(u,{x:hx,y:hy},ms,k=>1-(1-k)**2)}
 else{play(u,'hop');u.ghost=ms*.65;hopTo(u,hx,hy,ms,p.ret==='hop'?38:18);await wait(ms)}
}
