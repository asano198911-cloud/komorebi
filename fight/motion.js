/* ===== 描いてもらった8ポーズの絵を、戦闘用に動かす =====
 art.js の動き（ANIM）と同じ時間割りを使い、ポーズ名ごとに「どの絵を、どう傾けて、どこへ動かすか」を決める。
 c=絵の番号 0構え 1走る 2振りかぶり 3パンチ 4キック 5両手 6のけぞり 7こぶしを上げる
 dx=前へ up=上へ rot=前への傾き(度) sx,sy=伸び縮み sh=上半身のしなり sq=ひざの沈み fl=-1で背中を向ける mid=1で体の中心を軸に回す */
const Q=(c,dx=0,up=0,rot=0,o={})=>({c,dx,up,rot,sx:1,sy:1,sh:0,sq:0,fl:1,mid:0,...o});
const APOSE={
 a:Q(0),b:Q(0,0,0,0,{sq:3,sh:1.5}),bx1:Q(0,0,2),bx2:Q(0,3,0,1,{sq:5,sh:3}),wr1:Q(0,0,0,2,{sq:2}),wr2:Q(0,2,0,4,{sq:6,sh:2}),co1:Q(0,0,0,-1,{sh:-1}),co2:Q(0,0,0,0,{sq:2.4,sh:1.5}),nj1:Q(0,0,0,4,{sq:4,sh:3}),nj2:Q(0,2,0,6,{sq:7,sh:5}),dn1:Q(0,-3,1,-2,{sh:-4}),dn2:Q(0,3,0,1,{sq:4,sh:5}),el1:Q(0,0,3,0,{sh:-1}),el2:Q(0,0,0,0,{sq:2,sh:2}),
 r1:Q(1,0,3,5),r2:Q(1,2,9,1,{sx:1.03}),r3:Q(1,0,2,7,{sq:4}),r4:Q(1,2,8,2,{sx:1.03}),
 jab0:Q(0,-4,0,-4,{sq:3}),jab1:Q(3,8,0,2,{sx:1.05}),jab2:Q(3,6),
 st0:Q(2,-9,0,-8,{sq:6,sh:-5}),st1:Q(3,20,0,6,{sx:1.1,sy:.97}),st2:Q(3,18,0,3,{sq:2}),
 hk0:Q(2,-7,0,-10,{sh:-6}),hk1:Q(3,16,0,10,{sx:1.05,sq:3,sh:5}),hk2:Q(3,16,0,14,{sq:5,sh:7}),
 up0:Q(2,4,0,10,{sq:17,sx:1.06}),up1:Q(7,16,14,2,{sy:1.1,sx:.95}),up2:Q(7,18,40,-8,{sy:1.05}),
 lr0:Q(2,-12,0,-12,{sh:-8}),lr1:Q(3,30,2,10,{sx:1.12}),lr2:Q(3,38,0,16,{sx:1.05,sq:4}),
 hm0:Q(7,-4,24,-20,{sy:1.05,mid:1}),hm1:Q(5,18,10,26,{sq:10,sx:1.05}),hm2:Q(5,20,8,30,{sq:14}),
 tk0:Q(2,-14,0,-4,{sq:12}),tk1:Q(1,34,4,22,{sx:1.12,mid:1}),tk2:Q(1,40,2,18,{mid:1}),
 lk0:Q(2,-4,0,-6,{sq:5}),lk1:Q(4,10,0,22,{sx:1.05,sq:4}),lk2:Q(4,10,0,26,{sq:6}),
 rk0:Q(2,-6,0,8,{sq:6,sh:6}),rk1:Q(4,14,3,-8,{sx:1.08}),rk2:Q(4,14,0,-14,{sh:-4}),
 sp0:Q(2,0,0,6,{sq:8}),spm:Q(2,6,8,-4,{fl:-1,sx:.8}),sp1:Q(4,20,8,-6,{sx:1.1}),sp2:Q(4,18,0,-2),
 ax0:Q(4,2,12,-44,{mid:1}),ax1:Q(4,18,0,18,{sy:1.04,sq:4}),ax2:Q(4,18,0,24,{sq:8}),
 kn0:Q(2,-4,0,6,{sq:10}),kn1:Q(1,24,28,-14,{mid:1,sy:1.05}),kn2:Q(1,28,22,-10,{mid:1}),
 fk0:Q(1,-6,14,4,{mid:1}),fk1:Q(4,34,36,20,{mid:1,sx:1.12}),fk2:Q(4,42,24,16,{mid:1}),
 pm0:Q(2,-6,0,-5,{sq:4}),pm1:Q(5,14,0,4,{sx:1.08}),pm2:Q(5,14,0,2,{sq:2}),
 sl0:Q(7,-6,2,-12,{sh:-5}),sl1:Q(3,18,0,12,{sx:1.08,sh:5}),sl2:Q(3,20,0,18,{sq:6,sh:7}),
 bk0:Q(2,-2,0,-4,{fl:-1,sx:.9}),bk1:Q(3,14,0,-4,{sx:1.08,sh:-4}),bk2:Q(3,14,0,-9,{sh:-6}),
 rs0:Q(2,2,0,14,{sq:14}),rs1:Q(5,16,4,-16,{sx:1.04}),rs2:Q(7,18,16,-8,{sy:1.08}),
 c0:Q(2,-10,0,-8,{sq:6,sh:-6}),c1:Q(5,10,0,5,{sx:1.08}),c2:Q(5,7,0,3,{sq:2}),
 ra0:Q(2,0,0,8,{sq:12}),ra1:Q(7,0,5,-4,{sy:1.07}),pw0:Q(2,0,0,0,{sq:9,sx:1.03}),pw1:Q(2,0,0,-3,{sy:1.04}),
 hurt:Q(6,-8,0,-6,{sx:1.04,sh:-5}),gut:Q(6,-10,2,10,{sq:8,sx:1.05}),air:Q(6,0,8,-48,{mid:1}),d1:Q(6,0,26,-62,{mid:1}),d2:Q(6,0,-13,-84,{mid:1,sx:.94}),
 w0:Q(0,0,0,0,{sq:6}),w1:Q(7,0,0,-2,{sy:1.03}),wc:Q(7,0,0,2),wf:Q(7,0,8,-4,{sy:1.04}),wd:Q(4,0,4,-10),back:Q(0,-4,14,-10,{sq:-2}),
 /* ここから必殺技だけの8コマ（番号8〜15） */
 xc0:Q(8,-4,0,-2,{sq:2}),xc1:Q(8,-6,0,-3,{sq:9,sx:1.03}),xs0:Q(9,0,0,2,{sx:1.03}),xs1:Q(9,4,0,5,{sx:1.08}),
 xa0:Q(8,2,0,3,{sq:4}),xa1:Q(10,22,0,4,{sx:1.08,sh:3}),xa2:Q(10,20,0,1,{sq:3}),xb0:Q(10,24,0,-6,{sh:-5}),xb1:Q(11,46,0,6,{sx:1.06,sh:4}),xb2:Q(11,44,0,10,{sq:4,sh:5}),
 xw0:Q(12,26,0,4),xw1:Q(12,22,0,8,{sq:8,sx:1.04}),xr0:Q(12,30,0,0,{sq:-4}),xr1:Q(13,40,2,6,{sy:1.12,sx:.94}),xr2:Q(13,42,4,-2,{sy:1.04}),xt0:Q(14,42,4,-4,{mid:1}),xt1:Q(14,42,4,-16,{mid:1}),xl0:Q(15,40,0,6,{sq:12,sx:1.05}),xl1:Q(15,40,0,0),
 /* その場で操る技（ユキ） */
 yc0:Q(8,0,0,0),yc1:Q(8,0,0,0,{sy:1.012}),yg0:Q(9,0,2,0),yg1:Q(9,2,5,2,{sx:1.02}),yp0:Q(11,-6,0,-4,{sx:.94}),yp1:Q(10,8,0,2,{sx:1.05,sh:2}),yp2:Q(10,6,0,0),ys0:Q(10,-3,0,-4,{sh:-3}),ys1:Q(11,8,0,3,{sx:1.05,sh:3}),ys2:Q(11,6,0,0),
 /* 48人の共通：飛び道具・決め・決めのあと・しめ */
 zr0:Q(10,-9,0,-6,{sh:-4,sx:.97}),zr1:Q(10,9,0,3,{sx:1.06,sh:2}),zr2:Q(10,6,0,0),zq0:Q(11,-8,0,-6,{sh:-4,sx:.97}),zq1:Q(11,9,0,3,{sx:1.06,sh:2}),zq2:Q(11,6,0,0),
 zg0:Q(12,0,0,0),zg1:Q(12,-3,0,-2,{sq:5,sx:1.03}),zf0:Q(12,-6,0,-5,{sq:5}),zf1:Q(13,14,0,3,{sx:1.08,sy:1.02}),zf2:Q(13,10,0,0),zd0:Q(13,0,0,3,{mid:1,sx:1.06}),zd1:Q(13,3,0,6,{mid:1,sx:1.1}),
 za0:Q(14,10,0,0,{sx:1.04}),za1:Q(14,8,0,-1),ze0:Q(15,4,0,2,{sq:5}),ze1:Q(15,0,0,0),
 yw0:Q(12,0,0,3,{sq:4}),yw1:Q(12,0,0,0),yr0:Q(12,0,0,-2,{sq:6}),yr1:Q(13,0,0,-3,{sy:1.05}),yr2:Q(13,0,0,0),yt0:Q(14,0,0,0,{mid:1}),yt1:Q(14,0,0,-4,{mid:1}),yl0:Q(15,0,0,2,{sq:4}),yl1:Q(15,0,0,0)};
{const T=(n,loop,...k)=>{const p=[],d=[];for(let i=0;i<k.length;i+=2){p.push(k[i]);d.push(k[i+1])}const ms=d.reduce((a,b)=>a+b,0);ANIM[n]={k:p,d,ms,n:4,loop}};T('xcharge',1,'xc1',90,'xc0',90);T('xstep',1,'xs1',80,'xs0',80);T('xwind',0,'xw0',60,'xw1',400);T('xtop',0,'xt0',60,'xt1',420);T('xland',0,'xl0',70,'xl1',400);
 T('xcalm',1,'yc1',420,'yc0',420);T('xglide',1,'yg1',130,'yg0',130);T('xkneel',0,'yw0',70,'yw1',500);T('xfloat',0,'yt0',120,'yt1',700);T('xclose',0,'yl0',90,'yl1',600);
 MV.xpalm=M(100,'yp0',55,'yp1',55,'yp2',260);MV.xsweep=M(110,'ys0',60,'ys1',60,'ys2',260);MV.xlift=M(130,'yr0',80,'yr1',90,'yr2',500);for(const k of['xpalm','xsweep','xlift'])T(k,0,...MV[k].k);
 T('xgather',1,'zg1',110,'zg0',110);T('xdash',1,'zd1',60,'zd0',60);T('xaft',0,'za0',80,'za1',500);T('xend',0,'ze0',90,'ze1',600);MV.xra=M(90,'zr0',55,'zr1',55,'zr2',260);MV.xrb=M(90,'zq0',55,'zq1',55,'zq2',260);MV.xfin=M(100,'zf0',65,'zf1',80,'zf2',500);for(const k of['xra','xrb','xfin'])T(k,0,...MV[k].k);
 MV.xhitA=M(80,'xa0',55,'xa1',50,'xa2',200);MV.xhitB=M(80,'xb0',50,'xb1',50,'xb2',200);MV.xrise=M(90,'xr0',55,'xr1',90,'xr2',200);for(const k of['xhitA','xhitB','xrise'])T(k,0,...MV[k].k)}
