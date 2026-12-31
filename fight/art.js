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

/* ----- 毛束 ----- 根もと→毛先の曲がった束を重ねて髪を作る。[x0,y0, x1,y1, 太さ, 曲がり] */
function lock([x0,y0,x1,y1,w,b=0]){const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,mx=x0+dx*.45+nx*b,my=y0+dy*.45+ny*b,h=w/2;return new Path2D(`M${x0+nx*h},${y0+ny*h}Q${mx+nx*w*.72},${my+ny*w*.72} ${x1},${y1}Q${mx-nx*w*.6},${my-ny*w*.6} ${x0-nx*h},${y0-ny*h}Q${x0-dx/L*h*.8},${y0-dy/L*h*.8} ${x0+nx*h},${y0+ny*h}Z`)}
/* ひとかたまりとして塗る：外側だけ太い線、内側は細い線 */
function mass(c,ps,col,o={}){const lw=o.lw??4.4,dx=o.dx??5,dy=o.dy??-5,P=ps.map(p=>Array.isArray(p)?lock(p):p instanceof Path2D?p:new Path2D(p)),D=dk(col,.44),L=lt(col,.3);c.lineJoin='round';c.strokeStyle=INK;c.lineWidth=lw*2;for(const p of P)c.stroke(p);
 for(const p of P){c.save();c.clip(p);c.fillStyle=D;c.fill(p);c.translate(dx,dy);c.fillStyle=col;c.fill(p);c.translate(dx*1.5,dy*1.3);c.fillStyle=L;c.fill(p);c.restore();c.strokeStyle=dk(col,.72);c.lineWidth=o.in??1.7;c.stroke(p)}
 if(o.ring){c.save();for(const p of P){c.save();c.clip(p);line(c,o.ring===1?'M-44,-20Q-26,-52 4,-53T44,-26':o.ring,lt(col,.72)+'bb',6);line(c,o.ring===1?'M-40,-12Q-24,-42 4,-44':o.ring,lt(col,.5)+'66',3);c.restore()}c.restore()}}
