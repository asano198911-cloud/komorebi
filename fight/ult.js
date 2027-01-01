/* ===== 必殺技の動き・闘志・専用武器 ===== */
/* ----- 必殺技の動き ----- 左から順に演じる。「!」が最後の一撃、「+」は一緒に出す演出
 移動：far=下がる up=宙に浮く bk=背後へ瞬間移動 fr=正面へ瞬間移動 chg=気をためる
 打撃：型の名前（straight など）。j.型=跳びかかり x=駆け抜け dn=宙からの落下
 飛ばす：shot=1発 fan=扇 rain=降らせる ring=囲む gey=地面から噴く orb=巨大な形 swl=渦 quake=地割れ beam=光線（型:飛ばす で構えを指定） */
const PLAY={
 ren:'jab straight hook chg !upper+gey',yuki:'far palm:shot rain chg !ring+orb',gonzo:'lariat j.hammer quake !j.hammer+gey',raika:'fr low back round bk spin back axe !x',hayate:'x x bk slash up !dn',
 mei:'swl !rain',max:'hook straight chg !hook+gey',rosa:'spin back swl rise !swl+ring',balga:'up dn j.hammer !j.hammer+gey',sayo:'far fan bk palm fr slash !orb+ring',
 jin:'x bk slash slash chg !rise+fan',kai:'straight round chg quake up rain !dn+gey',zeon:'up raise:orb fan ring !beam',thug:'hook low hook !tackle',shade:'bk slash fan !x',
 guard:'hook tackle !quake',dolga:'lariat quake !j.hammer',weiss:'far slash:fan rain !ring',
 taiga:'tackle hook tackle far chg !x+quake',konatsu:'fly back spin swl !axe+gey',tetsu:'hammer j.hammer chg !hammer+gey',ruri:'far straight:shot up straight:fan far straight:shot chg !straight:beam',kofi:'axe low spin quake j.axe !quake+ring',
 sumire:'far slash:fan slash:orb bk slash !rain+ring',gorota:'lariat !lariat+quake',pico:'jab jab straight jab low hook jab !upper+ring',shun:'up fly fr low back knee x !fly+swl',marin:'straight palm far straight:shot !gey',
 kanta:'far chg quake palm palm !palm+orb',rio:'low back up spin axe !dn+swl',ako:'fr hook back low bk upper back tackle !j.hook+gey',genji:'far slash:swl gey !swl+rain',nina:'j.hammer quake !rain+quake',
 touma:'bk palm:shot up raise:fan chg !rain+orb',karin:'gey !ring',ryuji:'hook j.hammer chg !hook+ring',shion:'bk slash fr palm far fan ring !x+orb',elsa:'straight straight slash straight x back !straight+fan',
 gatto:'x x j.tackle !tackle+quake',tsubaki:'back spin back rise rain !spin+swl',gantz:'straight far chg cast:shot !beam+quake',ouka:'jab straight jab hook jab straight chg !straight+swl',kagerou:'bk knee fr slash bk axe up fan !dn+orb',
 isolde:'far back:gey back:ring back !gey+ring',hachi:'j.hammer quake !j.hammer+ring',amina:'spin palm swl spin !swl+fan',viktor:'palm chg !hammer+orb',amane:'up ring !rain',
 bakuen:'hammer hook quake gey chg !quake+rain',nocturna:'far fan bk back fr slash swl rain bk back !orb+fan',ryuga:'slash rise up ring !dn+gey',shizuku:'x bk knee x fr knee up fly !x+ring',hakuun:'far palm:orb swl ring up !palm:beam+swl'};
