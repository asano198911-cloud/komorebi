/* ===== 絵 ===== 画像ファイルは使わず、すべてコードで描く。
 顔は「顔座標」(中心0,0 あご+52 頭頂-72)で一度だけ描き、ドット絵の体と大きな立ち絵の両方で使う */
const TAU=Math.PI*2,INK='#1a0d26';
const rgb=h=>{h=h.slice(1);if(h.length===3)h=[...h].map(c=>c+c).join('');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};
const mix=(a,b,t)=>{a=rgb(a);b=rgb(b);return'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const dk=(c,t=.38)=>mix(c,'#2a0f45',t),lt=(c,t=.4)=>mix(c,'#fff8e4',t);
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const rnd=(a=1,b=0)=>b+Math.random()*(a-b),pick=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function seeded(s){return()=>{s=s*16807%2147483647;return s/2147483647}}
/* セル塗り：影色でぬってから、ずらした同じ形を明るい色で重ねる */
function cel(c,p,col,dx=8,dy=-6,lw=3.4,sh=dk(col)){if(typeof p==='string')p=new Path2D(p);c.save();c.fillStyle=sh;c.fill(p);c.clip(p);c.translate(dx,dy);c.fillStyle=col;c.fill(p);c.translate(dx*1.9,dy*1.7);c.fillStyle=lt(col,.2);c.fill(p);c.restore();if(lw){c.strokeStyle=INK;c.lineWidth=lw;c.lineJoin='round';c.stroke(p)}}
const line=(c,d,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke(new Path2D(d))};
const fill=(c,d,col)=>{c.fillStyle=col;c.fill(new Path2D(d))};

/* ----- 髪 ----- */
function cap(tips,w=46,h=74,l=16){let d=`M${-w+2},${l}C${-w-12},-30 ${-w+4},${-h} 0,${-h}C${w-4},${-h} ${w+12},-30 ${w-2},${l}`,px=w-2,py=l;for(const[x,y]of tips){d+=`Q${(px*.65+x*.35).toFixed(1)},${(py*.35+y*.65).toFixed(1)} ${x},${y}`;px=x;py=y}return d+'Z'}
function spikes(list,r=44,cy=-20){let d='';for(let[a,len,w]of list){w*=1.55;const t=a*Math.PI/180,x=Math.sin(t),y=-Math.cos(t),nx=-y,ny=x,bx=x*r*.7,by=cy+y*r*.7;d+=`M${bx+nx*w},${by+ny*w}Q${x*(r+len*.5)+nx*w*.9},${cy+y*(r+len*.5)+ny*w*.9} ${x*(r+len)},${cy+y*(r+len)}Q${x*(r+len*.4)-nx*w*.5},${cy+y*(r+len*.4)-ny*w*.5} ${bx-nx*w},${by-ny*w}Z`}return d}
const shine=(c,col,w=1)=>line(c,'M-30,-44L-20,-52L-14,-46L-4,-57L4,-50L14,-58L20,-50L30,-52',lt(col,.55),4.5*w);
/* 毛束のすじを入れたセル塗り。rad=1 は中心から放射 */
let rad=0;function hcel(c,d,col,...o){cel(c,d,col,...o);const p=new Path2D(d);c.save();c.clip(p);c.lineCap='round';for(let i=-12;i<=12;i++){c.strokeStyle=(i%3?dk(col,.55):lt(col,.55))+(i%3?'88':'aa');c.lineWidth=i%3?2:3;c.beginPath();if(rad){const a=i/12*Math.PI*.94+.05,x=Math.sin(a),y=-Math.cos(a);c.moveTo(x*30,-20+y*30);c.quadraticCurveTo(x*62+y*6,-20+y*62-x*6,x*112,-20+y*112)}else{c.moveTo(i*2.6,-74);c.bezierCurveTo(i*5.4,-44,i*5.6+Math.sin(i*2)*5,30,i*7+Math.sin(i*3)*8,196)}c.stroke()}c.restore();c.strokeStyle=INK;c.lineWidth=o[2]??3.4;c.lineJoin='round';c.stroke(p)}
const HAIR={
 spiky:{back:(c,k)=>hcel(c,spikes([[-122,38,15],[-90,48,18],[-56,50,19],[-20,46,19],[16,42,18],[52,30,16]]),k),front:(c,k)=>{hcel(c,cap([[38,-10],[33,-26],[23,0],[13,-24],[2,4],[-9,-22],[-22,2],[-28,-20],[-38,12]]),k);shine(c,k)}},
 mane:{back:(c,k)=>{hcel(c,spikes([[-165,70,22],[165,60,20],[-140,72,22],[140,62,20],[-115,62,20],[115,52,18],[-88,54,20],[88,44,18],[-60,50,20],[60,44,18],[-32,48,20],[30,48,20],[0,52,20]],46,-6),dk(k,.18));hcel(c,spikes([[-70,38,18],[-32,44,20],[6,42,20],[44,34,18]]),k)},front:(c,k)=>{hcel(c,cap([[40,0],[31,-26],[20,-14],[10,-34],[-4,-16],[-16,-34],[-28,-6],[-38,18]],48,78,26),k);shine(c,k)}},
 long:{back:(c,k)=>hcel(c,'M-46,-30C-78,20 -70,110 -84,186L-62,172L-52,196L-30,176L0,190L30,176L50,194L60,170L78,182C66,110 74,20 46,-30Z',dk(k,.15)),front:(c,k)=>{hcel(c,cap([[41,60],[36,-6],[26,-24],[16,2],[8,-22],[-8,6],[-14,-20],[-28,4],[-35,-10],[-41,70]],47,76,30),k);shine(c,k)}},
 twin:{back:(c,k)=>{for(const s of[-1,1])hcel(c,`M${s*36},-46C${s*90},-86 ${s*122},-20 ${s*104},40C${s*98},84 ${s*110},110 ${s*124},128C${s*92},128 ${s*70},100 ${s*70},56C${s*70},10 ${s*62},-14 ${s*36},-22Z`,k)},front:(c,k)=>{hcel(c,cap([[41,30],[34,-12],[24,2],[14,-22],[0,4],[-12,-20],[-24,4],[-34,-10],[-41,34]],46,74,18),k);shine(c,k);for(const s of[-1,1])cel(c,`M${s*32},-60L${s*54},-66L${s*50},-44L${s*62},-28L${s*40},-30L${s*30},-40Z`,'#ff4f9a',4,-3)}},
 pony:{back:(c,k)=>hcel(c,'M-18,-56C-70,-104 -120,-50 -112,10C-108,50 -124,76 -140,92C-104,96 -80,62 -80,22C-80,-10 -70,-30 -30,-34Z',k),front:(c,k)=>{hcel(c,cap([[40,4],[36,-20],[24,-34],[10,-4],[4,-30],[-10,-26],[-24,-2],[-30,-20],[-39,20]],46,72,14),k);shine(c,k)}},
 buns:{back:(c,k)=>{for(const s of[-1,1]){hcel(c,`M${s*70},-58a24,24 0 1 1 ${-s*48},0a24,24 0 1 1 ${s*48},0`,k);hcel(c,`M${s*40},-20C${s*64},20 ${s*58},60 ${s*50},92L${s*36},60Z`,dk(k,.15))}},front:(c,k)=>{hcel(c,cap([[41,44],[35,-4],[20,-18],[8,-26],[-2,-8],[-18,-18],[-34,0],[-41,48]],46,74,20),k);shine(c,k);for(const s of[-1,1])line(c,`M${s*30},-46Q${s*44},-36 ${s*54},-36`,'#e23c5a',6)}},
 wavy:{back:(c,k)=>hcel(c,'M-44,-40C-90,-20 -64,20 -88,50C-108,84 -72,100 -92,140C-104,168 -78,184 -58,176C-30,196 30,196 58,176C82,184 104,160 90,136C74,104 108,84 88,48C66,18 88,-20 44,-40Z',dk(k,.12)),front:(c,k)=>{hcel(c,cap([[44,62],[52,30],[38,4],[28,-24],[2,-44],[-18,-8],[-30,6],[-52,34],[-42,66]],48,80,40),k);shine(c,k);cel(c,'M34,-58q10,-20 22,-6q18,-4 12,12q12,12 -6,16q-6,16 -18,4q-18,4 -14,-12q-12,-10 4,-14Z','#ff4a5c',4,-3)}},
 hime:{back:(c,k)=>hcel(c,'M-46,-40C-66,20 -62,120 -66,190L66,190C62,120 66,20 46,-40Z',dk(k,.1)),front:(c,k)=>{hcel(c,cap([[42,58],[30,58],[31,-8],[18,-10],[17,-14],[4,-10],[3,-14],[-11,-10],[-12,-14],[-28,-8],[-30,58],[-42,58]],47,76,50),k,6,-5);shine(c,mix(k,'#8a7bff',.4));cel(c,'M-50,-48l-16,-14l4,26l16,-2l12,16l4,-24Z','#e23c5a',3,-3)}},
 silver:{back:(c,k)=>hcel(c,'M-44,-40C-76,10 -60,60 -78,112L-54,100L-44,122L-26,96L26,96L44,120L54,98L74,110C60,60 74,10 44,-40Z',dk(k,.22)),front:(c,k)=>{hcel(c,cap([[44,54],[46,10],[34,-24],[16,-44],[8,-58],[4,-20],[-4,20],[-16,-10],[-26,12],[-34,-8],[-44,50]],47,78,34),k);shine(c,k)}},
 mohawk:{back:()=>{},front:(c,k,f)=>{line(c,'M-41,-14Q-40,-62 0,-62Q40,-62 41,-14',dk(f.skin,.3),3);hcel(c,'M-14,-44C-22,-70 -34,-92 -22,-118C-14,-108 -10,-112 -4,-128C4,-112 10,-112 20,-122C26,-96 22,-70 14,-40L4,-30Z',k)}},
 beard:{back:()=>{},front:(c,k,f)=>{hcel(c,'M-42,2L-40,-20Q-38,-46 -30,-52Q0,-66 30,-52Q38,-46 40,-20L42,2L36,-22Q0,-44 -36,-22Z',dk(k,.3));hcel(c,'M-40,6C-42,40 -30,72 0,76C30,72 42,40 40,6C36,20 30,24 20,22C8,16 -8,16 -20,22C-30,24 -36,20 -40,6Z',k);line(c,'M-10,33Q0,29 12,33','#6a1a1a',5)}},
 shades:{back:()=>{},front:(c,k)=>{hcel(c,'M-42,-2Q-46,-62 0,-64Q46,-62 42,-2L36,-30Q0,-48 -36,-30Z',k);fill(c,'M-36,-12L40,-12L37,8Q24,16 10,6L4,-2L-2,6Q-18,16 -32,8Z','#15101f');line(c,'M-24,-6l12,8M16,-6l12,8','#8fb0ff',3)}},
 hood:{back:(c,k)=>cel(c,'M-54,60Q-70,-84 0,-84Q70,-84 54,60Z',k),front:(c,k)=>{cel(c,'M-48,12Q-62,-78 0,-78Q62,-78 48,12L43,-16Q0,-32 -41,-16Z',k);cel(c,'M-44,8L46,8Q46,58 2,64Q-42,58 -44,8Z',dk(k,.25))}},
 helm:{back:(c,k)=>cel(c,'M-30,-60L-52,-104L-10,-72L10,-72L52,-104L30,-60Z','#ffcf3a'),front:(c,k,f)=>{cel(c,'M-46,20Q-54,-76 0,-78Q54,-76 46,20L38,58L0,68L-38,58Z',k);fill(c,'M-34,-14L42,-14L36,8L6,2L-28,8Z','#141026');fill(c,'M-24,-8L36,-8L33,2L-20,2Z',f.eye);line(c,'M-16,34H20M-14,44H18','#141026',4)}},
 mask:{back:()=>{},front:(c,k)=>{cel(c,'M-44,8Q-52,-70 0,-72Q52,-70 44,8Q42,48 0,58Q-42,48 -44,8ZM-30,-2Q-16,8 -4,4Q-4,-16 -30,-18ZM12,4Q24,8 38,-2Q38,-18 12,-16ZM-12,30Q2,44 18,30Q2,24 -12,30Z',k);cel(c,'M4,-68L14,-30L4,-14L-6,-30Z','#ffd23c',3,-3);line(c,'M-34,14l14,8M38,14l-12,8','#ffd23c',6)}}
};
/* ----- 顔 ----- turn: 横を向く量 */
function head(c,f,turn=6,mood='',lo=0){const fem=f.sex==='f',s=f.skin,[st,hc]=f.hair,h=HAIR[st],k=lo?1.7:1;rad=st==='spiky'||st==='mane'?1:0;
 c.save();
 if(st!=='mask'&&st!=='helm'){cel(c,`M${-46+turn*.3},-2q-9,-7 -9,6q2,18 11,16Z`,s,3,-2);if(!lo)line(c,`M${-50+turn*.3},2q5,2 3,10`,dk(s,.45),2)}
 const F=new Path2D(fem?`M-39,-22C-40,8 -36,26 ${turn-7},50Q${turn+1},56 ${turn+8},50C35,28 41,10 39,-22C36,-62 -36,-62 -39,-22Z`:`M-41,-22C-42,6 -39,24 -31,36L${turn-15},55Q${turn},59 ${turn+13},55L35,34C41,22 43,6 41,-22C38,-64 -38,-64 -41,-22Z`);
 cel(c,F,s,7,-4);
 if(!['shades','helm'].includes(st)){c.save();c.save();c.clip(F);
  // 前髪の影・ほおの影・鼻すじ
  c.fillStyle=dk(s,.42)+'aa';c.fill(new Path2D('M-60,-70H60V-16Q30,-6 18,-14Q0,-2 -14,-12Q-34,-2 -60,-10Z'));
  if(!fem&&st!=='mask'){c.fillStyle=dk(s,.4)+'99';c.fill(new Path2D(`M-44,8L-24,20L-20,38L${turn-10},60L-50,60Z M44,14L32,22L28,36L46,40Z`))}
  c.restore();c.translate(turn,0);const ang=mood==='rage'?1.7:mood==='sad'?-1.1:1;
  if(st!=='hood'&&st!=='mask'){c.fillStyle=dk(s,.42)+'cc';c.fill(new Path2D(fem?'M2,12L8,19L1,21Z':'M-3,-4L1,-2L2,12L10,19L-3,22L-5,17L-1,12Z'));line(c,fem?'M1,21q3,2 6,-1':'M-5,21q6,4 14,-2',dk(s,.6),2.2*k*.8);if(!lo)line(c,'M4,2L5,13',lt(s,.6),2.4)}
  for(const sd of[-1,1]){const x=sd*18,w=fem?10.5:10.5,hh=(fem?8.8:5.8)*(lo?1.25:1),y=fem?5:3;c.save();c.translate(x,y);c.scale(sd<0?.93:1,1);
   if(mood==='hurt')line(c,`M${-9*sd},-6L${7*sd},0L${-9*sd},6`,INK,4*k);
   else{const e=new Path2D(`M${-w},${sd<0?-hh*.5:hh*.1}Q0,${-hh*1.45} ${w},${sd<0?hh*.1:-hh*.5}Q${w*.7},${hh*.95} 0,${hh}Q${-w*.7},${hh*.95} ${-w},${sd<0?-hh*.5:hh*.1}Z`);c.fillStyle='#fff';c.fill(e);c.save();c.clip(e);c.fillStyle=dk(f.eye,.45);c.beginPath();c.ellipse(1.5,-.5,fem?6.6:5.6,hh*1.1,0,0,TAU);c.fill();c.fillStyle=lt(f.eye,.2);c.beginPath();c.ellipse(1.5,hh*.45,4.4,hh*.5,0,0,TAU);c.fill();c.fillStyle='#140a20';c.beginPath();c.ellipse(1.5,-.5,2.4,hh*.5,0,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(4,-hh*.45,2,0,TAU);c.fill();c.fillStyle='#2a0f4555';c.fillRect(-w,-hh*1.4,w*2,hh*.85);c.restore();
    line(c,`M${-w-1},${sd<0?-hh*.6:hh*.05}Q0,${-hh*1.6} ${w+1},${sd<0?hh*.05:-hh*.6}`+(fem?`l${sd<0?-w*2-6:5},${sd<0?-hh*.9:-3}`.replace(/^l-.*/,`M${-w-1},${-hh*.6}l-5,-3`):''),INK,(fem?3.6:3.3)*k*.9);if(!fem&&!lo)line(c,`M${-w*.6},${hh+4}Q0,${hh+6} ${w*.7},${hh+3}`,dk(s,.45),1.8)}
   const bc=st==='mask'?'#ffd23c':dk(hc,.5),bw=fem?3:5.4;c.fillStyle=bc;c.beginPath();const o=-sd,a=[o*12,-hh-3+2.6*ang],m=[-o*2,-hh-8-1.6*ang],z=[-o*13,-hh-5.5];c.moveTo(a[0],a[1]+bw*.5);c.lineTo(a[0],a[1]-bw*.5*k);c.lineTo(m[0],m[1]-bw*.45*k);c.lineTo(z[0],z[1]);c.lineTo(m[0],m[1]+bw*.6);c.fill();c.restore()}
  if(st!=='hood'&&st!=='mask'){if(st!=='beard'){
    if(mood==='rage'||mood==='yell'){fill(c,'M-12,30Q3,26 16,30Q15,45 3,46Q-9,46 -12,30Z','#4a0c1c');fill(c,'M-9,31Q3,28 13,31L11,35L-7,35Z','#fff');fill(c,'M-4,43Q3,37 10,42Q3,47 -4,43Z','#d8505a')}
    else{line(c,mood==='sad'?'M-8,36Q3,32 12,36':mood==='smile'?'M-10,32Q3,42 15,30':fem?'M-6,33Q3,37 10,32':'M-9,34Q2,36 14,32',fem?'#a02a3c':'#5a1a22',2.6*k);if(!lo)line(c,'M-2,41Q3,43 8,40',dk(s,.4),2.2)}}
   if(fem&&!lo){c.fillStyle='#ff6a6a44';for(const x of[-25,27]){c.beginPath();c.ellipse(x,18,8,4,0,0,TAU);c.fill()}}}
  c.restore()}
 h.front(c,hc,f);
 if(f.band){cel(c,'M-47,-28Q0,-46 47,-28L46,-15Q0,-33 -46,-15Z',f.band,3,-3)}
 c.restore()}
const hairBack=(c,f)=>{rad=f.hair[0]==='spiky'||f.hair[0]==='mane'?1:0;HAIR[f.hair[0]].back(c,f.hair[1],f);if(f.band)cel(c,'M-42,-24C-80,-34 -96,-6 -122,-12C-104,8 -80,4 -46,-14ZM-44,-20C-70,-4 -84,24 -106,28C-86,38 -60,18 -44,-10Z',f.band,3,-3)};
/* ----- 立ち絵 ----- 顔座標で y=240 まで */
function bust(c,f,mood='',arm=1){const b=f.bulk,S=(f.sex==='f'?66:82)+38*b,s=f.skin,[tp,tc,ta]=f.top;hairBack(c,f);
 const body=`M${-S},300C${-S-12},150 ${-S+4},106 -34,90L-20,62L22,62L36,90C${S-4},106 ${S+12},150 ${S},300Z`,N=20+8*b;
 const nk=`M${-N},30L${-N},72Q${-N-10},92 ${-N-26},98Q0,150 ${N+26},98Q${N+10},92 ${N},72L${N},30Z`;
 if(tp==='bare'||tp==='tank'){cel(c,body,s,12,-8);line(c,`M-8,132Q-34,176 ${-S*.72},168M12,132Q36,176 ${S*.72},166M2,132V260M-26,212Q2,218 30,212`,dk(s,.45),4);line(c,`M${-S+22},128Q${-S+42},150 ${-S+30},196M${S-22},128Q${S-42},150 ${S-30},196M-40,102Q-60,112 ${-S+24},120M44,102Q62,112 ${S-24},120M-22,234Q2,240 26,234M-20,260Q2,266 24,260`,dk(s,.36),3.4);line(c,`M22,142Q44,152 ${S*.62},146M${S-14},140Q${S-6},168 ${S-10},200`,lt(s,.55),4);
  if(tp==='tank'){cel(c,`M${-S*.66},98L${-S*.36},88Q0,170 ${S*.38},88L${S*.68},98Q${S*.6},160 ${S*.86},300L${-S*.86},300Q${-S*.58},160 ${-S*.66},98Z`,tc,10,-7);line(c,`M${-S*.36},92Q0,174 ${S*.38},92`,ta,6)}
  else line(c,`M-34,96Q2,176 38,96`,ta==='#ffffff'?'#fff6e0':ta,7)}
 else{cel(c,body,tc,12,-8);line(c,`M${-S+14},150Q${-S+34},176 ${-S+22},236M${-S+30},140Q${-S+52},170 ${-S+44},214M${S-14},150Q${S-34},176 ${S-22},236M${S-34},136Q${S-52},166 ${S-46},204`,dk(tc,.5),4)}
 cel(c,nk,s,14,-14,3);c.save();c.clip(new Path2D(nk));fill(c,'M-60,30H60V60Q6,92 -60,66Z',dk(s,.5));c.restore();if(f.sex!=='f')line(c,'M-12,66L0,104M20,66L6,104',dk(s,.45),3);
 if(tp==='jacket'){cel(c,'M-26,92L2,300L40,300L34,92Q2,140 -26,92Z',ta,8,-6);cel(c,`M-30,78Q-56,84 -62,112L-34,140L-14,300L-70,300L-76,120Z M36,78Q58,84 66,112L38,140L26,300L74,300L80,120Z`,mix(tc,'#ffffff',.12),6,-5);line(c,`M${-S+16},180L${-S+36},184M${S-16},180L${S-36},184`,f.band||ta,9)}
 if(tp==='gi'||tp==='kimono'){cel(c,'M-34,84L-52,98L26,230L48,230L48,196Z',ta,5,-4);cel(c,'M38,84L56,98L-30,240L-54,236L-46,206Z',lt(ta,.2),5,-4)}
 if(tp==='suit'){cel(c,'M-28,62Q2,80 32,62L38,96Q2,116 -34,96Z',tc,5,-4);line(c,'M2,104V300',ta,5);line(c,`M-40,104Q-60,170 -40,300M46,104Q64,170 46,300`,ta,4)}
 if(tp==='china'){cel(c,'M-28,60Q2,76 32,60L36,96Q2,112 -32,96Z',tc,5,-4);line(c,'M-30,94Q2,110 34,94M2,106Q40,124 60,176',ta,7);line(c,'M14,120l16,-8M34,142l16,-10','#ffc93c',7)}
 if(tp==='coat'){cel(c,'M-24,92L-8,300L34,300L36,92Q2,128 -24,92Z',dk(tc,.5),8,-6);cel(c,'M-26,58L-74,42L-88,120L-20,300L-6,300L-34,120Z M30,58L76,42L92,120L36,300L22,300L38,120Z',mix(tc,'#ffffff',.1),7,-5);line(c,'M-74,46L-84,118L-24,292M76,46L88,118L38,292',ta,5)}
 if(f.scarf)cel(c,'M-52,62Q2,92 56,60L62,100Q2,128 -56,102Z M-50,90C-90,90 -110,130 -150,128C-120,160 -80,142 -46,112Z',f.scarf,8,-6);
 if(arm){const g=f.glove||(tp==='bare'||tp==='tank'?s:mix(tc,'#000000',.15)),x=S+6;c.save();c.translate(x*.86,214);c.rotate(-.12);cel(c,`M-26,110L-24,20L28,20L34,110Z`,tp==='bare'||tp==='tank'?s:tc,9,-6);cel(c,'M-34,-2Q-38,-34 -14,-38Q24,-46 38,-28Q48,8 32,28Q-4,40 -28,24Z',g,9,-7);line(c,'M-14,-36Q-20,-14 -12,-4M4,-40Q-2,-16 6,-6M20,-38Q16,-16 24,-8M-32,4Q0,12 14,-2',dk(g,.55),4);c.restore()}
 head(c,f,6,mood)}
/* 逆光のふち：左は属性の色、右は明るい光。最後に下を暗くする */
function rim(q,a,b,w){const c=q.getContext('2d'),W=q.width,H=q.height;for(const[col,d,al]of[[a,w,.75],[b,-w*.7,.7]]){const t=cv(W,H),x=t.getContext('2d');x.drawImage(q,0,0);x.globalCompositeOperation='destination-out';x.drawImage(q,d,w*.35);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,W,H);c.save();c.globalCompositeOperation='source-atop';c.globalAlpha=al;c.drawImage(t,0,0);c.restore()}c.save();c.globalCompositeOperation='source-atop';const g=c.createLinearGradient(0,H*.45,0,H);g.addColorStop(0,'#1a063000');g.addColorStop(1,'#1a063088');c.fillStyle=g;c.fillRect(0,0,W,H);c.restore();return q}
/* 四角い顔アイコン。dataURLで返す */
const faces={};function face(id){return faces[id]??=(()=>{const f=FIGHTERS[id],[a,b]=EL[f.el],q=cv(180,180),c=q.getContext('2d'),g=c.createLinearGradient(0,0,180,180);g.addColorStop(0,dk(a,.35));g.addColorStop(1,dk(a,.78));c.fillStyle=g;c.fillRect(0,0,180,180);c.globalAlpha=.32;c.fillStyle=b;c.beginPath();c.moveTo(110,0);c.lineTo(180,0);c.lineTo(70,180);c.lineTo(0,180);c.fill();c.globalAlpha=1;c.translate(86,92);c.scale(1.12,1.12);bust(c,f,'',0);return q.toDataURL('image/webp',.9)})()}
/* 全身絵のかわりの大きな胸像 */
const busts={};function bustImg(id,mood='rage'){const k=id+mood;return busts[k]??=(()=>{const q=cv(700,700),c=q.getContext('2d'),f=FIGHTERS[id];c.translate(330,250);c.scale(1.72,1.72);bust(c,f,mood);return rim(q,EL[f.el][0],lt(EL[f.el][1],.3),7)})()}

/* ===== ドット絵の体 ===== 角度は真下0度・前がプラス。a=腕[肩,ひじ] l=脚[もも,ひざ] N=手前 F=奥 */
const P=(lean,aN,aF,lN,lF,o={})=>({lean,aN,aF,lN,lF,up:0,rot:0,hd:0,...o});
const POSE={
 a:P(10,[18,98],[48,84],[-24,24],[34,34]),b:P(13,[12,104],[42,90],[-28,32],[38,44]),
 bx1:P(14,[34,122],[62,104],[-20,26],[30,30]),bx2:P(17,[28,126],[56,108],[-24,34],[34,40]),wr1:P(24,[52,48],[84,34],[-38,30],[48,62]),wr2:P(28,[46,54],[78,40],[-40,36],[50,70]),co1:P(-3,[-16,34],[14,20],[-14,8],[18,10]),co2:P(-1,[-14,36],[16,22],[-15,11],[19,14]),nj1:P(22,[-34,96],[72,70],[-36,40],[50,64]),nj2:P(25,[-38,100],[68,74],[-38,46],[52,72]),dn1:P(-4,[-46,70],[84,40],[-10,14],[40,66],{hd:4}),dn2:P(0,[-40,78],[78,48],[-12,18],[42,72],{hd:-2}),el1:P(4,[30,86],[36,74],[-10,10],[14,14]),el2:P(6,[26,90],[32,78],[-12,14],[16,20]),
 run1:P(30,[-50,60],[40,80],[50,60],[-40,30],{up:4}),run2:P(30,[40,80],[-50,60],[-36,60],[46,40],{up:7}),
 p0:P(-6,[-50,120],[50,80],[-20,30],[30,40]),p1:P(26,[88,4],[-20,110],[-46,8],[46,56],{hd:-14}),
 k0:P(0,[-20,90],[40,90],[20,90],[-6,20]),k1:P(-26,[-40,40],[30,80],[98,4],[-12,6],{hd:16}),
 u0:P(34,[-10,60],[30,80],[-10,70],[60,90],{hd:-10}),u1:P(-10,[165,8],[-30,40],[20,70],[-14,10],{up:26,hd:-16}),
 c0:P(-8,[-30,110],[-20,110],[-24,26],[30,34]),c1:P(16,[84,8],[92,4],[-34,14],[40,46],{hd:-8}),
 pw0:P(4,[-34,70],[34,70],[-30,34],[36,40]),pw1:P(-8,[-50,60],[52,50],[-32,38],[38,44],{hd:-16}),
 hurt:P(-26,[30,40],[60,30],[-10,30],[34,20],{hd:-22}),
 d1:P(-50,[70,20],[90,20],[30,40],[60,30],{up:22,rot:-40}),d2:P(-4,[30,10],[60,10],[4,6],[14,20],{rot:-86,down:1}),
 w1:P(-4,[172,-8],[-24,70],[-12,6],[14,8],{hd:-8}),w0:P(0,[30,60],[-20,50],[-10,8],[12,8]),
 back:P(-14,[30,80],[60,60],[40,60],[-10,20],{up:14})};
const ANIM={idle:['a','b','a',900,8,1],idle_box:['bx1','bx2','bx1',560,8,1],idle_wres:['wr1','wr2','wr1',1100,8,1],idle_cool:['co1','co2','co1',1500,8,1],idle_nin:['nj1','nj2','nj1',820,8,1],idle_dance:['dn1','dn2','dn1',1050,8,1],idle_ele:['el1','el2','el1',1300,8,1],run:['run1','run2','run1',320,6,1],punch:['p0','p1','p1',210,5],kick:['k0','k1','k1',230,5],upper:['u0','u1','u1',300,6],cast:['c0','c0','c1','c1',420,7],power:['pw0','pw1','pw0',420,6,1],hurt:['a','hurt','hurt','a',330,5],down:['hurt','d1','d2','d2',620,8],win:['w0','w1','w1','w1',700,8],back:['back','back',200,2]};
for(const k in ANIM){const v=ANIM[k],i=v.findIndex(x=>typeof x==='number');ANIM[k]={k:v.slice(0,i),ms:v[i],n:v[i+1],loop:v[i+2]}}
const RES=2,SW=210,SH=190,GX=96,GY=166,sprites={};
function blend(k,t){const x=t*(k.length-1),i=Math.min(k.length-2,x|0),u=x-i,e=u*u*(3-2*u),a=POSE[k[i]],b=POSE[k[i+1]],m=(p,q)=>p+(q-p)*e,r={};for(const n of['lean','up','rot','hd'])r[n]=m(a[n],b[n]);for(const n of['aN','aF','lN','lF'])r[n]=[m(a[n][0],b[n][0]),m(a[n][1],b[n][1])];r.down=b.down&&e>.5;return r}
/* 筋肉のふくらみがある手足。m=ふくらみ */
function limb(c,x,y,a1,a2,L1,L2,r1,r2,r3,c1,c2,m1=1.6,m2=1.8){const s=Math.PI/180,mx=x+Math.sin(a1*s)*L1,my=y+Math.cos(a1*s)*L1,ex=mx+Math.sin(a2*s)*L2,ey=my+Math.cos(a2*s)*L2;
 const seg=(x1,y1,q1,x2,y2,q2,col,m,at)=>{const a=Math.atan2(y2-y1,x2-x1),L=Math.hypot(x2-x1,y2-y1),p=new Path2D(`M0,${-q1}C${L*at},${-q1-m} ${L*(at+.3)},${-q2-m*.5} ${L},${-q2}A${q2},${q2} 0 0 1 ${L},${q2}C${L*(at+.3)},${q2+m} ${L*at},${q1+m*1.3} 0,${q1}A${q1},${q1} 0 0 1 0,${-q1}Z`),dx=1.9,dy=-1.3;c.save();c.translate(x1,y1);c.rotate(a);cel(c,p,col,dx*Math.cos(a)+dy*Math.sin(a),-dx*Math.sin(a)+dy*Math.cos(a),1.2);c.restore()};return{mx,my,ex,ey,a2,hi:()=>seg(x,y,r1,mx,my,r2,c1,m1,.35),lo:()=>seg(mx,my,r2*.96,ex,ey,r3,c2,m2,.25)}}
function puppet(c,f,p,mood){const s=Math.PI/180,b=f.bulk,s0=f.skin,[tp,tc,ta]=f.top,fem=f.sex==='f',bare=tp==='bare'||tp==='tank';
 const T=27,K=27,foot=l=>Math.cos(l[0]*s)*T+Math.cos((l[0]-l[1])*s)*K;
 const hy=-Math.max(foot(p.lN),foot(p.lF))-4-p.up;
 c.save();if(p.rot){c.translate(0,p.down?-7*b:-36-p.up);c.rotate(p.rot*s);c.translate(0,p.down?54:36+p.up)}
 const tl=34,sx=Math.sin(p.lean*s)*tl,sy=hy-Math.cos(p.lean*s)*tl,hipW=3.6*b,arm=fem?.74:1,lm=fem?.84:1;
 const boots=f.boots||dk(f.pants,.5),shoe=(l,L)=>{c.save();c.translate(L.ex,L.ey);c.save();c.rotate(-L.a2*s);cel(c,'M-5.6,-9L5.6,-9L5.4,1L-5.4,1Z',boots,1,-1,1.1);line(c,'M-5.4,-8H5.4',lt(ta,.1),1.8);c.restore();c.rotate(clamp(-L.a2*s*.55,-1.2,.6));cel(c,'M-5.5,-4L4,-5Q15,-1.5 15.5,3.6L-6.4,3.6Z',boots,1,-1,1.1);line(c,'M-6,3.4H15',mix(boots,'#ffffff',.35),1.3);c.restore()};
 const leg=(l,x,far)=>{const col=far?dk(f.pants,.26):f.pants,w=b**.7*lm,L=limb(c,x,hy,l[0],l[0]-l[1],T,K,8*w,6*w,4.4*w,col,col,2,2.6);L.hi();L.lo();shoe(l,L);line(c,`M${L.mx-4*w},${L.my-1}q4,3 8,0M${L.mx-3.4*w},${L.my+4}q4,2 7,-1M${(x+L.mx)/2-4},${(hy+L.my)/2-2}q4,1 7,-3`,dk(col,.5),1)};
 const armD=(a,x,far)=>{const d=k=>far?dk(k,.26):k,up=tp==='bare'||tp==='tank'||f.sleeveless?s0:tc,lo=bare||tp==='gi'||f.roll||f.sleeveless?s0:tc,L=limb(c,x,sy+4,a[0]+p.lean*.4,a[0]+a[1]+p.lean*.4,19,18,6.6*b*arm,4.6*b*arm,3.3*b*arm,d(up),d(lo),2*b*arm,2*b*arm);L.hi();L.lo();
  if(up===s0&&!fem)line(c,`M${(x+L.mx)/2-2},${(sy+4+L.my)/2+3}q4,1 6,-3`,dk(s0,.5),1.1);
  c.save();c.translate(L.ex,L.ey);c.rotate(Math.PI/2-L.a2*s);const g=(f.glove?1.35:1)*b**.5*(fem?.82:1);c.scale(g,g);cel(c,'M-7,-3.6H-1V3.6H-7Z',d(f.glove?lt(f.glove,.5):f.wrist||ta),.8,-.6,1.1);cel(c,'M-1.4,-4.6Q4,-6.4 7,-3.6Q8.6,.4 6.4,4Q2,5.6 -1.4,4.2Z',d(f.glove||s0),1.4,-1,1.1);line(c,'M3.2,-4L4,-.8M4,-.4H7M3.4,2.2H6.4',dk(d(f.glove||s0),.55),.9);c.restore()};
 const hs=fem?.238:.234,hx=sx+Math.sin((p.lean*.5+p.hd)*s)*13+1.4,hyy=sy-Math.cos(p.lean*.4*s)*13.4;
 const inHead=fn=>{c.save();c.translate(hx,hyy);c.rotate((p.lean*.35+p.hd*.6)*s);c.scale(hs,hs);fn();c.restore()};
 inHead(()=>hairBack(c,f));
 if(f.scarf)cel(c,`M${sx},${sy-2}Q${sx-22},${sy-10} ${sx-46},${sy+4}Q${sx-30},${sy+8} ${sx-42},${sy+20}Q${sx-16},${sy+12} ${sx},${sy+6}Z`,f.scarf,1.4,-1,1.2);
 armD(p.aF,sx+7.4*b*(fem?.86:1),1);leg(p.lF,hipW,1);
 if(tp==='coat')cel(c,`M${sx-9*b},${sy+8}Q${-20},${hy} ${-30-p.lean*.2},${hy+40}L-16,${hy+34}L-6,${hy+42}L2,${hy+20}L${sx+8*b},${sy+8}Z`,dk(tc,.12),2,-1.4,1.2);
 leg(p.lN,-hipW,0);
 if(tp==='kimono'||tp==='china')cel(c,`M${-8*b},${hy-4}Q-13,${hy+8} -13,${hy+25}L-1,${hy+22}L9,${hy+27}Q11,${hy+8} ${8*b},${hy-4}Z`,tp==='china'?tc:f.pants,2,-1.4,1.2);
 if(tp==='jacket')cel(c,`M${sx-9*b},${sy+14}L${-w0(b)-6},${hy+9}L${-2},${hy+5}L2,${sy+16}Z`,dk(tc,.2),2,-1.4,1.2);
 const w1=(fem?9:13.4)*b,w2=(fem?6:8)*b,my=(sy+hy)/2,mx=sx*.5;
 cel(c,`M${sx-w1},${sy+4}Q${sx-w1*.4},${sy-4} ${sx+1},${sy-5}Q${sx+w1*.5},${sy-4} ${sx+w1},${sy+4}Q${mx+w1*1.02+(fem?1.5:0)},${my-3} ${mx+w2*.95},${my+4}L${w2+(fem?2.6:1.4)},${hy+3}L${-w2-(fem?2.6:1.4)},${hy+3}L${mx-w2*.95},${my+4}Q${mx-w1*.95},${my-2} ${sx-w1},${sy+4}Z`,bare?s0:tc,3.4,-2,1.3);
 if(tp==='tank')cel(c,`M${sx-w1*.62},${sy}L${sx-w1*.2},${sy+8}L${sx+w1*.5},${sy+8}L${sx+w1*.72},${sy}L${mx+w1*.9},${my-3}L${w2+1.4},${hy+3}L${-w2-1.4},${hy+3}L${mx-w1*.8},${my-3}Z`,tc,2.4,-1.6,1.1);
 if(tp==='bare'){line(c,`M${sx-w1*.62},${sy+13}q${w1*.42},5 ${w1*.8},0q${w1*.36},4 ${w1*.66},-2M${sx+w1*.18},${sy+3}L${sx+w1*.16},${sy+13}M${mx+w2*.2},${my+2}L${w2*.16},${hy-2}M${mx-w2*.4},${my+6}q4,2 ${w2*1.1},0M${mx*.6-w2*.3},${my+11}q4,2 ${w2},0`,dk(s0,.5),1.2);line(c,`M${sx+w1*.34},${sy+5}q4,1 6,5`,lt(s0,.7),1.4)}
 if(tp==='jacket'||tp==='coat'){fill(c,`M${sx+1},${sy-3}L${sx+w1*.78},${sy+1}L${mx+w2*.9},${my+4}L${w2*.9},${hy}L${w2*.05},${hy}L${mx+w2*.1},${my}Z`,tp==='coat'?dk(tc,.55):ta);line(c,`M${sx+1},${sy-3}L${mx+w2*.1},${my}L${w2*.05},${hy}`,tp==='coat'?ta:lt(tc,.4),1.5);if(tp==='jacket')line(c,`M${mx+w2*.35},${my+3}q3,2 6,0M${mx+w2*.35},${my+8}q3,1 5,-1`,dk(ta,.35),1)}
 if(tp==='gi'||tp==='kimono'){fill(c,`M${sx-1},${sy-3}L${sx+w1*.62},${sy}L${mx+w2*.35},${my+2}Z`,s0);line(c,`M${sx-3},${sy-3}L${mx+w2*.7},${my+5}M${sx+w1*.7},${sy}L${mx-1},${my+7}`,ta,2.6)}
 if(tp==='suit'||tp==='china')line(c,`M${sx+w1*.35},${sy-1}Q${mx+w2*.9},${my} ${w2*.4},${hy}`,ta,1.8);
 if(!bare)line(c,`M${mx-w2*.8},${my+6}q4,2 7,-2M${-w2*.8},${hy-5}q4,2 8,-1M${sx-w1*.6},${sy+13}q3,3 7,2`,dk(tc,.5),1);
 const bc=f.belt||f.band||(tp==='bare'?ta:dk(f.pants,.55));line(c,`M${-w2-.6},${hy+1.4}L${w2+.6},${hy+1.4}`,INK,6);line(c,`M${-w2-.6},${hy+1.4}L${w2+.6},${hy+1.4}`,bc,4);if(tp==='gi'||tp==='bare'||f.band)cel(c,`M${w2*.3},${hy+1}l-1,15l4,1l1,-14l5,11l3,-3l-7,-11Z`,bc,.8,-.6,1);else fill(c,`M${w2*.3},${hy-1}h5v5h-5Z`,'#ffe9a0');
 limb(c,sx+1.4,sy+1,180-p.lean*.5,180,6,3,4.8*b**.6*(fem?.72:1),4.2*b**.6*(fem?.72:1),4,dk(s0,.25),s0,0,0).hi();
 if(f.scarf)cel(c,`M${sx-8},${sy-5}Q${sx+2},${sy+1} ${sx+11},${sy-5}L${sx+11},${sy+2}Q${sx+2},${sy+8} ${sx-9},${sy+3}Z`,f.scarf,1.4,-1,1.1);
 inHead(()=>head(c,f,14,mood,1));
 armD(p.aN,sx-7.6*b*(fem?.86:1),0);c.restore()}
const w0=b=>8*b;
/* 1コマずつドット絵にして、使い回す */
function sprite(id,an,i,white){const k=id+an+i+(white?'w':'');return sprites[k]??=(()=>{const q=cv(SW*RES,SH*RES),c=q.getContext('2d');
 if(white){c.drawImage(sprite(id,an,i),0,0);c.globalCompositeOperation='source-in';c.fillStyle='#fff';c.fillRect(0,0,q.width,q.height);return q}
 const f=FIGHTERS[id],A=ANIM[an],sc=RES*.93*(f.sex==='f'?.95:b2h(f.bulk));c.translate(GX*RES,GY*RES);c.scale(sc,sc);puppet(c,f,blend(A.k,A.n<2?0:i/(A.n-1)),an==='hurt'||an==='down'?'hurt':an==='punch'||an==='kick'||an==='upper'||an==='cast'||an==='power'?'yell':'');
 rim(q,'#5a3bff','#fff0c8',2.4);const d=c.getImageData(0,0,q.width,q.height),z=d.data;for(let j=0;j<z.length;j+=4){z[j+3]=z[j+3]>110?255:0;for(let m=0;m<3;m++)z[j+m]=Math.min(255,Math.round(z[j+m]/15)*15)}c.putImageData(d,0,0);return q})()}
const b2h=b=>1+(b-1)*.34;
function drawFighter(c,id,an,t,x,y,sc=1,dir=1,white=0){if(an==='idle'&&FIGHTERS[id].st)an='idle_'+FIGHTERS[id].st;const A=ANIM[an],n=A.n,i=A.loop?Math.floor(t/A.ms*n)%n:Math.min(n-1,Math.floor(t/A.ms*n)),q=sprite(id,an,i,white);c.save();c.translate(x,y);c.scale(dir*sc,sc);c.imageSmoothingEnabled=false;c.drawImage(q,-GX,-GY,SW,SH);c.restore()}

/* ===== 背景 ===== */
const bgs={};
function backdrop(kind,W,H,hz){const key=[kind,W|0,H|0,hz|0].join();if(bgs[key])return bgs[key];for(const k in bgs)if(Object.keys(bgs).length>5){delete bgs[k];break}
 const q=cv(W*1.6,H*1.6),c=q.getContext('2d'),R=seeded(kind.length*7919+31);c.scale(1.6,1.6);const G=(y0,y1,...s)=>{const g=c.createLinearGradient(0,y0,0,y1);s.forEach((k,i)=>g.addColorStop(i/(s.length-1),k));return g};
 const C={home:{sky:['#150a3c','#4a1d8f','#e2408f','#ffa14a'],b:['#2a1460','#1c0d45'],fl:['#4b2a86','#150a36'],win:['#ffe07a','#5ff0ff','#ff6fc0'],line:'#8a5bff'},town:{sky:['#5a2a7a','#e2503f','#ff9b3a','#ffe08a'],b:['#7a2f55','#4a1c3f'],fl:['#c07a4a','#5a2a3a'],win:['#ffe9a0','#ffc24a'],line:'#8a4a3a'},bay:{sky:['#07183f','#14508f','#4fb5d8','#d2f6ff'],b:['#1d4a7a','#123056'],fl:['#a8dcf0','#28608f'],win:['#e8ffff','#7ae8ff'],line:'#5a9cc0'},temple:{sky:['#0a0418','#3a0a3f','#8f1a3f','#ff6a2a'],b:['#3a1236','#240a28'],fl:['#6a3048','#1c0a22'],win:['#ff7a3a'],line:'#a0403f'}}[kind];
 c.fillStyle=G(0,hz,...C.sky);c.fillRect(0,0,W,hz+2);
 const sx=W*.62,sy=hz*(kind==='home'?.3:.48),sr=Math.min(W,H)*(kind==='temple'?.17:.13);
 const gl=c.createRadialGradient(sx,sy,sr*.5,sx,sy,sr*3.2);gl.addColorStop(0,kind==='bay'?'#ffffffaa':kind==='home'?'#ffd0f0aa':'#ffcf6acc');gl.addColorStop(1,'#ffffff00');c.fillStyle=gl;c.fillRect(0,0,W,hz);
 c.fillStyle=kind==='temple'?'#ffb23a':kind==='town'?'#fff0b0':'#fdf6ff';c.beginPath();c.arc(sx,sy,sr,0,TAU);c.fill();if(kind==='temple'){c.fillStyle='#12041c';c.beginPath();c.arc(sx-2,sy+1,sr*.91,0,TAU);c.fill();for(let i=0;i<22;i++){const a=i/22*TAU;c.fillStyle='#ffb23a88';c.beginPath();c.moveTo(sx+Math.cos(a-.05)*sr,sy+Math.sin(a-.05)*sr);c.lineTo(sx+Math.cos(a)*sr*(1.15+R()*.35),sy+Math.sin(a)*sr*(1.15+R()*.35));c.lineTo(sx+Math.cos(a+.05)*sr,sy+Math.sin(a+.05)*sr);c.fill()}}
 c.fillStyle='#ffffff22';for(let i=0;i<9;i++){const y=hz*(.12+R()*.6),x=R()*W,w=60+R()*160;c.beginPath();c.roundRect(x-w/2,y,w,3+R()*5,4);c.fill()}
 const signs=kind==='home'?['拳','轟','茶','夜市','闘','湯']:kind==='town'?['食堂','酒','道場','薬','質']:[];
 for(let L=0;L<2;L++){let x=-20;while(x<W+20){const w=(L?54:38)+R()*(L?56:40),h=hz*(L?.3:.46)*(.65+R()*.75),y=hz-h;
  if(kind==='temple'){c.fillStyle=C.b[L];if(L){c.fillRect(x+w*.35,y+20,w*.3,h);c.fillRect(x+w*.22,y+14,w*.56,9);c.fillStyle='#ff8a3a';c.fillRect(x+w*.42,y+34,5,8)}else{c.beginPath();for(let k=0;k<3;k++){const yy=y+k*h/3,ww=w*(.5+k*.22);c.moveTo(x+w/2-ww,yy+16);c.quadraticCurveTo(x+w/2-ww*.4,yy+10,x+w/2,yy-6);c.quadraticCurveTo(x+w/2+ww*.4,yy+10,x+w/2+ww,yy+16);c.rect(x+w/2-ww*.55,yy+14,ww*1.1,h/3)}c.fill()}}
  else if(kind==='bay'&&L){for(let k=0;k<Math.max(1,h/22|0);k++){const yy=hz-22*(k+1),col=['#d6604a','#2f7fb8','#e0a83a','#4a8f7a'][R()*4|0];c.fillStyle=mix(col,'#123056',.35);c.fillRect(x+(R()*8),yy,w-6,21);c.fillStyle='#ffffff18';for(let j=4;j<w-8;j+=6)c.fillRect(x+j,yy+3,2,15);c.fillStyle='#eaffff';c.fillRect(x,yy,w-4,2.5)}}
  else{c.fillStyle=C.b[L];c.fillRect(x,y,w-3,h);c.fillStyle='#ffffff14';c.fillRect(x,y,3,h);for(let yy=y+8;yy<hz-12;yy+=11)for(let xx=x+7;xx<x+w-12;xx+=10)if(R()<(L?.42:.3)){c.fillStyle=C.win[R()*C.win.length|0]+(L?'dd':'77');c.fillRect(xx,yy,5,5.5)}
   if(L&&signs.length&&R()<.75){const t=signs[R()*signs.length|0],col=['#ff3f8e','#2fe0ff','#ffd23c','#ff5a3a'][R()*4|0],sy=y+h*.12,sh=t.length*17+8,xx=x+w*.62;c.fillStyle='#140828';c.fillRect(xx,sy,22,sh);c.strokeStyle=col;c.lineWidth=2;c.strokeRect(xx+1,sy+1,20,sh-2);c.fillStyle=lt(col,.4);c.font='900 14px "M PLUS 1p",sans-serif';c.textAlign='center';[...t].forEach((k,i)=>c.fillText(k,xx+11,sy+17+i*17))}}
  x+=w+(kind==='temple'?R()*30:R()*4)}}
 c.fillStyle=G(hz,H,...C.fl);c.fillRect(0,hz,W,H-hz);c.strokeStyle=C.line;c.globalAlpha=.55;c.lineWidth=1.2;const vx=W/2;for(let i=-16;i<=16;i++){c.beginPath();c.moveTo(vx+i*W*.045,hz);c.lineTo(vx+i*W*.2,H);c.stroke()}for(let i=0;i<9;i++){const y=hz+(H-hz)*(i/8)**1.8;c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}
 c.globalAlpha=.5;c.lineWidth=2.4;c.strokeStyle=lt(C.line,.35);const ey=hz+(H-hz)*.42;for(const k of[1,.84]){c.beginPath();c.ellipse(vx,ey,W*.2*k,W*.055*k,0,0,TAU);c.stroke()}for(let i=0;i<12;i++){const a=i/12*TAU;c.beginPath();c.moveTo(vx+Math.cos(a)*W*.06,ey+Math.sin(a)*W*.0165);c.lineTo(vx+Math.cos(a+.15)*W*.16,ey+Math.sin(a+.15)*W*.044);c.stroke()}
 c.globalAlpha=1;c.fillStyle=G(hz-4,hz+26,'#00000000','#00000055','#00000000');c.fillRect(0,hz-4,W,30);
 if(kind==='home'){c.globalAlpha=.16;for(let i=0;i<26;i++){c.fillStyle=['#ff3f8e','#2fe0ff','#ffd23c'][R()*3|0];const x=R()*W,w=8+R()*26;c.fillRect(x,hz+4+R()*20,w,(H-hz)*(.2+R()*.6))}c.globalAlpha=1}
 return bgs[key]=q}