/* ----- 通常技だけの8コマ（番号16〜23：構え・一撃目・溜め・二撃目・戻り・溜め・決め・残心） -----
 もとの型（MV）と同じ時間割りのまま、専用の絵に置きかえた動きを作る。傾きやしなりは、もとの型の半分ほどを足す */
const NCELL=[[16,17,17],[18,19,20],[21,22,23]];
function nArtMove(u,i,base){if(!sheets.get(u.id)?.n)return base;const an=`n${i}_${base}`;if(ANIM[an])return an;
 const T=(loop,...k)=>{const p=[],d=[];for(let j=0;j<k.length;j+=2){const q=`${an}_${j/2}`;APOSE[q]=k[j];p.push(q);d.push(k[j+1])}ANIM[an]={k:p,d,ms:d.reduce((a,b)=>a+b,0),n:4,loop,nb:1}};
 if(i===3)T(1,Q(21,-3,0,-3,{sq:6,sh:-3,sx:1.02}),110,Q(21,-2,0,-1,{sq:2}),110);else if(i===4)T(1,Q(16,0,0,-2,{sq:4}),130,Q(16,0,0,0),130);else if(i===5)T(1,Q(23,0,0,0,{sq:2}),420,Q(23,0,0,0),420);
 else{const m=MV[base],A=ANIM[base],[w,s,e]=NCELL[i],n=A.k.length,soft=(c,p,f)=>Q(c,p.dx*.75,p.up*.45,clamp(p.rot*.28,-7,7),{sx:1+(p.sx-1)*.7,sy:1+(p.sy-1)*.5,sq:Math.min(6,p.sq*f),sh:clamp(p.sh*.5,-4,4)}),k=[];let t=0;
  for(let j=0;j<n;j++){const hit=j&&t+A.d[j]>=m.at-1;k.push(soft(hit?s:w,APOSE[A.k[j]],hit?.35:.5),A.d[j]);t+=A.d[j]}
  if(e!==s)k.push(Q(e,6,0,0,{sq:2}),90,Q(e,0,0,0),260);T(0,...k);MV[an]=m;SWING[an]=SWING[base];if(HEAVY[base])HEAVY[an]=1}
 return an}