const CAP='M-47,14C-56,-26 -42,-70 2,-71C34,-71 47,-48 42,-20L32,-34L-6,-38L-24,-22L-31,12Z';
const HAIR={
 spiky:{back:(c,k)=>mass(c,[[-20,-10,-62,44,30,-8],[-24,-18,-88,18,32,-6],[-24,-28,-100,-18,34,-4],[-22,-38,-92,-54,34,2],[-16,-46,-70,-88,34,6],[-6,-50,-34,-110,34,6],[8,-50,6,-116,34,4],[20,-46,42,-100,30,-4],[26,-40,62,-70,24,-6]],k),
  front:(c,k)=>mass(c,[CAP,[-34,-34,-36,30,16,4],[-24,-56,-26,6,22,8],[-12,-62,-4,-2,24,10],[4,-64,18,-6,22,8],[16,-62,36,0,20,2],[24,-60,52,-22,18,-6]],k,{ring:1})},
 mane:{back:(c,k)=>{mass(c,[[-10,10,-36,104,40,-10],[-20,6,-74,88,42,-10],[-24,0,-102,56,42,-10],[-26,-10,-116,18,42,-8],[-26,-22,-116,-24,42,-4],[-22,-34,-100,-64,42,2],[-14,-44,-72,-98,42,8],[-2,-48,-34,-120,42,8],[12,-48,10,-124,40,4],[24,-44,50,-106,34,-4],[28,-38,74,-74,28,-8]],k)},
  front:(c,k)=>mass(c,[CAP,[-32,-20,-52,46,24,8],[-36,-40,-60,4,26,-8],[-28,-52,-42,-6,24,-6],[-10,-64,-20,-20,24,6],[4,-66,10,-20,22,10],[16,-64,34,-14,20,6],[26,-58,56,-36,18,-8]],k,{ring:1})},
 slick:{back:(c,k)=>mass(c,[[-8,-10,-34,214,36,16],[-20,-10,-60,226,40,20],[-28,-14,-88,212,40,22],[-34,-20,-108,176,38,24],[-34,-30,-112,120,34,26]],dk(k,.16)),
  front:(c,k)=>mass(c,['M-46,18C-58,-24 -44,-76 4,-76C36,-76 48,-52 42,-30C30,-52 10,-54 -10,-44C-26,-34 -28,-10 -31,14Z',[-12,-58,-54,26,22,-14],[0,-64,-40,-6,20,-12],[34,-50,50,34,13,-16],[24,-56,56,-6,12,-14],[-30,-20,-42,78,16,4]],k,{ring:1})},
 tail:{back:(c,k)=>{mass(c,[[-34,-54,-118,40,40,40],[-36,-50,-138,96,40,52],[-34,-46,-126,150,36,56],[-30,-44,-98,168,30,48]],k);mass(c,['M-50,-68L-28,-70L-24,-42L-46,-38Z'],'#1fa6a0',{dx:3,dy:-3})},
  front:(c,k)=>mass(c,[CAP,[-32,-30,-42,64,16,6],[-18,-58,-32,10,24,8],[-8,-62,-14,4,22,8],[6,-65,4,-4,22,8],[18,-62,22,-4,20,6],[28,-54,44,42,15,-10]],k,{ring:1})},
 twin:{back:(c,k)=>{mass(c,[[-36,-44,-136,-6,38,-30],[-38,-42,-140,56,42,-46],[-36,-38,-118,104,40,-40],[-32,-34,-92,122,32,-26]],k);mass(c,[[34,-46,92,-10,26,22],[34,-42,100,44,30,34],[32,-38,84,88,28,30]],dk(k,.12))},
  front:(c,k)=>{mass(c,[CAP,[-32,-30,-38,46,17,6],[-22,-56,-26,4,22,7],[-10,-62,-10,8,20,7],[4,-65,8,0,20,6],[16,-62,24,4,18,4],[28,-56,42,18,15,-7]],k,{ring:1});for(const[x,y,z]of[[-42,-48,1],[34,-52,.7]]){c.save();c.translate(x,y);c.scale(z,z);mass(c,['M0,0L-24,-18L-20,6Z','M0,0L16,-22L22,2Z','M-6,-6h12v12h-12Z'],'#ff4f9a',{dx:3,dy:-3,lw:3.4});c.restore()}}},
 pony:{back:(c,k)=>{mass(c,[[-34,-48,-104,-54,28,-14],[-36,-44,-118,-16,32,-22],[-34,-40,-104,22,28,-22],[-30,-38,-80,34,22,-12]],k);mass(c,['M-48,-58l16,-4l6,22l-16,6Z'],'#ff5a4a',{dx:3,dy:-3})},
  front:(c,k)=>mass(c,[CAP,[-34,-26,-46,34,17,-6],[-24,-54,-38,2,24,-6],[-12,-62,-24,-6,22,5],[2,-66,-4,-10,22,9],[14,-64,20,-6,22,8],[24,-60,46,-8,19,-4],[20,-66,58,-44,16,-8]],k,{ring:1})},
 buns:{back:(c,k)=>{mass(c,['M-64,-72a25,25 0 1 0 .1,0Z','M36,-86a20,20 0 1 0 .1,0Z'],k);mass(c,[[-34,0,-64,120,20,16],[-30,4,-46,136,18,12]],dk(k,.12))},
  front:(c,k)=>{mass(c,[CAP,[-32,-28,-40,66,18,6],[-20,-58,-30,8,24,8],[-8,-63,-14,0,20,6],[6,-65,16,-2,22,-8],[20,-62,38,6,18,-6],[31,-52,44,52,13,-7]],k,{ring:1});line(c,'M-78,-48Q-62,-30 -44,-40M22,-72Q36,-58 52,-64','#e23c5a',7);line(c,'M-72,-34L-80,-6M-72,-34L-66,-4','#ffd23c',4)}},
 wavy:{back:(c,k)=>mass(c,[[-6,0,-22,196,44,-30],[-18,-4,-50,206,46,34],[-28,-10,-84,184,46,-30],[-32,-18,-104,146,44,38],[-34,-26,-104,88,40,-24],[26,0,58,150,34,-26],[26,-10,72,100,28,18]],dk(k,.08)),
  front:(c,k)=>{mass(c,[CAP,[-28,-40,-58,72,26,-18],[-22,-58,-44,18,26,-10],[-2,-68,-36,-6,24,-12],[10,-68,50,-10,26,-20],[30,-54,56,60,20,-18]],k,{ring:1});mass(c,['M-40,-54q-16,-14 -4,-24q12,-6 16,6q12,-12 22,0q6,14 -10,18q8,14 -6,18q-14,2 -14,-12q-14,6 -4,-6Z'],'#ff3f5c',{dx:3,dy:-3,lw:3.4});fill(c,'M-28,-60a5,5 0 1 0 .1,0Z','#ffe07a')}},
 hime:{back:(c,k)=>mass(c,['M-44,-34C-66,40 -66,140 -74,226L-20,232L18,214C26,120 34,40 30,-30Z',[-34,0,-84,220,24,4]],dk(k,.06),{in:2.4}),
  front:(c,k)=>{mass(c,[CAP,'M-46,-20L-26,-24L-22,74L-46,70Z','M34,-30L44,-26L46,62L32,64Z','M-28,-40Q6,-56 42,-40L42,-10L31,-7L30,-12L17,-8L16,-13L2,-8L1,-13L-13,-8L-14,-13L-28,-8Z'],k,{ring:1});mass(c,['M-46,-54l-30,-14l4,30l24,-4Z','M-44,-54l8,-30l18,22l-16,16Z','M-52,-58h14v14h-14Z'],'#d3223f',{dx:3,dy:-3,lw:3.4});line(c,'M-48,-40L-60,2M-44,-40L-46,4','#ffd98a',4)}},
 silver:{back:(c,k)=>mass(c,[[-14,0,-36,128,34,10],[-26,-6,-66,120,36,12],[-32,-16,-88,88,34,12],[-34,-28,-86,44,30,8]],dk(k,.16)),
  front:(c,k)=>mass(c,[CAP,[-32,-30,-52,60,20,-6],[-24,-56,-46,14,24,-8],[0,-70,-24,-4,24,-6],[4,-70,-12,30,24,12],[14,-68,8,2,22,10],[24,-62,42,34,18,-4],[4,-70,-28,-86,16,8]],k,{ring:1})},
 swept:{back:(c,k)=>mass(c,[[-18,-8,-62,60,30,-4],[-26,-16,-86,28,32,-6],[-28,-28,-96,-8,32,-6]],dk(k,.14)),
  front:(c,k)=>mass(c,['M-46,14C-58,-24 -46,-78 6,-78C38,-78 50,-54 42,-28C28,-48 -4,-50 -20,-28L-31,12Z',[20,-54,-34,-94,26,10],[28,-50,-8,-98,24,10],[34,-44,22,-92,20,8],[6,-56,-66,-68,28,8],[-8,-48,-82,-36,28,6],[-20,-34,-78,2,24,6],[28,-56,50,8,13,-14]],k,{ring:1})},
 mohawk:{back:()=>{},front:(c,k,f)=>{c.save();fill(c,'M-42,4C-48,-30 -36,-62 2,-62C32,-62 42,-44 40,-24Q0,-40 -34,-6Z',dk(f.skin,.4)+'77');c.restore();mass(c,[[-34,-40,-78,-70,30,8],[-24,-50,-62,-100,32,8],[-10,-56,-34,-122,32,8],[6,-58,0,-130,30,6],[20,-56,34,-116,28,-2],[30,-48,58,-88,24,-8]],k)}},
 topknot:{back:(c,k)=>mass(c,[[-28,-52,-66,-84,30,-14],[-26,-56,-44,-98,24,-8]],k),front:(c,k,f)=>{mass(c,['M-46,4C-54,-28 -42,-68 2,-68C34,-68 46,-46 40,-28C26,-46 0,-46 -20,-30L-32,2Z'],k,{ring:1});mass(c,['M-46,-26Q0,-54 43,-34L43,-18Q0,-36 -46,-8Z'],'#ffffff',{dx:3,dy:-3});mass(c,['M-46,-20l-24,-12l2,18l-14,14l34,-4Z'],'#ffffff',{dx:3,dy:-3});BEARD(c,k)}},
 bald:{back:()=>{},front:(c,k,f)=>{fill(c,'M-6,-52Q14,-58 26,-46Q12,-52 -4,-44Z',lt(f.skin,.6)+'aa');line(c,'M10,-50L2,-26L12,-10M0,-36l12,4M0,-24l12,2',dk(f.skin,.6),3.4);BEARD(c,k)}},
 shades:{back:()=>{},front:(c,k)=>{mass(c,['M-46,12C-54,-26 -44,-62 -8,-66L30,-40L4,-34L-26,-20L-32,10Z','M-26,-40C-30,-86 22,-100 60,-84C84,-72 78,-40 50,-36C30,-32 6,-34 -26,-40Z'],k,{dx:4,dy:-9});line(c,'M-6,-66Q30,-84 62,-68',lt(k,.6),5);fill(c,'M-20,-9L42,-12L40,6Q30,14 20,5L15,-2L10,6Q-4,16 -17,5Z','#15101f');line(c,'M-20,-8L-38,-4','#15101f',4);line(c,'M-10,-4l12,8M25,-5l8,6','#8fb0ff',3)}},
 hood:{back:(c,k)=>mass(c,[[-30,30,-112,56,24,12],[-30,36,-100,86,22,10]],lt(k,.18)),front:(c,k)=>{mass(c,['M-50,34C-64,-30 -48,-80 4,-80C40,-80 52,-50 44,-14C20,-30 -8,-28 -24,-12L-28,16Z','M-36,12Q8,20 44,10Q46,40 22,62Q-4,72 -30,50Z'],k);line(c,'M-20,28Q8,36 38,26M-14,44Q8,50 30,42',dk(k,.55),2.4);mass(c,['M-44,-34Q0,-58 46,-42L45,-30Q0,-44 -46,-20Z'],'#b0304a',{dx:3,dy:-3,lw:3})}},
 helm:{back:(c,k)=>mass(c,[[-22,-50,-66,-104,22,-10],[24,-54,54,-108,18,8]],'#ffcf3a'),front:(c,k,f)=>{mass(c,['M-48,28C-60,-30 -46,-80 4,-80C44,-80 54,-44 46,-14L42,40L14,66L-24,52Z'],k,{dx:8,dy:-6});mass(c,['M-4,-78L20,-78L26,-20L8,-20Z'],lt(k,.35),{dx:3,dy:-3,lw:3});fill(c,'M-28,-14L46,-18L42,6L16,2L-24,10Z','#120c22');fill(c,'M-18,-7L40,-11L37,1L14,-2L-16,4Z',f.eye);fill(c,'M-10,-6L4,-7L2,0L-10,2Z','#ffffff');line(c,'M-4,24L36,20M-2,34L33,30M0,44L28,41','#120c22',4);line(c,'M-40,-4L-30,30L-18,46',dk(k,.55),3)}},
 mask:{back:(c,k)=>mass(c,[[-40,10,-96,44,16,8],[-40,16,-84,70,14,6]],'#ffd23c'),front:(c,k)=>{const m=new Path2D('M-46,22C-58,-30 -44,-74 4,-74C40,-74 50,-42 42,-12L44,8L38,30L30,48L8,60L-14,52L-34,32ZM-16,6Q-4,12 10,4Q8,-10 -14,-12ZM18,4Q28,9 38,0Q37,-12 19,-9ZM2,32Q16,46 32,30Q16,26 2,32Z');c.strokeStyle=INK;c.lineWidth=7;c.stroke(m);cel(c,m,k,7,-6,2);mass(c,['M12,-74L30,-26L16,-8L2,-28Z','M-46,-6L-22,-20L-26,8L-42,30Z'],'#ffd23c',{dx:4,dy:-3,lw:2});line(c,'M-26,34Q-14,44 -4,44M38,26L33,42','#ffffff',4.5)}}
};
function BEARD(c,k){mass(c,['M-36,2C-40,30 -30,66 6,82C30,74 42,44 38,14C32,26 24,24 14,22C2,20 -10,28 -18,20C-26,14 -30,8 -36,2Z',[-22,40,-14,84,20,4],[2,48,8,96,22,4],[24,42,26,78,16,-3]],k,{dx:5,dy:-4});fill(c,'M4,34Q16,30 28,33Q18,42 4,34Z','#7a2230')}
/* ----- 顔 ----- 右ななめ前を向く */
function eyeD(c,f,x,y,w,h,far,mood,fem,k){c.save();c.translate(x,y);const e=mood==='hurt'?.18:mood==='smile'?.72:1;
 if(e<.3){line(c,`M${-w},-3Q0,3 ${w},-2`,INK,4*k);c.restore();return}h*=e;
 const E=new Path2D(`M${-w},${h*.1}Q${-w*.35},${-h*1.15} ${w*.55},${-h*.95}Q${w},${-h*.7} ${w*1.02},${h*.1}Q${w*.55},${h} ${-w*.1},${h*.95}Q${-w*.75},${h*.75} ${-w},${h*.1}Z`);
 c.fillStyle='#fffdf8';c.fill(E);c.save();c.clip(E);c.fillStyle='#3a1d5a44';c.fillRect(-w,-h*1.3,w*2.2,h*.85);const ix=w*.16,ir=h*(fem?.98:.95);c.fillStyle=dk(f.eye,.55);c.beginPath();c.ellipse(ix,0,ir*.8,ir*1.08,0,0,TAU);c.fill();c.fillStyle=f.eye;c.beginPath();c.ellipse(ix,h*.2,ir*.62,ir*.76,0,0,TAU);c.fill();c.fillStyle=lt(f.eye,.55);c.beginPath();c.ellipse(ix,h*.55,ir*.42,ir*.34,0,0,TAU);c.fill();c.fillStyle='#10071c';c.beginPath();c.ellipse(ix,-h*.02,ir*.28,ir*.46,0,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.ellipse(ix+ir*.36,-h*.42,ir*.25,ir*.28,0,0,TAU);c.fill();c.restore();
 c.fillStyle=INK;c.beginPath();c.moveTo(-w-(fem?4:2),h*.2+(fem?-2:0));c.quadraticCurveTo(-w*.4,-h*1.5-2*k,w*.6,-h*1.05-1.6*k);c.quadraticCurveTo(w*1.1,-h*.8,w*1.12,h*.05);c.quadraticCurveTo(w*.8,-h*.75,w*.5,-h*.82);c.quadraticCurveTo(-w*.3,-h*.95,-w-(fem?4:2),h*.2+(fem?-2:0));c.fill();if(fem&&!far)line(c,`M${-w-1},${-h*.1}l-5,-4M${-w+2},${-h*.55}l-4,-5`,INK,2.4*k);
 line(c,`M${-w*.5},${h*1.02}Q0,${h*1.2} ${w*.6},${h*.9}`,dk(f.skin,.6),1.7*k);line(c,`M${-w*.7},${-h*1.45-2}Q0,${-h*1.75-3} ${w*.8},${-h*1.3-1}`,dk(f.skin,.5),1.5);c.restore()}
function head(c,f,_t=0,mood='',lo=0){const fem=f.sex==='f',s=f.skin,[st,hc]=f.hair,h=HAIR[st],k=lo?1.75:1,masked=st==='mask'||st==='helm';
 c.save();
 const F=new Path2D(fem?'M34,-36C38,-18 33,-8 33,0C36,8 35,16 31,26C28,38 22,48 14,54Q9,57 3,53C-10,46 -22,36 -30,22C-44,-10 -46,-60 0,-64C22,-64 32,-52 34,-36Z':'M36,-36C40,-22 36,-12 34,-4C38,4 38,12 35,22C34,34 31,46 25,54Q16,61 4,57C-8,53 -22,44 -31,28C-46,-8 -48,-62 0,-65C24,-65 34,-52 36,-36Z');
 if(st!=='helm'){cel(c,F,s,9,-5,4);
  c.save();c.clip(F);const d=dk(s,.4);
  fill(c,fem?'M-60,-20L-20,-16L-22,20L2,44L8,70L-60,70Z':'M-60,-20L-20,-18L-22,18L-6,38L2,46L4,70L-60,70Z',d+'88');
  fill(c,'M-60,-70H60V-22Q44,-14 34,-22Q24,-8 10,-20Q-2,-8 -14,-18Q-22,-4 -34,-12L-60,0Z',d+'99');
  if(!fem&&!masked){fill(c,'M30,20L22,34L30,48L46,40Z',d+'77');fill(c,'M8,-10Q14,-4 16,6L10,6Q4,-2 -6,-4Z',d+'77')}
  c.restore()}
 if(!masked&&st!=='hood'){cel(c,'M-32,-4C-46,-14 -50,2 -44,14C-40,24 -34,26 -29,20Z',s,4,-3,3.4);line(c,'M-40,2Q-34,4 -35,14',dk(s,.55),2.4)}
 if(st!=='helm'){
  if(st!=='shades'){const eh=fem?9.6:6.6,ey=fem?5:2;eyeD(c,f,-3,ey,fem?11.5:11,eh*(lo?1.15:1),0,mood,fem,k);eyeD(c,f,26,ey-.6,fem?7:6.8,eh*(lo?1.1:.95),1,mood,fem,k)}
  const g=mood==='rage'||mood==='yell'?6:mood==='sad'?-7:mood==='smile'?-3:2,bc=masked?'#ffd23c':dk(hc,.5),bw=(fem?3:6)*(lo?1.35:1),by=fem?-11:-10;
  if(st!=='mask'&&st!=='shades'){c.fillStyle=bc;c.beginPath();c.moveTo(-19,by+1-g*.5);c.quadraticCurveTo(-8,by-7-g*.3,11,by+g*.55-1);c.lineTo(11,by+g*.55+bw*.75);c.quadraticCurveTo(-6,by-6+bw-g*.2,-19,by+1-g*.5);c.fill();c.beginPath();c.moveTo(19,by+g*.5);c.quadraticCurveTo(27,by-6,36,by-2-g*.6);c.quadraticCurveTo(28,by-4+bw,19,by+g*.5+bw*.75);c.fill()}
  if(st!=='hood'&&!masked){
   if(fem){fill(c,'M17,18L23,21L16,24Z',dk(s,.5));if(!lo)line(c,'M21,9L23,20',lt(s,.7),2)}else{fill(c,'M15,2L20,4L25,18L22,24L11,24L17,18Z',dk(s,.42)+'cc');line(c,'M13,23Q20,27 25,20',dk(s,.65),2.2*k*.8);if(!lo)line(c,'M20,4L24,16',lt(s,.7),2.6)}
   if(st!=='topknot'&&st!=='bald'){if(mood==='rage'||mood==='yell'){c.save();const m=new Path2D('M4,34Q16,28 29,32Q31,44 20,48Q6,48 4,34Z');c.fillStyle='#4a0c1c';c.fill(m);c.clip(m);fill(c,'M2,28H34V36Q16,35 2,38Z','#fff');fill(c,'M8,48Q16,38 26,44V52H8Z','#d8505a');c.restore();line(c,'M4,34Q16,28 29,32',INK,2.4*k*.8)}
    else{line(c,mood==='smile'?'M3,34Q14,44 28,31':mood==='sad'?'M7,39Q16,34 26,38':fem?'M9,37Q16,40 25,36':'M6,38Q16,39 28,35',fem?'#b0344a':'#5a1a22',2.8*k*.9);if(!lo)line(c,fem?'M13,44Q17,46 21,43':'M10,46Q18,48 24,44',dk(s,.45),2.4)}}
   if(fem&&!lo)for(const[x,y,w]of[[-14,20,8],[29,18,4]]){c.fillStyle='#ff5a6a3a';c.beginPath();c.ellipse(x,y,w,4,0,0,TAU);c.fill()}
   if(f.scar)line(c,'M-12,-16L-4,22M-14,-2l8,-2M-10,12l8,-2','#a8323a',3)}}
 h.front(c,hc,f);
 if(f.band)mass(c,['M-47,-24Q0,-52 42,-34L42,-20Q0,-36 -46,-8Z'],f.band,{dx:3,dy:-3});
 if(f.ear)line(c,'M-40,24v14',f.ear,5);
 c.restore()}
const hairBack=(c,f)=>{HAIR[f.hair[0]].back(c,f.hair[1],f);if(f.band)mass(c,[[-42,-16,-128,-34,16,-18],[-42,-12,-120,16,16,-16]],f.band,{dx:3,dy:-3})};
/* ----- 立ち絵 ----- 斜め向きの上半身。y=320 まで。pose: guard flex cross cool palm */
const muscle=(x1,y1,r1,x2,y2,r2,m,at=.35)=>{const a=Math.atan2(y2-y1,x2-x1),L=Math.hypot(x2-x1,y2-y1),co=Math.cos(a),si=Math.sin(a),q=(x,y)=>`${(x1+x*co-y*si).toFixed(1)},${(y1+x*si+y*co).toFixed(1)}`;return`M${q(0,-r1)}C${q(L*at,-r1-m)} ${q(L*(at+.3),-r2-m*.5)} ${q(L,-r2)}C${q(L+r2*1.3,-r2)} ${q(L+r2*1.3,r2)} ${q(L,r2)}C${q(L*(at+.3),r2+m*.8)} ${q(L*at,r1+m)} ${q(0,r1)}C${q(-r1*1.3,r1)} ${q(-r1*1.3,-r1)} ${q(0,-r1)}Z`};
function fist(c,x,y,sc,rot,col,flip=1){c.save();c.translate(x,y);c.rotate(rot);c.scale(sc*flip,sc);cel(c,'M-26,26C-34,4 -30,-22 -14,-27C6,-33 26,-29 30,-16C35,0 32,22 20,29C4,36 -16,36 -26,26Z',col,7,-6,4);line(c,'M-13,-26Q-17,-8 -11,2M1,-29Q-3,-9 3,1M15,-28Q12,-9 17,0M28,-18Q25,-6 28,2M-11,2Q4,-3 28,3',dk(col,.6),3);cel(c,'M-29,8C-24,0 -4,3 8,10C14,16 8,24 -2,22L-22,26Z',col,4,-4,3);c.restore()}
function palm(c,x,y,sc,rot,col){c.save();c.translate(x,y);c.rotate(rot);c.scale(sc,sc);mass(c,[muscle(-2,0,9,-14,-48,5,1),muscle(8,-2,9,4,-58,5,1),muscle(18,0,9,22,-54,5,1),muscle(27,6,8,38,-40,4.5,1),muscle(-10,20,9,-38,-2,5.5,1),'M-16,-2C-22,30 -14,42 6,44C26,44 36,30 34,2Q10,-14 -16,-2Z'],col,{dx:4,dy:-4,lw:3.2});line(c,'M-6,18Q8,8 24,16M-2,30Q8,22 20,26',dk(col,.5),2.4);c.restore()}
function bust(c,f,mood='',arm=1){const b=f.bulk,fem=f.sex==='f',s=f.skin,[tp,tc,ta]=f.top,sx=-(fem?64:62+36*b),fx=fem?50:44+28*b,bare=tp==='bare'||tp==='tank',sl=bare||f.sleeveless,ps=f.pose||'guard',R=fem?17:24*b**.8,rN=R*1.12,rF=R*.92;
 hairBack(c,f);
 const up=sl?s:tc,lo=sl||f.roll||tp==='gi'?s:tc,hand=f.glove||s,cuff=f.wrist||ta;
 /* 腕：上腕→前腕→こぶし。袖ならしわと袖口、素肌なら筋肉の影 */
 const armP=(x1,y1,x2,y2,x3,y3,r,h,far=0)=>{const d=k=>far?dk(k,.2):k,m=fem?1.5:6*b;mass(c,[muscle(x2,y2,r*.8,x3,y3,r*.56,m*.9,.25)],d(lo),{dx:9,dy:-6});mass(c,[muscle(x1,y1,r*1.12,x2,y2,r*.8,m)],d(up),{dx:9,dy:-7});
   const ax=x3-x2,ay=y3-y2,L=Math.hypot(ax,ay),ux=ax/L,uy=ay/L,w=r*.66,cx=x3-ux*4,cy=y3-uy*4;
   if(up===s&&!fem){line(c,`M${x1-r*.5},${y1+r*.9}Q${(x1+x2)/2},${(y1+y2)/2-2} ${x2-r*.2},${y2-r*1.1}`,dk(d(s),.42),3.4);line(c,`M${x2+ux*r*.8-uy*r*.2},${y2+uy*r*.8+ux*r*.2}L${x2+ux*L*.65},${y2+uy*L*.65}`,dk(d(s),.4),3);line(c,`M${x1+r*.3},${y1-r*.5}q${r*.5},${r*.3} ${r*.5},${r*.9}`,lt(s,.6),4)}
   else if(up!==s)line(c,`M${x1-r*.5},${y1+r*.4}Q${x1},${y1+r*1.2} ${x1+r*.7},${y1+r*.8}M${x2-r*.7},${y2-r*.5}Q${x2},${y2-r*.1} ${x2+r*.6},${y2-r*.7}M${x2-r*.5},${y2-r*.95}Q${x2+r*.1},${y2-r*.6} ${x2+r*.7},${y2-r*1.2}`,dk(d(tc),.5),3.2);
   if(f.tattoo&&!far)line(c,`M${x1-r*.6},${y1+4}q${r*.5},8 ${r},0M${x1-r*.6},${y1+16}l${r*.3},8l${r*.3},-8l${r*.3},8l${r*.3},-8`,f.tattoo,4);
   mass(c,[`M${cx+uy*w-ux*20},${cy-ux*w-uy*20}L${cx+uy*w},${cy-ux*w}L${cx-uy*w},${cy+ux*w}L${cx-uy*w-ux*20},${cy+ux*w-uy*20}Z`],d(f.glove?lt(f.glove,.45):cuff),{dx:4,dy:-4,lw:3});
   const hx=x3+ux*r*.8,hy=y3+uy*r*.8,hs=(fem?.62:.6+.2*b)*(f.glove?1.35:1);h==='palm'?palm(c,x3+ux*4,y3+uy*4,hs*1.12,Math.atan2(uy,ux)+Math.PI/2,d(hand)):fist(c,hx,hy,hs,Math.atan2(uy,ux)+Math.PI/2+(far?.15:-.1),d(hand))};
 const nX=sx+10,nY=128,fX=fx-6,fY=120;
 if(arm){if(ps==='guard')armP(fX,fY,fX+34,222,fX+52,150,rF,'fist',1);else if(ps==='flex')armP(fX,fY,fX+72,150,fX+58,66,rF,'fist',1);else if(ps==='palm')armP(fX,fY,fX+30,226,fX+20,320,rF,'fist',1);else armP(fX,fY,fX+22,226,fX+16,340,rF,'fist',1)}
 /* 首と胴 */
 const N=fem?13:19+7*b,T=fem?`M-16,74C-22,92 -44,94 ${sx+8},106C${sx-6},130 ${sx+16},170 ${sx+20},196C${sx+26},230 ${sx+22},262 ${sx+10},330L${fx+4},330C${fx-8},262 ${fx-12},232 ${fx-2},196C${fx+10},160 ${fx+8},122 ${fx-4},104C44,94 32,90 28,74Z`:`M${-N},72C${-N-8},86 ${-N-34},86 ${sx+12},102C${sx-12},130 ${sx+14},186 ${sx+30},230L${sx+36},330L${fx-10},330L${fx-4},230C${fx+10},180 ${fx+12},126 ${fx-6},98C${N+30},88 ${N+14},84 ${N+8},72Z`,tor=new Path2D(T),nk=`M${-N},36L${-N},80Q${-N-6},94 ${-N-18},100Q10,136 ${N+24},98Q${N+10},88 ${N+4},76L${N+2},40Z`;
 cel(c,tor,bare||tp==='gi'?s:tc,14,-9,5);
 const inT=fn=>{c.save();c.clip(tor);fn();c.restore()},D=dk(s,.4);
 const chest=()=>{if(fem)return;fill(c,`M${sx+26},150Q${sx+40},204 -6,196Q12,190 14,170Q6,186 -20,184Q${sx+48},186 ${sx+26},150Z M18,170Q22,192 44,190Q${fx-6},182 ${fx-4},148Q${fx-14},176 44,180Q26,182 18,170Z`,D+'cc');line(c,`M16,118V318`,D,4);for(const y of[214,246,278])fill(c,`M${-30*b},${y}Q-8,${y+14} 12,${y+4}Q-6,${y+20} ${-30*b},${y}Z M20,${y+4}Q36,${y+12} ${46*b},${y-2}Q36,${y+18} 20,${y+4}Z`,D+'bb');fill(c,`M${sx+30},214L${sx+44},318L${sx+20},330Z`,D+'99');line(c,`M-22,108Q${sx+48},112 ${sx+30},122M34,106Q${fx-20},108 ${fx-10},116`,D,3.4);line(c,`M${-26*b},140Q-10,132 4,138M30,136Q44,132 ${fx-20},140M-20,222Q-8,226 4,224M26,222Q34,224 42,220`,lt(s,.7),4)};
 if(bare||tp==='gi')chest();
 if(fem&&tp!=='kimono'&&tp!=='gi')inT(()=>{fill(c,`M${sx+20},176Q-20,206 14,190Q46,200 ${fx-2},170Q${fx-10},204 44,204Q24,204 16,198Q-6,216 ${sx+40},204Z`,dk(tp==='tank'?tc:tc,.42)+'aa')});
 cel(c,nk,s,14,-12,4);c.save();c.clip(new Path2D(nk));fill(c,'M-60,30H70V58Q40,74 10,82Q-20,78 -60,70Z',dk(s,.5));c.restore();if(!fem)line(c,`M${-N+6},70L4,106M${N-2},72L14,106`,D,3.4);
 if(tp==='tank')inT(()=>{cel(c,`M${sx+34},88L-26,92Q10,164 44,90L${fx-22},86Q${fx-18},140 ${fx+20},176V330H${sx}V190Q${sx+42},150 ${sx+34},88Z`,tc,11,-8,4.4);line(c,'M-26,94Q10,166 44,92',ta,7);line(c,`M${sx+40},190Q-20,214 6,204M${sx+36},236Q-14,262 14,250M${fx-10},196Q46,216 30,210M${fx-6},240Q40,268 22,256`,dk(tc,.5),3.6);if(f.mark){c.save();c.translate(12,250);c.transform(1,-.04,0,1,0,0);txtMark(c,f.mark,ta);c.restore()}});
 if(tp==='jacket')inT(()=>{cel(c,'M-28,92L-6,330H52L46,92Q12,140 -28,92Z',ta,9,-7,4);line(c,'M-4,170Q14,180 34,168M0,214Q18,228 40,214M4,262Q20,274 44,260',dk(ta,.35),3.4);cel(c,`M-24,72L-52,80L${sx+36},110L-40,150L-20,330H${sx-10}V96Z`,mix(tc,'#ffffff',.08),9,-7,4.4);cel(c,`M32,70L58,78L${fx-10},106L46,144L46,330H${fx+30}V90Z`,mix(tc,'#000000',.08),6,-5,4.4);line(c,`M-44,92L-46,146L-24,322M52,92L50,142L52,322`,f.band||ta,4.4);line(c,`M${sx+36},190Q${sx+60},214 -38,210M${sx+34},244Q${sx+66},268 -32,260`,dk(tc,.5),3.4)});
 if(tp==='gi'||tp==='kimono')inT(()=>{if(tp==='kimono')cel(c,'M-34,84L20,190L62,84L46,74Q10,110 -22,74Z','#fff6ea',4,-4,3.4);cel(c,`M52,84L74,92V330H${sx}V260L10,196Z`.replace('L74,92',`L${fx+20},92`),mix(tc,'#000000',.1),6,-5,4.4);cel(c,`M-28,80L${sx},96V330H${fx-6}L22,196Z`,tc,10,-8,4.4);line(c,'M-30,82L24,200L64,300',INK,17);line(c,'M-30,82L24,200L64,300',ta,11);line(c,'M54,86L20,166',INK,15);line(c,'M54,86L20,166',ta,9);line(c,`M${sx+34},170Q${sx+60},196 -14,190M${sx+36},224Q${sx+70},250 4,236`,dk(tc,.5),3.6);if(tp==='kimono'){cel(c,`M${sx},252H${fx+20}V330H${sx}Z`,'#2a1a4a',8,-6,4);line(c,`M${sx},284H${fx+20}`,'#ffd98a',8);for(const[x,y]of[[sx+34,150],[sx+52,206],[-18,232],[fx-14,170]]){c.fillStyle='#ffb7cd';for(let i=0;i<5;i++){c.beginPath();c.ellipse(x+Math.cos(i*1.257)*8,y+Math.sin(i*1.257)*8,6,6,0,0,TAU);c.fill()}c.fillStyle='#ffe07a';c.beginPath();c.arc(x,y,3.6,0,TAU);c.fill()}}});
 if(tp==='suit')inT(()=>{cel(c,`M${sx+30},100L-34,150L-22,330H${sx}Z`,mix(tc,'#000000',.22),6,-5,3.4);cel(c,`M${fx-16},98L46,150L40,330H${fx+20}Z`,mix(tc,'#000000',.3),4,-4,3.4);line(c,`M${sx+30},100L-34,150L-22,330M${fx-16},98L46,150L40,330`,ta,5);line(c,'M14,110V330',dk(tc,.55),3.4);fill(c,'M4,142L14,130L24,142L14,158Z',ta)});
 if(tp==='china')inT(()=>{line(c,`M8,96Q40,112 ${fx-10},158`,INK,15);line(c,`M8,96Q40,112 ${fx-10},158`,ta,9);for(const[x,y]of[[24,110],[46,130]]){line(c,`M${x-9},${y+8}l18,-14`,INK,9);line(c,`M${x-9},${y+8}l18,-14`,'#ffc93c',5)}line(c,`M${sx+30},300Q-30,250 -40,200Q-20,214 -30,240Q-6,236 -10,262Q14,264 4,290`,ta,5);line(c,`M${sx+34},190Q-26,204 -4,200`,dk(tc,.4),3)});
 if(tp==='suit'||tp==='china')cel(c,`M${-N-5},58Q10,84 ${N+6},60L${N+16},92Q10,118 ${-N-14},94Z`,tp==='china'?tc:mix(tc,'#000000',.2),5,-4,4),line(c,`M${-N-4},60Q10,86 ${N+6},62`,ta,4.6);
 if(tp==='coat'){inT(()=>{cel(c,'M-26,90L-8,330H50L46,90Q12,122 -26,90Z',f.inner||dk(tc,.5),8,-6,4);line(c,'M8,116L18,330',dk(f.inner||tc,.6),3);for(const y of[150,200,250])fill(c,`M2,${y}l20,-3l1,9l-20,3Z`,ta)});
  cel(c,`M-26,60L-62,26L${sx+14},62L${sx+30},128L-30,330H8L-22,140Z`,mix(tc,'#ffffff',.12),8,-6,4.6);cel(c,`M34,58L64,24L${fx+4},58L${fx-8},122L60,330H36L44,136Z`,mix(tc,'#000000',.06),6,-5,4.6);line(c,`M-60,32L${sx+22},64L${sx+38},126L-22,322M62,30L${fx-4},62L${fx-16},120L50,322`,ta,5.4)}
 if(f.fur){const fr=(x0,y0,x1,y1,n)=>Array.from({length:n},(_,i)=>{const t=i/(n-1),x=x0+(x1-x0)*t,y=y0+(y1-y0)*t;return[x,y,x-14+Math.sin(i*7)*12,y+34+Math.cos(i*5)*8,26,6]});mass(c,[...fr(-24,64,sx+6,92,6),...fr(sx+6,92,-44,150,4)],f.fur,{dx:4,dy:-5});mass(c,[...fr(34,62,fx,88,5),...fr(fx,88,54,140,3)],f.fur,{dx:4,dy:-5})}
 if(f.scarf){mass(c,[[-34,92,-150,120,30,-26],[-34,96,-138,168,28,-20]],dk(f.scarf,.12));mass(c,['M-36,62Q8,92 48,58L58,92Q12,132 -44,100Z'],f.scarf,{dx:7,dy:-6});line(c,'M-34,80Q8,108 50,76',dk(f.scarf,.5),3.4)}
 if(f.beads)for(let i=0;i<13;i++){const t=i/12,a=Math.PI*(1-t),x=8+Math.cos(a)*44*(1+.12*b),y=92+Math.sin(a)*74;c.fillStyle=INK;c.beginPath();c.arc(x,y,11,0,TAU);c.fill();c.fillStyle=i===6?'#ffd23c':f.beads;c.beginPath();c.arc(x,y,8.6,0,TAU);c.fill();c.fillStyle='#fff9';c.beginPath();c.arc(x+2.6,y-3,2.4,0,TAU);c.fill()}
 if(f.pads)for(const[x,y,w]of[[nX-2,108,1],[fX+4,102,.76]]){c.save();c.translate(x,y);c.scale(w,w);mass(c,['M-44,22C-50,-14 -22,-36 10,-32C36,-28 44,-6 40,18Q0,4 -44,22Z','M-46,40C-50,18 -30,6 0,8C28,8 42,16 42,36Q0,22 -46,40Z'],f.pads,{dx:7,dy:-7});line(c,'M-36,8Q0,-14 32,6','#ffffff88',4);c.restore()}
 head(c,f,0,mood);
 if(arm){if(ps==='guard')armP(nX,nY,nX-6,236,nX+70,196,rN,'fist');else if(ps==='flex')armP(nX,nY,nX-74,150,nX-66,58,rN,'fist');else if(ps==='cross'){armP(fX+4,fY+20,fX+26,226,-34,232,rF,'fist',1);armP(nX,nY,nX-10,232,50,206,rN,'fist')}else if(ps==='palm')armP(nX,nY,nX-8,238,nX+74,150,rN,'palm');else armP(nX,nY,nX-20,232,nX-14,350,rN,'fist')}
 else armP(nX,nY,nX-20,232,nX-14,350,rN,'fist')}
function txtMark(c,t,col){c.font='900 58px "Dela Gothic One",sans-serif';c.textAlign='center';c.fillStyle=col;c.fillText(t,0,0)}
/* 逆光のふち：左は属性の色、右は明るい光。最後に下を暗くする */
function rim(q,a,b,w){const c=q.getContext('2d'),W=q.width,H=q.height;for(const[col,d,al]of[[a,w,.75],[b,-w*.7,.7]]){const t=cv(W,H),x=t.getContext('2d');x.drawImage(q,0,0);x.globalCompositeOperation='destination-out';x.drawImage(q,d,w*.35);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,W,H);c.save();c.globalCompositeOperation='source-atop';c.globalAlpha=al;c.drawImage(t,0,0);c.restore()}c.save();c.globalCompositeOperation='source-atop';const g=c.createLinearGradient(0,H*.45,0,H);g.addColorStop(0,'#1a063000');g.addColorStop(1,'#1a063088');c.fillStyle=g;c.fillRect(0,0,W,H);c.restore();return q}
/* 四角い顔アイコン。dataURLで返す */
const faces={};function face(id){return faces[id]??=(()=>{const f=FIGHTERS[id],[a,b]=EL[f.el],q=cv(180,180),c=q.getContext('2d'),g=c.createLinearGradient(0,0,180,180);g.addColorStop(0,dk(a,.35));g.addColorStop(1,dk(a,.78));c.fillStyle=g;c.fillRect(0,0,180,180);c.globalAlpha=.32;c.fillStyle=b;c.beginPath();c.moveTo(110,0);c.lineTo(180,0);c.lineTo(70,180);c.lineTo(0,180);c.fill();c.globalAlpha=1;c.translate(88,98);c.scale(1.16,1.16);bust(c,f,'',0);return q.toDataURL('image/webp',.9)})()}
/* 全身絵のかわりの大きな胸像 */
const busts={};function bustImg(id,mood='rage'){const k=id+mood;return busts[k]??=(()=>{const q=cv(720,740),c=q.getContext('2d'),f=FIGHTERS[id];c.translate(352,238);c.scale(1.6,1.6);bust(c,f,mood);return rim(q,EL[f.el][0],lt(EL[f.el][1],.3),7)})()}

