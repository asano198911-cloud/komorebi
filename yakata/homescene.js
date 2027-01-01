/* homescene.js ホーム画面：湖のほとりの雪の小屋（立体。水面のうつりこみは engine.js） */
'use strict';
function buildHome(k,who,W){const r=rng(12);
 /* 山 */
 const peak=(x,z,R,h,c,sd)=>{const q=rng(sd),N=9,J=[...Array(N)].map((_,i)=>(i%2?.62:1.15)+q()*.35),f=(u,v,g=1)=>{const a=u*TAU,i=u*N%N|0,t=u*N-Math.floor(u*N),j=lerp(J[i],J[(i+1)%N],t*t*(3-2*t)),w=(Math.pow(1-v,1.25)*.9+.1*(1-v))*R*lerp(1,j,Math.sin(Math.min(1,v*1.3+.12)*Math.PI))*g;return[x+Math.sin(a)*w+Math.sin(v*5+sd)*.25*v,-1+h*v+.22*Math.sin(u*31+v*11)*(1-v)*v*4*.5,z+Math.cos(a)*w*.6]};
  k.one(()=>k.sheet((u,v)=>f(u,Math.min(v,.995)),54,14,c,P));k.one(()=>k.sheet((u,v)=>{const lo=.6+.15*Math.sin(u*TAU*4.5+sd)+.07*Math.sin(u*TAU*11),p=f(u,Math.min(.995,lo+(1-lo)*v),1.07);p[1]+=.1;return p},72,8,0xbfb4ec,SNOW))};
 for(const[x,z,R,h,c]of[[.6,-31,5.6,7.2,0x6d60a6],[3.9,-30,4.6,5.9,0x6658a2],[-3.2,-31,4.8,5.8,0x675aa0],[7.4,-29,5,6.3,0x5f549c],[-6.6,-30,4.8,6.5,0x5f549c],[10.8,-29,5,5.2,0x564b94],[-10.3,-29,5,5.4,0x5b5098],[-1.2,-25,4,3.9,0x544b92],[2.6,-25,3.6,3.5,0x4f468e],[5.8,-25,4,3.9,0x4d458a],[-5.2,-24,4,3.6,0x48428a]])peak(x,z,R,h,c,Math.abs(x*9+50|0));
 for(let i=0;i<26;i++)k.cone(.8,2.1+r()*1.3,i%2?0x3c3b78:0x46458a,P,-13+i*1.05,-.3,-17-(i%3)*1.2,0,0,0,7);
 /* 岸 */
 k.sheet((u,v)=>[(u-.5)*34,.12+.5*Math.sin(v*1.6)+.12*Math.sin(u*19+v*3)*v+(v<.02?-.5:0),3.4-v*15+.5*Math.sin(u*15)],40,10,0xaeb4e6,SNOW);
 k.box(34,.5,.6,0x6a6ab0,SNOW,0,-.44,3.3);
 const pine=(x,z,s,d=0)=>k.at(x,.3,z,r()*6,()=>{k.cyl(.16,.12,.8,0x4a2c2a,WOOD);for(let i=0;i<5;i++){const R=1.15-i*.2,y=.5+i*.72;k.one(()=>k.lathe([[0,y-.06],[R,y-.2],[R*.72,y+.22],[0,y+1]],shade(d?0x40508a:0x3a6a72,1+i*.05),P,0,0,0,0,i,0,11));k.one(()=>k.lathe([[R*.96,y-.12],[R*.7,y+.3],[R*.3,y+.72]],0xb4bcec,SNOW,0,0,0,0,i*.7,0,9,4.2))}},s);
 for(const[x,z,s]of[[-5.4,-1,1.25],[-4.2,-3.4,1.1],[-7,-2.6,1.4],[4.9,-1,1.2],[6.2,.2,1.35],[3.9,-3.6,1.15],[7.6,-2.6,1.5],[-3.4,-5,1],[-8.4,.2,1.3],[5.4,-5,1.3]])pine(x,z,s);for(let i=0;i<16;i++)pine(-13+i*1.75,-7.5-(i%3),1.1+r()*.5,1);
 /* 小屋 */
 k.at(.1,.36,-.3,-.34,()=>{const LOG=0x9a5630,w=3.9,d=3,h=1.75;k.box(w,h,d,shade(LOG,.7),WOOD);for(let i=0;i<7;i++){const y=.14+i*.25;k.cap([-w/2-.18,y,d/2],[w/2+.18,y,d/2],.14,.14,LOG,WOOD);k.cap([w/2,y+.02,-d/2-.18],[w/2,y+.02,d/2+.18],.14,.14,shade(LOG,.9),WOOD);k.cap([-w/2,y+.02,-d/2-.18],[-w/2,y+.02,d/2+.18],.14,.14,shade(LOG,.9),WOOD)}
  const g=[[-d/2,0],[d/2,0],[0,1.5]];for(const s of[-1,1])k.poly(g,.2,LOG,WOOD,s*w/2,h,0,0,X90);
  for(const s of[-1,1])k.at(0,h+1.62,0,0,()=>{k.box(w+.9,.12,2.66,0x5a3020,WOOD,0,-.95,s*.94,0,s*.76);k.at(0,0,0,0,()=>k.sheet((u,v)=>{const a=(v-.0)*2.62,q=s*a*.735;return[(.5-u)*(w+1.05)*s,.26-a*.69+.05*Math.sin(u*9+v*4)-(v>.94?.24:0),q]},16,7,0xc9ccf4,SNOW))});
  /* 前の出窓とポーチ */
  k.at(.75,0,d/2,0,()=>{k.box(1.5,h+.1,.9,LOG,WOOD,0,0,.4);k.poly([[-.95,0],[.95,0],[0,.95]],.9,LOG,WOOD,0,h+.1,.42);for(const s of[-1,1])k.box(1.5,.14,1.35,0xc9ccf4,SNOW,s*.52,h+.5,.5,0,0,-s*.77);win(0,.95,.88,.7,.8);win(0,h+.42,.88,.36,.34)});
  function win(x,y,z,a,b){k.box(a+.16,b+.16,.08,0x5a2c18,WOOD,x,y-b/2-.08,z);k.box(a,b,.1,0xffc95a,LIT,x,y-b/2,z);k.box(.05,b,.12,0x5a2c18,P,x,y-b/2,z+.01);k.box(a,.05,.12,0x5a2c18,P,x,y-.02,z+.01);k.glow(x,y,z+.3,0xffa030,a*1.5)}
  win(-1.3,1,d/2+.14,.62,.66);k.box(.66,1.35,.12,0x6a2f1a,WOOD,-.42,.05,d/2+.12);k.sph(.05,GOLD,METAL,-.2,.7,d/2+.22);k.tor(.17,.05,0x3f7a4a,P,-.42,1.05,d/2+.22);
  k.at(w/2+.13,0,0,X90,()=>{win(-.6,1,.02,.55,.6);win(.6,1,.02,.55,.6);win(0,h+.55,.02,.42,.42)});
  k.box(.6,2.1,.6,0x8a5a5a,BRICK,-1.2,h+.3,-.5);k.box(.74,.16,.74,0xc9ccf4,SNOW,-1.2,h+2.4,-.5);
  for(let i=0;i<13;i++)k.cone(.035+.02*(i%2),.2+.1*(i%3),0xd8e4ff,GLOSS,-2.2+i*.36,h+.02,d/2+.43,Math.PI,0,0,5);
  k.at(-1.2,0,d/2+.9,.3,()=>pumpkin(k,.26,1));k.at(-.0,0,d/2+1.0,0,()=>lantern(k,1),.8);k.light(.2,1,d/2+1.7,0xff9a3a,7,1.7,0);k.light(w/2+1.6,1,0,0xff9a3a,5,1.2,0);
  W.smoke=M4.pt(k.m,-1.2,h+2.7,-.5)},.84);
 who('float',-1.9,.55,1.7,.35,b=>ghost(b,{face:'gHappy',s:.42}));
 k.at(2.7,.3,1.6,0,()=>{for(let i=0;i<6;i++)k.cap([-.3+(i%3)*.26+(i>2?.12:0),.12+(i>2?.22:0),-.5],[-.3+(i%3)*.26+(i>2?.12:0),.12+(i>2?.22:0),.4],.13,.13,0x8a5030,WOOD);k.sph(.3,0xd4d8fa,SNOW,0,.46,0,1.5,.3,1.4)});
 for(let i=0;i<9;i++)k.sph(.24+r()*.3,0xb4baf0,SNOW,-9+i*2.3,.1,2.6+r()*.5,1.6,.7,1);
 for(let i=0;i<5;i++)k.rod([-3.9+i*.5,.1,2.6],[-3.9+i*.5,.85,2.6],.05,0x6a3a28,WOOD);k.rod([-4.1,.6,2.6],[-1.7,.6,2.6],.045,0x6a3a28,WOOD);
 k.light(0,6,8,0x8a7aff,16,.5,0)}
