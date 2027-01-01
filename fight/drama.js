/* ===== 戦闘の盛り上げ ===== 見た目だけ。ダメージ・時間・操作には触らない。「演出の量：軽い」「光：ひかえめ」「揺れ：なし」に従う */
/* ----- 調整はここ ----- cam:必殺技中の寄り（ふつう, MAX） scar:床の傷が残る時間 chips:破片の数（大, 必殺, MAX） blur:放射ブレの長さ */
const DRC={cam:[1.09,1.15],scar:7000,scars:9,chips:[4,9,15],chipCap:54,blur:[130,210],blow:[46,104]};
const DR={};
const drReset=()=>Object.assign(DR,{amb:null,on:0,a:0,t:0,z:1,x:0,y:0,blur:0,bms:1,scars:[],chips:[],ko:0,tot:0,pop:0,was:0});drReset();
/* 雷の絵は紫なので、背景も紫に合わせる */const drCol=el=>el==='雷'?['#8a5cff','#e6d8ff']:EL[el];
const lite=()=>!!opt('vlite'),lum=()=>opt('vflash')?1:.45;
/* ----- 必殺技のはじまりと終わり ----- */
const drStart=(u,ts,aw)=>{const n=ts.length||1,tx=ts.reduce((s,t)=>s+t.x,0)/n||u.x,ty=ts.reduce((s,t)=>s+mid(t),0)/n||mid(u);Object.assign(DR,{amb:{el:u.f.el,aw,x:(u.x+tx*2)/3,y:(mid(u)+ty*2)/3,tx,ty,d:u.dir,n},on:1,t:0})};
const drEnd=()=>{DR.on=0};
/* 決めの一撃：放射ブレ・床の傷・破片 */
const drBlow=(u,ts,aw)=>{const n=ts.length;if(!n)return;if(!CALM&&!lite()&&!DR.heavy&&opt('vshake')){DR.blur=DR.bms=DRC.blur[aw?1:0];DR.bx=ts.reduce((s,t)=>s+t.x,0)/n;DR.by=ts.reduce((s,t)=>s+mid(t),0)/n}
 for(const t of ts){scar(t.x,t.y+2,u.f.el,(aw?1.35:1)*(n>3?.8:1));drChip(t.x,t.y,u.f.el,Math.ceil(DRC.chips[aw?2:1]/Math.sqrt(n)),aw?1.3:1)}};
const scar=(x,y,el,s=1)=>{DR.scars.push({x,y,el,s,t:0,v:Math.random()*3|0});if(DR.scars.length>DRC.scars)DR.scars.shift()};
const drChip=(x,y,el,n,pw=1)=>{if(lite())return;for(let i=0;i<n&&DR.chips.length<DRC.chipCap;i++)DR.chips.push({x:x+rnd(16,-16),y:y+rnd(6,-4),h:rnd(18,2),vx:rnd(.24,-.24)*pw,vh:rnd(.5,.2)*pw,r:rnd(7.5,2.5),a:rnd(TAU),va:rnd(.014,-.014),el,i:Math.random()*6|0,t:0,n:0})};
/* 倒れた相手の飛ばし方：必殺技なら大きく */
const koBlow=(t,u)=>clamp(t.x+u.dir*(DR.on&&DR.a>.3?DRC.blow[1]:DRC.blow[0])*(t.boss?.6:1),Math.min(t.x,24),Math.max(t.x,W-24))-t.x;
/* ----- 時間 ----- */
const drRaw=raw=>{drLoad(raw);if(DR.blur>0)DR.blur-=raw;if(DR.ko>0)DR.ko-=raw};
/* 端末が追いつかないときは、重い光とブレを自動でやめる（1秒の平均で見る） */
let drN=0,drS=0;const drLoad=raw=>{drS+=raw;if(++drN>=45){const m=drS/drN;if(m>25)DR.heavy=1;else if(m<18.5)DR.heavy=0;drN=drS=0}};
function drTick(raw,dt){DR.t+=dt;DR.a+=((DR.on?1:0)-DR.a)*Math.min(1,raw/130);if(!DR.on&&DR.a<.02){DR.a=0;DR.amb=null}
 const q=DR.amb,go=DR.on&&q&&!B.cut&&!CALM&&!lite()&&opt('vshake'),z=go?1+(DRC.cam[q.aw?1:0]-1)*opt('vshake')/100*(q.n>2?.7:1):1,k=Math.min(1,raw/170);DR.z+=(z-DR.z)*k;if(q){DR.x+=(q.x-DR.x)*k;DR.y+=(q.y-DR.y)*k}if(DR.z<1.002&&!go)DR.z=1;
 for(let i=DR.scars.length;i--;)if((DR.scars[i].t+=dt)>DRC.scar)DR.scars.splice(i,1);
 for(let i=DR.chips.length;i--;){const p=DR.chips[i];p.t+=dt;p.x+=p.vx*dt;p.h+=p.vh*dt;p.vh-=.0013*dt;p.a+=p.va*dt;if(p.h<=0){p.h=0;if(p.n++<2&&p.vh<-.08){p.vh*=-.42;p.vx*=.55;p.va*=.5}else p.vh=p.vx=p.va=0}if(p.t>1500)DR.chips.splice(i,1)}
 /* 総ダメージの数字は、くるくる増えて追いつく */if(B.total>DR.was)DR.pop=1;DR.was=B.total;DR.pop*=.86;DR.tot=B.total<=0?0:DR.tot>B.total?B.total:B.total-DR.tot<2?B.total:DR.tot+(B.total-DR.tot)*Math.min(1,raw/70)}