/* ===== ドット絵の体 ===== 角度は真下0度・前がプラス。a=腕[肩,ひじ] l=脚[もも,ひざ] N=手前 F=奥
 tw=肩のひねり dx=踏みこみ sw=髪や布のなびき fl=横幅（回転技で1→-1） op=1で手を開く */
const P=(lean,aN,aF,lN,lF,o={})=>({lean,aN,aF,lN,lF,up:0,rot:0,hd:0,tw:0,dx:0,sw:0,fl:1,op:0,...o});
const POSE={
 a:P(10,[18,98],[48,84],[-24,24],[34,34]),b:P(13,[12,104],[42,90],[-28,32],[38,44],{sw:4}),
 bx1:P(14,[34,122],[62,104],[-20,26],[30,30]),bx2:P(17,[28,126],[56,108],[-24,34],[34,40],{tw:3,sw:3}),wr1:P(22,[52,48],[84,34],[-34,34],[46,60],{op:1}),wr2:P(26,[46,54],[78,40],[-36,40],[48,68],{op:1,sw:3}),co1:P(-3,[-16,34],[14,20],[-14,8],[18,10],{sw:-2}),co2:P(-1,[-14,36],[16,22],[-15,11],[19,14],{sw:4}),nj1:P(22,[-34,96],[72,70],[-36,40],[50,64],{op:1,sw:-4}),nj2:P(25,[-38,100],[68,74],[-38,46],[52,72],{op:1,sw:6}),dn1:P(-4,[-46,70],[84,40],[-10,14],[40,66],{hd:4,op:1,sw:-5}),dn2:P(0,[-40,78],[78,48],[-12,18],[42,72],{hd:-2,op:1,sw:6}),el1:P(4,[30,86],[36,74],[-10,10],[14,14],{op:1,sw:-2}),el2:P(6,[26,90],[32,78],[-12,14],[16,20],{op:1,sw:4}),
 r1:P(32,[-62,70],[52,86],[62,70],[-46,30],{up:3,sw:22,tw:-5}),r2:P(30,[-20,80],[10,84],[24,100],[-6,20],{up:0,sw:26}),r3:P(32,[50,86],[-62,70],[-46,30],[62,70],{up:3,sw:22,tw:6}),r4:P(30,[10,84],[-20,80],[-6,20],[24,100],{up:0,sw:26}),
 /* 技：0=振りかぶり 1=当たり 2=振りぬき */
 jab0:P(4,[24,120],[20,130],[-22,30],[28,36],{tw:5,dx:-3,sw:-5}),jab1:P(17,[14,124],[86,2],[-36,18],[42,48],{tw:-9,dx:10,hd:-6,sw:10}),jab2:P(14,[16,122],[78,14],[-32,24],[38,46],{tw:-6,dx:8}),
 st0:P(-10,[-68,112],[66,66],[-14,40],[20,34],{tw:-11,dx:-7,hd:8,sw:-14}),st1:P(28,[86,2],[-16,124],[-54,4],[48,62],{tw:14,dx:20,hd:-18,sw:20}),st2:P(30,[74,10],[-10,122],[-52,8],[48,66],{tw:15,dx:21,hd:-18,sw:8}),
 hk0:P(-12,[-84,66],[56,92],[-20,34],[28,36],{tw:-14,dx:-5,sw:-16}),hk1:P(18,[92,58],[-10,124],[-46,16],[42,54],{tw:16,dx:14,hd:-8,sw:22}),hk2:P(24,[108,84],[-20,118],[-48,14],[44,58],{tw:18,dx:15,hd:-14,sw:14}),
 up0:P(40,[-34,56],[40,96],[2,92],[70,104],{tw:-8,dx:4,hd:-14,sw:-8}),up1:P(-8,[146,20],[-34,60],[-40,24],[62,96],{up:18,tw:12,dx:16,hd:-14,sw:-18}),up2:P(-16,[176,4],[-46,46],[-26,30],[52,100],{up:38,tw:12,dx:18,hd:-18,sw:-24}),
 lr0:P(-16,[-112,14],[50,70],[-10,40],[24,30],{tw:-16,dx:-9,sw:-18}),lr1:P(16,[92,4],[-64,30],[-50,8],[50,54],{tw:18,dx:28,hd:-4,sw:26,op:1}),lr2:P(28,[122,26],[-70,40],[-54,8],[54,62],{tw:20,dx:32,hd:-10,sw:16,op:1}),
 hm0:P(-22,[198,-34],[182,-26],[-18,20],[24,36],{up:16,hd:14,dx:-2,sw:-20}),hm1:P(44,[66,6],[72,4],[-42,32],[56,84],{dx:20,hd:-24,sw:24}),hm2:P(52,[44,10],[50,8],[-42,36],[56,92],{dx:20,hd:-28,sw:8}),
 tk0:P(-14,[-40,100],[40,100],[-6,50],[36,60],{tw:-8,dx:-10,sw:-12}),tk1:P(50,[36,112],[-34,60],[-66,6],[56,72],{tw:18,dx:36,hd:-34,sw:30}),tk2:P(46,[36,112],[-30,64],[-62,10],[54,74],{tw:16,dx:38,hd:-30,sw:14}),
 lk0:P(2,[20,104],[46,84],[-44,64],[8,18],{tw:-5,dx:-3,sw:-6}),lk1:P(-16,[-34,60],[56,84],[50,2],[-10,20],{tw:8,dx:10,hd:8,sw:14}),lk2:P(-14,[-30,64],[54,84],[62,20],[-10,20],{tw:8,dx:10,hd:8}),
 rk0:P(8,[14,100],[48,80],[-64,84],[6,18],{tw:-10,dx:-4,sw:-14}),rk1:P(-36,[-60,30],[64,60],[104,2],[-12,10],{tw:12,dx:14,hd:26,sw:24}),rk2:P(-30,[-50,40],[60,66],[122,24],[-12,12],{tw:14,dx:14,hd:22,sw:12}),
 sp0:P(12,[-30,100],[30,110],[-20,36],[26,40],{tw:12,dx:0,sw:-10}),spm:P(6,[-40,90],[30,100],[20,80],[-8,16],{fl:-.45,dx:8,up:5,sw:26}),sp1:P(-38,[-74,20],[70,44],[-16,10],[108,0],{dx:18,hd:28,sw:30,up:5}),sp2:P(-26,[-60,40],[60,60],[-14,14],[84,40],{dx:18,hd:18,sw:14}),
 ax0:P(-30,[-50,40],[60,50],[152,2],[-10,8],{up:6,dx:6,hd:22,sw:-16}),ax1:P(16,[-40,60],[40,70],[58,0],[-14,34],{dx:18,hd:-10,sw:-26}),ax2:P(22,[-34,66],[36,76],[40,8],[-18,44],{dx:18,hd:-14,sw:-8}),
 kn0:P(20,[60,60],[80,50],[-40,60],[30,50],{dx:-2,sw:-10}),kn1:P(-14,[24,60],[40,60],[88,128],[-24,14],{up:26,dx:22,hd:6,sw:-22}),kn2:P(-10,[30,60],[46,60],[78,124],[-28,24],{up:22,dx:26,sw:-14}),
 fk0:P(26,[-40,80],[50,80],[20,100],[50,90],{up:8,dx:-6,sw:-10}),fk1:P(-34,[-54,40],[50,70],[90,0],[62,128],{up:34,dx:32,hd:26,sw:28}),fk2:P(-30,[-46,50],[46,74],[86,8],[58,124],{up:24,dx:38,hd:24,sw:18}),
 pm0:P(-10,[-44,128],[-10,120],[-18,34],[24,32],{tw:-9,dx:-6,sw:-10,op:1}),pm1:P(20,[86,2],[60,70],[-48,8],[46,58],{tw:12,dx:16,hd:-12,sw:18,op:1}),pm2:P(22,[80,6],[64,64],[-48,10],[46,60],{tw:12,dx:17,hd:-12,sw:8,op:1}),
 sl0:P(-14,[158,34],[30,80],[-14,26],[22,30],{tw:-10,dx:-4,hd:10,sw:-14,op:1}),sl1:P(26,[62,2],[-40,60],[-48,10],[48,60],{tw:16,dx:18,hd:-14,sw:26,op:1}),sl2:P(36,[4,4],[-52,50],[-50,12],[50,68],{tw:18,dx:20,hd:-20,sw:14,op:1}),
 bk0:P(16,[-10,40],[16,140],[-26,30],[32,40],{tw:14,dx:-2,sw:12,op:1}),bk1:P(0,[-54,40],[92,0],[-38,18],[40,46],{tw:-14,dx:14,hd:4,sw:-24,op:1}),bk2:P(-6,[-60,36],[122,4],[-36,20],[38,46],{tw:-16,dx:14,hd:8,sw:-14,op:1}),
 rs0:P(38,[2,10],[24,80],[-10,70],[62,92],{tw:8,dx:2,sw:-6,op:1}),rs1:P(-4,[112,2],[-44,50],[-40,20],[46,60],{up:6,tw:12,dx:18,hd:-8,sw:-22,op:1}),rs2:P(-16,[168,2],[-50,46],[-34,22],[42,56],{up:12,tw:12,dx:19,hd:-14,sw:-28,op:1}),
 c0:P(-10,[-50,112],[-38,122],[-28,30],[32,40],{tw:-10,hd:4,sw:-12,op:1}),c1:P(20,[84,4],[92,2],[-44,12],[46,56],{tw:4,dx:10,hd:-10,sw:26,op:1}),c2:P(18,[82,8],[90,6],[-44,14],[46,58],{dx:10,hd:-10,sw:18,op:1}),
 ra0:P(22,[20,60],[34,60],[-20,50],[36,64],{sw:-8,op:1}),ra1:P(-12,[158,10],[142,14],[-26,20],[30,30],{hd:-16,sw:26,up:4,op:1}),
 pw0:P(6,[-40,84],[38,84],[-34,40],[40,48],{sw:-6}),pw1:P(-8,[-56,66],[56,60],[-36,40],[42,48],{hd:-16,sw:22}),
 hurt:P(-28,[34,40],[66,30],[-10,34],[36,22],{hd:-30,dx:-6,sw:20}),gut:P(40,[50,70],[64,60],[-16,50],[30,60],{hd:20,dx:-8,sw:-16}),
 air:P(-44,[74,20],[96,14],[40,50],[70,30],{rot:-34,up:6,sw:24}),d1:P(-50,[84,20],[104,20],[30,40],[60,30],{up:24,rot:-46,sw:26}),d2:P(-4,[30,10],[66,10],[4,6],[14,24],{rot:-86,down:1}),
 w0:P(0,[30,60],[-20,50],[-10,8],[12,8]),w1:P(-6,[172,-8],[-30,80],[-14,6],[16,8],{hd:-10,sw:16}),wc:P(-4,[34,112],[40,104],[-12,6],[14,8],{hd:-6,sw:14}),wf:P(-8,[96,104],[104,-10],[-14,8],[16,10],{hd:-8,sw:8}),wd:P(-10,[150,30],[-60,40],[-6,10],[34,76],{hd:6,op:1,sw:22}),
 back:P(-16,[30,80],[64,60],[44,70],[-14,24],{up:16,sw:-24})};
