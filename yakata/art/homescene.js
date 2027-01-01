/* homescene.js ホーム画面：昼の湖のほとりの小屋（立体）。奥行きの層ごとに描き分ける：1=山 2=奥の森 3=岸と小屋 */
'use strict';
const X90=Math.PI/2;
function head3(b,t,x=0,y=0,z=0,s=1){const[c0,w]=AN[t],c=parseInt(c0.slice(1),16),wt=parseInt(w.slice(1),16);b.at(x,y,z,0,()=>{b.one(()=>b.sph(.5,c,13,0,0,0,1.06,.96,.94,0,0,0,0,F_[t==='panda'?'pandaF':'maid']));for(const q of[-1,1]){if(t==='rabbit')b.one(()=>{b.sph(.15,c,P,q*.2,.72,-.02,.9,2.5,.6,0,0,-q*.16);b.sph(.1,0xf7a8b4,P,q*.2,.72,.06,.8,2.4,.4,0,0,-q*.16)});else if(t==='cat'||t==='fox'){b.cone(.2,.36,c,P,q*.32,.3,0,0,Math.PI/4,-q*.3,4);b.cone(.11,.22,t==='fox'?0x5a3020:0xf7a8b4,P,q*.315,.33,.08,0,Math.PI/4,-q*.3,4)}else if(t==='dog')b.sph(.2,0xa8683a,P,q*.5,-.02,.02,.5,1.5,.9,0,0,q*.2);else{const e=t==='panda'?0x3d3340:c;b.sph(.17,e,P,q*.36,.4,0,1,1,.6);if(t==='bear')b.sph(.1,wt,P,q*.36,.4,.08,1,1,.4)}}b.sph(.2,wt,P,0,-.17,.34,1.1,.8,.8);b.sph(.06,t==='rabbit'||t==='cat'?0xf07a90:0x3a1c18,GLOSS,0,-.1,.5,1.2,.8,.7);b.cap([-.06,-.22,.5],[0,-.25,.51],.014,.014,0x3a1c18);b.cap([.06,-.22,.5],[0,-.25,.51],.014,.014,0x3a1c18)},s)}
function pal3(b,t,top,x,y,z,ry,s=1,wave=1){const c=parseInt(AN[t][0].slice(1),16);b.at(x,y,z,ry,()=>{for(const q of[-1,1]){b.cap([q*.15,.1,0],[q*.15,.4,0],.13,.14,c);b.sph(.15,c,P,q*.15,.08,.06,1,.7,1.3)}b.one(()=>b.lathe([[0,.3],[.34,.32],[.38,.5],[.28,.95],[.14,1.06],[0,1.08]],top));for(const q of[-1,1]){const up=wave&&q>0;b.cap([q*.24,.88,0],up?[q*.58,1.2,.1]:[q*.44,.58,.12],.11,.1,top);b.sph(.12,c,P,...(up?[q*.64,1.28,.1]:[q*.47,.5,.14]))}head3(b,t,0,1.46,0)},s)}
function buildHome(k,who,W){const r=rng(12),Z=W.layer;if(Z===1){
 /* 山 */
 const peak=(x,z,R,h,c,sd)=>{const q=rng(sd),N=9,J=[...Array(N)].map((_,i)=>(i%2?.62:1.15)+q()*.35),f=(u,v,g=1)=>{const a=u*TAU,i=u*N%N|0,t=u*N-Math.floor(u*N),j=lerp(J[i],J[(i+1)%N],t*t*(3-2*t)),w=(Math.pow(1-v,1.25)*.9+.1*(1-v))*R*lerp(1,j,Math.sin(Math.min(1,v*1.3+.12)*Math.PI))*g;return[x+Math.sin(a)*w+Math.sin(v*5+sd)*.25*v,-1+h*v+.22*Math.sin(u*31+v*11)*(1-v)*v*4*.5,z+Math.cos(a)*w*.6]};
  k.one(()=>k.sheet((u,v)=>f(u,Math.min(v,.995)),54,14,c,P));k.one(()=>k.sheet((u,v)=>{const lo=.6+.15*Math.sin(u*TAU*4.5+sd)+.07*Math.sin(u*TAU*11),p=f(u,Math.min(.995,lo+(1-lo)*v),1.07);p[1]+=.1;return p},72,8,0xffffff,P))};
 for(const[x,z,R,h,c]of[[.6,-31,5.6,7.2,0x8ea6dc],[3.9,-30,4.6,5.9,0x86a0d6],[-3.2,-31,4.8,5.8,0x8ca6da],[7.4,-29,5,6.3,0x7f9cd4],[-6.6,-30,4.8,6.5,0x7c98ce],[10.8,-29,5,5.2,0x88a2d8],[-10.3,-29,5,5.4,0x829cd2],[-1.2,-25,4,3.9,0x74a0c0],[2.6,-25,3.6,3.5,0x6c9abc],[5.8,-25,4,3.9,0x6896b8],[-5.2,-24,4,3.6,0x6e9cbe]])peak(x,z,R,h,c,Math.abs(x*9+50|0));
 for(let i=0;i<26;i++)k.cone(.8,2.1+r()*1.3,i%2?0x6fb48a:0x80c096,P,-13+i*1.05,-.3,-17-(i%3)*1.2,0,0,0,7);
 return}
 /* 岸 */
 if(Z===3)k.sheet((u,v)=>[(u-.5)*34,.12+.5*Math.sin(v*1.6)+.12*Math.sin(u*19+v*3)*v+(v<.02?-.5:0),3.4-v*15+.5*Math.sin(u*15)],40,10,0x93d070,P);
 if(Z===3)k.box(34,.5,.6,0xe2c48a,P,0,-.44,3.3);
 const pine=(x,z,s,d=0)=>k.at(x,.3,z,r()*6,()=>{k.cyl(.16,.12,.8,0x4a2c2a,WOOD);for(let i=0;i<5;i++){const R=1.15-i*.2,y=.5+i*.72;k.one(()=>k.lathe([[0,y-.06],[R,y-.2],[R*.72,y+.22],[0,y+1]],shade(d?0x62b07a:0x4fa85a,1+i*.05),P,0,0,0,0,i,0,11));}},s);
 if(Z===3)for(const[x,z,s]of[[-5.4,-1,1.25],[-4.2,-3.4,1.1],[-7,-2.6,1.4],[4.9,-1,1.2],[6.2,.2,1.35],[3.9,-3.6,1.15],[7.6,-2.6,1.5],[-3.4,-5,1],[-8.4,.2,1.3],[5.4,-5,1.3]])pine(x,z,s);if(Z===2){for(let i=0;i<16;i++)pine(-13+i*1.75,-7.5-(i%3),1.1+r()*.5,1);return}
 /* 小屋 */
 k.at(.1,.36,-.3,-.34,()=>{const LOG=0x9a5630,w=3.9,d=3,h=1.75;k.box(w,h,d,shade(LOG,.7),WOOD);for(let i=0;i<7;i++){const y=.14+i*.25;k.cap([-w/2-.18,y,d/2],[w/2+.18,y,d/2],.14,.14,LOG,WOOD);k.cap([w/2,y+.02,-d/2-.18],[w/2,y+.02,d/2+.18],.14,.14,shade(LOG,.9),WOOD);k.cap([-w/2,y+.02,-d/2-.18],[-w/2,y+.02,d/2+.18],.14,.14,shade(LOG,.9),WOOD)}
  const g=[[-d/2,0],[d/2,0],[0,1.5]];for(const s of[-1,1])k.poly(g,.2,LOG,WOOD,s*w/2,h,0,0,X90);
  for(const s of[-1,1])k.at(0,h+1.62,0,0,()=>{k.box(w+.9,.12,2.66,0x5a3020,WOOD,0,-.95,s*.94,0,s*.76);k.at(0,0,0,0,()=>k.sheet((u,v)=>{const a=(v-.0)*2.62,q=s*a*.735;return[(.5-u)*(w+1.05)*s,.26-a*.69+.05*Math.sin(u*9+v*4)-(v>.94?.24:0),q]},16,7,0xf0725c,P))});
  /* 前の出窓とポーチ */
  k.at(.75,0,d/2,0,()=>{k.box(1.5,h+.1,.9,LOG,WOOD,0,0,.4);k.poly([[-.95,0],[.95,0],[0,.95]],.9,LOG,WOOD,0,h+.1,.42);for(const s of[-1,1])k.box(1.5,.14,1.35,0xf0725c,P,s*.52,h+.5,.5,0,0,-s*.77);win(0,.95,.88,.7,.8);win(0,h+.42,.88,.36,.34)});
  function win(x,y,z,a,b){k.box(a+.16,b+.16,.08,0x5a2c18,WOOD,x,y-b/2-.08,z);k.box(a,b,.1,0xa8e0ff,GLOSS,x,y-b/2,z);k.box(.05,b,.12,0x5a2c18,P,x,y-b/2,z+.01);k.box(a,.05,.12,0x5a2c18,P,x,y-.02,z+.01);k.box(a+.3,.14,.22,0xb8743a,WOOD,x,y-b/2-.2,z+.08);k.at(x,y-b/2-.1,z+.1,0,()=>{for(let i=0;i<4;i++)k.at(-a/2+.08+i*(a-.16)/3,0,0,0,()=>flowers(k,2,.16,.05,i))})}
  win(-1.3,1,d/2+.14,.62,.66);k.box(.66,1.35,.12,0x6a2f1a,WOOD,-.42,.05,d/2+.12);k.sph(.05,GOLD,METAL,-.2,.7,d/2+.22);k.tor(.17,.05,0x3f7a4a,P,-.42,1.05,d/2+.22);
  k.at(w/2+.13,0,0,X90,()=>{win(-.6,1,.02,.55,.6);win(.6,1,.02,.55,.6);win(0,h+.55,.02,.42,.42)});
  k.box(.6,2.1,.6,0x8a5a5a,BRICK,-1.2,h+.3,-.5);k.box(.74,.16,.74,0xf0725c,P,-1.2,h+2.4,-.5);
  k.at(-1.2,0,d/2+.9,.3,()=>pumpkin(k,.26,1));k.at(-.0,0,d/2+1.0,0,()=>lantern(k,1),.8);
  W.smoke=M4.pt(k.m,-1.2,h+2.7,-.5)},.84);
 pal3(k,'bear',0xf0725c,-2.15,.42,2.0,.15,.72);pal3(k,'rabbit',0xffc84a,-3.15,.42,1.7,.5,.62,0);pal3(k,'fox',0x4fb0a0,3.1,.42,2.3,-.35,.64);
 for(const[x,z,n,q]of[[-4.3,2.5,7,1],[-1.2,2.7,5,2],[1.2,2.8,6,3],[4.3,2.5,7,4],[5.6,2.2,6,5],[-5.8,2.3,6,6],[2.1,2.6,4,7]])k.at(x,.1,z,0,()=>flowers(k,n,.5,.42,q));
 k.at(2.7,.3,1.6,0,()=>{for(let i=0;i<6;i++)k.cap([-.3+(i%3)*.26+(i>2?.12:0),.12+(i>2?.22:0),-.5],[-.3+(i%3)*.26+(i>2?.12:0),.12+(i>2?.22:0),.4],.13,.13,0x8a5030,WOOD);});
 for(let i=0;i<9;i++)k.sph(.24+r()*.3,i%2?0x6cb85a:0x7cc868,P,-9+i*2.3,.1,2.6+r()*.5,1.6,.7,1);
 for(let i=0;i<5;i++)k.rod([-3.9+i*.5,.1,2.6],[-3.9+i*.5,.85,2.6],.05,0x6a3a28,WOOD);k.rod([-4.1,.6,2.6],[-1.7,.6,2.6],.045,0x6a3a28,WOOD);
}
