/* mansion.js おばけ館の間取り。3段のひな壇のように奥ほど高い（奥の2階・居間と台所・玄関ホール） */
'use strict';
const YC=11.2,YB=5.6,CX=6.5,BX=22,AX=30,CZ=20,AZ=35,TOP=18;
const X90=Math.PI/2;
/* k: 動かない部分のまとめ役  who(anim,x,y,z,ry,fn): 動く住人 */
function buildMansion(k,who){const r=rng(21),WALL=0xd08440,WALL2=0xbd6e42,TRIM=0x8c4a2a,FL=0x9c5832;
 const wx=(x,y,z,f,s)=>k.at(x,y,z,X90,f,s),wz=(x,y,z,f,s)=>k.at(x,y,z,0,f,s);/* +x向きの壁 / +z向きの壁 に取りつける */
 /* ---- 床と壁 ---- */
 const floor=(x0,x1,z0,z1,y,c,m=PLANK,t=.5)=>k.box(x1-x0,t,z1-z0,c,m,(x0+x1)/2,y-t,(z0+z1)/2);
 floor(-.6,AX+.3,-.6,AZ+.3,-.02,0x3a1c18,P,1.6);
 floor(0,AX,0,AZ,0,0xa4563a,TILE,.3);
 k.box(BX-CX,YB-.4,BX-CX,WALL,PAPER,(BX+CX)/2,0,(BX+CX)/2);floor(CX,BX+.25,CX,BX+.25,YB,FL);
 k.box(CX,YC-.4,CZ,WALL2,PAPER,CX/2,0,CZ/2);k.box(BX-CX+.001,YC-.4,CX,WALL,PAPER,(BX+CX)/2,0,CX/2);
 floor(0,CX+.25,0,CZ+.25,YC,0x7c3a24);k.box(BX-CX,.5,CX+.25,0x7c3a24,PLANK,(BX+CX)/2+.13,YC-.5,(CX+.25)/2);
 k.box(.6,TOP,AZ+.6,WALL,PAPER,-.3,0,AZ/2-.3);k.box(AX+.3,TOP,.6,WALL2,PAPER,AX/2,0,-.3);
 /* 腰板・柱・はり */
 const wains=(len,h,f)=>f(()=>{k.box(len,h,.1,TRIM,WOOD,0,0,.03);k.box(len,.14,.2,shade(TRIM,1.3),WOOD,0,h,.05);k.box(len,.22,.18,shade(TRIM,.8),WOOD,0,0,.05);for(let i=0;i<len/1.3;i++)k.box(.9,h-.55,.06,shade(TRIM,1.14),WOOD,-len/2+.65+i*1.3,.34,.09)});
 wains(CZ,1.3,f=>wx(0,YC,CZ/2,f));wains(BX,1.3,f=>wz(BX/2,YC,0,f));wains(AX-BX,1.6,f=>wz((AX+BX)/2,0,0,f));
 wains(BX-CX,1.2,f=>wx(CX,YB,(BX+CX)/2,f));wains(BX-CX,1.2,f=>wz((BX+CX)/2,YB,CX,f));wains(BX-CX,1.3,f=>wz((BX+CX)/2,0,BX,f));wains(BX,1.3,f=>wx(BX,0,BX/2,f));
 const post=(x,y,z,h,w=.5)=>{k.box(w,h,w,TRIM,WOOD,x,y,z);k.box(w+.18,.3,w+.18,shade(TRIM,1.2),WOOD,x,y+h-.3,z);k.box(w+.18,.4,w+.18,shade(TRIM,.85),WOOD,x,y,z)};
 for(const z of[.15,5.4,11.6,17.4])post(.1,YC,z,TOP-YC);for(const x of[9.2,15.6,21.8])post(x,YC,.1,TOP-YC);post(29.8,0,.1,TOP);post(.1,0,AZ-.1,TOP);post(.1,0,27.5,TOP);
 k.box(.5,.5,AZ,TRIM,WOOD,.15,TOP-.35,AZ/2);k.box(AX,.5,.5,TRIM,WOOD,AX/2,TOP-.35,.15);k.box(1,.3,AZ+.7,shade(TRIM,.7),WOOD,-.3,TOP,AZ/2-.3);k.box(AX+.9,.3,1,shade(TRIM,.7),WOOD,AX/2-.1,TOP,-.3);
 for(const z of[5.4,11.6,17.4])k.tube([[.2,YC+3.6,z],[.9,YC+5,z],[2.4,YC+6.5,z]],.16,TRIM,WOOD);for(const x of[9.2,15.6,21.8])k.tube([[x,YC+3.6,.2],[x,YC+5,.9],[x,YC+6.5,2.4]],.16,TRIM,WOOD);
 for(const[x,z]of[[CX+.1,CX+.1],[CX+.1,13],[CX+.1,BX-.2],[BX-.2,CX+.1],[14.3,CX+.1]])post(x,YB,z,YC-YB-.5,.42);
 for(const[x,z]of[[BX-.1,BX-.1],[CX+.3,BX+.05],[14,BX+.05],[BX+.05,14],[BX+.05,CX+.2]])post(x,0,z,YB-.5,.46);post(BX+.05,YB,.3,YC-YB-.5,.46);post(BX+.05,0,.3,YB,.46);post(BX+.05,YB,CX-.1,YC-YB-.5,.46);
 /* 床のふち飾り */
 k.box(BX-CX+.6,.34,.3,0x9a4c28,WOOD,(BX+CX)/2+.15,YB-.42,BX+.2);k.box(.3,.34,BX-CX+.6,0x9a4c28,WOOD,BX+.2,YB-.42,(BX+CX)/2+.15);k.box(BX-CX,.34,.3,0x9a4c28,WOOD,(BX+CX)/2,YC-.42,CX+.2);k.box(.3,.34,CZ-CX,0x9a4c28,WOOD,CX+.2,YC-.42,(CZ+CX)/2);k.box(.3,.34,CX,0x9a4c28,WOOD,BX+.2,YC-.42,CX/2);
 /* てすり */
 rail(k,[CX-.05,YC,CX],[CX-.05,YC,CZ-.1]);rail(k,[CX+.3,YC,CX-.05],[BX-.1,YC,CX-.05]);rail(k,[BX-.1,YC,CX-.5],[BX-.1,YC,.6]);
 /* ---- 大階段 ---- */
 const N=16,dz=(AZ-1-CZ)/N,dy=YC/N;for(let i=0;i<N;i++){const y=YC-(i+1)*dy,z=CZ+(i+.5)*dz;k.box(CX-.4,y+dy*.96,dz+.02,TRIM,WOOD,CX/2-.2,0,z);k.box(CX-.4,.12,dz+.16,shade(TRIM,1.3),WOOD,CX/2-.2,y+dy*.86,z+.06);k.box(3.5,.07,dz+.2,0xb01426,RUG,CX/2-.2,y+dy*.97,z+.06);k.box(3.5,dy,.06,0x94101f,P,CX/2-.2,y+.02,z+dz/2+.13);for(const s of[-1,1])k.box(.16,.09,dz+.22,GOLD,P,CX/2-.2+s*1.75,y+dy*.975,z+.06);k.box(.14,dy+.7,dz+.02,shade(TRIM,1.05),WOOD,CX-.32,y-.1,z)}
 k.sheet((u,v)=>[CX-.2,Math.max(0,(1-u)*(YC-.9)*v),CZ+.15+u*(AZ-1-CZ)],30,6,WALL,PAPER);rail(k,[CX-.35,YC-.2,CZ+.2],[CX-.35,.1,AZ-1.1],{gap:.62,h:1.35});
 for(const z of[23,26.4])k.at(CX-.12,0,z,X90,()=>{const h=(AZ-1-z)/(AZ-1-CZ)*YC-1.3;k.box(.12,h,.1,TRIM,WOOD,0,0,.04)});
 k.at(CX-.14,0,24.7,X90,()=>{k.box(1.9,3.4,.1,0x5a2a1a,WOOD);k.poly([[-.7,0],[.7,0],[.7,2.2],[.4,2.9],[0,3.1],[-.4,2.9],[-.7,2.2]],.14,0x8a4a22,WOOD,0,0,.05);k.sph(.09,GOLD,METAL,.48,1.3,.18);for(const y of[.5,2])k.box(1.2,.1,.05,IRON,METAL,0,y,.14)});

 /* ================= 2階の奥 左：寝室と書斎 ================= */
 k.at(3.4,YC,8.6,X90,()=>bed(k));
 who('float',3.2,YC+1.35,9.9,1.15,b=>ghost(b,{face:'gCalm',s:.86,arms:[[[.5,1.05,.2],[.34,.95,.66]],[[-.5,1.05,.2],[-.34,.95,.66]]],ex:b=>b.at(0,.98,.74,0,()=>openBook(b,.8,0x3a5a8a),1,.9)}));
 wx(.05,YC,14.5,()=>shelf(k,4.4,5.2,.8,rng(4)));wx(.05,YC,18.7,()=>shelf(k,1.9,4.2,.8,rng(14)));
 who('breathe',2.4,YC,16.6,.9,b=>{b.at(0,1.25,0,0,()=>person(b,{skin:0xeadfe8,hair:0x1c141e,hs_:'slick',top:0xf2ead8,bot:0x4a4560,vest:0x7a1a2c,sleeve:0x3a1e36,cape:[0x2a1830,0xa81a30,1.5],face:'vampFear',ear:'point',pose:'scare',tilt:-.2}))});
 k.at(3,YC,16.2,.9,()=>{for(const s of[-1,1])k.rod([s*.42,0,.1],[s*.34,3.6,-1.1],.06,0x9a5a2c,WOOD);for(let i=1;i<8;i++)k.rod([-.4,i*.44,.1-i*.147],[.4,i*.44,.1-i*.147],.045,0x9a5a2c,WOOD)});
 who('float',2.1,YC+1.6,19.4,1.9,b=>ghost(b,{face:'gO',s:.95,tail:1,col:0xbfe6ff,arms:[[[.45,1.2,.3],[.5,1.3,1],[.4,1.45,1.6]],[[-.45,1.2,.3],[-.4,1.2,1],[-.3,1.3,1.55]]]}));
 k.at(4.9,YC,18.6,.9,()=>easel(k,'pBat'));
 k.at(4.3,YC,13.4,.2,()=>rug(k,3,3.6,0x6a1a44));
 who('hop',4.9,YC+.1,13.2,1.5,b=>cat(b,0xd9822e,'catShock','run'));
 k.at(5.2,YC,11.2,1.1,()=>chest(k,0x6a3218,1,()=>{for(let i=0;i<7;i++)k.sph(.3,[0x8a1c34,0x3a2a4a,0xc8b490,0x2f5a5a][i%4],P,-.5+(i%4)*.34,.74+(i%2)*.16,-.1+(i%3)*.14,1.2,.7,1,i,i)}));
 wx(.1,YC+3.4,11.4,()=>frame(k,1,1.2,'pCastle'),1);wx(.1,YC+2.3,5.1,()=>sconce(k,1));wx(.1,YC+3.1,12.1,()=>sconce(k,1));
 k.at(1.1,YC,4.5,X90,()=>{tbl(k,1.2,1,1.3,0x6a2e1a);k.at(0,1.3,0,0,()=>{k.lathe([[.2,0],[.06,.1],[.1,.4],[.04,.6]],BRASS,METAL);k.lathe([[.5,0],[.26,.62]],0xffcf7a,LIT,0,.55,0,0,0,0,14);k.light(0,.8,.3,0xffb050,6.5,1.2,1)})});
 k.at(3.4,YC,11.9,0,()=>{books(k,5,rng(8));k.at(.9,0,.6,0,()=>books(k,3,rng(18)))});

 /* ================= 2階の角：月の見える露台 ================= */
 const night=(w,h)=>{const p=[];for(let i=0;i<=14;i++){const a=i/14*Math.PI;p.push([Math.cos(a)*w/2,h-w/2+Math.sin(a)*w/2])}return[[-w/2,0],[w/2,0],...p]};
 wz(4.9,YC,0,()=>{const W=6.2,H=6.1,p=night(W,H);const q=ears(p),V3=[],U=[];for(const[x,y]of p){V3.push(x,y,.09);U.push(...cellUV(F_.night,clamp(x/W+.5,.01,.99),clamp(y/H,.01,.99)))}k.put(V3,p.flatMap(()=>[0,0,1]),U,q,0xffffff,TEXLIT);
  const out=[];for(let i=0;i<=14;i++){const a=i/14*Math.PI;out.push([Math.cos(a)*W/2,H-W/2+Math.sin(a)*W/2])}for(let i=0;i<14;i++)k.box(.5,.72,.7,0x8f6a58,BRICK,(out[i][0]+out[i+1][0])/2,(out[i][1]+out[i+1][1])/2-.1,.3,0,0,(i+.5)/14*Math.PI-Math.PI/2+Math.PI/2+Math.PI/2);for(const s of[-1,1])k.box(.7,H-W/2,.7,0x8f6a58,BRICK,s*W/2,0,.3);
  for(let i=0;i<9;i++)k.lathe([[.06,0],[.13,.3],[.05,.6],[.1,.95]],0x9aa6cc,P,-2.5+i*.625,0,.5);k.box(5.6,.16,.34,0xa9b4d8,P,0,.95,.5);k.light(.4,3.6,2.6,0x6a8cff,9,1.15,0)});
 k.at(4.7,YC,2.9,0,()=>{k.box(8.4,.06,4.6,0x7f7d98,TILE)});
 for(const[x,z,t,s]of[[1.2,1.3,0,1.5],[1.1,2.9,1,1.15],[2.6,1.1,1,1.1],[7.6,1.2,0,1.35],[8.2,2.6,2,1.1],[5.9,5.6,1,1.1],[8.6,5.5,2,1.2],[3.2,5.4,0,.95]])k.at(x,YC+.05,z,x,()=>plant(k,t,s));
 who('float',4.6,YC+.9,3,.7,b=>ghost(b,{face:'gLook',s:.95}));
 who('breathe',7.1,YC+.05,4.4,.7,b=>person(b,{skin:0x8cc26e,hair:0x23201f,head:'block',top:0x3f5a6a,bot:0x3a3a4c,face:'frankSad',pose:'sit',ex:b=>{for(const s of[-1,1])b.cyl(.07,.07,.16,0x9a9aa8,METAL,s*.56,-.18,0,0,0,X90)}}));
 k.at(7.1,YC,4.2,.7,()=>{k.cyl(.42,.5,.7,0x8a86a4,BRICK);});
 who('flap',5.2,YC+5.2,2.2,.6,b=>{bat(b,0x7a5048,1,'gLook');b.at(0,.38,.02,.1,()=>{b.box(1,.14,.7,0x5a4a2a,P);b.box(.95,.1,.68,CREAM,P,.02,.03,.02)})});
 k.at(6.5,YC,2,.6,()=>{k.sheet((u,v)=>[(u-.5)*2.4,.12+.34*Math.abs(Math.sin(u*7+v*3))*Math.sin(v*3.1)+.05,(v-.5)*1.5],14,8,0x241830);k.sheet((u,v)=>[(u-.5)*1+.3,.22+.3*Math.abs(Math.sin(u*5+v*4))*Math.sin(v*3.1),(v-.5)*.9+.3],8,6,0xa01a30)});

 /* ================= 2階の奥 右：おめかし部屋 ================= */
 k.at(12.2,YC,1,0,()=>mirrorT(k));
 who('breathe',12.3,YC,3.3,.55,b=>person(b,{skin:0xf0dce6,hair:0x241428,hs_:'curl',top:0x7a1236,bot:0x2a1028,skirt:0x8a1640,belt:GOLD,face:'lady',ear:'point',pose:'hold',ex:b=>{b.at(0,.42,0,0,()=>{b.cyl(.6,.6,.05,0x35183a);b.cyl(.36,.32,.4,0x35183a);b.tor(.36,.05,0xc8283c,P,0,.1,0,X90);b.sph(.12,0xe0405a,P,.3,.16,.24)},1,0,-.16);for(const s of[-1,1])b.sph(.06,0xffd24a,METAL,s*.5,-.18,.04)}}));
 k.at(12.3,YC,3.3,.55,()=>{k.at(.2,1.5,.78,0,()=>{k.tor(.19,.04,GOLD,METAL,0,.2,0);k.cyl(.17,.17,.03,0xa8bccc,GLOSS,0,.2,0,X90);k.cap([0,0,0],[0,-.26,0],.04,.04,GOLD,METAL)})});
 k.at(12.2,YC+1.52,1.1,0,()=>{candle(k,-1.35,0,.2,.4);candle(k,1.35,0,.2,.5);jar(k,0xd84a8a,.36,.13);k.at(.4,0,.1,0,()=>jar(k,0x5ab0d8,.3,.12));k.at(-.5,0,.2,0,()=>k.cyl(.07,.05,.24,0xc01c38,GLOSS));k.light(0,1,.7,0xff9a50,6,.9,0)});
 wz(16.3,YC+1,0,()=>{k.box(1.1,2.3,.08,0x6a2c1a,WOOD);for(const[x,c]of[[-.3,0x241828],[.15,0x6a1428],[.45,0x2a2a48]]){k.sph(.06,GOLD,METAL,x,2.1,.2);k.sheet((u,v)=>[x+(u-.5)*(.3+v*.5),2.1-v*2,.2+.1*Math.sin(u*14)],9,3,c)}},1);
 k.at(18.9,YC,2.3,.5,()=>coffin(k,0x5a2a3e,1));
 who('breathe',18.9,YC+.25,2.1,.5,b=>person(b,{skin:0xefe2ea,hair:0x1c141e,hs_:'spiky',top:0xc8c2ea,tm:STRIPE,bot:0x8078b0,face:'sleep',ear:'point',pose:'wave',h:.9}));
 wz(18.6,YC+2.9,0,()=>frame(k,1.5,1.9,'pCount'));wz(13,YC+4.4,0,()=>{k.poly([[-.6,.8],[.6,.8],[.55,0],[0,-.7],[-.55,0]],.12,0x7a7f90,METAL);k.box(.14,1.3,.05,GOLD,METAL,0,-.5,.07);k.box(1,.14,.05,GOLD,METAL,0,.1,.07)});
 wz(10,YC+2.6,0,()=>sconce(k,2));wz(20.6,YC+2.7,0,()=>sconce(k,2));k.at(15.2,YC,4.8,.3,()=>{books(k,4,rng(66));});k.at(20.7,YC,4.7,0,()=>plant(k,0,1.3));
 k.at(15.4,YC,2.9,.7,()=>{k.cyl(.5,.5,.12,OAK,WOOD,0,1.1,0);k.cyl(.07,.1,1.1,OAK,WOOD);k.cyl(.36,.4,.08,OAK,WOOD);goblet(k,-.16,1.22,.1);goblet(k,.2,1.22,-.05,0xd8c060)});
 k.at(17.3,YC,5.3,-.3,()=>vase(k,0x7a3a6a));k.at(10.4,YC,4.9,0,()=>rug(k,2.4,1.8,0x5a1f5a));

 /* ================= 居間（左） ================= */
 wx(CX,YB,12.1,()=>fireplace(k));wx(CX+.2,YB+4.25,12.1,()=>frame(k,1.7,1.25,'pLake'));
 k.at(CX+.7,YB+3.3,12.1,X90,()=>{candle(k,-1.9,0,.1,.5);candle(k,-1.55,0,.2,.34);candle(k,1.9,0,.1,.56);skull(k,1.35,0,.15,-.5,.8);k.at(-1.05,0,.2,-.5,()=>{k.cyl(.2,.24,.5,0xf4e6c6);k.pic(.4,.4,F_.candle,0,.27,.24,0,0,0,0xffffff,DECAL);k.sph(.07,0xffb030,LIT,0,.62,0,.8,1.6,.8)})});
 wx(CX+.05,YB+1.5,15.1,()=>{k.box(.9,1.9,.3,0x4a2018,WOOD);k.poly([[-.55,0],[.55,0],[0,.6]],.34,0x5a2a1c,WOOD,0,1.9,.15);k.pic(.7,.7,F_.clock,0,1.3,.32,0,0,0,0x4a2018);k.box(.5,.7,.05,0x1a0c10,P,0,.14,.3);k.rod([0,.9,.34],[.1,.3,.34],.02,GOLD,METAL);k.sph(.1,GOLD,METAL,.1,.3,.34,1,1,.4)});
 wx(CX,YB+1.2,17.6,()=>{windowA(k,1.8,3.3);curtain2(k,2.5,3.9)});wx(CX+.05,YB+2.3,20,()=>frame(k,1.1,1.4,'pLady'));
 wx(CX,YB+2.9,8.9,()=>{for(let i=0;i<3;i++)k.at((i-1)*.75,0,.14,0,()=>bat(k,0x3a2a38,.7),.7)});
 k.at(CX+.9,YB,9.3,0,()=>{vase(k,0xa8542c);for(const[x,c]of[[-.14,0x6a5a4a],[.1,0x8a5a2a],[.02,0x3a3038]])k.rod([x*.5,.8,0],[x*2.2,2.5,x],.04,c,WOOD);k.cone(.2,.5,0xc89a4a,FUR,.24,2.2,.1,0,0,-.2);k.sph(.16,0x3a3038,METAL,-.32,2.5,-.12,1,1.3,.4)});
 k.at(11.4,YB,13.4,.0,()=>rug(k,6.4,6.6,0x7a1630));
 k.at(11.3,YB,10.2,0,()=>sofa(k,2.9,0x8c1a30));/* 奥の赤いソファ（背は -z） */
 who('breathe',11.3,YB+.02,10.5,.35,b=>person(b,{skin:0x8cc26e,head:'block',top:0x5a78b8,tm:STRIPE,bot:0x5a78b8,bm:STRIPE,fat:1.25,face:'sleep',pose:'sit',ex:b=>{for(const s of[-1,1])b.cyl(.07,.07,.16,0x9a9aa8,METAL,s*.56,-.18,0,0,0,X90)},tilt:.2}));
 k.at(11.45,YB+1.3,11.25,.35,()=>openBook(k,1,0x7a2230),1,.5);
 k.at(8.6,YB,16.3,X90+.1,()=>sofa(k,2.7,0x4a2a68));
 who('jump',8.8,YB+.45,15.5,1.1,b=>person(b,{skin:0xf0dce4,hair:0x1c141e,hs_:'spiky',top:0xd02c40,tm:STRIPE,bot:0xd02c40,bm:STRIPE,face:'boy',ear:'point',pose:'cheer',h:.78}));
 k.at(11.6,YB,13.4,.0,()=>{tbl(k,2.6,1.7,.95,0x6a2e1a,0x3f6a4a);k.at(-.7,.97,.2,0,()=>{k.box(.5,.03,.66,0xc8283c,P,0,0,0,.4);k.pic(.44,.6,F_.cards,0,.05,0,-X90,0,.4);});k.pic(1,1,F_.puzzle,.3,.995,-.1,-X90,0,.15);for(const[x,z]of[[-.95,-.4],[-.6,-.5]]){k.box(.2,.2,.2,0xf6f0e4,P,x,.95,z,x*3);k.sph(.035,0x241420,P,x,1.15,z)}goblet(k,1,.95,.5,0x3a1a10);k.at(1,.95,-.5,0,()=>k.box(.34,.5,.24,0x3f9a3a,P));popcorn(k,-.2,.96,.6);popcorn(k,-.05,.96,.66)});
 who('float',10.6,YB+.1,16.5,.9,b=>ghost(b,{face:'gCry',s:.95,col:0xa8ecf4,arms:[[[.48,1.15,.2],[.34,1.3,.58]],[[-.48,1.15,.2],[-.34,1.3,.58]]]}));
 k.at(12.6,YB,18.1,Math.PI+.2,()=>{sofa(k,3.2,0x8c1a30);});k.at(12.6,YB,18.1,.2,()=>{/* 毛布 */const q=[[.3,.93],[.9,.96],[1.38,.96],[1.64,.74],[1.62,.44],[1.3,.22],[1,.16]];k.sheet((u,v)=>{const a=clamp(v*6,0,5.999),i=a|0,f=a-i;return[(u-.5)*2.6+.05*Math.sin(v*9),lerp(q[i][0],q[i+1][0],f)+(v<.01?.1*Math.sin(u*13):0),lerp(q[i][1],q[i+1][1],f)+.05*Math.sin(u*16)]},22,12,0x3f9a4c);for(const[x,y]of[[-.7,.9],[0,.7],[.7,1],[-.35,1.25],[.4,1.3]])k.pic(.42,.42,F_.skull,x,y*.86+.1,1.04,0,0,0,0xe8f0d8,DECAL);pumpkin2(k,1.15,1.52,.35)});
 k.at(15.2,YB,15.6,-X90-.1,()=>sofa(k,2.3,0x4a2a68));
 who('breathe',14.7,YB-.06,15.4,-.9,b=>person(b,{skin:0x8cc26e,head:'block',top:0x4a8a6a,bot:0x3a3a54,face:'frankSad',pose:'sit',h:.82}));
 k.at(15,YB,18.3,0,()=>{tbl(k,1.3,1.1,1,0x5a2818);k.at(0,1,0,0,()=>{k.sph(.45,0xa8dcec,GLOSS,0,.42,0,1,.92,1);k.tor(.3,.04,0xd8f4ff,GLOSS,0,.8,0,X90);k.at(.02,.42,.38,.4,()=>{k.sph(.14,0xff7a1c,GLOSS,0,0,0,1.3,.9,.6);k.cone(.12,.2,0xff9a3c,P,-.16,0,0,0,0,X90,4);k.sph(.03,INKC,P,.1,.04,.08)})})});
 k.at(9,YB,18.9,.3,()=>{k.cyl(.55,.55,.1,OAK,WOOD,0,.9,0);k.cyl(.08,.12,.9,OAK,WOOD);k.cyl(.4,.44,.1,OAK,WOOD);k.at(0,1,0,0,()=>{k.at(-.14,0,0,.3,()=>{k.box(.36,.6,.3,0xe8a52c,P);k.poly([[-.18,0],[.18,0],[0,.2]],.3,0xf0e4cc,P,0,.6,0);k.pic(.3,.34,F_.jack,0,.3,.16,0,0,0,0xffffff,DECAL)});k.tor(.15,.08,0x8a3a6a,GLOSS,.26,.09,.18,X90)})});
 k.at(9.2,YB,20.6,.5,()=>{k.cyl(.3,.3,.9,0xe8d8b0,P,-.2,.3,0,0,0,X90-.1);for(let i=0;i<16;i++)popcorn(k,.5+r()*1.2,0,r()*1-.4)});
 k.at(7.6,YB,21.2,0,()=>plant(k,0,1.2));

 /* ================= 音楽の角 ================= */
 k.at(9.1,YB,7.1,0,()=>piano(k));k.at(8.2,YB+2.55,7.2,0,()=>candle(k,0,0,0,.6,0xc8202c));k.at(9.9,YB+2.52,7.1,-.1,()=>{k.at(0,.52,0,0,()=>frame(k,.8,.7,'pFlower',GOLD,.09))});
 wz(11.9,YB+1,CX,()=>{windowA(k,1.5,3.3);curtain2(k,2.2,3.9)});k.at(13,YB,7.5,.35,()=>guitar(k),1,-.14);k.at(11.5,YB,7.5,-.1,()=>guitar(k,0x8a3a1c),.78,-.14);
 who('float',13.4,YB+.2,9,.5,b=>ghost(b,{face:'gHappy',s:1.02,arms:[[[.5,1.2,.2],[.4,1.05,.6]],[[-.5,1.2,.2],[-.3,1,.62]]],ex:b=>b.at(.05,.8,.72,0,()=>{b.sph(.3,0x9a6a3a,FUR);b.at(.1,.26,.14,.2,()=>catHead(b,0x9a6a3a,'catShock'),.72)})}));
 k.at(13.9,YB,11.2,0,()=>{k.cyl(.95,.9,.26,0x8c1a2c,P);k.tor(.86,.17,0x6a1020,P,0,.28,0,X90);});who('breathe',13.9,YB+.28,11.2,.6,b=>cat(b,0x3a3038,'catShut','loaf'));
 wz(9.3,YB+4.15,CX,()=>{k.pic(1,1,F_.skull,0,.1,.06,0,0,0,0xffffff,DECAL)},.6);

 /* ================= 台所 ================= */
 k.at(17.3,YB,CX+.62,0,()=>stove(k));k.at(16.7,YB+1.42,CX+.7,0,()=>potC(k,0x9a8ab0,0xa04ae0,.36,.62));k.at(17.8,YB+1.42,CX+.75,0,()=>{potC(k,0xb0aab4,0xe08a2a,.46,.56);});
 k.at(20.3,YB,CX+.6,0,()=>{k.box(3,1.3,1.1,0x7a3a1e,WOOD,0,0,0);k.box(3.1,.14,1.2,0x9a8a80,BRICK,0,1.3,0);for(let i=0;i<3;i++){k.box(.86,.9,.06,0x8c4624,WOOD,-1+i,.25,.55);k.sph(.06,GOLD,METAL,-.7+i,.75,.6)}bread(k,-1,1.44,.1,.4);bread(k,-.6,1.44,.34,-.3);k.at(.1,1.44,.1,0,()=>jar(k,0xc04a2a,.5));k.at(.6,1.44,.2,0,()=>jar(k,0x5a9a3a,.42));k.at(1.1,1.44,.1,0,()=>potC(k,0x8a5a3a,0x6ac03a,.3,.34))});
 wz(17.4,YB+3.1,CX,()=>{k.rod([-1.5,.9,.3],[1.5,.9,.3],.04,BRASS,METAL);[[-1.2,.36],[-.55,.28],[.1,.24],[.65,.3],[1.25,.22]].forEach(([x,R],i)=>{k.rod([x,.9,.3],[x,.5,.3],.03,IRON,METAL);i%2?(k.cyl(.07,.07,.5,0xa8a4b0,METAL,x,.05,.3),k.sph(.12,0xa8a4b0,METAL,x,.02,.32,1,1,.4)):k.cyl(R,R*.85,.12,[0x6a6470,BRASS,0xb0562a][i>>1],METAL,x,.34-R*.3,.22,X90)})});
 for(const y of[0,1])wz(20.1,YB+2.2+y*1.05,CX,()=>{k.box(3.4,.12,.62,OAK,WOOD,0,0,.34);for(const s of[-1,1])k.box(.12,.34,.5,OAK,WOOD,s*1.5,-.32,.28);for(let i=0;i<7;i++)k.at(-1.45+i*.48,.12,.34,0,()=>jar(k,[0xc8a03a,0x8a3a2a,0x5a8a3a,0xe08a2a,0x7a3a8a,0xd8c8a0,0xb04a5a][(i+y*3)%7],.46+.12*((i*3+y)%3)*.5,.18))});
 wz(15.5,YB+2.5,CX,()=>{for(let i=0;i<5;i++){k.rod([-.6+i*.28,.9,.14],[-.6+i*.28,.5,.14],.015,0xb08a50);for(let j=0;j<3;j++)k.sph(.1,i%2?0xf0e6d0:0xc83a2a,GLOSS,-.6+i*.28,.46-j*.17,.16)}k.box(1.6,.08,.16,OAK,WOOD,0,.9,.12)});
 who('float',17.5,YB+.35,9.4,.45,b=>ghost(b,{face:'gO',s:1.3,col:0xc4ecff,arms:[[[.5,1.3,.1],[.9,1.35,-.1],[.95,1.55,-.5]],[[-.5,1.15,.2],[-.34,.95,.62]]],ex:b=>{b.at(-.1,.92,.72,.1,()=>openBook(b,.9,0x6a3a1a),1,.9);b.at(0,2.08,-.02,0,()=>{b.cyl(.4,.42,.3,0xffffff);b.one(()=>{for(let i=0;i<6;i++)b.sph(.28,0xffffff,P,Math.sin(i*1.05)*.3,.46,Math.cos(i*1.05)*.3);b.sph(.34,0xffffff,P,0,.56,0)})},1,0,-.08)}}));
 k.at(15.1,YB,8.3,0,()=>cauldron(k,0xa04af0,.62));
 k.at(18,YB,12.1,0,()=>{tbl(k,5,1.5,1.35,0x8a4422);k.at(0,1.35,0,0,()=>{for(const[x,z,rr]of[[-2,.1,.3],[-1.5,-.3,.22],[1.9,-.2,.3]])k.at(x,0,z,x,()=>pumpkin(k,rr));k.box(.9,.07,.6,0xc8853c,WOOD,-.6,0,.2,.2);for(let i=0;i<5;i++)k.cyl(.1,.1,.05,0xe8702a,P,-.85+i*.12,.07,.2,0,0,0,9);k.box(.5,.02,.12,0xd0d4dc,METAL,-.35,.08,.36,.5);candle(k,.1,0,-.35,.34);k.sph(.16,0xe8a030,P,.1,.05,-.35,1.3,.5,1.2);for(let i=0;i<4;i++)plate(k,.75,i*.06,-.25,.3,i%2?0xa8a0b0:0x6a5a70);k.at(1.1,0,.3,0,()=>jar(k,0x9a3ad0,.5,.2));k.at(1.5,0,.25,0,()=>k.lathe([[0,0],[.2,0],[.08,.36],[.08,.5]],0xb04ae0,GLOSS));fruit(k,.5,0,.4,0xd8242c);fruit(k,.3,0,.5,0x6ab03a);k.at(2.25,0,.35,0,()=>k.cyl(.16,.13,.3,0xe8dcc8,GLOSS))});});
 k.at(21.2,YB,9.6,-.3,()=>{k.cyl(.55,.5,1.2,0x8a5224,WOOD);for(const y of[.25,.85])k.tor(.55,.04,IRON,METAL,0,y,0,X90);for(let i=0;i<7;i++)fruit(k,Math.sin(i*.9)*.34*(i?1:0),1.12+(i?0:.08),Math.cos(i*.9)*.34*(i?1:0),i%3?0xc81e2c:0x86b83a)});

 /* ================= 食堂（手前の角） ================= */
 k.at(18,YB,17.9,0,()=>rug(k,6.2,5.8,0x4f2470));
 k.at(18,YB,17.7,0,()=>{tbl(k,4.2,2.3,1.3,0x7a3a1e);k.box(3.4,.03,2.34,0x8a1c34,P,0,1.3,0);for(const s of[-1,1])k.box(3.4,.5,.03,0x8a1c34,P,0,.83,s*1.17);k.at(0,1.33,0,0,()=>{k.at(-.9,0,.1,.5,()=>turkey(k));k.at(1.35,0,.3,-.5,()=>turkey(k),.9);k.at(.15,-.1,-.1,0,()=>cauldron(k,0xe8842a,.5));bread(k,-1.6,0,.6,.5);bread(k,-.25,0,.8,-.3);plate(k,.6,0,.75);plate(k,-1.5,0,-.6);plate(k,1.2,0,-.7);goblet(k,-.5,0,-.75);goblet(k,.85,0,-.75);goblet(k,1.75,0,.75,0xd8a02a);goblet(k,-1.9,0,.1);for(const[x,z,c]of[[.55,.72,0x6ac03a],[.68,.8,0xd8242c],[-1.5,-.6,0xe8a030]])k.sph(.1,c,GLOSS,x,.14,z);k.at(.85,0,.1,0,()=>{candelabra(k,.7,3)},.9)})});
 const sitAt=(x,z,ry,o)=>{k.at(x,YB+.08,z,ry,()=>chair(k));if(o)who('breathe',x,YB+.1,z,ry,b=>person(b,o))};
 sitAt(16.7,15.9,0,{skin:0xf0e2ea,hair:0x1c141e,hs_:'slick',top:0xf4ecdc,sleeve:0x2a1830,vest:0x7a1a2c,bot:0x2a2030,cape:[0x1e1424,0xa81a30],face:'vampJoy',ear:'point',pose:'eat'});
 sitAt(19.3,15.9,-.1,{skin:0x8cc26e,head:'block',top:0x3a5a48,bot:0x3a3040,face:'frankJoy',pose:'eat',fat:1.15,ex:b=>{for(const s of[-1,1])b.cyl(.07,.07,.16,0x9a9aa8,METAL,s*.56,-.18,0,0,0,X90)}});
 sitAt(20.9,17.7,-X90,0);sitAt(15.1,17.9,X90,{skin:0xe4d8b4,top:0xddcfa8,bot:0xd6c69c,shoe:0xddcfa8,face:'mummy',ear:'no',tm:WRAPM,bm:WRAPM,pose:'eat'});
 k.at(17.2,YB+.08,20,Math.PI,()=>chair(k));k.at(19.1,YB,20.3,2.2,()=>chair(k));
 who('hop',20.9,YB+1,17.7,-.5,b=>{b.at(0,0,0,0,()=>{b.sph(.36,0x6a6884,P,0,.34,0,1,1.1,.9);b.sph(.24,0xb8b4cc,P,0,.3,.17,1,1.1,.6);b.at(0,.92,.05,0,()=>bat(b,0x6a6884,.5))})});
 k.at(20.8,YB,20.4,.4,()=>crate(k,0xa8642c,()=>{for(let i=0;i<10;i++)fruit(k,-.36+(i%4)*.24,.5+(i>5?.1:0),-.2+(i%3)*.2,[0xd8242c,0xe8a030,0x6ab03a][i%3]);bread(k,.1,.66,0,.5)}));
 k.at(14.4,YB,20.7,.2,()=>{books(k,5,rng(31))});k.at(12.5,YB,20.9,0,()=>{pumpkin(k,.5,1);k.at(.9,0,.2,0,()=>pumpkin(k,.3,0));});
 for(const[x,z]of[[16.4,21.3],[17.3,21.2],[19.7,21.5],[11.2,21.2],[10.3,20.8]])k.rod([x,YB+.06,z],[x+.4,YB+.06,z+.15],.05,0xf0e6d0);
 k.at(21.3,YB,13.9,-.4,()=>candelabra(k,1.9,3));k.light(18,YB+2.9,17.4,0xff9a4a,9,1.25,0);

 /* ================= 玄関ホール（z向きの壁） ================= */
 wz(8.6,2.9,BX+.02,()=>oval(k,.62,'pFrank'));wz(10.4,2.1,BX+.02,()=>frame(k,.9,1.2,'pFamily'));wz(10.5,3.9,BX+.02,()=>frame(k,.8,.6,'pBones'));wz(12.5,2.9,BX+.02,()=>frame(k,1.7,2.4,'pCount',0xb87a2a,.2));wz(16.2,3.2,BX+.02,()=>frame(k,1.2,1.5,'pFlower'));
 wz(15,2.7,BX+.05,()=>sconce(k,1));wz(7.2,2.9,BX+.05,()=>sconce(k,2));wz(20.9,3.1,BX+.05,()=>sconce(k,1));
 wz(18.6,0,BX,()=>{/* 小窓と貝のドア */k.poly(night(2.2,4.1),.24,0x8a5a3a,BRICK,0,0,.06);k.poly(night(1.7,3.75),.2,0x4a2418,WOOD,0,0,.12);for(const x of[-.42,0,.42])k.box(.05,3.2,.05,0x2a1410,P,x,0,.22);for(const y of[.6,2.3])k.box(1.5,.14,.06,IRON,METAL,0,y,.23);k.sph(.1,GOLD,METAL,.6,1.5,.3);k.tor(.16,.04,GOLD,METAL,0,2,.3)});
 /* 鎧たち */
 k.at(7.7,0,23.2,.35,()=>armor(k,0x8d93a4));k.at(13.9,0,23.1,.3,()=>armor(k,0x7a7f94,0));
 who('breathe',10,0,24.6,1,b=>person(b,{skin:0xf0dcc8,hair:0x2a1c24,hs_:'bun',top:0x2a2438,bot:0x3a3048,skirt:0x2a2438,apron:0xd02c3a,am:PLAID,face:'maid',pose:'hips',ex:b=>{b.sph(.56,0xffffff,P,0,.08,-.03,1,1,1,0,0,0,(x,y,z)=>y>.62&&z>-.3)}}));
 k.at(11.8,0,23,0,()=>{k.box(2.4,.16,.8,OAK,WOOD,0,.7,0);for(const s of[-1,1])k.box(.2,.7,.7,OAK,WOOD,s*1,0,0);for(let i=0;i<4;i++)shoe(k,-.9+i*.46,0,.1,.1*i,[0x6a3a1c,0x2a2a3a,0x7a1a2a,0x4a5a2a][i]);k.sheet((u,v)=>[(u-.5)*1.3-.3,.9+.1*Math.sin(u*8)*v-(v>.7?(v-.7)*1.8:0),(v-.5)*1],10,7,0x8a3a2a);pillow(k,.8,1.1,0,.2,0xc8a06a)});
 who('wag',13.6,0,25.1,.95,b=>dog(b));
 who('float',16,.35,24.9,.6,b=>ghost(b,{face:'gHappy',s:.95}));
 k.at(15.9,0,23.1,0,()=>{k.cyl(.42,.34,1,0x6a4a5a,METAL);for(const[a,c]of[[-.2,0x2a2438],[.2,0x8a1c30],[0,0x2f5a5a]])k.at(a,.2,a*.5,0,()=>{k.cone(.16,1.3,c,P,0,1.7,0,Math.PI);k.rod([0,.3,0],[0,2.1,0],.03,DARK,WOOD);k.tor(.1,.03,BRASS,METAL,.1,2.1,0,0,0,0,Math.PI)},1,0,-a)});
 wz(20.9,.2,BX,()=>{k.rod([0,0,.3],[0,0,.3],.01,DARK);k.cyl(.5,.42,1.3,0x8a5224,WOOD,0,0,.7);k.tor(.5,.04,IRON,METAL,0,1,.7,X90);for(let i=0;i<4;i++)k.rod([(i-1.5)*.2,1,.7],[(i-1.5)*.4,2.4,.5],.05,[0xc8853c,0x6a3a1c][i%2],WOOD)});
 k.at(14,0,26.8,0,()=>rug(k,11,2.6,0x8c1426));
 /* 階段まわり */
 who('float',7.5,1.9,27.6,1.1,b=>ghost(b,{face:'gLaugh',s:1.5,col:0xd6f0ff,tail:1,arms:[[[.5,1.1,.2],[.3,.95,.62]],[[-.5,1.1,.2],[-.26,.92,.64]]]}));
 const st=(z,x=3,f)=>{const i=clamp(Math.floor((z-CZ)/dz),0,N-1),y=YC-(i+1)*dy+dy*.98+.05;k.at(x,y,CZ+(i+.5)*dz,0,()=>f(k))};const stY=z=>YC-(clamp(Math.floor((z-CZ)/dz),0,N-1)+1)*dy+dy*.98+.06,stZ=z=>CZ+(Math.floor((z-CZ)/dz)+.5)*dz;
 who('float',4.3,stY(21.2)+.1,stZ(21.2),.8,b=>ghost(b,{face:'gCalm',s:.95,col:0xf4f4f8,arms:[[[.45,1.1,.25],[.14,1.08,.66]],[[-.45,1.1,.25],[-.14,1.05,.66]]],ex:b=>{b.at(0,1,.76,0,()=>{b.cyl(.13,.17,.2,0xffffff,GLOSS);b.tor(.07,.025,0xffffff,GLOSS,.2,.1,0)})}}));
 who('hop',3.4,stY(25),stZ(25),.6,b=>person(b,{skin:0x8cc26e,head:'block',top:0xe8e0c4,tm:STRIPE,bot:0xe8e0c4,bm:STRIPE,face:'frankJoy',pose:'run',ex:b=>{for(const s of[-1,1])b.cyl(.07,.07,.16,0x9a9aa8,METAL,s*.56,-.18,0,0,0,X90)}}));k.at(4.5,stY(25)+2,stZ(25)+.8,.6,()=>lantern(k,1));k.light(4.6,stY(25)+2.3,stZ(25)+1,0xffa040,6,1.1,0);
 who('float',1.7,stY(27.3)+.1,stZ(27.3),.7,b=>ghost(b,{face:'gLook',s:.9,arms:[[[.46,1.05,.2],[.3,.9,.6]],[[-.46,1.05,.2],[-.3,.9,.6]]],ex:b=>b.at(0,.95,.7,0,()=>openBook(b,.8,0x8a3a1a),1,.9)}));
 who('hop',3.9,stY(29.2),stZ(29.2),.5,b=>person(b,{skin:0xf0dce4,hair:0x2a1c2a,hs_:'spiky',top:0xe8c8a8,bot:0xe8c8a8,face:'vampFear',ear:'point',pose:'run',h:.86}));
 for(const[z,x]of[[22,2],[23.1,4.2],[24,1.6],[26.3,4.6],[28.2,2],[30.3,2.2],[31.3,4.2],[32.2,2.6],[26.2,2.3]]){k.at(x,stY(z),stZ(z),0,()=>{garlic(k,0,0,0);garlic(k,.3,0,.1)})}
 st(30.6,1.6,()=>{skull(k,0,0,0,.4,1);candle(k,0,.55,0,.24,0x8a4ac0)});st(32.6,1.7,()=>pumpkin(k,.4,1));
 for(const[z,c]of[[22.4,0xc01c2a],[25.2,0xc01c2a],[27,0x7a2a9a],[30.4,0xc01c2a]])k.at(CX+.12,Math.max(1,YC-(z-CZ)*dy/dz)+1.1,z,X90,()=>bauble(k,c));
 for(const z of[23.7,28.6])k.at(CX+.16,YC-(z-CZ)*dy/dz+.3,z,X90,()=>{k.rod([0,.9,0],[0,.2,0],.025,0xb08a50);k.at(0,-.66,0,0,()=>lantern(k,1))});k.light(CX+1.3,4.6,27.5,0xff8a30,7,.9,0);
 k.at(7.3,0,30.9,.6,()=>{k.box(1.9,.7,.9,0x7a1a2c,P,0,.2,0);k.box(2,.2,1,0x4a2018,WOOD)});who('breathe',7.3,.1,31,.7,b=>person(b,{skin:0xf2e2ec,hair:0x1a1420,hs_:'short',top:0x1e1a26,bot:0x3a4260,face:'emo',ear:'point',pose:'sit',ex:b=>{b.tor(.56,.05,0x2a2a34,GLOSS,0,0,0,0,0,0,Math.PI);for(const s of[-1,1])b.cyl(.17,.17,.14,0xd02c40,GLOSS,s*.5,-.03,0,0,0,X90)}}));
 k.at(7.2,0,33.3,0,()=>plant(k,0,1.7));k.at(1.4,0,AZ-.45,0,()=>0);

 /* ================= 大広間（x向きの壁・右手） ================= */
 wx(BX+.02,2.9,20.6,()=>frame(k,1.3,1.6,'pLady'));wx(BX+.02,3,18.2,()=>frame(k,1.6,2.1,'pCount',0xb87a2a,.18));wx(BX+.02,2.7,15.8,()=>oval(k,.64,'pBones'));wx(BX+.02,3.3,12.2,()=>frame(k,1.4,1.5,'pFamily'));
 wx(BX+.05,2.8,19.5,()=>sconce(k,1));wx(BX+.05,2.9,14,()=>sconce(k,2));wx(BX+.05,2.9,8.2,()=>sconce(k,2));
 k.at(BX+.55,0,10.2,X90,()=>clockG(k));wx(BX,0,5,()=>{k.poly(night(2.4,4.6),.24,0x8a5a3a,BRICK,0,0,.06);k.poly(night(1.9,4.2),.2,0x1a0c14,P,0,0,.1);for(let i=0;i<5;i++)k.rod([-.7+i*.35,0,.24],[-.7+i*.35,3.9-Math.abs(i-2)*.35,.24],.05,IRON,METAL);for(const y of[1,2.4])k.rod([-.9,y,.24],[.9,y,.24],.05,IRON,METAL);for(const s of[-1,1])k.sph(.1,0xffe04a,LIT,s*.17,2,.22,1,.7,.3)});
 wx(BX+.02,YB+2.9,3.2,()=>{k.pic(2.4,4.2,F_.banner,0,0,.1);k.rod([-1.4,2.1,.16],[1.4,2.1,.16],.07,GOLD,METAL)});
 k.at(26,0,1.1,0,()=>organ(k));wz(26,9.6,0,()=>{windowA(k,3.2,6,'night');curtain2(k,4.6,6.9,0x7a1430)});k.light(26,11,2.6,0x6a8cff,8,.7,0);
 who('breathe',25.9,.0,3.1,Math.PI-.5,b=>{b.at(0,0,0,0,()=>{b.cyl(.4,.34,.7,0x5a2436,WOOD)});person(b,{skin:0xe8dcea,hair:0x3a2a4a,hs_:'slick',top:0x2a1830,bot:0x2a1830,cape:[0x1c1222,0xa81a30,1.3],face:'vampJoy',ear:'point',pose:'eat'})});
 k.at(28.9,0,4.6,-.5,()=>{k.at(0,0,0,0,()=>tombstone(k));});
 k.at(26.2,0,12.6,0,()=>{k.cyl(3,3,.05,GOLD,P,0,0,0,0,0,0,34);k.cyl(2.85,2.85,.07,0x5a1440,RUG,0,0,0,0,0,0,34);k.cyl(1.2,1.2,.09,0xa8741c,P,0,0,0,0,0,0,28);k.cyl(1.1,1.1,.11,0x6a1a30,RUG,0,0,0,0,0,0,28)});
 who('spin',26.2,.12,12.6,.8,b=>{b.at(-.55,0,0,.9,()=>skeleton(b,'dance',b=>{b.cyl(.36,.34,.5,0x1e1824,P,0,.34,0);b.cyl(.56,.56,.05,0x1e1824,P,0,.34,0);b.tor(.35,.04,0xc8283c,P,0,.42,0,X90)}));b.at(.62,0,.1,-.9,()=>{skeleton(b,'dance',b=>{b.sph(.14,0xe0405a,P,.3,.3,.1);b.sph(.1,0xffb0c0,P,.14,.4,.12)});b.lathe([[.28,1.5],[.34,1.05],[.95,.1],[.9,.08]],0xe070a8,P,0,0,0,0,0,0,18)})});
 k.at(26.2,YC+1,12.6,0,()=>0);
 k.at(23.4,0,16.6,.9,()=>vase(k,0x3a5a7a),1.3);k.at(28.8,0,8.2,-.6,()=>globe(k));k.at(28.9,0,16.4,-.7,()=>candelabra(k,2.3,3));k.light(28.5,2.9,16.2,0xff9a40,7,.9,0);
 k.at(28.3,0,19.4,-.6,()=>{shelfLow(k)});
 who('breathe',25.4,0,19.2,.7,b=>person(b,{skin:0xf3d2b4,hair:0xd8702a,hs_:'long',top:0x4a2a78,bot:0x2a1a3a,skirt:0x4a2a78,belt:GOLD,face:'witch',pose:'wave',ex:b=>{b.at(0,.36,-.02,0,()=>{b.cyl(.82,.82,.06,0x35205a);b.cone(.46,1.05,0x35205a,P,0,.05,0,-.12);b.tor(.45,.06,0xe8a030,P,0,.12,0,X90)},1,-.1)}}));
 k.at(26.6,0,20.7,0,()=>{cauldron(k,0x6ae03a,.85);for(let i=0;i<7;i++)k.cap([Math.sin(i)*.9-.2,.07,Math.cos(i)*.9],[Math.sin(i)*.9+.3,.1,Math.cos(i)*.9+.2],.07,.07,0x5a3018,WOOD);k.light(0,2,.4,0x6aff4a,5.5,.8,0)});
 k.at(23.3,0,22.9,.3,()=>{pumpkin(k,.62,1);k.at(.95,0,.5,.3,()=>pumpkin(k,.42,1));k.at(.1,0,1,.5,()=>pumpkin(k,.34,0,0xd8a03a));k.light(.2,1,1.4,0xffa030,5,.8,0)});
 who('float',28,.3,23.6,.3,b=>ghost(b,{face:'gCalm',s:1,col:0xe8dcff,ex:b=>{b.at(.35,2.0,0,0,()=>{b.cyl(.34,.3,.4,0x2a2034);b.cyl(.5,.5,.05,0x2a2034)},1,0,-.3)}}));
 who('breathe',20.5,0,29.6,.9,b=>mummyP(b,'run',{face:'mummy'}));
 k.at(22.6,0,30.6,.6,()=>chest(k,0x7a3c1c,1,()=>{for(let i=0;i<34;i++)coinS(k,-.56+r()*1.1,.66+r()*.2,-.3+r()*.6,r);goblet(k,.3,.7,0,0xe8a52c,1.2);k.sph(.13,0x3ad0a0,GLOSS,-.2,.9,.1);k.sph(.12,0xe03a5a,GLOSS,.1,.92,.2)}));
 for(let i=0;i<22;i++)coinS(k,21.2+r()*3,.02,31+r()*1.8,r);
 k.at(26.3,0,29.2,.7,()=>coffin(k,0x6a3a24,0));k.at(26.2,.62,29,.7,()=>{skull(k,.1,0,.3,0,1);candle(k,-.3,0,-.5,.3);candle(k,.35,0,-.7,.44,0xc8202c)});
 who('breathe',24.3,0,26.5,.5,b=>{person(b,{skin:0x8a6244,hair:0x6a4630,top:0x8a5a34,tm:FUR,sleeve:0x7a5034,bot:0x3f5578,face:'wolf',ear:'no',pose:'hips',fat:1.2,ex:b=>{for(const s of[-1,1])b.cone(.17,.42,0x6a4630,P,s*.3,.34,0,0,0,-s*.25,5);b.sph(.58,0x6a4630,FUR,0,0,-.06,1.06,1.02,1,0,0,0,(x,y,z)=>y>.5+z*.4||z<-.1)}})});
 k.at(28.4,0,26.4,-.5,()=>{plant(k,2,1.8)});k.at(28.6,0,32.6,-.4,()=>{pumpkin(k,.7,1);k.at(-1.1,0,.4,.2,()=>pumpkin(k,.45,0));k.light(-.4,1,1,0xffa030,5,.7,0)});
 k.at(16.6,0,32.2,.3,()=>{k.cyl(.8,.8,.14,OAK,WOOD,0,1.2,0,0,0,0,20);k.lathe([[.1,0],[.16,.4],[.08,.8],[.2,1.2]],OAK,WOOD);for(let i=0;i<3;i++)k.cap([0,.35,0],[Math.sin(i*2.1)*.6,.06,Math.cos(i*2.1)*.6],.09,.07,OAK,WOOD);k.at(-.3,1.34,0,.3,()=>openBook(k,.8,0x3a5a8a));goblet(k,.45,1.34,.1);candle(k,.25,1.34,-.45,.36);k.light(0,2.4,.4,0xff9a40,5.5,.8,0)});
 k.at(14.5,0,32.6,X90+.3,()=>chair(k));
 who('breathe',14.5,.02,32.6,X90+.1,b=>skeletonSit(b));
 k.at(10.9,0,29.4,.4,()=>{for(let i=0;i<3;i++)k.at((i-1)*.8,0,(i%2)*.4,i,()=>books(k,3+i,rng(50+i)))});
 k.at(11.3,0,33.3,.7,()=>crate(k,0x8a5224,()=>{for(let i=0;i<5;i++)skull(k,-.34+(i%3)*.34,.36+(i>2?.22:0),(i%2)*.24-.12,i,.8)}));
 k.at(18.9,0,33.6,.2,()=>tombstone(k,0x6c6a80));k.at(24.8,0,33.5,0,()=>{k.cyl(.6,.6,.1,0x3a2434,P);});
 who('hop',24.6,0,32.6,.9,b=>cat(b,0x2a2230,'cat'));who('hop',9.3,0,29.1,.6,b=>cat(b,0xe8dcd0,'cat'));

 /* ================= 壁と広い床をにぎやかに ================= */
 wx(.05,YC-3.2,23.4,()=>frame(k,2.5,3.4,'pCastle',0xb87a2a,.24));wx(.05,4.2,30.9,()=>frame(k,2,2.6,'pFamily',0xb87a2a,.22));wx(.05,YC+1.9,22.9,()=>oval(k,.85,'pLady'));wx(.05,YC-.8,26.2,()=>oval(k,.7,'pBones'));wx(.05,8.6,29.6,()=>frame(k,1.4,1.7,'pFrank'));wx(.05,YC+3.3,25.4,()=>{k.pic(2,3.6,F_.banner,0,0,.1);k.rod([-1.2,1.8,.16],[1.2,1.8,.16],.07,GOLD,METAL)});wx(.05,12,30.6,()=>frame(k,2.2,2.2,'pCount',0xb87a2a,.22));
 wx(.08,YC-.9,24.9,()=>sconce(k,1));wx(.08,7.4,28.3,()=>sconce(k,2));wx(.08,5.2,32.6,()=>sconce(k,1));
 wz(23.6,8.4,0,()=>frame(k,1.3,1.7,'pFrank'));wz(23.5,5.4,0,()=>sconce(k,2));wz(28.6,6.3,0,()=>sconce(k,2));wz(28.9,10.4,0,()=>oval(k,.8,'pFamily'));
 /* 占いの部屋 */
 k.at(13.2,0,29.6,0,()=>rug(k,4.6,3.9,0x2f3a78));
 k.at(13.4,0,29.5,.5,()=>{tbl(k,2,1.4,1.1,0x5a2a4a,0x6a3ab0);k.at(.55,1.12,.1,0,()=>{for(let i=0;i<4;i++)k.pic(.3,.44,F_.cards,-.2+i*.13,.02+i*.01,i*.03,-X90,0,-.4+i*.25)});k.at(-.1,1.12,-.1,0,()=>{k.lathe([[0,0],[.26,0],[.18,.14],[.22,.2]],BRASS,METAL);k.sph(.3,0x58c0e8,GLOSS,0,.44,0)});candle(k,-.75,1.1,.3,.34,0x8a4ac0);k.light(0,2,.6,0x8ab0ff,5,.8,0)});
 who('breathe',12.5,0,28.2,.5,b=>person(b,{skin:0xb98a68,hair:0x2a1a24,hs_:'long',top:0x8a2a6a,bot:0x4a1a4a,skirt:0x6a2a8a,belt:GOLD,face:'witch',pose:'hold',ex:b=>{b.sph(.58,0xe0a030,P,0,.06,-.06,1,1,1,0,0,0,(x,y,z)=>y>.38+z*.3);b.sph(.09,0xe0304a,GLOSS,0,.42,.38);for(const s of[-1,1])b.tor(.1,.025,GOLD,METAL,s*.52,-.2,0)}}));
 k.at(15.3,0,30.3,-.9,()=>chair(k));who('breathe',15.3,.02,30.3,-.9,b=>skeleton(b,'sit'));
 /* お茶会 */
 k.at(18.6,0,26.6,.2,()=>{k.cyl(1.25,1.25,.12,0xf0e4d4,P,0,1.12,0,0,0,0,26);k.lathe([[1.3,.62],[1.24,1.13]],0xc84a6a,PLAID,0,0,0,0,0,0,26);k.cyl(.14,.3,1.1,OAK,WOOD);k.at(0,1.25,0,0,()=>{k.cyl(.5,.5,.34,0xffd8e4,GLOSS);k.cyl(.34,.34,.3,0xfff4ee,GLOSS,0,.34,0);for(let i=0;i<8;i++)k.sph(.07,0xe0304a,GLOSS,Math.sin(i*.785)*.42,.36,Math.cos(i*.785)*.42);for(const x of[-.14,.02,.17])candle(k,x,.64,x*.4,.2,[0xff7aa0,0x7ac8ff,0xffe07a][Math.round((x+.14)*6)]||0xffffff,.5);plate(k,.85,0,.3);plate(k,-.75,0,.55);k.at(-.8,0,-.3,0,()=>{k.sph(.24,0x8a5ac0,GLOSS,0,.22,0,1.1,.9,1);k.cone(.06,.3,0x8a5ac0,GLOSS,.24,.18,0,0,0,-.9);k.tor(.12,.035,0x8a5ac0,GLOSS,-.27,.24,0);k.sph(.06,GOLD,METAL,0,.46,0)})})});
 k.at(17.3,0,25.9,1.2,()=>chair(k,0x6a3a70,0xe0a030));k.at(20.1,0,26.2,-1,()=>chair(k,0x6a3a70,0xe0a030));
 who('breathe',20.1,.02,26.2,-1,b=>person(b,{skin:0xf0dce6,hair:0xe8d08a,hs_:'bob',top:0x3a2a58,bot:0x2a2038,skirt:0xe06a98,face:'boy',ear:'point',pose:'sit',h:.86,ex:b=>{for(const s of[-1,1])b.sph(.14,0xe0304a,P,s*.16,.56,.02,1.3,.8,.5)}}));
 who('hop',17.3,.95,25.9,1.2,b=>{pumpkin(b,.5);b.pic(.96,.86,F_.jack,0,.44,.55,0,0,0,0xffffff,DECAL);b.cone(.24,.5,0x7a3ac0,P,0,.78,0)});
 /* 荷物の山・たる・がいとう */
 k.at(21.4,0,24.2,.5,()=>{const C=[[1.4,.7,.8,0x8a4a22],[1.2,.55,.7,0x3f6a5a],[.9,.45,.6,0x9a2a3a]];let y=0;for(const[w,h,d,c]of C){k.box(w,h,d,c,P,0,y,0,(y-.5)*.3);for(const s of[-1,1])k.box(.1,h+.03,d+.03,shade(c,.55),P,s*w*.3,y-.01,0,(y-.5)*.3);k.tor(.13,.035,shade(c,.5),P,0,y+h*.55,d/2+.03,0,(y-.5)*.3);y+=h}k.at(.2,y,0,.5,()=>bat(k,0x4a4a6a,.6),.01)});
 for(const[x,z,s]of[[23,2.2,1],[24,3.6,.8],[29,10.9,1],[1.2,33.9,1]])k.at(x,0,z,x,()=>{k.lathe([[0,0],[.5,0],[.62,.6],[.5,1.3],[0,1.3]],0x8a5224,WOOD);for(const y of[.25,1])k.tor(.58,.045,IRON,METAL,0,y,0,X90)},s);
 k.at(23.3,0,13.9,.9,()=>sofa(k,2.4,0x2f5a6a));who('float',23.9,.5,13.9,.9,b=>ghost(b,{face:'gCalm',s:.85,col:0xffe4ec}));
 k.at(29.1,0,22,-.7,()=>{k.box(1.1,.5,1.1,0x6a6478,BRICK);k.box(.9,1,.9,0x7a7488,BRICK,0,.5,0);k.at(0,1.5,0,0,()=>{k.one(()=>{k.sph(.42,0x7a7690,BRICK,0,.4,0,1,1.1,1);k.sph(.34,0x7a7690,BRICK,0,1,.14);for(const s of[-1,1]){k.cone(.1,.3,0x7a7690,P,s*.2,1.2,.1,0,0,-s*.4,5);k.cap([s*.26,.2,.2],[s*.28,.05,.46],.13,.12,0x7a7690)}});for(const s of[-1,1]){k.poly(wing(s),.08,0x6a6680,P,s*.24,.7,-.2,0,-s*.3,0,1.1);k.sph(.06,0xffe04a,LIT,s*.13,1.05,.46)}})});
 k.at(25.2,0,16.4,.3,()=>{k.cyl(.36,.36,.9,0xe8dcc0,P,0,0,0);k.cyl(.44,.44,.1,0xa0522c,WOOD,0,.9,0);skull(k,0,1,0,.5,1)});
 k.at(20.4,0,32.3,.5,()=>{for(const[x,z,w,h,c,q]of[[0,0,1.1,.8,0x6a3ac0,GOLD],[1,.4,.8,.6,0xd8304a,0xffffff],[.2,.9,.7,.5,0x2f8a5a,GOLD]]){k.box(w,h,w,c,GLOSS,x,0,z);k.box(w*.2,h+.02,w+.02,q,P,x,0,z);k.box(w+.02,h+.02,w*.2,q,P,x,0,z);for(const s of[-1,1])k.tor(w*.16,.05,q,P,x+s*w*.16,h+w*.13,z,0,.4*s,s*-.4)}});
 k.at(8.6,0,32.1,.8,()=>{k.cap([0,.5,0],[0,1.9,0],.06,.06,DARK,WOOD);k.tor(.9,.08,0x8a4a22,WOOD,0,1.6,0);k.cyl(.5,.6,.5,0x6a3218,WOOD)},.01);
 k.at(28.9,0,29.3,-.7,()=>{k.box(2.4,2.1,.7,0x5a2a1a,WOOD);k.box(2.6,.14,.9,0x7a3a20,WOOD,0,2.1,0);for(let i=0;i<4;i++)k.box(1.06,.9,.08,0x8a4622,WOOD,-.58+(i%2)*1.16,.12+(i>1?1:0),.36);for(let i=0;i<4;i++)k.sph(.06,GOLD,METAL,-.2+(i%2)*.4,.6+(i>1?1:0),.44);k.at(-.7,2.24,0,0,()=>jar(k,0x3a9ae0,.6,.22));k.at(.1,2.24,0,-.2,()=>skull(k,0,0,0,0,1));k.at(.8,2.24,0,0,()=>candelabra(k,.9,3))});
 k.at(22.9,0,27.9,.9,()=>{k.cyl(.55,.5,.16,0x9a3a2a,P,0,.5,0);k.cyl(.08,.1,.5,OAK,WOOD);k.at(0,.66,0,0,()=>books(k,4,rng(90)))});
 k.at(18.9,0,23.3,0,()=>0);k.at(10.2,0,26.9,.8,()=>{k.at(0,0,0,0,()=>vase(k,0x3f7a6a));for(let i=0;i<6;i++){k.rod([0,1,0],[Math.sin(i)*.5,2+(i%2)*.3,Math.cos(i)*.5],.025,0x4f7a3a);k.sph(.16,[0xd8304a,0x8a3ac0,0xf0e0d0][i%3],P,Math.sin(i)*.5,2.05+(i%2)*.3,Math.cos(i)*.5)}});
 who('hop',21.9,0,33.1,.7,b=>{b.one(()=>b.sph(.3,0x8a8494,FUR,0,.28,-.05,.9,.9,1.3));b.at(0,.42,.32,0,()=>catHead(b,0x8a8494,'dog'),.62);b.tube([[0,.15,-.4],[.2,.1,-.7],[0,.1,-1]],.05,0xd8a0a0,P,.02)});
 who('float',17.6,.5,30.6,1,b=>ghost(b,{face:'gLook',s:.8,col:0xfff0c8}));
 who('breathe',27.2,0,31.2,.4,b=>mummyP(b,'wave',{h:.9}));
 k.at(29,0,13.2,-.6,()=>plant(k,0,1.5));k.at(23,0,19.1,.6,()=>plant(k,1,1.4));k.at(1.1,0,31.5,0,()=>0);
 /* 食堂と台所のすき間 */
 k.at(21.3,YB,12.4,0,()=>plant(k,1,1.1));k.at(7.5,YB,11,0,()=>{for(let i=0;i<5;i++)k.cap([-.2+i*.1,.1+(i%2)*.16,-.5],[-.2+i*.1,.1+(i%2)*.16,.4],.1,.1,0x7a4a24,WOOD)});
 who('hop',13.2,YB,20,.7,b=>cat(b,0xf0e6da,'cat'));k.at(10.9,YB,19.9,.3,()=>{k.box(1,.36,.7,0x3a5a7a,P);k.pic(.9,.6,F_.puzzle,0,.38,0,-X90);for(let i=0;i<5;i++)k.box(.18,.18,.18,[0xe0304a,0xffc83a,0x3a9ae0,0x5ac04a,0xffffff][i],P,-.6+i*.34,0,.7+(i%2)*.2,i)});
 k.at(14.3,YB,13.1,.4,()=>{k.cyl(.3,.34,.5,0x8a3a5a,STRIPE);for(let i=0;i<5;i++)k.sph(.14,[0xe0304a,0x5a8ad0,0xe8b03a,0x5aa04a,0xa04ac0][i],FUR,Math.sin(i*1.25)*.17,.55,Math.cos(i*1.25)*.17)});
 /* つり燭台 */
 k.at(27.6,7.4,12.4,0,()=>chandelier(k),1.05);k.at(12.2,YC+2.4,13.5,0,()=>0);
 /* 空を飛ぶコウモリ */
 for(const[x,y,z]of[[15.2,YB+4.9,11],[24.8,8,24],[10.2,5.3,30]])who('fly',x,y,z,.8,b=>bat(b,0x5a3a58,1));
 /* ちらかった小物 */
 const sc=(n,x0,x1,z0,z1,y,f)=>{for(let i=0;i<n;i++)k.at(x0+r()*(x1-x0),y,z0+r()*(z1-z0),r()*6,()=>f(i))};
 const bonesS=i=>k.one(()=>{k.cap([-.2,.07,0],[.2,.07,0],.045,.045,0xf0e6d0);for(const s of[-1,1])for(const t of[-1,1])k.sph(.065,0xf0e6d0,P,s*.24,.07,t*.05)}),note=i=>k.pic(.4,.5,i%2?F_.page:F_.sheet,0,.03,0,-X90),leaf=i=>k.sheet((u,v)=>[(u-.5)*.26*Math.sin(v*3.1),.03+.05*v*v,v*.36-.18],2,4,[0xb8642a,0x8a3a1c,0xd89a3a][i%3]);
 sc(14,2.2,6,10.5,19.6,YC+.02,note);sc(12,2,6,11,19,YC+.02,i=>popcorn(k,0,0,0));sc(7,9.5,21,3,6,YC+.02,note);sc(6,9,21,3.5,6,YC+.02,leaf);sc(8,1,8,3.5,6,YC+.08,leaf);
 sc(10,8,15,12,21,YB+.12,i=>popcorn(k,0,0,0));sc(6,14.5,21,13.4,14.8,YB+.03,leaf);sc(6,15,21,20.9,21.7,YB+.03,note);sc(10,15,21.4,14,21,YB+.1,bonesS);
 sc(16,8,29,26,34,.02,leaf);sc(12,9,29,25,34,.02,bonesS);sc(9,9,29,25,34,.02,note);sc(12,23,29,5,24,.02,leaf);sc(8,23,29,5,24,.02,bonesS);sc(7,23,29,6,24,.02,i=>candle(k,0,0,0,.2+.1*(i%3),[0xf6ead0,0xc8202c,0x7a3ac0][i%3],.7));sc(8,9,29,28,34,.02,i=>candle(k,0,0,0,.2+.1*(i%3),[0xf6ead0,0xc8202c,0x7a3ac0][i%3],.7));
 /* 角のクモの巣（小さい飾り） */
 k.light(13,2.8,24.6,0xff9440,9,1,0);k.light(3.4,YC+3,15.5,0xffa458,8,.95,0);k.light(3.2,YC+3.4,9.5,0xff8a58,7.5,.8,0);k.light(25.6,3.2,23.5,0xffa050,7,.7,0);k.light(17,YC+2.6,3.4,0xffa060,7.5,.9,0);k.light(12,YB+3.4,15.5,0xff9a50,8,.8,0);k.light(17.5,YB+3.6,10,0xffb060,7.5,.95,0);k.light(3,5,30,0xff7a40,8,.9,0)}