/* [ポーズ,そこまでの時間] を並べた動き。atは当たる瞬間 */
const M=(at,...k)=>({at,k});
const MV={jab:M(90,'jab0',50,'jab1',40,'jab1',50,'jab2',60),straight:M(140,'st0',90,'st1',50,'st1',60,'st2',90),hook:M(140,'hk0',90,'hk1',50,'hk1',30,'hk2',90),upper:M(150,'up0',100,'up1',50,'up2',60,'up2',110),lariat:M(170,'lr0',120,'lr1',50,'lr1',40,'lr2',110),hammer:M(200,'hm0',150,'hm1',50,'hm2',40,'hm2',120),tackle:M(170,'tk0',110,'tk1',60,'tk1',70,'tk2',80),low:M(120,'lk0',70,'lk1',50,'lk1',40,'lk2',70),round:M(150,'rk0',100,'rk1',50,'rk1',50,'rk2',90),spin:M(180,'sp0',70,'spm',60,'sp1',50,'sp1',50,'sp2',90),axe:M(190,'ax0',130,'ax1',60,'ax2',40,'ax2',90),knee:M(140,'kn0',80,'kn1',60,'kn1',60,'kn2',80),fly:M(160,'fk0',100,'fk1',60,'fk1',70,'fk2',90),palm:M(130,'pm0',80,'pm1',50,'pm1',60,'pm2',80),slash:M(130,'sl0',80,'sl1',50,'sl2',40,'sl2',80),back:M(120,'bk0',70,'bk1',50,'bk2',40,'bk2',80),rise:M(140,'rs0',90,'rs1',50,'rs2',50,'rs2',100)};
const LIMB={jab:'aF',back:'aF',spin:'lF',low:'lN',round:'lN',axe:'lN',knee:'lN',fly:'lN'};
/* キャラごとの連続技 */
const SET={karate:['jab','straight','round','upper'],boxer:['jab','straight','hook','upper'],kicker:['low','round','spin','fly'],wrestler:['lariat','tackle','hammer','hammer'],dancer:['palm','back','spin','rise'],reaper:['slash','back','rise','slash'],mystic:['palm','slash','spin','rise'],ninja:['jab','slash','knee','axe'],brawl:['hook','low','tackle','upper']};
const ANIM={};{const T=(n,loop,...k)=>{const p=[],d=[];for(let i=0;i<k.length;i+=2){p.push(k[i]);d.push(k[i+1])}const ms=d.reduce((a,b)=>a+b,0);ANIM[n]={k:p,d,ms,n:Math.max(2,Math.round(ms/(loop?90:42))),loop}};
 for(const[n,a,b,t]of[['idle','a','b',900],['idle_box','bx1','bx2',560],['idle_wres','wr1','wr2',1100],['idle_cool','co1','co2',1500],['idle_nin','nj1','nj2',820],['idle_dance','dn1','dn2',1050],['idle_ele','el1','el2',1300]]){T(n,1,b,t/2,a,t/2);ANIM[n].n=6}
 T('run',1,'r1',80,'r2',70,'r3',80,'r4',70);ANIM.run.n=8;for(const k in MV)T(k,0,...MV[k].k);T('cast',0,'c0',130,'c1',60,'c2',230);T('raise',0,'ra0',120,'ra1',80,'ra1',300);T('power',1,'pw1',220,'pw0',200);T('hurt',0,'hurt',50,'hurt',120,'a',150);T('gut',0,'gut',50,'gut',120,'a',150);T('air',1,'air',160,'d1',160);T('down',0,'hurt',60,'d1',160,'d2',160,'d2',240);T('rise2',0,'d2',40,'up0',170,'a',150);T('win',0,'w0',160,'w1',160,'w1',300);T('win_c',0,'w0',160,'wc',200,'wc',300);T('win_f',0,'w0',160,'wf',200,'wf',300);T('win_d',0,'sp0',90,'spm',90,'wd',160,'wd',300);T('hop',0,'back',120,'back',80)}
