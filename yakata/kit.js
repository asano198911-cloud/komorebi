/* kit.js 立体の部品づくり。箱・筒・球・押し出しなどを1つの頂点データにまとめる */
'use strict';
const TAU=Math.PI*2,lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* ---- 4x4 行列（列優先） ---- */
const M4={
 id:()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],
 mul(a,b){const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
 trs(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){const a=Math.cos(rx),b=Math.sin(rx),c=Math.cos(ry),d=Math.sin(ry),e=Math.cos(rz),f=Math.sin(rz);/* Ry*Rx*Rz */
  return[(c*e+d*b*f)*sx,a*f*sx,(-d*e+c*b*f)*sx,0,(-c*f+d*b*e)*sy,a*e*sy,(d*f+c*b*e)*sy,0,d*a*sz,-b*sz,c*a*sz,0,x,y,z,1]},
 pt(m,x,y,z){const w=m[3]*x+m[7]*y+m[11]*z+m[15];return[(m[0]*x+m[4]*y+m[8]*z+m[12])/w,(m[1]*x+m[5]*y+m[9]*z+m[13])/w,(m[2]*x+m[6]*y+m[10]*z+m[14])/w,w]},
 persp(fy,as,n,f){const t=1/Math.tan(fy/2);return[t/as,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]},
 ortho(w,h,n,f){return[2/w,0,0,0,0,2/h,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]},
 look(e,c){let z=V.norm(V.sub(e,c)),x=V.norm(V.cross([0,1,0],z)),y=V.cross(z,x);return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.dot(x,e),-V.dot(y,e),-V.dot(z,e),1]}};
const V={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len:a=>Math.hypot(...a),norm(a){const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},mix:(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]};
/* ---- 材質の番号（engine.js のシェーダーと同じ） ---- */
const P=0,WOOD=1,PLANK=2,RUG=3,PAPER=4,BRICK=5,METAL=6,LIT=7,STRIPE=8,DOT=9,PLAID=10,GHOST=11,GLOSS=12,TEX=13,TILE=15,FUR=16,SNOW=17;
const shade=(c,k)=>{const f=i=>clamp(Math.round((c>>i&255)*k),0,255)<<i;return f(16)|f(8)|f(0)};
function ears(p){/* 多角形を三角形に分ける */
 const n=p.length,ix=[...Array(n).keys()],out=[],A=(a,b,c)=>(p[b][0]-p[a][0])*(p[c][1]-p[a][1])-(p[b][1]-p[a][1])*(p[c][0]-p[a][0]);let s=0;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];s+=a[0]*b[1]-b[0]*a[1]}if(s<0)ix.reverse();let g=0;
 while(ix.length>3&&g++<900){let ok=0;for(let i=0;i<ix.length;i++){const a=ix[(i+ix.length-1)%ix.length],b=ix[i],c=ix[(i+1)%ix.length];if(A(a,b,c)<=1e-9)continue;if(ix.some(k=>k!==a&&k!==b&&k!==c&&A(a,b,k)>=0&&A(b,c,k)>=0&&A(c,a,k)>=0))continue;out.push(a,b,c);ix.splice(i,1);ok=1;break}if(!ok)ix.splice(0,1)}
 if(ix.length===3)out.push(...ix);return out}
