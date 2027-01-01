/* paint.js 顔や額ぶちの絵など、平らな絵を1枚にまとめて描く（すべてこのゲームのためのオリジナル） */
'use strict';
const F_={};/* 名前→番号 */
function paintAtlas(){const S=256,c=document.createElement('canvas');c.width=c.height=S*8;const g=c.getContext('2d'),INK='#24101a';let n=0;
 const cell=(name,f)=>{const i=n++;F_[name]=i;g.save();g.translate((i&7)*S,(i>>3)*S);g.beginPath();g.rect(0,0,S,S);g.clip();g.lineCap=g.lineJoin='round';g.strokeStyle=INK;g.fillStyle=INK;g.lineWidth=7;f(g);g.restore()};
 const E=(x,y,rx,ry,fill,st=1,r=0)=>{g.beginPath();g.ellipse(x,y,rx,ry,r,0,7);if(fill){g.fillStyle=fill;g.fill()}if(st)g.stroke()},L=(...p)=>{g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()},Q=(x,y,a,b,z,w)=>{g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(a,b,z,w);g.stroke()},
 B=(pts,fill,st=1)=>{g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=4)g.quadraticCurveTo(pts[i],pts[i+1],pts[i+2],pts[i+3]);g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(st)g.stroke()};
 /* 顔 */
 const face=(name,o)=>cell(name,()=>{const y=o.y||122,d=o.d||38,iris=o.iris||'#7a3b1c',es=o.es||1;
  if(o.cheek)for(const s of[-1,1]){g.globalAlpha=.55;E(128+s*(d+26),y+34,19,12,o.cheek,0);g.globalAlpha=1}
  for(const s of[-1,1]){const x=128+s*d;g.lineWidth=7;
   if(o.eye==='big'){E(x,y,22*es,27*es,'#fff');g.lineWidth=4;E(x+(o.lx||0),y+4+(o.ly||0),12*es,15*es,iris);E(x+(o.lx||0),y+4+(o.ly||0),6*es,8*es,INK,0);E(x-5+(o.lx||0),y-4+(o.ly||0),5*es,5*es,'#fff',0);g.lineWidth=9;g.beginPath();g.arc(x,y+3,26*es,Math.PI*1.12,Math.PI*1.88);g.stroke();if(o.lash){L(x+s*22,y-12,x+s*35,y-22);L(x+s*25,y-3,x+s*38,y-8)}}
   else if(o.eye==='dot'){E(x,y,12*es,17*es,INK,0);E(x-4,y-7,4.5*es,5.5*es,'#fff',0)}
   else if(o.eye==='happy'){g.lineWidth=9;g.beginPath();g.arc(x,y+12,20,Math.PI*1.08,Math.PI*1.92);g.stroke()}
   else if(o.eye==='shut'){g.lineWidth=9;g.beginPath();g.arc(x,y-8,20,Math.PI*.1,Math.PI*.9);g.stroke()}
   else if(o.eye==='laugh'){g.lineWidth=9;L(x-s*16,y-12,x+s*14,y+2,x-s*16,y+13)}
   else if(o.eye==='half'){E(x,y,22,22,'#fff');g.lineWidth=4;E(x+(o.lx||0),y+6,10,12,iris);E(x+(o.lx||0),y+6,5,6,INK,0);g.fillStyle=o.lid||'#999';g.beginPath();g.ellipse(x,y,23,23,0,Math.PI,0);g.fill();g.lineWidth=8;L(x-23,y,x+23,y);g.beginPath();g.arc(x,y,23,Math.PI,0);g.stroke()}
   else if(o.eye==='hole'){E(x,y,16*es,23*es,o.hole||INK,0,s*.15)}
   else if(o.eye==='cry'){g.lineWidth=9;g.beginPath();g.arc(x,y-4,18,Math.PI*.05,Math.PI*.95);g.stroke();B([x-7,y+12,x-20,y+58,x-4,y+74,x+12,y+58,x+7,y+12],'#7fd0ff',0)}
   if(o.brow!=null){g.lineWidth=10;g.strokeStyle=o.bc||INK;L(x-s*20,y-38+o.brow*9,x+s*20,y-38-o.brow*9);g.strokeStyle=INK}}
  const m=y+(o.my||52);g.lineWidth=7;
  if(o.mouth==='smile')Q(104,m-6,128,m+18,152,m-6);else if(o.mouth==='frown')Q(106,m+8,128,m-16,150,m+8);else if(o.mouth==='line')L(110,m,146,m);else if(o.mouth==='o'){E(128,m+4,14,18,'#7c1f2b')}
  else if(o.mouth==='laugh'){B([88,m-12,128,m-2,168,m-12,164,m+38,128,m+40,92,m+38,88,m-12],'#7a1522');B([108,m+24,128,m+8,148,m+24,128,m+40,108,m+24],'#e2606a',0);g.fillStyle='#fff';if(o.fang){for(const x of[104,140]){g.beginPath();g.moveTo(x,m-7);g.lineTo(x+12,m-6);g.lineTo(x+6,m+12);g.fill()}}else{g.fillRect(100,m-8,56,9)}}
  else if(o.mouth==='shout'){E(128,m+10,27,32,'#7a1522');E(128,m+28,15,10,'#e2606a',0);if(o.fang){g.fillStyle='#fff';for(const x of[110,134]){g.beginPath();g.moveTo(x,m-17);g.lineTo(x+12,m-17);g.lineTo(x+6,m+2);g.fill()}}}
  else if(o.mouth==='fang'){Q(100,m-4,128,m+14,156,m-4);g.fillStyle='#fff';g.lineWidth=3;for(const x of[110,136]){g.beginPath();g.moveTo(x,m+2);g.lineTo(x+11,m+2);g.lineTo(x+5.5,m+17);g.closePath();g.fill();g.stroke()}}
  else if(o.mouth==='lip'){B([104,m,116,m-13,128,m-5,140,m-13,152,m,128,m+22,104,m],o.lipc||'#b3122b');g.lineWidth=4;L(108,m+1,148,m+1)}
  else if(o.mouth==='stitch'){L(92,m,164,m);for(let i=0;i<5;i++)L(98+i*15,m-8,98+i*15,m+8)}
  else if(o.mouth==='teeth'){B([86,m-10,128,m-6,170,m-10,168,m+24,128,m+28,88,m+24,86,m-10],'#fff');for(let i=1;i<6;i++)L(86+i*14,m-8,87+i*14,m+24);L(88,m+8,168,m+8)}
  if(o.scar){g.lineWidth=5;L(168,64,190,92);for(let i=0;i<3;i++)L(168+i*8,82+i*7-4,182+i*6,70+i*8)}
  if(o.nose==='skull'){g.fillStyle=INK;g.beginPath();g.moveTo(128,y+20);g.lineTo(116,y+40);g.lineTo(140,y+40);g.fill()}
  if(o.nose==='cat'){B([118,y+22,128,y+18,138,y+22,128,y+38,118,y+22],o.nc||'#e88a8a');g.lineWidth=5;L(128,y+34,128,y+44);Q(128,y+44,116,y+58,104,y+46);Q(128,y+44,140,y+58,152,y+46);g.lineWidth=4;for(const s of[-1,1])for(let i=0;i<3;i++)L(128+s*44,y+34+i*9,128+s*88,y+24+i*15)}
  if(o.nose==='line'){g.lineWidth=5;Q(128,y+12,138,y+30,124,y+31)}
  if(o.wrap){g.lineWidth=5;g.strokeStyle='#9b8a66';for(let i=0;i<9;i++)if(i<3||i>4)Q(0,10+i*28,128,24+i*28,256,4+i*28)}
  if(o.ex)o.ex(g,E,L,Q,B,y)});
 face('vamp',{eye:'big',iris:'#b3202b',brow:.6,mouth:'fang',nose:'line',cheek:'#e59aa5'});
 face('vampFear',{eye:'big',iris:'#b3202b',es:1.15,brow:-1.4,mouth:'shout',fang:1,nose:'line'});
 face('vampJoy',{eye:'laugh',brow:0,mouth:'laugh',fang:1,cheek:'#ef8f9b'});
 face('lady',{eye:'big',iris:'#8a2be0',lash:1,mouth:'lip',cheek:'#e88aa0',brow:-.3});
 face('frank',{eye:'half',lid:'#4f8f4c',iris:'#3a5a2a',mouth:'stitch',scar:1,brow:0});
 face('frankJoy',{eye:'happy',mouth:'laugh',scar:1,brow:-.6});
 face('frankSad',{eye:'big',iris:'#3a5a2a',mouth:'frown',scar:1,brow:-1.5,my:58});
 face('sleep',{eye:'shut',mouth:'o',cheek:'#e79a8a'});
 face('mummy',{eye:'big',iris:'#d99b22',es:.9,wrap:1,mouth:'line'});
 face('skull',{eye:'hole',es:1.25,nose:'skull',mouth:'teeth',my:60,y:112});
 face('witch',{eye:'big',iris:'#2f8f5b',lash:1,mouth:'smile',nose:'line',cheek:'#f0a050',brow:.5});
 face('wolf',{eye:'big',iris:'#e0a020',nose:'cat',nc:'#3a2020',brow:.4,d:42,y:106});
 face('cat',{eye:'big',iris:'#e6c02a',es:1.15,nose:'cat',d:48,y:106});
 face('catShut',{eye:'shut',nose:'cat',d:46,y:108});
 face('catShock',{eye:'big',iris:'#3a2a10',es:1.45,nose:'cat',d:50,y:100});
 face('gHappy',{eye:'dot',es:1.5,mouth:'smile',cheek:'#ffb3bd',d:40});
 face('gLaugh',{eye:'laugh',mouth:'laugh',d:44,brow:.3,y:108});
 face('gCry',{eye:'cry',mouth:'shout',brow:-1.5,y:106,my:56});
 face('gO',{eye:'hole',es:1.3,mouth:'o',my:58});
 face('gCalm',{eye:'shut',mouth:'smile',cheek:'#ffb3bd',my:40});
 face('gLook',{eye:'big',iris:'#3c78c8',mouth:'o',lx:-5,ly:5,my:54});
 face('bat',{eye:'dot',es:1.5,mouth:'fang',cheek:'#c46a7a',my:38,d:42});
 face('dog',{eye:'dot',es:1.3,nose:'cat',nc:'#2a1a1a',d:44,y:106});
 face('jack',{y:112,my:58,ex:(g,E,L,Q,B)=>{for(const s of[-1,1]){B([128+s*22,112,128+s*44,60,128+s*72,112,128+s*46,122,128+s*22,112],'#ffd24a')}B([128,124,140,140,116,140,120,130,128,124],'#ffd24a');B([62,154,128,182,194,154,176,206,128,206,80,206,62,154],'#ffd24a');g.fillStyle='#b8520f';for(const x of[96,140])g.fillRect(x,164,18,18)}});
 face('boy',{eye:'big',iris:'#3a2a80',es:1.1,mouth:'laugh',cheek:'#ef8f9b',brow:-.4});
 face('emo',{eye:'half',lid:'#6b2f63',iris:'#7a2030',mouth:'line',brow:.3,lx:4});
 face('maid',{eye:'dot',es:1.3,mouth:'smile',cheek:'#ef8f9b'});
 face('candle',{eye:'hole',es:.9,mouth:'frown',d:30});
 /* ここから板の絵 */
 const grad=(a,b,x0=0,y0=0,x1=0,y1=256)=>{const q=g.createLinearGradient(x0,y0,x1,y1);q.addColorStop(0,a);q.addColorStop(1,b);return q},bg=(a,b)=>{g.fillStyle=grad(a,b);g.fillRect(0,0,256,256)};
 cell('night',()=>{bg('#16295f','#6b7fc4');const q=g.createRadialGradient(150,86,20,150,86,110);q.addColorStop(0,'#fff8d8');q.addColorStop(.42,'#f5ecc4');q.addColorStop(.44,'rgba(190,205,255,.5)');q.addColorStop(1,'rgba(120,150,240,0)');g.fillStyle=q;g.fillRect(0,0,256,256);g.fillStyle='rgba(205,195,150,.55)';E(136,70,12,9,0,0);g.fill();g.beginPath();g.arc(168,98,8,0,7);g.fill();g.beginPath();g.arc(150,112,5,0,7);g.fill();g.fillStyle='#1c2a58';g.beginPath();g.moveTo(0,256);g.lineTo(0,205);for(let i=0;i<=16;i++)g.lineTo(i*16,206-((i*53)%5)*9-(i%2)*14);g.lineTo(256,256);g.fill();for(const[x,y,s]of[[60,70,1],[95,130,.6],[215,150,.7]]){g.fillStyle='#141a3c';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x-14*s,y-16*s,x-34*s,y-8*s);g.quadraticCurveTo(x-20*s,y-2*s,x-16*s,y+10*s);g.quadraticCurveTo(x-6*s,y+2*s,x,y+12*s);g.quadraticCurveTo(x+6*s,y+2*s,x+16*s,y+10*s);g.quadraticCurveTo(x+20*s,y-2*s,x+34*s,y-8*s);g.quadraticCurveTo(x+14*s,y-16*s,x,y);g.fill()}});
 cell('pane',()=>{bg('#1b2c60','#4a63ab');g.fillStyle='rgba(255,255,255,.14)';g.beginPath();g.moveTo(30,0);g.lineTo(110,0);g.lineTo(20,256);g.lineTo(-60,256);g.fill()});
 cell('pLake',()=>{bg('#8fd0e8','#f6e6b0');g.fillStyle='#6a86a8';B([0,140,50,60,100,140,170,40,256,140,256,180,0,180],'#64809f',0);g.fillStyle=grad('#3aa6b8','#1f5f86',0,150);g.fillRect(0,150,256,106);g.fillStyle='#2f6b3a';for(let i=0;i<9;i++){const x=i*32;g.beginPath();g.moveTo(x,170);g.lineTo(x+14,108+i%3*12);g.lineTo(x+28,170);g.fill()}g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=4;for(let i=0;i<7;i++)L(20+i*34,190+i%3*18,50+i*34,190+i%3*18)});
 const port=(name,b1,b2,sk,hair,eye,body,ex)=>cell(name,()=>{bg(b1,b2);B([30,256,50,176,128,172,206,176,226,256],body);E(128,112,52,62,sk);if(hair)hair();for(const s of[-1,1]){E(128+s*21,110,9,11,'#fff');E(128+s*21,112,4,6,eye,0)}Q(106,144,128,156,150,144);ex&&ex()});
 port('pCount','#3a1622','#120810','#d8c6d0',()=>{B([74,100,80,30,128,42,176,30,182,100,160,66,128,84,96,66,74,100],'#1a1118')},'#c01828','#4a0f1c',()=>{B([40,256,20,150,96,160,128,210,160,160,236,150,216,256],'#170c14',1);g.fillStyle='#fff';for(const x of[112,136]){g.beginPath();g.moveTo(x,148);g.lineTo(x+9,148);g.lineTo(x+4,162);g.fill()}});
 port('pLady','#274a4a','#0e1d22','#cfe0b8',()=>{B([66,180,40,20,128,26,216,20,190,180,180,80,128,66,76,80,66,180],'#5b2c6a')},'#2f6b3a','#7a2340');
 port('pBones','#5a4a2a','#20180c','#efe6cc',0,'#1a1010','#2c2c48',()=>{E(107,108,15,18,INK,0);E(149,108,15,18,INK,0);g.fillStyle=INK;g.beginPath();g.moveTo(128,124);g.lineTo(120,138);g.lineTo(136,138);g.fill();for(let i=0;i<5;i++)L(108+i*10,146,108+i*10,160)});
 port('pFrank','#6b4a20','#2a1a0c','#7fb56a',()=>{g.fillStyle='#1a1a18';g.fillRect(76,46,104,32);g.strokeRect(76,46,104,32)},'#3a2a10','#31404a');
 cell('pFamily',()=>{bg('#7d6a8f','#3a2846');[['#e9e4f2',70,120,1],['#8fc07a',128,104,1.15],['#efc9a8',186,124,.95],['#e9e4f2',100,180,.7],['#efc9a8',160,182,.7]].forEach(([c,x,y,s])=>{B([x-38*s,y+90*s,x-30*s,y+30*s,x,y+30*s,x+30*s,y+30*s,x+38*s,y+90*s],shade_(c,.45));E(x,y,30*s,34*s,c);E(x-11*s,y,4*s,6*s,INK,0);E(x+11*s,y,4*s,6*s,INK,0);Q(x-10*s,y+14*s,x,y+22*s,x+10*s,y+14*s)})});
 cell('pCastle',()=>{bg('#5a3a7a','#e88a5a');E(188,66,30,30,'#ffe9a8',0);g.fillStyle='#2a1830';g.beginPath();g.moveTo(0,256);g.lineTo(0,210);g.lineTo(60,190);g.lineTo(60,120);g.lineTo(76,84);g.lineTo(92,120);g.lineTo(92,150);g.lineTo(112,150);g.lineTo(112,90);g.lineTo(132,40);g.lineTo(152,90);g.lineTo(152,150);g.lineTo(174,150);g.lineTo(174,128);g.lineTo(188,100);g.lineTo(202,128);g.lineTo(202,192);g.lineTo(256,214);g.lineTo(256,256);g.fill();g.fillStyle='#ffd060';for(const[x,y]of[[72,140],[126,112],[126,176],[184,150]])g.fillRect(x,y,10,16)});
 cell('pBat',()=>{bg('#f1e3c4','#dfc79a');B([128,90,100,70,80,96,40,60,20,120,46,116,58,150,84,140,100,176,118,160,128,190,138,160,156,176,172,140,198,150,210,116,236,120,216,60,176,96,156,70,128,90],'#2a1b28');E(112,112,5,5,'#ffcf3a',0);E(144,112,5,5,'#ffcf3a',0)});
 cell('pFlower',()=>{bg('#3b2238','#1d1020');g.strokeStyle='#4f8a4a';for(const[x,y]of[[70,90],[128,70],[186,96],[100,140],[160,146]]){g.lineWidth=7;Q(x,y,128,180,128,250);}g.strokeStyle=INK;for(const[x,y]of[[70,90],[128,70],[186,96],[100,140],[160,146]]){for(let i=0;i<6;i++)E(x+Math.cos(i*1.047)*17,y+Math.sin(i*1.047)*17,13,13,'#e78ac0');E(x,y,9,9,'#ffd65a')}});
 cell('clock',()=>{E(128,128,118,118,'#f3e6c4');for(let i=0;i<12;i++){const a=i*TAU/12;g.lineWidth=i%3?6:13;L(128+Math.sin(a)*92,128-Math.cos(a)*92,128+Math.sin(a)*(i%3?104:80),128-Math.cos(a)*(i%3?104:80))}g.lineWidth=13;L(128,128,92,84);g.lineWidth=8;L(128,128,150,50);E(128,128,11,11,'#b8862a')});
 cell('sheet',()=>{bg('#f8efd8','#ead9b0');g.lineWidth=2.5;for(let r=0;r<4;r++)for(let i=0;i<5;i++)L(18,28+r*58+i*8,238,28+r*58+i*8);for(let i=0;i<26;i++){const x=30+(i*47)%205,y=30+(i*83)%4*58+(i*29)%30;E(x,y,7,5,INK,0);g.lineWidth=3.5;L(x+6,y,x+6,y-24)}});
 cell('page',()=>{bg('#f6e9cb','#e4cf9f');g.lineWidth=4;g.strokeStyle='#8a6a4a';for(let i=0;i<9;i++){L(20,30+i*24,112-(i*37)%30,30+i*24);if(i>3)L(144,30+i*24,238-(i*23)%40,30+i*24)}g.strokeStyle=INK;L(128,0,128,256);E(190,74,26,26,'#c98bd6');L(190,48,176,90,212,66,168,66,204,90,190,48)});
 cell('map',()=>{bg('#e8cf96','#cfa965');g.lineWidth=5;B([30,60,80,20,120,60,170,40,220,80,230,150,190,190,120,230,70,180,20,140,30,60],'#9cbf7a');g.setLineDash([12,12]);g.strokeStyle='#a02020';Q(60,160,110,90,180,120);g.setLineDash([]);g.lineWidth=10;L(168,104,196,132);L(196,104,168,132)});
 cell('cards',()=>{bg('#b3202b','#7a1020');g.strokeStyle='#ffd88a';g.strokeRect(16,16,224,224);g.lineWidth=5;for(let i=0;i<6;i++){L(16+i*45,16,240,240-i*45);L(16,16+i*45,240-i*45,240)}});
 cell('label',()=>{g.fillStyle='#f2e6c8';g.fillRect(0,40,256,176);g.strokeRect(4,44,248,168);E(128,112,38,34,'#24101a',0);E(114,110,10,12,'#f2e6c8',0);E(142,110,10,12,'#f2e6c8',0);g.fillStyle='#24101a';g.fillRect(108,136,40,20);L(60,190,196,190)});
 cell('shelf',()=>{bg('#2a1216','#1a0a10');const r=rng(5),C=['#7a2230','#2f4a5e','#6a4a22','#3f5a34','#5a2f62','#8a5a24','#27324e','#8e3a24'];for(let k=0;k<2;k++){let x=4;const y=k*128;while(x<246){const w=13+r()*17,h=78+r()*34;g.fillStyle=C[r()*8|0];g.lineWidth=5;g.fillRect(x,y+122-h,w,h);g.strokeRect(x,y+122-h,w,h);g.fillStyle='#d8aa52';g.fillRect(x+3,y+136-h,w-6,5);g.fillRect(x+3,y+104,w-6,4);x+=w+2}}});
 cell('banner',()=>{bg('#7c1626','#4d0c1a');g.fillStyle='#d9a441';g.fillRect(0,0,256,16);B([128,70,96,40,70,90,40,70,40,130,70,122,90,160,128,140,166,160,186,122,216,130,216,70,186,90,160,40,128,70],'#d9a441');E(128,190,26,26,'#d9a441')});
 cell('puzzle',()=>{bg('#3f7a5a','#2a5a44');for(let i=0;i<5;i++)for(let j=0;j<5;j++){g.fillStyle=['#e2b04a','#c94a3a','#4a7ac9','#f0e2c0'][(i*3+j*2+i*j)%4];g.fillRect(14+i*46,14+j*46,42,42);g.strokeRect(14+i*46,14+j*46,42,42)}});
 cell('butter',()=>{B([128,120,110,30,30,20,8,60,40,118,20,160,50,226,104,206,128,150],'#2fa8ff');g.save();g.translate(256,0);g.scale(-1,1);B([128,120,110,30,30,20,8,60,40,118,20,160,50,226,104,206,128,150],'#2fa8ff');g.restore();for(const s of[-1,1]){E(128+s*62,72,26,24,'#9fe2ff',0);E(128+s*52,172,18,22,'#8fd4ff',0)}});
 cell('mirror',()=>{bg('#8fa4b8','#56687e');g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.moveTo(40,0);g.lineTo(100,0);g.lineTo(20,200);g.lineTo(-40,200);g.fill();g.beginPath();g.moveTo(130,0);g.lineTo(150,0);g.lineTo(60,256);g.lineTo(40,256);g.fill()});
 cell('grave',()=>{g.font='900 74px serif';g.textAlign='center';g.fillStyle='#3a3440';g.fillText('RIP',128,110);L(60,140,196,140)});
 cell('coin',()=>{g.fillStyle='#b87412';const s=[];for(let i=0;i<10;i++){const a=i*TAU/10-Math.PI/2,r=i%2?40:88;s.push([128+Math.cos(a)*r,128+Math.sin(a)*r])}g.beginPath();s.forEach(p=>g.lineTo(...p));g.closePath();g.fillStyle='#fff0a0';g.fill();g.strokeStyle='#b86a10';g.lineWidth=10;g.stroke()});
 cell('blank',()=>{});
 return c}
const shade_=(h,k)=>'#'+shade(parseInt(h.slice(1),16),k).toString(16).padStart(6,'0');