/* ----- 専用の8コマで演じる ----- ため → 踏みこみ → 一撃目と二撃目の連打 → 溜め直し → 決め → 頂点 → 着地 */
async function performX(u,sp,ts,blow,aim){const el=u.f.el,d=u.dir,cx=ts.reduce((s,t)=>s+t.x,0)/ts.length,cy=ts.reduce((s,t)=>s+t.y,0)/ts.length,sc=ts.length===1?ts[0].sc:1,n=sp.hits-1,tip=(x,y)=>[u.x+d*x*u.sc,u.y-u.lift-y*u.sc];
 const flame=(x,y,r,ms)=>{const[X,Y]=tip(x,y);fx('mark',X,Y,el,{ms,r,m:NORMAL[u.id][3],d})};
 play(u,'xcharge');fx('aura',u.x,u.y,el,{ms:460,u});fx('charge',...tip(-14,44),el,{ms:380});await wait(400);
 play(u,'xstep');sfx('whoosh');u.ghost=240;dashFx(u);await tween(u,{x:Math.max(26,Math.min(W-26,cx-d*(reach(u)-2)*sc**.6)),y:cy+1},150,x=>x*x);
 for(let i=0;i<n;i++){const a=i%2?'xhitB':'xhitA',v=i<2?1.05:1.55;u.ghost=110;await strike(u,a,v);blow(i%2?'hook':'straight',0);if(i<2)await wait(60);u.x+=d*2.4;await wait(34)}
 await wait(70);play(u,'xwind');cam.stop=60;fx('charge',...tip(24,10),el,{ms:300});fx('aura',u.x,u.y,el,{ms:420,u});await wait(320);
 sfx('whoosh');u.ghost=620;u.front=1;await strike(u,'xrise',1);u.vz=.36;u.lift=1;for(const t of ts)fx('pillar',t.x,t.y,el,{ms:760,w:54});blow('upper',1);fx('crack',u.x+d*30,u.y+3,el,{ms:620,r:1.3});
 for(let i=0;i<4;i++){await wait(75);flame(74,108,17+i*2,340)}
 play(u,'xtop');for(let i=0;i<3;i++){await wait(75);flame(70,112,22,340)}
 for(let i=0;i<60&&u.lift>4;i++)await wait(16);
 u.lift=0;u.vz=0;play(u,'xland');sfx('heavy');landFx(u,.9);shake(6);await wait(430);u.front=0;u.face=0}
/* キャラごとの専用の演じ方。書いていない人は performX */
const XOPEN={yuki:'xcalm'},XPLAY={
 /* 氷：目を閉じて冷気をまとう → すべり出る → 手のひらと腕の一振りで氷を放つ → 地面にふれて霜を走らせる → 氷の柱に閉じこめる → こぶしを握ると砕ける */
 async yuki(u,sp,ts,blow){const el=u.f.el,d=u.dir,n=sp.hits-1,on=()=>ts.filter(t=>t.hp>0),hand=y=>[u.x+d*50*u.sc,u.y-u.lift-y*u.sc],fly=(x,y,tx,ty,r,ms,arc=0)=>fx('fly',x,y,el,{ms,tx,ty,r,arc,m:'snow'});
  play(u,'xcalm');fx('charge',u.x,mid(u),el,{ms:420});fx('ring',u.x,u.y,el,{ms:520,r:90});await wait(270);
  play(u,'xglide');sfx('whoosh');u.ghost=300;fx('dust',u.x,u.y,'氷',{ms:320});await tween(u,{x:W/2-d*W*.15,y:HZ+(H-HZ)*.36},260);
  for(let i=0;i<n;i++){const a=i%2?'xsweep':'xpalm',v=i<2?1:1.35;await strike(u,a,v);sfx('whoosh');const p=on();if(p.length)for(let j=0,m=Math.max(3,p.length);j<m;j++){const t=p[j%p.length],o=j-(m-1)/2;fly(...hand(84),t.x+o*8,mid(t)+o*10,i%2?17:21,130,i%2?o*40:o*12)}await wait(130);blow('palm',0);for(const f of fxs)if(f.k==='ice'&&f.ms===380){f.r=.42;f.ms=300}await wait(i<2?60:24)}
  await wait(60);play(u,'xkneel');cam.stop=50;fx('ring',u.x+d*24,u.y,el,{ms:460,r:80});sfx('heavy');await wait(150);
  for(let i=1;i<=5;i++){for(const t of ts){const k=i/6,x=u.x+d*30+(t.x-u.x-d*30)*k,y=u.y+(t.y-u.y)*k;fx('ice',x,y,el,{ms:520,r:.26+i*.05})}await wait(48)}
  u.front=1;await strike(u,'xlift',1);sfx('heavy');shake(9);for(const t of on()){play(t,'hurt');t.at=90;t.hold=1;fx('ice',t.x,t.y+2,el,{ms:1500,r:1.35})}await wait(190);
  play(u,'xfloat');fx('ring',u.x,u.y,el,{ms:600,r:110});tween(u,{lift:30},260);for(let i=0;i<5;i++){for(const t of on()){const x=t.x+rnd(46,-46);fly(x-d*20,t.y-190,x+d*16,t.y-16,11,420)}await wait(64)}
  await tween(u,{lift:0},130,x=>x*x);play(u,'xclose');await wait(170);
  const at=on().map(t=>[t.x,t.y]);for(const t of ts)t.hold=0;blow('palm',1);
  /* 氷の柱を消して、かけらを飛び散らせる */for(let i=fxs.length;i--;)if(fxs[i].k==='ice')fxs.splice(i,1);
  for(const[x,y]of at){fx('dust',x,y,'氷',{ms:420});for(let i=0;i<7;i++){const a=-Math.PI*(.05+i*.15),r=rnd(150,90);fly(x+rnd(14,-14),y-46+rnd(30,-30),x+Math.cos(a)*r,y-30+Math.sin(a)*r*.8,rnd(20,11),rnd(430,300),14)}}await wait(480);u.front=0;u.face=0}};