class Kit{
 constructor(seed=7){this.p=[];this.n=[];this.c=[];this.x=[];this.u=[];this.i=[];this.m=M4.id();this.st=[];this.r=rng(seed);this.hold=0;this._id=1+(seed*37)%200;this.lights=[];this.glows=[]}
 id(){if(!this.hold)this._id=1+(this._id*73+41+Math.floor(this.r()*50))%253;return this._id}
 one(f){this.id();this.hold++;f();this.hold--;return this}/* 中の部品を1つの物として線を引く */
 at(x,y,z,ry,f,s=1,rx=0,rz=0){const o=this.m;this.m=M4.mul(o,M4.trs(x,y,z,rx,ry,rz,s));f(this);this.m=o;return this}
 put(V3,N3,UV,I,col,mat,t){const m=t?M4.mul(this.m,t):this.m,b=this.p.length/3,id=this.id(),c=[col>>16&255,col>>8&255,col&255],
  a=m[0],d=m[1],g=m[2],e=m[4],f=m[5],h=m[6],i=m[8],j=m[9],k=m[10],C=[f*k-j*h,i*h-e*k,e*j-i*f,g*j-d*k,a*k-g*i,d*i-a*j,d*h-g*f,g*e-a*h,a*f-d*e],det=a*C[0]+d*C[1]+g*C[2],sg=det<0?-1:1;
  for(let q=0;q<V3.length;q+=3){const x=V3[q],y=V3[q+1],z=V3[q+2],l=N3[q],o=N3[q+1],p=N3[q+2];this.p.push(a*x+e*y+i*z+m[12],d*x+f*y+j*z+m[13],g*x+h*y+k*z+m[14]);
   let nx=(C[0]*l+C[3]*o+C[6]*p)*sg,ny=(C[1]*l+C[4]*o+C[7]*p)*sg,nz=(C[2]*l+C[5]*o+C[8]*p)*sg;const L=Math.hypot(nx,ny,nz)||1;this.n.push(nx/L*127,ny/L*127,nz/L*127,0);this.c.push(...c,255);this.x.push(mat,id,0,0)}
  for(const v of UV)this.u.push(v);for(let q=0;q<I.length;q+=3)sg>0?this.i.push(b+I[q],b+I[q+1],b+I[q+2]):this.i.push(b+I[q],b+I[q+2],b+I[q+1]);return this}
 /* 箱：底の中心が(x,y,z) */
 box(w,h,d,col,mat=P,x=0,y=0,z=0,ry=0,rx=0,rz=0){const X=w/2,Y=h/2,Z=d/2,V3=[],N=[],U=[],I=[];
  const F=(o,u,v,lu,lv)=>{const b=V3.length/3,nn=V.norm(o);for(const[s,t]of[[-1,-1],[1,-1],[1,1],[-1,1]]){V3.push(o[0]+u[0]*s+v[0]*t,o[1]+u[1]*s+v[1]*t,o[2]+u[2]*s+v[2]*t);N.push(...nn);lu>=lv?U.push((s+1)*lu/2,(t+1)*lv/2):U.push((t+1)*lv/2,(s+1)*lu/2)}I.push(b,b+1,b+2,b,b+2,b+3)};
  F([0,0,Z],[X,0,0],[0,Y,0],w,h);F([0,0,-Z],[-X,0,0],[0,Y,0],w,h);F([X,0,0],[0,0,-Z],[0,Y,0],d,h);F([-X,0,0],[0,0,Z],[0,Y,0],d,h);F([0,Y,0],[X,0,0],[0,0,-Z],w,d);F([0,-Y,0],[X,0,0],[0,0,Z],w,d);
  const t=M4.mul(M4.trs(x,y,z,rx,ry,rz),M4.trs(0,Y,0));return this.put(V3,N,U,I,col,mat,t)}
 seg(r){return(r<.07?6:r<.16?8:r<.4?12:r<.9?16:24)*(this.fine||1)}
 /* 回転体：[[半径,高さ],…] */
 lathe(q,col,mat=P,x=0,y=0,z=0,rx=0,ry=0,rz=0,n=0,arc=TAU,sx=1,sz=1){n=n||this.seg(Math.max(...q.map(a=>a[0])));const V3=[],N=[],U=[],I=[];let L=0;const nr=[];for(let i=0;i<q.length-1;i++){const dx=q[i+1][0]-q[i][0],dy=q[i+1][1]-q[i][1],l=Math.hypot(dx,dy)||1;nr.push([dy/l,-dx/l])}
  for(let i=0;i<q.length-1;i++){const a=q[i],b=q[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),f=nr[i],s=(k)=>{const g=nr[k];return g&&g[0]*f[0]+g[1]*f[1]>.6?[(g[0]+f[0])/2,(g[1]+f[1])/2]:f},n0=s(i-1),n1=s(i+1),o=V3.length/3;
   for(let k=0;k<=n;k++){const t=k/n*arc,c=Math.sin(t),e=Math.cos(t);V3.push(a[0]*c*sx,a[1],a[0]*e*sz,b[0]*c*sx,b[1],b[0]*e*sz);N.push(n0[0]*c,n0[1],n0[0]*e,n1[0]*c,n1[1],n1[0]*e);const w=Math.max(a[0],b[0])*t;U.push(L,w,L+l,w)}
   for(let k=0;k<n;k++){const g=o+k*2;if(a[0]>1e-4)I.push(g,g+2,g+1);if(b[0]>1e-4)I.push(g+1,g+2,g+3)}L+=l}
  return this.put(V3,N,U,I,col,mat,M4.trs(x,y,z,rx,ry,rz))}
 cyl(r0,r1,h,col,mat=P,x=0,y=0,z=0,rx=0,ry=0,rz=0,n=0){return this.lathe([[0,0],[r0,0],[r1,h],[0,h]],col,mat,x,y,z,rx,ry,rz,n)}
 cone(r,h,col,mat=P,x=0,y=0,z=0,rx=0,ry=0,rz=0,n=0){return this.lathe([[0,0],[r,0],[0,h]],col,mat,x,y,z,rx,ry,rz,n)}
 sph(r,col,mat=P,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0,keep=0,cell=-1,fs=1){const n=keep?28:this.seg(r*Math.max(sx,sy,sz)),h=keep?16:Math.max(4,n>>1),V3=[],U=[],I=[];
  for(let j=0;j<=h;j++)for(let k=0;k<=n;k++){const a=j/h*Math.PI,b=k/n*TAU,s=Math.sin(a);V3.push(s*Math.sin(b),Math.cos(a),s*Math.cos(b));if(cell<0)U.push(k/n*TAU*r,j/h*3*r);else{let X=V3.at(-3)*fs,Y=V3.at(-2)*fs,Z=V3.at(-1),l=Math.hypot(X,Y);if(Z<.02||Math.max(Math.abs(X),Math.abs(Y))>.98){const q=.98/Math.max(Math.abs(X),Math.abs(Y),.01);X*=q;Y*=q}U.push(...cellUV(cell,X*.5+.5,Y*.5+.5))}}
  for(let j=0;j<h;j++)for(let k=0;k<n;k++){const a=j*(n+1)+k,b=a+n+1;if(keep){const c=V3[a*3]+V3[b*3+3],d=V3[a*3+1]+V3[b*3+4],e=V3[a*3+2]+V3[b*3+5];if(!keep(c/2,d/2,e/2))continue}if(j)I.push(a,b,a+1);if(j<h-1)I.push(a+1,b,b+1)}
  return this.put(V3,V3,U,I,col,mat,M4.trs(x,y,z,rx,ry,rz,r*sx,r*sy,r*sz))}
 /* 2点をつなぐ丸い棒 */
 cap(a,b,r0,r1,col,mat=P){const d=V.sub(b,a),l=V.len(d)||.001,ry=Math.atan2(d[0],d[2]),rx=Math.acos(clamp(d[1]/l,-1,1)),q=[];for(let i=0;i<=3;i++){const t=-Math.PI/2+i/3*Math.PI/2;q.push([r0*Math.cos(t),r0*Math.sin(t)])}for(let i=0;i<=3;i++){const t=i/3*Math.PI/2;q.push([r1*Math.cos(t),l+r1*Math.sin(t)])}q[0][0]=0;q.at(-1)[0]=0;return this.lathe(q,col,mat,a[0],a[1],a[2],rx,ry,0,Math.max(6,Math.min(12,this.seg(Math.max(r0,r1)))))}
 rod(a,b,r,col,mat=P,n=5){const d=V.sub(b,a),l=V.len(d)||.001;return this.lathe([[r,0],[r,l]],col,mat,a[0],a[1],a[2],Math.acos(clamp(d[1]/l,-1,1)),Math.atan2(d[0],d[2]),0,n)}
 tube(ps,r,col,mat=P,r1=r){return this.one(()=>{for(let i=0;i<ps.length-1;i++)this.cap(ps[i],ps[i+1],lerp(r,r1,i/(ps.length-1)),lerp(r,r1,(i+1)/(ps.length-1)),col,mat)})}
 tor(R,r,col,mat=P,x=0,y=0,z=0,rx=0,ry=0,rz=0,arc=TAU,n=0){n=n||Math.max(10,this.seg(R)+4);const k=this.seg(r),V3=[],N=[],U=[],I=[];for(let i=0;i<=n;i++)for(let j=0;j<=k;j++){const a=i/n*arc,b=j/k*TAU,c=Math.cos(b),s=Math.sin(b);V3.push((R+r*c)*Math.cos(a),(R+r*c)*Math.sin(a),r*s);N.push(c*Math.cos(a),c*Math.sin(a),s);U.push(a*R,b*r)}for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=i*(k+1)+j,b=a+k+1;I.push(a,b,a+1,a+1,b,b+1)}return this.put(V3,N,U,I,col,mat,M4.trs(x,y,z,rx,ry,rz))}
 /* 平らな形を押し出す（正面は +z） */
 poly(q,d,col,mat=P,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1){const t=ears(q),n=q.length,V3=[],N=[],U=[],I=[];for(const sg of[1,-1]){const b=V3.length/3;for(const[a,c]of q){V3.push(a*s,c*s,sg*d/2);N.push(0,0,sg);U.push(a*s,c*s)}for(let i=0;i<t.length;i+=3)sg>0?I.push(b+t[i],b+t[i+1],b+t[i+2]):I.push(b+t[i],b+t[i+2],b+t[i+1])}
  let ar=0;for(let i=0;i<n;i++){const a=q[i],b=q[(i+1)%n];ar+=a[0]*b[1]-b[0]*a[1]}for(let i=0;i<n;i++){let a=q[i],b=q[(i+1)%n];if(ar<0)[a,b]=[b,a];const nx=b[1]-a[1],ny=a[0]-b[0],l=Math.hypot(nx,ny)||1,o=V3.length/3;V3.push(a[0]*s,a[1]*s,d/2,b[0]*s,b[1]*s,d/2,b[0]*s,b[1]*s,-d/2,a[0]*s,a[1]*s,-d/2);for(let k=0;k<4;k++){N.push(nx/l,ny/l,0);U.push(0,0)}I.push(o,o+2,o+1,o,o+3,o+2)}
  return this.put(V3,N,U,I,col,mat,M4.trs(x,y,z,rx,ry,rz))}
 /* 絵のはいった板（正面 +z、中心） */
 pic(w,h,cell,x=0,y=0,z=0,rx=0,ry=0,rz=0,col=0xffffff,mat=TEX){const a=cellUV(cell,.01,.01),b=cellUV(cell,.99,.99);return this.put([-w/2,-h/2,0,w/2,-h/2,0,w/2,h/2,0,-w/2,h/2,0],[0,0,1,0,0,1,0,0,1,0,0,1],[a[0],a[1],b[0],a[1],b[0],b[1],a[0],b[1]],[0,1,2,0,2,3],col,mat,M4.trs(x,y,z,rx,ry,rz))}
 /* 布：f(u,v)→[x,y,z] の曲面 */
 sheet(f,nu,nv,col,mat=P,th=0){const V3=[],N=[],U=[],I=[],e=.01;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,p=f(u,v),a=V.sub(f(u+e,v),f(u-e,v)),b=V.sub(f(u,v+e),f(u,v-e));V3.push(...p);N.push(...V.norm(V.cross(a,b)));U.push(u*2,v*2)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;I.push(a,a+1,b,a+1,b+1,b)}return this.put(V3,N,U,I,col,mat)}
 light(x,y,z,c,r,i=1,gl=1){const p=M4.pt(this.m,x,y,z);this.lights.push({p,c:[(c>>16&255)/255*i,(c>>8&255)/255*i,(c&255)/255*i],r,f:this.r()*9});if(gl)this.glows.push({p,c,s:r*.32*gl,f:this.r()*9});return this}
 glow(x,y,z,c,s){this.glows.push({p:M4.pt(this.m,x,y,z),c,s,f:this.r()*9});return this}
 get tris(){return this.i.length/3}
}
const cellUV=(c,u,v)=>[((c&7)+u)/8,((c>>3)+1-v)/8];