const RES=1.8,SW=290,SH=236,GX=128,GY=196,sprites=new Map();
const NK=['lean','up','rot','hd','tw','dx','sw','fl','op'],LK=['aN','aF','lN','lF'];
function poseAt(A,t){const n=A.k.length;t=A.loop?t%A.ms:Math.min(t,A.ms);let i=0;while(i<n-1&&t>=A.d[i]){t-=A.d[i];i++}const u=Math.min(1,t/A.d[i]),b=POSE[A.k[i]],a=i?POSE[A.k[i-1]]:A.loop?POSE[A.k[n-1]]:A===ANIM.rise2||A===ANIM.air?b:POSE.a,e=A.loop?u*u*(3-2*u):1-(1-u)**2.4,m=(p,q)=>p+(q-p)*e,r={};for(const k of NK)r[k]=m(a[k],b[k]);for(const k of LK)r[k]=[m(a[k][0],b[k][0]),m(a[k][1],b[k][1])];r.down=b.down&&e>.6;return r}
/* 骨組み：関節の場所を出す。絵と技の軌跡の両方で使う */
function bones(f,p){const s=Math.PI/180,b=f.bulk,fem=f.sex==='f',T=27,K=27,foot=l=>Math.cos(l[0]*s)*T+Math.cos((l[0]-l[1])*s)*K,hy=-Math.max(foot(p.lN),foot(p.lF))-4-p.up,tl=34,sx=Math.sin(p.lean*s)*tl,sy=hy-Math.cos(p.lean*s)*tl,hw=3.6*b,sw=7.6*b*(fem?.86:1);
 const L=(x,y,a1,a2,l1,l2)=>{const mx=x+Math.sin(a1*s)*l1,my=y+Math.cos(a1*s)*l1;return{x,y,mx,my,ex:mx+Math.sin(a2*s)*l2,ey:my+Math.cos(a2*s)*l2,a1,a2}},A=(a,x)=>L(x,sy+4,a[0]+p.lean*.4,a[0]+a[1]+p.lean*.4,19,18);
 return{hy,sx,sy,hw,aN:A(p.aN,sx-sw+p.tw*.8),aF:A(p.aF,sx+sw-p.tw*.7),lN:L(-hw+p.tw*.12,hy,p.lN[0],p.lN[0]-p.lN[1],T,K),lF:L(hw-p.tw*.12,hy,p.lF[0],p.lF[0]-p.lF[1],T,K)}}
