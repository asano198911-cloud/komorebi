/* world.js カメラと場面。動く住人、光のつぶ */
'use strict';
const ENV={mansion:{ambU:[.74,.6,.68],ambD:[.46,.3,.44],keyC:[1.1,.92,.84],keyD:[.28,1,.72],sky:[[.07,.03,.12],[.11,.05,.19],[.05,.03,.13]],shBox:[14,6,16,66],vig:.62},
 icon:{ambU:[.82,.8,.86],ambD:[.5,.44,.55],keyC:[1.15,1.08,1],keyD:[-.35,.8,.8],sky:[[0,0,0],[0,0,0],[0,0,0]],lights:[]},
 home:{ambU:[.56,.52,.82],ambD:[.36,.28,.5],keyC:[.62,.52,.8],keyD:[.5,.9,.62],sky:[[.9,.52,.5],[.42,.26,.55],[.1,.08,.3]],water:.415,ink:.55,vig:.5,shBox:[0,2,0,44]}};
class World{
 constructor(E,build,env,seed=3){this.E=E;this.env={...env};this.ms=[];this.who=[];this.fx=[];const ks=[new Kit(seed)];
  const who=(an,x,y,z,ry,f)=>{const b=new Kit(seed+this.who.length*17+5);f(b);const m=E.mesh(b);m.add=this.who.length*29%250;const w={an,x,y,z,ry,m,t:this.who.length*1.37,s:1};this.who.push(w);this.ms.push(m);this.tris+=b.tris;return w};
  this.tris=0;build(ks[0],who,this);for(const k of ks){this.ms.unshift(E.mesh(k));this.tris+=k.tris}this.env.lights=ks[0].lights;this.glows=ks[0].glows;this.pose(0);this.dirty=1}
 pose(t){for(const w of this.who){const a=t+w.t;let y=w.y,ry=w.ry,rx=0,rz=0,sx=1,sy=1,x=w.x,z=w.z;
   if(w.an==='float'){y+=.16*Math.sin(a*1.5)+.06;rz=.05*Math.sin(a*1.1);ry+=.1*Math.sin(a*.7)}else if(w.an==='breathe'){sy=1+.014*Math.sin(a*2.2);rz=.012*Math.sin(a*1.1)}else if(w.an==='hop'){const q=Math.max(0,Math.sin(a*1.7));y+=q*q*.06;rz=.03*Math.sin(a*1.7)}else if(w.an==='jump'){y+=Math.abs(Math.sin(a*3.2))*.34;rz=.07*Math.sin(a*3.2)}else if(w.an==='wag'){ry+=.05*Math.sin(a*6);rz=.02*Math.sin(a*6)}else if(w.an==='spin'){ry+=a*.45;y+=Math.abs(Math.sin(a*1.8))*.07}else if(w.an==='flap'){y+=.18*Math.sin(a*2);rz=.07*Math.sin(a*2.6)}else if(w.an==='fly'){x+=Math.sin(a*.5)*1.6;z+=Math.cos(a*.42)*1.3;y+=.4*Math.sin(a*1.3);rx=.2*Math.sin(a*8);sx=1-.22*Math.max(0,Math.sin(a*12));ry+=.4*Math.sin(a*.5)}
   w.m.m=M4.trs(x,y,z,rx,ry,rz,sx*w.s,sy*w.s,w.s)}}}
/* ななめ見おろしカメラ。px,py は画面に平行な動き。動かすと少し回りこみ、奥行きが出る */
const CAM={yaw:Math.PI/4,pitch:.56,fov:.34,c:[14.5,6.2,16.5]};
function camera(px,py,H,as,o={}){const c=o.c||CAM.c,yaw=(o.yaw??CAM.yaw)-clamp(px*.0075,-.16,.16)+(o.dy||0),pitch=(o.pitch??CAM.pitch)+clamp(py*.004,-.05,.06),fov=o.fov||CAM.fov,
  y0=o.yaw??CAM.yaw,p0=o.pitch??CAM.pitch,R=[Math.cos(y0),0,-Math.sin(y0)],U=[-Math.sin(y0)*Math.sin(p0),Math.cos(p0),-Math.cos(y0)*Math.sin(p0)],t=V.add(c,V.add(V.mul(R,px),V.mul(U,py))),d=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)],D=H/2/Math.tan(fov/2),eye=V.add(t,V.mul(d,D)),near=Math.max(1,D-(o.nf||48)),far=D+(o.ff||56),vw=M4.look(eye,t),vp=M4.mul(M4.persp(fov,as,near,far),vw);
  return{vp,eye,near,far,rt:[vw[0],vw[4],vw[8]],up:[vw[1],vw[5],vw[9]],t,d,D,par:[px*.004,py*.004],yaw}}
const planePos=p=>{/* 世界の点 → カメラ中心に置くための px,py */const y=CAM.yaw,q=CAM.pitch,R=[Math.cos(y),0,-Math.sin(y)],U=[-Math.sin(y)*Math.sin(q),Math.cos(q),-Math.cos(y)*Math.sin(q)],d=V.sub(p,CAM.c);return[V.dot(d,R),V.dot(d,U)]};