/* 絵の置き場所：8番からは必殺技、16番からは通常技の絵 */
const cellOf=(s,c)=>c<8?[s.m[c+1],s.q]:c<16?[s.x.m[c-7],s.x.q]:[s.n.m[c-15],s.n.q];
/* ----- 読みこみ ----- 使う人の分だけ。古いものから捨てる */
const sheets=new Map(),sheetW={},noSheet=new Set();
function needSheet(id){if(!SHEETS[id]||noSheet.has(id)||sheets.has(id))return Promise.resolve();return sheetW[id]??=(async()=>{const im=await getImg(`img/s_${id}.webp`);if(im){let q=im;try{q=await createImageBitmap(im)}catch{}const s={q,m:SHEETS[id],tint:{}};if(typeof XSHEETS!=='undefined'&&XSHEETS[id]){const x=await getImg(`img/x_${id}.webp`);if(x){let z=x;try{z=await createImageBitmap(x)}catch{}s.x={q:z,m:XSHEETS[id]}}}if(NSHEETS[id]){const x=await getImg(`img/n_${id}.webp`);if(x){let z=x;try{z=await createImageBitmap(x)}catch{}s.n={q:z,m:NSHEETS[id]}}}sheets.set(id,s);const keep=new Set([...S.team,...(B?.units||[]).map(u=>u.id),...sheetNow]);for(const k of sheets.keys()){if(sheets.size<=15)break;if(!keep.has(k)){sheets.get(k).q.close?.();sheets.get(k).x?.q.close?.();sheets.get(k).n?.q.close?.();sheets.delete(k)}}}else noSheet.add(id);delete sheetW[id]})()}
let sheetNow=[];const needSheets=ids=>{sheetNow=[...new Set(ids)].filter(Boolean);return Promise.all(sheetNow.map(needSheet))};
const sheetsReady=ids=>ids.every(i=>!i||!SHEETS[i]||noSheet.has(i)||sheets.has(i));
/* 残像や被弾の光に使う、1色でぬった絵 */
function tinted(s,c,col){return s.tint[c+col]??=(()=>{const[[x,y,w,h],im]=cellOf(s,c),q=cv(w/2,h/2),g=q.getContext('2d');g.drawImage(im,x,y,w,h,0,0,q.width,q.height);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,q.width,q.height);return q})()}
/* ----- 時間からポーズを出す ----- */
const GETUP=Q(2,-6,0,-26,{sq:26}),AN=['dx','up','rot','sx','sy','sh','sq'];
function artAt(an,t){const A=ANIM[an],n=A.k.length;t=A.loop?t%A.ms:Math.min(t,A.ms);let i=0;while(i<n-1&&t>=A.d[i]){t-=A.d[i];i++}
 const b=APOSE[A.k[i]],a=i?an==='rise2'&&i===1?GETUP:APOSE[A.k[i-1]]:A.loop?APOSE[A.k[n-1]]:an==='rise2'||an==='air'||an[0]==='x'||A.nb?b:APOSE.a,u=Math.min(1,t/A.d[i]),e=A.loop?u*u*(3-2*u):1-(1-u)**2.6,r={c:b.c,fl:b.fl,mid:b.mid};for(const k of AN)r[k]=a[k]+(b[k]-a[k])*e;
 /* 絵が切りかわった直後だけ、前の絵をうすく残してつなぐ */if(!A.loop&&a.c!==b.c&&t<55)r.old={...r,c:a.c,fl:a.fl,al:.5*(1-t/55)};return r}