const b2h=b=>1+(b-1)*.34,bodySc=f=>.95*(f.sex==='f'?.96:b2h(f.bulk));
/* 技の先端（こぶし・足）の場所。立ち位置からの距離 */
function tipAt(id,an,t,key){const f=FIGHTERS[id],p=poseAt(ANIM[an],t),q=bones(f,p)[key],k=key[0]==='l'?7:5,s=bodySc(f),a=q.a2*Math.PI/180;return[((q.ex+Math.sin(a)*k)*p.fl+p.dx)*s,(q.ey+Math.cos(a)*k)*s]}
/* 継ぎ目のない手足 */
function limb2(c,L,r1,r2,r3,col,col2,m1,m2){const a=muscle(L.x,L.y,r1,L.mx,L.my,r2,m1),b=muscle(L.mx,L.my,r2*.98,L.ex,L.ey,r3,m2,.24),A=new Path2D(a),B=new Path2D(b);c.strokeStyle=INK;c.lineWidth=2.6;c.lineJoin='round';c.stroke(A);c.stroke(B);
 for(const[p,k]of[[B,col2],[A,col]]){c.save();c.clip(p);c.fillStyle=dk(k,.44);c.fill(p);c.translate(2.3,-1.5);c.fillStyle=k;c.fill(p);c.translate(2.6,-1.4);c.fillStyle=lt(k,.26);c.fill(p);c.restore()}
 if(col!==col2){c.save();c.clip(B);c.strokeStyle=INK;c.lineWidth=2;c.stroke(A);c.restore()}}
