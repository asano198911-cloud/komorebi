/* world.js カメラと場面。動く住人、光のつぶ */
'use strict';
const ENV={night:{cast:1,nite:1,ambU:[.84,.7,.84],ambD:[.56,.4,.6],keyC:[.98,.84,.84],keyD:[.28,1,.72],sky:[[.13,.08,.26],[.13,.08,.26],[.24,.16,.42]],shBox:[14,6,16,66],vig:0},
 port:{ambU:[.92,.92,.95],ambD:[.66,.64,.78],keyC:[.74,.66,.5],keyD:[.34,1,.62],sky:[[.6,.85,.97],[.6,.85,.97],[.6,.85,.97]],shBox:[14,6,16,66],vig:0},
 yard:{nite:1,ambU:[.7,.7,.98],ambD:[.46,.38,.66],keyC:[.62,.66,.9],keyD:[.34,1,.62],sky:[[.09,.1,.28],[.09,.1,.28],[.2,.2,.46]],shBox:[14,6,16,66],vig:0},
 sun:{cast:1,ambU:[.92,.9,.9],ambD:[.66,.62,.74],keyC:[.74,.66,.5],keyD:[.28,1,.72],sky:[[.6,.85,.97],[.6,.85,.97],[.6,.85,.97]],shBox:[14,6,16,66],vig:0},
 icon:{ambU:[.9,.88,.9],ambD:[.66,.6,.7],keyC:[.8,.74,.66],keyD:[-.35,.8,.8],sky:[[0,0,0],[0,0,0],[0,0,0]],lights:[]},
 home:{ambU:[.92,.92,.95],ambD:[.66,.64,.78],keyC:[.62,.55,.42],keyD:[.5,.9,.62],sky:[[.84,.95,.98],[.5,.8,.97],[.3,.64,.93]],water:.415,ink:1,vig:0,shBox:[0,2,0,44]}};
/* 住人の絵を、画面に正対する板として奥行きのある場面に立てる */
function board(E,[f,o],x,y,z,ry,i){const k=new Ink(1024,1024,215,512,880,i*7+3),back=Math.sin(ry-CAM.yaw)<-.02;(o.flip??back)?k.flip(f):f(k);const gl=E.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,k.c);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);E.par(gl.LINEAR);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 const s=o.s||.95,K=1/Math.cos(CAM.pitch),w=1024/215*s,d=o.f??.25,b=new Kit(i+40),h0=-144/215*s*K,h1=880/215*s*K;b.put([-w/2,h0,0,w/2,h0,0,w/2,h1,0,-w/2,h1,0],[0,.5,.86,0,.5,.86,0,.5,.86,0,.5,.86],[0,1,1,1,1,0,0,0],[0,1,2,0,2,3],0xffffff,20);const m=E.mesh(b);m.tex=t;m.nosh=1;m.fixed=1;m.add=i*29%250;m.m=M4.trs(x+d*Math.SQRT1_2,y+(o.y||0),z+d*Math.SQRT1_2,0,CAM.yaw,0);return m}
class World{
 constructor(E,build,env,seed=3){this.E=E;this.env={...env};this.ms=[];this.who=[];this.fx=[];const ks=[new Kit(seed)];
  const who=(an,x,y,z,ry,f)=>{const D=Array.isArray(f)?f:0;if(D)f=()=>{};const b=new Kit(seed+this.who.length*17+5);b.who=1;f(b);const m=b.p.length?E.mesh(b):{on:0,m:M4.id()};const q=D||env.cast&&CAST[this.who.length];if(q)this.ms.push(board(E,q,x,y,z,ry,this.who.length));m.add=this.who.length*29%250;const w={an,x,y,z,ry,m,t:this.who.length*1.37,s:1};this.who.push(w);this.ms.push(m);this.tris+=b.tris;return w};
  this.tris=0;build(ks[0],who,this);for(const k of ks){this.ms.unshift(E.mesh(k));this.tris+=k.tris}this.env.lights=ks[0].lights;this.glows=ks[0].glows;this.pose(0);this.dirty=1}
 pose(t){for(const w of this.who){const a=t+w.t;let y=w.y,ry=w.ry,rx=0,rz=0,sx=1,sy=1,x=w.x,z=w.z;
   if(w.an==='float'){y+=.16*Math.sin(a*1.5)+.06;rz=.05*Math.sin(a*1.1);ry+=.1*Math.sin(a*.7)}else if(w.an==='breathe'){sy=1+.014*Math.sin(a*2.2);rz=.012*Math.sin(a*1.1)}else if(w.an==='hop'){const q=Math.max(0,Math.sin(a*1.7));y+=q*q*.06;rz=.03*Math.sin(a*1.7)}else if(w.an==='jump'){y+=Math.abs(Math.sin(a*3.2))*.34;rz=.07*Math.sin(a*3.2)}else if(w.an==='wag'){ry+=.05*Math.sin(a*6);rz=.02*Math.sin(a*6)}else if(w.an==='spin'){ry+=a*.45;y+=Math.abs(Math.sin(a*1.8))*.07}else if(w.an==='flap'){y+=.18*Math.sin(a*2);rz=.07*Math.sin(a*2.6)}else if(w.an==='fly'){x+=Math.sin(a*.5)*1.6;z+=Math.cos(a*.42)*1.3;y+=.4*Math.sin(a*1.3);rx=.2*Math.sin(a*8);sx=1-.22*Math.max(0,Math.sin(a*12));ry+=.4*Math.sin(a*.5)}
   w.m.m=M4.trs(x,y,z,rx,ry,rz,sx*w.s,sy*w.s,w.s)}}}
/* ななめ見おろしの平行投影（絵として描くので、遠近も回りこみもつけない） */
const CAM={yaw:Math.PI/4,pitch:.56,c:[14.5,6.2,16.5]};
function camera(px,py,H,as,o={}){const c=o.c||CAM.c,yaw=o.yaw??CAM.yaw,q=o.pitch??CAM.pitch,R=[Math.cos(yaw),0,-Math.sin(yaw)],U=[-Math.sin(yaw)*Math.sin(q),Math.cos(q),-Math.cos(yaw)*Math.sin(q)],t=V.add(c,V.add(V.mul(R,px),V.mul(U,py))),d=[Math.sin(yaw)*Math.cos(q),Math.sin(q),Math.cos(yaw)*Math.cos(q)],D=60,eye=V.add(t,V.mul(d,D)),near=1,far=140,vw=M4.look(eye,t);return{vp:M4.mul(M4.ortho(H*as,H,near,far),vw),eye,near,far,rt:R,up:U,t,d,D,yaw}}
const planePos=p=>{const y=CAM.yaw,q=CAM.pitch,R=[Math.cos(y),0,-Math.sin(y)],U=[-Math.sin(y)*Math.sin(q),Math.cos(q),-Math.cos(y)*Math.sin(q)],d=V.sub(p,CAM.c);return[V.dot(d,R),V.dot(d,U)]};