/* 専用の8コマの振り付け：「一撃目 二撃目 決め方 決めの演出」
 一撃目・二撃目：m=なぐる・ける（近づく）、ほかは飛ばす形（PAT の名前）
 決め方：rise=打ち上げ dive=跳んで落ちる lunge=踏みこみ pass=突き抜け slam=地面をたたく burst=その場で大技 cast=離れて放つ sky=跳びながら放つ beam=光線 heal=回復 */
const XP={gonzo:'m m dive quake+gey',raika:'m m pass ring',hayate:'m m pass swl',mei:'swl ring heal rain',max:'m m lunge gey',rosa:'m m burst swl+ring',balga:'m m dive gey',sayo:'shot gey cast gey+orb',jin:'m m pass fan',kai:'m m dive quake+gey',
 zeon:'shot fan beam ring',dolga:'m m slam quake',weiss:'shot fan cast rain+ring',taiga:'m m pass quake',konatsu:'m m dive gey',tetsu:'m m slam gey',ruri:'shot shot beam fan',kofi:'m m slam quake+ring',sumire:'fan shot cast rain',gorota:'m m lunge quake',
 pico:'m m rise ring',shun:'m m pass swl',marin:'m m beam gey',kanta:'m m lunge orb',rio:'m m rise swl',ako:'m m lunge gey',genji:'swl shot cast rain+swl',nina:'m m dive quake+rain',touma:'shot shot sky rain+orb',karin:'ring gey heal ring',
 ryuji:'m m lunge ring',shion:'shot fan cast ring+orb',elsa:'m m pass fan',gatto:'m m pass quake',tsubaki:'m m burst swl+rain',gantz:'m m beam quake',ouka:'m m lunge swl',kagerou:'m m pass orb',isolde:'shot ring cast gey+ring',hachi:'m m slam ring+gey',
 amina:'m m burst swl+fan',viktor:'m m slam orb',amane:'ring gey heal rain',bakuen:'m m slam gey+rain',nocturna:'fan shot cast orb+fan',ryuga:'m m rise gey',shizuku:'m m pass ring',hakuun:'m m beam swl'};