const artK=(id,m)=>116*bodySc(FIGHTERS[id])/m[0];
function artXf(c,p){c.translate(p.dx,-p.up);if(p.mid)c.translate(0,-54);c.rotate(p.rot*Math.PI/180);if(p.mid)c.translate(0,54);c.scale(p.fl*p.sx,p.sy)}
/* 腰から上と下を分けて描き、ひざの沈みと上半身のしなりを出す */
function artCell(c,s,p,k,tint){const[[x,y,w,h,ax,ay],im]=cellOf(s,p.c),q=tint?tinted(s,p.c,tint):im,z=tint?.5:1,X=tint?0:x,Y=tint?0:y,cut=Math.round(h*.58),W=w*k,U=cut*k,L=(h-cut)*k,l=L-p.sq,gx=-ax*k,gy=-ay*k;
 c.save();if(p.sq||p.sh){c.drawImage(q,X,Y+cut*z,w*z,(h-cut)*z,gx,gy+U+p.sq,W,l);const by=gy+U+p.sq;c.transform(1,0,-p.sh/60,1,p.sh/60*by,0);c.drawImage(q,X,Y,w*z,(cut+1)*z,gx,gy+p.sq,W,U+k)}else c.drawImage(q,X,Y,w*z,h*z,gx,gy,W,h*k);c.restore()}