/* 画面の中の点を中心に寄るので、はしが見えることはない */
const drCam=c=>{if(DR.z<=1)return;const x=clamp(DR.x,0,W),y=clamp(DR.y,0,H);c.translate(x,y);c.scale(DR.z,DR.z);c.translate(-x,-y)};
/* ----- 床の傷 ----- 焼けあと・霜・ひび。暗い絵と、熱が残る絵の2枚を先に作っておく */
const scarImg=new Map();
function scarOf(el,v){const k=el+v;if(scarImg.has(k))return scarImg.get(k);const R=seeded(97+v*31+el.charCodeAt(0)),P=[];for(let i=0;i<9;i++){const L=[[0,0]];let a=i/9*TAU+R()*.5,x=0,y=0;const n=3+(R()*3|0);for(let j=0;j<n;j++){a+=(R()-.5)*1.1;const l=12+R()*14;x+=Math.cos(a)*l;y+=Math.sin(a)*l;L.push([x,y])}P.push(L)}
 const mk=hot=>{const q=cv(160,160),c=q.getContext('2d');c.translate(80,80);const g=c.createRadialGradient(0,0,4,0,0,76);if(hot){const A=drCol(el)[0];g.addColorStop(0,A+'cc');g.addColorStop(.5,A+'44');g.addColorStop(1,A+'00')}else{const d=el==='氷'?'190,232,255':el==='光'?'120,84,30':'8,5,10';g.addColorStop(0,`rgba(${d},.72)`);g.addColorStop(.55,`rgba(${d},.36)`);g.addColorStop(1,`rgba(${d},0)`)}c.fillStyle=g;c.fillRect(-80,-80,160,160);c.lineCap=c.lineJoin='round';c.strokeStyle=hot?drCol(el)[1]:el==='氷'?'#eafaff':'#08050b';for(const L of P)for(let j=1;j<L.length;j++){c.lineWidth=(hot?2.6:4.2)*(1-j/L.length)+.8;c.beginPath();c.moveTo(...L[j-1]);c.lineTo(...L[j]);c.stroke()}return q};
 const r=[mk(0),mk(1)];scarImg.set(k,r);return r}