/* 決めのあとのコマが宙に浮いている人 */
const XHOP='ako amane amina hachi karin kofi rosa sayo tsubaki'.split(' ');
/* 1人ぶんを演じる。blow(型,最後か) がダメージ */
async function perform(u,sp,ts,blow,aim){const X=sheets.get(u.id)?.x;if(X&&!XP[u.id])return(XPLAY[u.id]||performX)(u,sp,ts,blow,aim);const el=u.f.el,mk=NORMAL[u.id][3],rand=sp.kind==='rand',toks=PLAY[u.id].split(' '),MOVE=/^(far|up|bk|fr|chg)$/,hits=toks.filter(t=>!MOVE.test(t)&&t[0]!=='!').length,n=Math.max(0,sp.hits-1);
 const cx=ts.reduce((s,t)=>s+t.x,0)/ts.length,cy=ts.reduce((s,t)=>s+t.y,0)/ts.length,heal=sp.kind==='heal',C=x=>Math.max(26,Math.min(W-26,x));let sd=u.dir,near=0,hi=0,foe=null;
 const pickFoe=()=>{if(rand)foe=aim();return foe||{x:cx,y:cy,sc:ts.length===1?ts[0].sc:1}},spot2=f=>({x:C(f.x-sd*(reach(u)+4)*f.sc**.6),y:f.y+1}),turn=()=>u.face=sd===u.dir?0:sd;
 const come=async()=>{const f=pickFoe();if(near&&!rand)return;turn();sfx('whoosh');play(u,'run');const p=spot2(f);await tween(u,p,Math.min(150,40+Math.abs(p.x-u.x)*.35));near=1};
 const fly=(x,y,tx,ty,r,o={})=>{fx('fly',x,y,el,{ms:150,tx,ty,r,m:mk,...o});fxs.at(-1).t=-(o.wait||0)};
 const some=k=>{const p=rand&&foe?[foe]:ts.filter(t=>heal||t.hp>0);return(p.length?p:ts).slice(0,k)};
 /* 形を飛ばす演出。戻り値は当たるまでの長さ */
 const PAT={
  shot(b){for(const t of some(3))fly(u.x+u.dir*46,mid(u)-4,t.x,mid(t),b?30:22,{ms:130});return 130},
  fan(b){const p=some(6),m=Math.max(3,p.length);for(let i=0;i<m;i++){const t=p[i%p.length];fly(u.x+u.dir*30,mid(u)-10,t.x+(i-(m-1)/2)*(p.length>1?0:22),mid(t)+(p.length>1?0:(i-(m-1)/2)*20),b?26:18,{ms:150,arc:(i-(m-1)/2)*46})}return 150},
  rain(b){for(const t of some(6))for(let i=0;i<(b?3:2);i++)fly(t.x-u.dir*70+rnd(30,-30),t.y-H*.8,t.x+rnd(22,-22),t.y-20,b?28:20,{ms:190,wait:i*45});return 190},
  ring(b){const f=pickFoe(),m=b?10:7,R=b?150:110;for(let i=0;i<m;i++){const a=i/m*Math.PI*2;fly(f.x+Math.cos(a)*R,f.y-44+Math.sin(a)*R*.62,f.x,f.y-44,b?24:18,{ms:230,arc:40})}return 230},
  gey(b){for(const t of some(6)){for(let i=0;i<(b?4:2);i++)fly(t.x+rnd(16,-16),t.y+4,t.x+(i-(b?1.5:.5))*34,t.y-(b?170:110)-rnd(30),b?26:18,{ms:320,wait:i*30});fx('crack',t.x,t.y+3,el,{ms:360,r:b?1.1:.6})}return 60},
  orb(b){const f=pickFoe();fx('fly',f.x,f.y-150,el,{ms:280,tx:f.x,ty:f.y-46,r:b?104:62,m:mk,grow:1});return 280},
  swl(b){const f=pickFoe();for(let i=0;i<(b?3:2);i++)fx('swirl',f.x,f.y-24-i*34,el,{ms:460,r:(b?150:96)-i*22});for(let i=0;i<5;i++)fly(f.x-60+i*30,f.y,f.x+60-i*30,f.y-120,16,{ms:380,arc:(i-2)*40});return 90},
  quake(b){const l=heal?ts:some(6);l.forEach((t,i)=>fx('crack',t.x,t.y+4,el,{ms:b?700:420,r:b?1.4:.9}));for(const t of l)fly(t.x,t.y,t.x+rnd(30,-30),t.y-80,20,{ms:260});shake(b?15:9);return 30}};
 const POSEOF={shot:'palm',fan:'slash',rain:'raise',ring:'cast',gey:'raise',orb:'raise',swl:'spin',quake:'hammer',beam:'cast'};
 if(X){const[A,Z,fin,ex]=XP[u.id].split(' '),D=u.dir,boom=async()=>{pickFoe();let d=0;for(const k of ex.split('+'))d=Math.max(d,PAT[k](1));return d},hopUp=(h,ms)=>{u.hop=h;u.hopT=0;u.hopMs=ms};
  const back=async()=>{near=0;sfx('whoosh');u.ghost=220;await tween(u,{x:W/2-D*W*.17,y:HZ+(H-HZ)*.36},190)},close=async ms=>{const f=pickFoe();if(near&&!rand)return;const p=spot2(f),l=Math.abs(p.x-u.x)+Math.abs(p.y-u.y);near=1;if(l<6)return;sfx('whoosh');u.ghost=ms+60;if(l>40){play(u,'xstep');dashFx(u,Math.min(1.1,.5+l/200))}await tween(u,p,Math.min(ms,50+l*.35),x=>x)};
  play(u,'xcharge');fx('aura',u.x,u.y,el,{ms:440,u});fx('charge',u.x,mid(u),el,{ms:380});await wait(380);
  play(u,'xstep');fx('dust',u.x,u.y,'地',{ms:300});if(A==='m')await close(160);else if(!heal)await back();
  for(let i=0,m=heal?2:n;i<m;i++){const k=i%2?Z:A,v=i<2?1.05:m>5?1.75:1.45;
   if(k==='m'){await close(95);u.ghost=110;await strike(u,i%2?'xhitB':'xhitA',v);blow(i%2?'hook':'straight',0);if(i<2)await wait(70);u.x=C(u.x+D*2.4);await wait(36)}
   else{pickFoe();await strike(u,i%2?'xrb':'xra',v);if(k==='shot'||k==='fan')sfx('whoosh');await wait(PAT[k](0));blow('palm',0);await wait(heal?160:i<2?90:44)}}
  await wait(60);if(near&&/cast|sky|beam/.test(fin)){play(u,'xgather');await back()}
  if(fin==='pass'){const f=pickFoe();play(u,'xgather');sfx('whoosh');await tween(u,{x:C(f.x-D*W*.2),y:f.y+1},130)}
  play(u,'xgather');cam.stop=45;fx('charge',u.x+D*10,mid(u),el,{ms:300});fx('aura',u.x,u.y,el,{ms:420,u});await wait(300);sfx('whoosh');u.front=1;
  if(fin==='heal'){await strike(u,'xfin');hopUp(20,420);await wait(await boom());play(u,'xaft');hopUp(26,460);await boom();await wait(460);play(u,'xend');u.front=0;await wait(160);return}
  if(fin==='rise'){await close(90);u.ghost=520;await strike(u,'xfin');await boom();u.vz=.34;u.lift=1;fx('crack',u.x+D*30,u.y+3,el,{ms:600,r:1.2});blow('upper',1);await wait(220);play(u,'xaft');for(let i=0;i<60&&u.lift>4;i++)await wait(16)}
  else if(fin==='dive'){const f=pickFoe();u.air=1;u.ghost=560;play(u,'xdash');await tween(u,{lift:Math.min(Math.max(H*.30,110),Math.max(90,f.y-145*u.sc)),x:C(f.x-D*46),y:f.y+1},260,x=>1-(1-x)**2);await wait(80);play(u,'xaft');await tween(u,{lift:0,x:C(f.x-D*16)},130,x=>x*x);u.air=0;landFx(u,1);fx('crack',u.x+D*16,u.y+4,el,{ms:760,r:1.7});fx('ring',u.x,u.y-6,el,{ms:510,r:Math.min(W*.43,190)});await boom();blow('hammer',1);shake(15);await wait(110)}
  else if(fin==='pass'){const f=foe||{x:cx,y:cy};u.ghost=420;play(u,'xdash');dashFx(u,1.3);fx('dash',f.x,f.y-50,el,{ms:460,d:D});await tween(u,{x:C(f.x+D*(H>W?84:118))},95,x=>x);play(u,'xaft');if(u.id==='taiga'||u.id==='raika'||u.id==='shun'||u.id==='shizuku'||u.id==='hayate'||u.id==='kagerou')hopUp(34,380);await wait(190);await wait(await boom()*.6);blow('slash',1);await wait(170)}
  else if(fin==='sky'){u.air=1;u.ghost=500;play(u,'xdash');await tween(u,{lift:92,x:C(u.x-D*22)},240,x=>1-(1-x)**2);play(u,'xaft');await wait(await boom());blow('palm',1);await wait(300);await tween(u,{lift:0},200,x=>x*x);u.air=0}
  else if(fin==='beam'){await strike(u,'xfin');u.hold=1;sfx('heavy');const ty=cy-42,y0=mid(u)-2;fx('beam',u.x+D*52,y0,el,{ms:640,d:D,w:sp.kind==='all'?42:30,tilt:Math.atan2(ty-y0,Math.abs(cx-u.x))*D});for(let i=0;i<5;i++){shake(5);await wait(72)}boom();blow('palm',1);u.hold=0;play(u,'xaft');await wait(260)}
  else if(fin==='cast'){await strike(u,'xfin');const d=await boom();fx('ring',u.x,mid(u),el,{ms:460,r:90});await wait(d);blow('palm',1);await wait(90);play(u,'xaft');if(XHOP.includes(u.id))hopUp(30,520);await wait(330)}
  else{await close(90);if(fin==='lunge')tween(u,{x:C(u.x+D*20)},100);u.ghost=240;await strike(u,'xfin');if(fin==='slam'){fx('crack',u.x+D*44,u.y+4,el,{ms:760,r:1.6});shake(14)}await boom();blow(fin==='slam'?'hammer':'straight',1);await wait(fin==='lunge'?170:210);play(u,'xaft');if(XHOP.includes(u.id))hopUp(44,480);await wait(300)}
  u.lift=0;u.vz=0;u.air=0;play(u,'xend');await wait(430);u.front=0;u.face=0;u.hold=0;return}
 const step=async(tk,c,last,nx='')=>{const j=tk.startsWith('j.'),[a,b]=tk.split(':'),pat=b||(PAT[a]||a==='beam'?a:''),k=Math.max(1,c);
  if(a==='far'){near=0;sd=u.dir;turn();play(u,'hop');u.ghost=200;await tween(u,{x:W/2-u.dir*W*.17,y:HZ+(H-HZ)*.34},170)}
  else if(a==='up'){play(u,'rise');sfx('whoosh');u.ghost=260;u.air=1;u.vz=0;if(MV[nx]&&!heal)for(const t of ts)if(t.hp>0){t.air=1;t.vz=0;play(t,'air');tween(t,{lift:t.boss?40:74},210)}await tween(u,{lift:88},210);await wait(40)}
  else if(a==='bk'||a==='fr'){fx('blink',u.x,mid(u),el,{ms:220});u.gh=[];sd=a==='bk'?-u.dir:u.dir;turn();const f=pickFoe();Object.assign(u,spot2(f));near=1;sfx('whoosh');fx('blink',u.x,mid(u),el,{ms:220});await wait(60)}
  else if(a==='chg'){play(u,'power');fx('aura',u.x,u.y,el,{ms:320,u});fx('charge',u.x,mid(u),el,{ms:300});await wait(290)}
  else if(a==='x'){for(let i=0;i<k;i++){await come();sfx('whoosh');play(u,'tackle');dashFx(u);u.at=110;u.ghost=220;const f=foe||{x:cx,y:cy};fx('dash',f.x,f.y-50,el,{ms:last?420:260,d:sd});await tween(u,{x:C(f.x+sd*(last?120:96))},90,x=>x);blow('slash',last,i<c);sd=-sd;turn();near=0;await wait(last?90:50)}}
  else if(a==='dn'){if(!u.air)await step('up',0);await come();for(let i=0;i<k;i++){play(u,'hammer');u.ghost=200;await wait(70);await tween(u,{lift:i<k-1?30:0},100,x=>x*x);u.at=170;fx('crack',cx,cy+4,el,{ms:last?700:360,r:last?1.6:.9});shake(last?14:7);blow('hammer',last,i<c);await wait(60)}u.air=0;u.lift=0}
  else if(j){const mv=a.slice(2);for(let i=0;i<k;i++){const T=last?320:210,p=spot2(pickFoe());turn();play(u,mv);u.rate=MV[mv].at/T;u.ghost=T+60;sfx('whoosh');u.hop=last?125:64;u.hopT=0;u.hopMs=T;near=1;await tween(u,p,T,x=>x);u.rate=1;fx('crack',p.x+sd*50,p.y+3,el,{ms:last?700:360,r:last?1.6:.9});shake(last?14:7);blow(mv,last,i<c);await wait(last?80:70)}}
  else if(pat==='beam'){sd=u.dir;turn();if(near){near=0;await tween(u,{x:W/2-u.dir*W*.2,y:cy},160)}play(u,'cast');u.rate=.4;fx('charge',u.x+u.dir*4,mid(u),el,{ms:300});await wait(290);u.rate=1;play(u,a==='beam'?'cast':a);u.at=a==='beam'?190:MV[a].at;u.hold=1;sfx('heavy');const m=6,ty=cy-42,y0=mid(u)-2;fx('beam',u.x+u.dir*46,y0,el,{ms:m*70+240,d:u.dir,w:sp.kind==='all'?42:30,tilt:Math.atan2(ty-y0,Math.abs(cx-u.x))*u.dir});for(let i=0;i<m;i++){shake(5);await wait(70);if(i===m-1)blow('palm',last,1)}u.hold=0}
  else if(pat){for(let i=0;i<k;i++){pickFoe();const po=b?a:POSEOF[pat];if(near)turn();play(u,po);const at=MV[po]?.at||150;u.rate=2;await wait(at/2);if(pat==='shot'||pat==='fan')sfx('whoosh');const d=PAT[pat](last);await wait(d);u.rate=1;blow(pat==='quake'?'hammer':'palm',last,i<c);await wait(k>2?30:60)}}
  else for(let i=0;i<k;i++){await come();u.ghost=140;await strike(u,a,last?1:k>1?2.5:2.1);blow(a,last,i<c);u.x=C(u.x+sd*3);await wait(k>1?26:44)}};
 const drop=()=>{for(const t of ts)if(t.air){t.air=0;t.vz=0}};
 for(const[i,t]of toks.entries()){if(MOVE.test(t))await step(t,0,false,toks[i+1]);else if(t[0]!=='!'){const c=Math.floor(n/hits)+(hi<n%hits?1:0);hi++;await step(t,c)}
  else{const[m,ex]=t.slice(1).split('+');if(ex){pickFoe();PAT[ex](1)}if(m!=='dn')drop();await step(m,1,true)}}
 drop();await wait(230);u.air=0;u.hold=0;u.face=0;if(u.lift>0)tween(u,{lift:0},160)}