function puppet(c,f,p,mood){const s=Math.PI/180,b=f.bulk,s0=f.skin,[tp,tc,ta]=f.top,fem=f.sex==='f',bare=tp==='bare'||tp==='tank',B=bones(f,p),{hy,sx,sy}=B,sway=p.sw;
 c.save();c.translate(p.dx,0);if(p.fl!==1)c.scale(Math.abs(p.fl)<.5?(p.fl<0?-.5:.5):p.fl,1);if(p.rot){c.translate(0,p.down?-7*b:-36-p.up);c.rotate(p.rot*s);c.translate(0,p.down?54:36+p.up)}
 const arm=fem?.72:1,lm=fem?.82:1,wide=f.wide,boots=f.boots||dk(f.pants,.5);
 const leg=(L,far)=>{const d=k=>far?dk(k,.28):k,col=d(f.pants),w=b**.7*lm;limb2(c,{...L,ex:L.mx+(L.ex-L.mx)*.74,ey:L.my+(L.ey-L.my)*.74},8.2*w,(wide?7.4:6)*w,(wide?6.6:4.2)*w,col,f.sock?d(f.sock):col,wide?1.6:2.2,wide?2:2.6);
  const ux=(L.ex-L.mx)/27,uy=(L.ey-L.my)/27;line(c,`M${L.mx-4.4*w},${L.my+1}q4,3.4 8.4,0M${(L.x+L.mx)/2-4},${(L.y+L.my)/2+2}q5,2 8,-3${wide?`M${L.mx+ux*15-5},${L.my+uy*15}q5,3 10,-1`:''}`,dk(col,.55),1.1);
  c.save();c.translate(L.ex,L.ey);c.save();c.rotate(-L.a2*s);const bh=f.tall?-19:-9;cel(c,`M${-5.4*w-.6},${bh}L${5.4*w+.6},${bh}L5.4,1L-5.4,1Z`,d(boots),1.4,-1,1.2);line(c,`M${-5.2*w-.4},${bh+1}H${5.2*w+.4}`,d(lt(ta,.1)),2);c.restore();c.rotate(clamp(-L.a2*s*.55,-1.3,.7));cel(c,'M-6,-4.4L4,-5.4Q15.5,-2 16,3.6L-7,3.6Z',d(boots),1.4,-1.2,1.2);line(c,'M-6.4,3.2H15.4',mix(boots,'#ffffff',.42),1.5);c.restore()};
 const armD=(L,far)=>{const d=k=>far?dk(k,.28):k,up=bare||f.sleeveless?s0:tc,lo=bare||tp==='gi'||f.roll||f.sleeveless?s0:tc,q=b*arm;limb2(c,L,6.7*q,4.7*q,3.3*q,d(up),d(lo),2.2*q,2.2*q);
  if(up===s0&&!fem)line(c,`M${(L.x+L.mx)/2-3},${(L.y+L.my)/2+3}q4,1.4 6.6,-3`,dk(s0,.55),1.2);else if(up!==s0)line(c,`M${L.mx-3.6},${L.my-1.6}q3.6,2.4 6.6,-1`,dk(tc,.55),1.1);
  if(f.tattoo&&!far)line(c,`M${L.x-3},${L.y+4}l2.4,2l2.4,-2l2.4,2`,f.tattoo,1.5);
  if(f.pads)cel(c,`M${L.x-8.6*q},${L.y+3}Q${L.x-7*q},${L.y-9.4*q} ${L.x+2},${L.y-8.6*q}Q${L.x+9.4*q},${L.y-7*q} ${L.x+8.4*q},${L.y+3}Q${L.x},${L.y-2} ${L.x-8.6*q},${L.y+3}Z`,d(f.pads),2,-1.6,1.2);
  c.save();c.translate(L.ex,L.ey);c.rotate(Math.PI/2-L.a2*s);const g=(f.glove?1.42:1.06)*b**.5*(fem?.82:1);c.scale(g,g);cel(c,'M-8,-3.7H-1V3.7H-8Z',d(f.glove?lt(f.glove,.5):f.wrist||ta),.8,-.8,1.2);const h=d(f.glove||s0);
  if(p.op>.5&&!f.glove){cel(c,'M-1.4,-4Q3,-5.4 5.4,-4.4L11.4,-3.8Q12.6,-2.6 11.2,-2L12.2,-.6Q12.8,.6 11.4,1L10.6,2.4Q10,3.6 6,3.6Q2,5.2 -1.4,4ZM1,-4L3.4,-8.4L6,-7.4L4.6,-3.6Z',h,1.2,-1,1.1);line(c,'M6,-2.2L11,-2.1M6,.8L11.2,.8',dk(h,.55),.8)}else{cel(c,'M-1.4,-4.8Q4,-6.6 7.2,-3.8Q8.8,.4 6.6,4.2Q2,5.8 -1.4,4.4Z',h,1.6,-1.1,1.2);line(c,'M3.2,-4.4L4,-1M4,-.4H7.2M3.4,2.2H6.6',dk(h,.6),1)}c.restore()};
 const hs=fem?.252:.248,hx=sx+Math.sin((p.lean*.5+p.hd)*s)*13+1.6+p.tw*.05,hyy=sy-Math.cos(p.lean*.4*s)*14;
 const inHead=(fn,sws=0)=>{c.save();c.translate(hx,hyy);c.rotate((p.lean*.35+p.hd*.6)*s);c.scale(hs,hs);if(sws){c.translate(-20,-30);c.rotate(sws*s);c.transform(1,0,-sway*.006,1,0,0);c.translate(20,30)}fn();c.restore()};
 inHead(()=>hairBack(c,f),sway*.9+.01);
 if(f.scarf){const w=sway*.5;cel(c,`M${sx},${sy-3}Q${sx-22},${sy-10-w*.4} ${sx-48-Math.abs(w)*.4},${sy+6-w*1.3}Q${sx-30},${sy+7-w*.6} ${sx-44},${sy+20-w}Q${sx-16},${sy+12} ${sx},${sy+6}Z`,f.scarf,1.6,-1,1.3)}
 const tail=(w1,w2,len,col)=>{const w=sway*.9,x0=-9*b;cel(c,`M${sx-w1},${sy+10}Q${x0-6-w*.3},${hy} ${x0-12-w},${hy+len-Math.abs(w)*.4}L${x0-4-w*.8},${hy+len-8}L${x0+2-w*.7},${hy+len+3}L${x0+9-w*.4},${hy+len-7}L${w2},${hy+8}L${sx+w1*.6},${sy+10}Z`,col,2.4,-1.6,1.3)};
 armD(B.aF,1);if(tp==='coat')tail(9*b,8,38,dk(tc,.2));leg(B.lF,1);leg(B.lN,0);
 if(f.skirt){const n=B.lN,q=B.lF,k=f.skirt,l=Math.min(n.mx,q.mx),r=Math.max(n.mx,q.mx),ln=n.mx<q.mx?n:q,rn=n.mx<q.mx?q:n,yL=hy+(ln.my-hy)*k,yR=hy+(rn.my-hy)*k,w=sway*.35,col=f.skc||tc;cel(c,`M${-8*b},${hy-3}Q${l*k-9},${hy+8} ${l*k-10-w},${yL+7}Q${(l+r)/2*k-4-w},${Math.max(yL,yR)+13} ${r*k+9-w*.4},${yR+6}Q${r*k+7},${hy+8} ${8*b},${hy-3}Z`,col,2.4,-1.6,1.3);line(c,`M${l*k*.5-2},${hy+7}L${l*k-3-w},${yL+6}M${(l+r)*.25*k+1},${hy+7}L${(l+r)/2*k-w},${Math.max(yL,yR)+8}`,dk(col,.45),1.1);line(c,`M${l*k-9-w},${yL+6}Q${(l+r)/2*k-4-w},${Math.max(yL,yR)+12} ${r*k+8-w*.4},${yR+5}`,ta,1.8)}
 const w1=(fem?9:13.4)*b,w2=(fem?6:8)*b,my=(sy+hy)/2,mx=sx*.5,tx=p.tw*.22;
 const bodyP=new Path2D(`M${sx-w1},${sy+4}Q${sx-w1*.4},${sy-4} ${sx+1},${sy-5}Q${sx+w1*.5},${sy-4} ${sx+w1},${sy+4}Q${mx+w1*1.02+(fem?1.5:0)},${my-3} ${mx+w2*.95},${my+4}L${w2+(fem?2.6:1.4)},${hy+3}L${-w2-(fem?2.6:1.4)},${hy+3}L${mx-w2*.95},${my+4}Q${mx-w1*.95},${my-2} ${sx-w1},${sy+4}Z`);
 cel(c,bodyP,bare||tp==='gi'?s0:tc,3.6,-2,1.4);c.save();c.clip(bodyP);c.translate(tx,0);
 if(tp==='bare'||tp==='gi'&&!fem){const D=dk(s0,.45);fill(c,`M${sx-w1*.8},${sy+9}Q${sx-w1*.4},${sy+17} ${sx+1},${sy+12}Q${sx-w1*.4},${sy+14} ${sx-w1*.8},${sy+9}ZM${sx+2},${sy+12}Q${sx+w1*.5},${sy+17} ${sx+w1*.85},${sy+8}Q${sx+w1*.5},${sy+13} ${sx+2},${sy+12}Z`,D);line(c,`M${sx+1},${sy+2}L${mx+1.4},${my}L1,${hy}M${mx-w2*.6},${my+3}q4,2 ${w2*1.3},0M${mx*.6-w2*.6},${my+9}q4,2 ${w2*1.2},0`,D,1.3);line(c,`M${sx+w1*.24},${sy+4}q5,0 6,5M${sx-w1*.5},${sy+4}q4,-1 6,1`,lt(s0,.75),1.6)}
 if(tp==='tank')cel(c,`M${sx-w1*.62},${sy-4}L${sx-w1*.2},${sy+8}L${sx+w1*.5},${sy+8}L${sx+w1*.72},${sy-4}L${mx+w1*1.1},${my-3}L${w2+4},${hy+6}L${-w2-4},${hy+6}L${mx-w1*.95},${my-3}Z`,tc,2.8,-1.8,1.2),line(c,`M${sx-w1*.2},${sy+8}H${sx+w1*.5}`,ta,1.7);
 if(tp==='jacket'||tp==='coat'){fill(c,`M${sx+1},${sy-5}L${sx+w1*.78},${sy-3}L${mx+w2*.9},${my+4}L${w2*.9},${hy+4}L${w2*.05},${hy+4}L${mx+w2*.1},${my}Z`,tp==='coat'?f.inner||dk(tc,.55):ta);line(c,`M${sx+1},${sy-4}L${mx+w2*.1},${my}L${w2*.05},${hy+4}M${sx+w1*.8},${sy-2}L${mx+w2*.92},${my+4}L${w2*.92},${hy+4}`,tp==='coat'?ta:f.band||lt(tc,.4),1.7);if(tp==='jacket')line(c,`M${mx+w2*.35},${my+3}q3,2 6,0M${mx+w2*.35},${my+8}q3,1 5,-1`,dk(ta,.4),1.1)}
 if(tp==='gi'||tp==='kimono'){fill(c,`M${sx-w1-3},${sy-6}L${sx-1},${sy-6}L${mx+w2*.7},${my+4}L${w2*.6},${hy+5}L${-w2-5},${hy+5}Z`,tc);fill(c,`M${sx+w1+3},${sy-6}L${sx+w1*.6},${sy-6}L${mx+w2*.4},${my+4}L${w2*.3},${hy+5}L${w2+5},${hy+5}Z`,dk(tc,.22));line(c,`M${sx-3},${sy-5}L${mx+w2*.75},${my+5}L${w2*.7},${hy}M${sx+w1*.72},${sy-4}L${mx+1},${my+6}`,ta,2.8)}
 if(tp==='suit')line(c,`M${sx-w1*.5},${sy}L${mx-w2*.3},${my}L${-w2*.2},${hy+3}M${sx+w1*.75},${sy}L${mx+w2*.75},${my}L${w2*.7},${hy+3}`,ta,1.8);
 if(tp==='china')line(c,`M${sx+2},${sy-3}Q${sx+w1*.7},${sy+3} ${sx+w1*.8},${sy+10}`,ta,2.4),line(c,`M${sx+3},${sy+1}l3,-2M${sx+7},${sy+5}l3,-2`,'#ffc93c',1.8);
 if(!bare)line(c,`M${mx-w2*.8},${my+6}q4,2 7,-2M${-w2*.8},${hy-5}q4,2 8,-1M${sx-w1*.6},${sy+13}q3,3 7,2`,dk(tc,.55),1.1);c.restore();c.strokeStyle=INK;c.lineWidth=1.4;c.stroke(bodyP);
 if(f.fur)mass(c,Array.from({length:7},(_,i)=>{const t=i/6,x=sx-w1*.9+w1*1.8*t,y=sy-1-Math.sin(t*Math.PI)*3;return[x,y,x-3+t*4,y+9+(i%2)*2,8,1]}),f.fur,{dx:1.2,dy:-1.2,lw:1.2,in:.8});
 if(f.beads)for(let i=0;i<8;i++){const a=Math.PI*(1-i/7),x=sx+1.5+Math.cos(a)*9,y=sy+Math.sin(a)*14;c.fillStyle=INK;c.beginPath();c.arc(x,y,2.7,0,TAU);c.fill();c.fillStyle=i===4?'#ffd23c':f.beads;c.beginPath();c.arc(x,y,1.9,0,TAU);c.fill()}
 const bc=f.belt||f.band||(tp==='bare'?ta:dk(f.pants,.55)),bt=sway*.25,obi=tp==='kimono'?7:4;line(c,`M${-w2-.6},${hy+1.4}L${w2+.6},${hy+1.4}`,INK,obi+2.4);line(c,`M${-w2-.6},${hy+1.4}L${w2+.6},${hy+1.4}`,bc,obi);if(tp==='gi'||tp==='bare'||f.band||tp==='kimono')cel(c,`M${w2*.3},${hy+1}l${-1-bt},16l4.6,1l${1+bt*.6},-14l${5-bt},12l4,-3l${-7+bt},-12Z`,bc,1,-.8,1.1);else cel(c,`M${w2*.3-1},${hy-2}h7v7h-7Z`,'#ffd98a',1,-1,1);
 cel(c,muscle(sx+1.4,sy+1,4.8*b**.6*(fem?.7:1),hx-1,sy-6,4.4*b**.6*(fem?.7:1),0),dk(s0,.28),2,-1,1.2);
 if(tp==='coat')cel(c,`M${sx-w1*.75},${sy+3}L${sx-w1*.95},${sy-10}L${sx-2},${sy-2}ZM${sx+w1*.5},${sy-3}L${sx+w1*1.02},${sy-9}L${sx+w1*.86},${sy+4}Z`,mix(tc,'#ffffff',.14),1.6,-1.2,1.2);
 if(tp==='china'||tp==='suit')cel(c,`M${sx-4.4},${sy-6}Q${sx+2},${sy-3} ${sx+7.6},${sy-6}L${sx+8.6},${sy}Q${sx+2},${sy+4} ${sx-6},${sy}Z`,tc,1.2,-1,1.1);
 if(f.scarf)cel(c,`M${sx-9},${sy-6}Q${sx+2},${sy+1} ${sx+12},${sy-6}L${sx+12},${sy+2}Q${sx+2},${sy+9} ${sx-10},${sy+3}Z`,f.scarf,1.8,-1.2,1.3);
 inHead(()=>head(c,f,0,mood,1));
 armD(B.aN,0);c.restore()}