function drFloor(c){for(const s of DR.scars){const[d,h]=scarOf(s.el,s.v),w=150*s.s,al=Math.min(1,(DRC.scar-s.t)/1800);c.globalAlpha=al*.85;c.drawImage(d,s.x-w/2,s.y-w*.17,w,w*.34);if(s.t<1700){vAdd(c);c.globalAlpha=(1-s.t/1700)*lum();c.drawImage(h,s.x-w/2,s.y-w*.17,w,w*.34);vAdd(c,0)}}c.globalAlpha=1}
function drChips(c){for(const p of DR.chips){const al=Math.min(1,(1500-p.t)/400);c.save();c.globalAlpha=al*.35;c.fillStyle='#000';c.beginPath();c.ellipse(p.x,p.y+1,p.r,p.r*.35,0,0,TAU);c.fill();c.globalAlpha=al;c.translate(p.x,p.y-p.h);c.rotate(p.a);if(p.el==='氷'){c.fillStyle='#bfeaff';c.strokeStyle='#fff';c.lineWidth=.8;c.beginPath();c.moveTo(0,-p.r*1.4);c.lineTo(p.r*.6,0);c.lineTo(0,p.r);c.lineTo(-p.r*.5,0);c.closePath();c.fill();c.stroke()}else{const r=p.r*2.3;c.drawImage(VX.rocks()[p.i],-r/2,-r/2,r,r)}c.restore()}}
/* ----- 必殺技の空間 ----- 暗くなった背景に、属性ごとの色と流れを重ねる */
function drSky(c){const q=DR.amb,a=DR.a;if(!q||a<.02)return;const el=q.el,[,Z]=drCol(el),g=VX.glow(el),L=lum(),t=DR.t,m=lite()?.45:1,n=Math.round((q.aw?40:26)*m),y0=HZ+(H-HZ)*.35;c.save();c.imageSmoothingEnabled=true;vAdd(c);
 if(!DR.heavy)vImg(c,g,q.tx,HZ+H*.06,W*1.1,H*.72,0,a*.55*L);vImg(c,g,q.tx,y0,W*1.3,H*.3,0,a*.45*L);
 /* 中心へ走る光の筋 */if(!CALM&&!lite()&&!DR.heavy){const s=t/70|0,R=Math.hypot(W,H);c.fillStyle=Z;c.globalAlpha=a*(q.aw?.2:.13)*L;c.beginPath();for(let i=0;i<(q.aw?26:17);i++){const r=R0f(i,s)*TAU,w=.006+R0f(i,s+50)*.016,r0=Math.min(W,H)*(.42+R0f(i,s+90)*.25);c.moveTo(q.x+Math.cos(r)*r0,q.y+Math.sin(r)*r0);c.lineTo(q.x+Math.cos(r-w)*R,q.y+Math.sin(r-w)*R);c.lineTo(q.x+Math.cos(r+w)*R,q.y+Math.sin(r+w)*R);c.closePath()}c.fill()}
 for(let i=0;i<n;i++){const u=R0f(i,3),v=R0f(i,7),z=.4+R0f(i,11)*.9,al=a*(.45+v*.5);
  if(el==='氷'){const k=(u+t*.00022*z)%1;vImg(c,g,(v*W+Math.sin(t/500+i)*16),k*H,8*z+3,8*z+3,0,al)}
  else if(el==='風'){const k=(u+t*.0011*z)%1;vImg(c,g,(q.d>0?k:1-k)*(W+200)-100,v*H*.9,130*z,4,-.06*q.d,al*.8)}
  else if(el==='闇'){const k=(u+t*.0006*z)%1,r=(1-k)*W*.62,b=v*TAU+k*1.6;vImg(c,g,q.tx+Math.cos(b)*r,q.ty+Math.sin(b)*r*.6,(1-k)*58*z+8,5,Math.atan2(Math.sin(b)*.6,Math.cos(b)),al*k*1.5)}
  else if(el==='地'){vAdd(c,0);const k=(u+t*.00035*z)%1,r=15*z;vImg(c,VX.rocks()[i%6],v*W,H*.92-k*H*.5,r,r,t/400*z+i,a*(1-k)*.9);vAdd(c)}
  else if(el==='光'){const k=(u+t*.0003*z)%1;vImg(c,g,v*W,H-k*H,5*z+2,34*z,0,al*(1-k))}
  else if(el==='雷'){const k=(u+t*.0009*z)%1;vImg(c,g,v*W,H-k*H*.8,4,26*z,0,al*(1-k))}
  else{const k=(u+t*.0005*z)%1;vImg(c,g,v*W+Math.sin(t/180+i*2)*12*k,H-k*H*.95,11*z*(1-k*.6)+3,15*z*(1-k*.6)+3,0,al*(1-k*.7))}}
 /* 遠くの稲妻 */if(el==='雷'&&!CALM&&!lite()&&opt('vflash')){const s=t/150|0;if(R0f(s,5)>.45){let x=R0f(s,1)*W,y=-10;c.globalAlpha=a*.55;c.strokeStyle=Z;c.lineWidth=2.5;c.beginPath();c.moveTo(x,y);for(let i=0;i<8;i++){x+=(R0f(s,i+10)-.5)*56;y+=HZ*1.05/8;c.lineTo(x,y)}c.stroke()}}
 c.restore()}