/* ----- 闘志 ----- 怒りのたまり方。敵は効果が小さい */
const SPIRIT={先陣:{k:'先',c:'#ff5a3c',d:'怒りが満タンで始まる。ウェーブが変わるたび +40'},仇討ち:{k:'仇',c:'#b25cff',d:'敵か味方が倒れるたび、怒り +15'},猛攻:{k:'猛',c:'#ffb52e',d:'通常攻撃をするたび、怒りがさらに +20'},不屈:{k:'屈',c:'#3fbcff',d:'攻撃を受けるたび、怒りがさらに +12'}};
const SPOF={};for(const[k,l]of Object.entries({先陣:'yuki max jin weiss taiga shun touma konatsu rosa hachi shizuku viktor ryuji',仇討ち:'kai hayate raika sayo sumire ako shion nocturna tsubaki kagerou hakuun karin kofi',猛攻:'ren pico ruri rio elsa ouka bakuen marin amane gatto genji amina',不屈:'gonzo mei balga zeon dolga tetsu gorota kanta nina gantz isolde ryuga'}))for(const i of l.split(' '))SPOF[i]=k;
const sBadge=id=>SPOF[id]?`<span class="tb" style="--c:${SPIRIT[SPOF[id]].c}">${SPIRIT[SPOF[id]].k}</span>`:'';
function rageUp(u,v,label){if(u.hp<=0||u.rage>=100)return;u.rage=Math.min(100,u.rage+v);B.dirty=1;if(label&&!u.side)say(u.x,mid(u)-58,`${label} 怒り+${v}`,{col:SPIRIT[label].c,size:15,ms:800})}
/* ----- 専用武器 ----- id:[武器, 覚醒した必殺技, 新しく付く効果] */
const WEP={
 ren:['紅蓮の篭手','紅蓮天昇・極','d'],yuki:['白夜の扇','永久氷華・白夜','d'],gonzo:['岩神の化粧回し','天地大山崩し','s'],raika:['雷鳴ブーツ','雷華百連脚','s'],hayate:['双牙のくない','神速・疾風十文字','b'],
 mei:['蓮の腕輪','蓮華気功・満開','h'],max:['稲妻グローブ','ギガサンダーハンマー','d'],rosa:['翠玉の扇','翠嵐の大円舞','l'],balga:['溶岩の仮面','大火山落とし','s'],sayo:['新月の針','影縫い・朔','d'],
 jin:['冥狼の爪','冥府爆砕・無明','d'],kai:['獅子王の籠手','天獅子大咆哮','s'],zeon:['黒陽の冠','黒陽終焉・皆既','d'],
 taiga:['猪牙の拳当て','猪突大爆進・岩砕','d'],konatsu:['波乗りアンクル','ビッグウェーブターン','s'],tetsu:['名工の大槌','灼鉄打ち・千度','d'],ruri:['瑠璃の弓','万里一矢','s'],kofi:['祖霊の太鼓','大地のグランドビート','r'],
 sumire:['夜色の万年筆','筆禍の夜・最終章','l'],gorota:['山神の斧','万年杉倒し','h'],pico:['8ビットグローブ','超・無限コンボ','a'],shun:['風切りシューズ','屋上超特急','a'],marin:['救命ホイッスル','救命大水柱','r'],
 kanta:['金剛の数珠','金剛掌・大梵鐘','s'],rio:['サンバのアンクレット','カーニバルオーバーヘッド','a'],ako:['百年ものの中華鍋','激辛千烈拳','a'],genji:['大漁旗の羽織','大漁の大渦潮','h'],nina:['頂のピッケル','大落石警報','s'],
 touma:['花火師の火縄','十尺玉・夜空一輪','a'],karin:['黄金のマイク','アンコール大合唱','a'],ryuji:['高圧大レンチ','超高圧レンチ','b'],shion:['奇術師の手袋','完全消失マジック','s'],elsa:['銀氷のサーベル','氷刃十三連突','d'],
 gatto:['闘牛王の角','猛牛グランドスタンピード','a'],tsubaki:['紅椿のかんざし','紅椿・千本舞','a'],gantz:['零式炉心','零式超電磁砲','d'],ouka:['桜吹雪のグローブ','千本桜ラッシュ','l'],kagerou:['朧月の面','幻影百変化','s'],
 isolde:['黒薔薇の茨鞭','茨の大晩餐会','d'],hachi:['雷神の撥','雷神大太鼓・乱れ打ち','r'],amina:['砂漠の星飾り','砂塵大嵐の帳','l'],viktor:['極北の王駒','極北の完全詰み','d'],amane:['日輪の神楽鈴','天照の大祓','h'],
 bakuen:['火口の腕甲','超大噴火','d'],nocturna:['終幕の黒薔薇','終幕のアリア・喝采','d'],ryuga:['蒼竜の宝珠','蒼竜天昇・九天','d'],shizuku:['迅雷の足甲','迅雷一閃・零','a'],hakuun:['雲海の払子','雲海無限掌・悟','r']};