const TEXLIT=19;
const curtain2=(k,w,h,c=0x6a1f4e)=>{k.rod([-w/2-.2,h,.24],[w/2+.2,h,.24],.06,GOLD,METAL);for(const s of[-1,1])k.at(s*w*.42,h,.04,0,()=>curtain(k,w*.3,h-.1,c,3));k.sheet((u,v)=>[(u-.5)*(w+.1),h+.06-v*(.55+.3*Math.abs(Math.cos(u*Math.PI*3))),.34+.08*Math.sin(u*30)],30,3,shade(c,1.15))};
const pumpkin2=(k,x,y,z)=>k.at(x,y,z,0,()=>pumpkin(k,.28,1));
const skeletonSit=b=>skeleton(b,'eat',b=>{b.at(.06,.32,0,0,()=>{b.cone(.3,.5,0x3a8a5a,P,0,0,0,0,0,-.2);b.sph(.1,0xffe04a,P,.1,.5,0)})});
function shelfLow(k){k.box(2,1.5,.7,0x6a3218,WOOD);k.box(2.2,.12,.84,0x8a4622,WOOD,0,1.5,0);for(let i=0;i<2;i++)k.box(.86,1.2,.06,0x7c3c1e,WOOD,-.47+i*.94,.15,.36);k.at(-.6,1.62,0,0,()=>jar(k,0x5ad03a,.6,.22));k.at(0,1.62,.05,0,()=>jar(k,0xd84a8a,.5,.2));k.at(.6,1.62,0,0,()=>{k.lathe([[0,0],[.24,0],[.08,.4],[.08,.6]],0x3a9ae0,GLOSS)});}