/* 描けたら true。まだ届いていない絵は描かずに待つ */
function drawArt(c,id,an,t,x,y,sc,dir,tint){if(!SHEETS[id]||noSheet.has(id))return false;const s=sheets.get(id);if(!s){needSheet(id);return true}
 const p=artAt(an,t),k=artK(id,s.m);c.save();c.translate(x,y);c.scale(dir*sc,sc);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 if(p.old&&!tint){c.save();const g=c.globalAlpha;c.globalAlpha=g*p.old.al;artXf(c,p.old);artCell(c,s,p.old,k);c.restore()}
 artXf(c,p);artCell(c,s,p,k,tint);c.restore();return true}
/* 技の先端（こぶし・足）の場所 */
function artTip(id,an,t){const p=artAt(an,t),m=SHEETS[id],k=artK(id,m),[,,,,ax,ay,tx,ty]=p.c<8?m[p.c+1]:p.c<16?XSHEETS[id][p.c-7]:NSHEETS[id][p.c-15];let x=(tx-ax)*k*p.sx*p.fl,y=(ty-ay)*k*p.sy;/* 体当たりは肩、ひざ蹴りはひざ */if(p.c===1)[x,y]=an==='knee'?[30,-50]:[30,-84];const r=p.rot*Math.PI/180;if(p.mid)y+=54;[x,y]=[x*Math.cos(r)-y*Math.sin(r),x*Math.sin(r)+y*Math.cos(r)];if(p.mid)y-=54;return[x+p.dx,y-p.up]}
/* 軌跡の始まり：先端から見た[x,y]と、ふくらむ向き */
const SWING={jab:[-46,2,0,-5],straight:[-74,6,0,-8],hook:[-62,-14,16,-34],upper:[4,92,44,34],lariat:[-86,-8,10,-26],hammer:[-40,-80,12,-26],tackle:[-80,-8,0,-10],low:[-44,34,10,30],round:[-52,66,26,34],spin:[-84,20,10,46],axe:[-40,-78,12,-22],knee:[-30,52,14,22],fly:[-84,-24,0,-20],palm:[-54,4,0,-8],slash:[-52,-58,14,-20],back:[-66,26,10,34],rise:[-26,88,42,36],xhitA:[-78,8,0,-10],xhitB:[-50,24,16,34],xrise:[-34,104,46,30],xpalm:[-56,4,0,-8],xsweep:[-70,-34,10,-30],xlift:[20,80,-20,20],xra:[-56,4,0,-8],xrb:[-60,-20,10,-26],xfin:[-84,-18,14,-30]};
function artTrail(an,id,t){const m=MV[an],A=ANIM[an],t0=A.d[0],u=clamp((t-t0)/Math.max(30,m.at-t0),0,1);if(u<.2)return null;const[x,y]=artTip(id,an,Math.min(t,m.at+60)),[a,b,cx,cy]=SWING[an],pt=[];for(let i=0;i<=10;i++){const v=u*i/10,q=1-v;pt.push([x+a*q*q+2*q*v*(a/2+cx),y+b*q*q+2*q*v*(b/2+cy)])}return pt}