/* 覚醒：威力1.35倍・2連撃追加・もとの効果を強化・新しい効果を1つ */
const AWP={b:['burn',2],s:['stun',.3],d:['defdn',2],a:['atkup',1],h:['shield',.12],l:['leech',.2],r:['rally',20]},AWUP={burn:1,defdn:1,atkup:1,stun:.15,shield:.06,leech:.1,drain:15};
const spOf=(id,aw)=>{const sp=FIGHTERS[id].sp;if(!aw||!WEP[id])return sp;const r={...sp,name:WEP[id][1],mul:sp.mul*1.35,hits:sp.kind==='heal'?1:sp.hits+2,aw:1};for(const k in AWUP)if(r[k])r[k]=Math.round(Math.min(k==='stun'?.9:99,r[k]+AWUP[k])*100)/100;const[k,v]=AWP[WEP[id][2]];r[k]=Math.max(r[k]||0,v);r.note=noteOf(r);return r};
const noteOf=s=>[{one:'敵1体に大ダメージ',all:'敵全体を攻撃',front:'敵の前列を攻撃',lane:'敵の縦1列を攻撃',rand:`ランダムな敵に${s.hits}連撃`,heal:'味方全員のHPを回復し、怒りも少し増やす'}[s.kind],s.burn&&`${s.burn}ターン炎上`,s.stun&&`${Math.round(s.stun*100)}%で行動不能`,s.defdn&&`${s.defdn}ターン防御を下げる`,s.leech&&`与えた${Math.round(s.leech*100)}%を吸収`,s.drain&&`当たるたび怒りを${s.drain}奪う`,s.shield&&'味方全員にシールド',s.atkup&&`味方の攻撃を${s.atkup}ターン上げる`,s.rally&&`味方全員の怒り+${s.rally}`].filter(Boolean).join('。');
const AWC={SR:10,SSR:15,UR:20},AWLV=20,AWST=3,AWCOIN=30000,awOk=id=>{const o=S.own[id];return o&&!o.aw&&o.lv>=AWLV&&o.star>=AWST&&S.ore>=AWC[FIGHTERS[id].rar]&&S.coin>=AWCOIN};