/* 1コマずつドット絵にして、使い回す。余白を切り落とし、古いものから捨てる */
const YELL=new Set([...Object.keys(MV),'cast','raise','power']);
function sprite(id,an,i,tint){const k=id+an+i+(tint||'');let r=sprites.get(k);if(r){sprites.delete(k);sprites.set(k,r);return r}
 if(tint){const o=sprite(id,an,i),q=cv(o.q.width,o.q.height),c=q.getContext('2d');c.drawImage(o.q,0,0);c.globalCompositeOperation='source-in';c.fillStyle=tint;c.fillRect(0,0,q.width,q.height);r={...o,q}}
 else{const f=FIGHTERS[id],A=ANIM[an],q=cv(SW*RES,SH*RES),c=q.getContext('2d',{willReadFrequently:true}),sc=RES*bodySc(f);c.translate(GX*RES,GY*RES);c.scale(sc,sc);puppet(c,f,poseAt(A,A.loop?A.ms*i/A.n:A.ms*(i+.6)/A.n),an==='hurt'||an==='gut'||an==='down'||an==='air'?'hurt':YELL.has(an)?'yell':an.startsWith('win')?'smile':'');c.setTransform(1,0,0,1,0,0);rim(q,EL[f.el][0],'#fff0c8',2.2);
  const w=q.width,h=q.height,d=c.getImageData(0,0,w,h),z=d.data;let x0=w,y0=h,x1=0,y1=0;for(let y=0,j=0;y<h;y++)for(let x=0;x<w;x++,j+=4){if(z[j+3]>110){z[j+3]=255;for(let m=0;m<3;m++)z[j+m]=Math.min(255,Math.round(z[j+m]/12)*12);if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}else z[j+3]=0}
  const o=cv(x1-x0+1,y1-y0+1);o.getContext('2d').putImageData(d,-x0,-y0);r={q:o,x:x0/RES-GX,y:y0/RES-GY,w:o.width/RES,h:o.height/RES};q.width=q.height=0}
 sprites.set(k,r);if(sprites.size>420){const[k0,v]=sprites.entries().next().value;v.q.width=0;sprites.delete(k0)}return r}
const animOf=(id,an)=>an==='idle'&&FIGHTERS[id].st?'idle_'+FIGHTERS[id].st:an==='win'&&FIGHTERS[id].win?'win_'+FIGHTERS[id].win:an;
function drawFighter(c,id,an,t,x,y,sc=1,dir=1,tint=''){an=animOf(id,an);const A=ANIM[an],n=A.n,i=A.loop?Math.floor(t/A.ms*n)%n:Math.min(n-1,Math.max(0,Math.floor(t/A.ms*n))),r=sprite(id,an,i,tint);c.save();c.translate(x,y);c.scale(dir*sc,sc);c.imageSmoothingEnabled=false;c.drawImage(r.q,r.x,r.y,r.w,r.h);c.restore()}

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