/* ----- 画面の上に重ねるもの ----- */
/* 放射ブレ：いまの画面を少しずつ大きくして重ねる */
function drBlur(c){if(!(DR.blur>0))return;const k=DR.blur/DR.bms,q=c.canvas,s=dpr*view.s,x=DR.bx*s,y=DR.by*s;c.save();c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=true;const m=1+.065*(.4+k);c.globalAlpha=.42*k;c.drawImage(q,x-x*m,y-y*m,q.width*m,q.height*m);c.restore()}
/* ふちを属性の色で光らせる */
function drEdge(c){if(!(DR.a>.05)||!DR.amb||lite())return;const[A]=drCol(DR.amb.el),h=H*.13,al=Math.round(DR.a*(DR.amb.aw?72:40)*lum()).toString(16).padStart(2,'0');for(const[y,z]of[[0,h],[H,H-h]]){const g=c.createLinearGradient(0,y,0,z);g.addColorStop(0,A+al);g.addColorStop(.45,A+Math.round(parseInt(al,16)*.32).toString(16).padStart(2,'0'));g.addColorStop(1,A+'00');c.fillStyle=g;c.fillRect(0,Math.min(y,z),W,h)}}
const HITRANK=[[40,'UNSTOPPABLE!','#ff5fd6'],[25,'EXCELLENT!','#ff7a2e'],[15,'GREAT!','#ffd23c'],[8,'GOOD!','#7ad0ff']];
const drRank=c=>{const r=HITRANK.find(r=>B.hits>=r[0]);if(!r)return;const k=Math.min(1,Math.max(0,(B.hitT-1480)/120));txt(c,r[1],W*(H>W?.03:.05),HZ*(H>W?.66:.93)+27,18,r[2],{al:'left',sc:1+k*.12})};
/* ----- 決着 ----- 最後の相手を倒した瞬間と、勝ったときの紙ふぶき */
const drKo=()=>{if(B.wave===B.waves.length-1&&!B.demo)DR.ko=1250};
function drFinal(c){if(DR.ko>0&&!B.banner?.big){const k=1-DR.ko/1250,o=Math.min(1,(1-k)*4),s=k<.1?2.3-k*12:1.1-Math.min(.1,(k-.1)*.12),y=H*.35,win=live(0).length;c.save();c.globalAlpha=o*.5;c.fillStyle='#05020a';const h=Math.min(1,k*9)*Math.min(150,H*.36);c.beginPath();c.moveTo(0,y-h/2+14);c.lineTo(W,y-h/2-14);c.lineTo(W,y+h/2-14);c.lineTo(0,y+h/2+14);c.fill();if(!lite()){vAdd(c);vImg(c,VX.glow(win?'火':'闇'),W/2,y,W*1.3,h*1.5,0,o*.7*lum());vAdd(c,0)}c.globalAlpha=o;const z=Math.min(112,W*.25);txt(c,'K.O.',W/2,y+z*.38,z,'',{sc:CALM?1:s,g:win?['#fffbe0','#ffb52e','#ff2e1f']:['#f0f0ff','#7a86b8','#3a3f66'],ink:win?'#5a0a10':'#0c0a20'});c.restore()}}
/* 勝ち：front=0 は文字の後ろの光、1 は手前の紙ふぶき */
function drWin(c,front){const T=B.banner.t;c.save();c.imageSmoothingEnabled=true;if(!front){if(!lite()){vAdd(c);for(let i=0;i<2;i++)vImg(c,VX.rays('光'),W/2,H*.43,Math.max(W,H)*1.15,Math.max(W,H)*1.15,(CALM?0:T/2600)*(i?-1:1)+i,.42*lum()*Math.min(1,T/250))}c.restore();return}
 const m=lite()?24:84;for(let i=0;i<m;i++){const v=.16+R0f(i,2)*.16,y=-20-R0f(i,4)*H*.5+T*v*H/300;if(y<-20||y>H+20)continue;const x=R0f(i,1)*W+Math.sin(T/260+i)*18,f=Math.cos(T/110+i*1.7);c.fillStyle=['#ffd23c','#ff4a3d','#3fbcff','#6dff8a','#ff8ad8','#ffffff'][i%6];c.save();c.translate(x,y);c.rotate(T/500+i);c.scale(1,f);c.fillRect(-5,-3,10,6);c.restore()}c.restore()}
