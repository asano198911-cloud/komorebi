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
/* ----- 当たったときの形 ----- 中心0,0・半径1くらいの線と面 */
const MARK=(()=>{const T=Math.PI*2,rep=(n,f)=>Array.from({length:n},(_,i)=>f(i*T/n)).join(''),p=(a,r)=>`${(Math.cos(a)*r).toFixed(3)},${(Math.sin(a)*r).toFixed(3)}`,star=(n,r,o=0)=>'M'+Array.from({length:n*2},(_,i)=>p(i*Math.PI/n-Math.PI/2+o,i%2?r:1)).join('L')+'Z';
 const m={/* 面 */star:[star(5,.45)],sun:[star(12,.66)],gear:[rep(8,a=>`M${p(a-.2,.6)}L${p(a-.15,1)}L${p(a+.15,1)}L${p(a+.2,.6)}Z`)+'M.68,0A.68,.68 0 1 0 -.68,0A.68,.68 0 1 0 .68,0ZM.28,0A.28,.28 0 1 1 -.28,0A.28,.28 0 1 1 .28,0Z'],
  petal:[rep(5,a=>`M0,0Q${p(a-.6,.75)} ${p(a-.12,1)}L${p(a,.86)}L${p(a+.12,1)}Q${p(a+.6,.75)} 0,0Z`)],flame:['M0,-1.1Q.2,-.6 .55,-.35Q.95,.1 .62,.6Q.35,.95 0,.95Q-.4,.95 -.65,.55Q-.9,.05 -.45,-.4Q-.4,-.05 -.2,-.1Q-.3,-.65 0,-1.1Z'],
  drop:[rep(6,a=>`M${p(a,.35)}Q${p(a-.3,.8)} ${p(a,1.05)}Q${p(a+.3,.8)} ${p(a,.35)}Z`)+'M.3,0A.3,.3 0 1 0 -.3,0A.3,.3 0 1 0 .3,0Z'],moon:['M.35,-.95A1,1 0 1 0 .35,.95A.8,.8 0 1 1 .35,-.95Z'],bolt:['M.25,-1.1L-.6,.12L-.08,.12L-.3,1.1L.62,-.22L.1,-.22Z'],
  rock:['M-.9,.2L-.6,-.5L0,-.35L-.1,.4ZM.1,-.4L.6,-.9L1,-.2L.5,.1ZM0,.45L.6,.2L.85,.75L.2,1Z'],leaf:[rep(4,a=>`M0,0Q${p(a-.55,.6)} ${p(a,1.05)}Q${p(a+.55,.6)} 0,0Z`)],claw:['M-.9,-.75Q-.1,-.3 .5,.95Q-.35,.1 -.9,-.75ZM-.45,-.95Q.35,-.45 .9,.7Q.1,-.1 -.45,-.95ZM-1,-.2Q-.4,.2 .02,1Q-.6,.45 -1,-.2Z'],
  cross:['M-1,-1Q.1,-.12 1,1Q-.1,.12 -1,-1ZM1,-1Q.12,.1 -1,1Q-.12,-.1 1,-1Z'],note:['M-.35,.6A.32,.25 0 1 1 -.36,.59L-.36,-.8L.75,-1L.75,.35A.32,.25 0 1 1 .55,.22L.55,-.55L-.16,-.42L-.16,.7Z'],
  /* 線 */snow:[rep(6,a=>`M0,0L${p(a,1)}M${p(a-.32,.8)}L${p(a,.55)}L${p(a+.32,.8)}`),1],wind:['M-.9,.1Q-.8,-.8 .1,-.8Q.9,-.75 .85,0Q.75,.6 .1,.55Q-.4,.45 -.3,0Q-.15,-.35 .2,-.2M-1,.6Q-.2,1.15 .8,.75',1]};
 for(const k in m)m[k][0]=new Path2D(m[k][0]);return m})();
/* 形を1つ描く。白ふちつき */
function drawShape(c,m,r,d,a,b,rot){const[P,line]=MARK[m];c.rotate(rot);c.scale(r*(m==='claw'||m==='moon'?d:1),r);c.lineJoin=c.lineCap='round';
 for(const[w,col]of line?[[.42,INK],[.28,a],[.12,'#fff']]:[[.3,INK],[.17,'#fff']]){c.lineWidth=w;c.strokeStyle=col;c.stroke(P)}if(!line){c.fillStyle=a;c.fill(P);c.save();c.scale(.55,.55);c.globalAlpha*=.75;c.fillStyle=b;c.fill(P);c.restore()}}
/* 当たった瞬間に大きく弾けさせる */
function drawMark(c,f,k,a,b){c.globalAlpha=f.al?f.al*(k<.3?1:(1-k)/.7):k<.55?1:(1-k)/.45;drawShape(c,f.m,f.r*(k<.3?.45+k/.3*.75:1.2+(k-.3)*.35),f.d,a,b,(f.m==='note'||f.m==='flame'||f.m==='bolt'?0:(f.seed%7)/7-.5)+(f.m==='gear'||f.m==='petal'||f.m==='leaf'?k*1.4:0))}
