/* ===== 戦闘演出の絵 ===== 8コマの絵（img/v_*.webp）を、出来事に合わせて出す。絵が無いときは vfx.js の描き方に戻る */
/* ----- 調整はここ ----- z:大きさ（格闘家の背の高さの何倍か） ms:長さ hs:その2人だけ止める stop:全体を止める shake:揺れ（上限10） */
const FXC={base:115,cap:28,
 lv:[{z:.8,ms:270,hs:36,stop:0,shake:1.5},{z:1.3,ms:390,hs:50,stop:62,shake:4},{z:1.9,ms:500,stop:115,shake:7.5},{z:2.35,ms:640,stop:165,shake:10}],
 /* 必殺技の途中の連打 */mid:{z:1.05,ms:300,hs:33,stop:0,shake:2},many:1.15,
 crit:{z:1.3,ms:380,stop:20,shake:1.5},guard:{w:140,ms:380,hs:30},gbreak:{w:205,ms:480,stop:75,shake:5},
 dash:{w:230,ms:400},land:{w:[55,120],ms:420},aura:{w:205},sup:{w:360,ms:620},ko:{z:2.1,ms:640},heal:{w:165,ms:820},buff:{w:160,ms:700},debuff:{w:165,ms:640},
 slow:{sup:[.6,190],ko:[.55,260]},zoom:{sup:[.13,420],sp:[.06,320]},
 /* 残像 */ghost:{gap:32,life:140,al:.28}};
/* ----- 設定 ----- 端末で「動きを減らす」が選ばれていれば、はじめから弱くする */
const OPT={vshake:['画面の揺れ',[100,50,0],['ふつう','半分','なし'],2],vflash:['光',[1,0],['ふつう','ひかえめ'],1],vslow:['スロー',[1,0],['入','切'],1],sev:['効果音の大きさ',[100,60,30],['大','中','小'],0],vlite:['演出の量',[0,1],['ふつう','軽い'],0]};
const opt=k=>S[k]??OPT[k][1][CALM?OPT[k][3]:0];
const optNext=k=>{const a=OPT[k][1];S[k]=a[(a.indexOf(opt(k))+1)%a.length];if(k==='sev')seVol()};
const optHtml=()=>'<div class="tabs vopt">'+Object.entries(OPT).map(([k,o])=>`<button data-v="${k}">${o[0]}<b>${o[2][o[1].indexOf(opt(k))]}</b></button>`).join('')+'</div>';
const shake=v=>{cam.shake=Math.max(cam.shake,Math.min(10,v)*opt('vshake')/100)};
let flashAt=0;const flash=(v,col)=>{const n=performance.now();if(n-flashAt<260)return;flashAt=n;cam.flash=Math.min(v,.3)*(opt('vflash')?1:.2);cam.flashCol=col};
const slowMo=([v,ms])=>{if(opt('vslow')){cam.slow=v;cam.slowT=ms}},zoomAt=(x,y,[v,ms])=>{if(opt('vshake')&&!opt('vlite'))Object.assign(cam,{zv:v,zms:ms,zt:ms,zx:x,zy:y})};
const camReset=()=>Object.assign(cam,{imp:0,cheer:0,shake:0,flash:0,dim:0,stop:0,slowT:0,zt:0},drReset());
/* 進んだ実時間ぶん、スローとカメラを戻す。時間で必ず元に戻る */
const camTick=raw=>{drRaw(raw);if(cam.imp>0)cam.imp-=raw;if(cam.cheer>0)cam.cheer-=raw;if(cam.slowT>0)cam.slowT-=raw;if(cam.zt>0)cam.zt-=raw};
const camZoom=c=>{if(!(cam.zt>0))return;const k=1-cam.zt/cam.zms,e=k<.18?k/.18:1-(k-.18)/.82,z=1+cam.zv*e*e*(3-2*e);c.translate(cam.zx,cam.zy);c.scale(z,z);c.translate(-cam.zx,-cam.zy)};
/* 決めの一撃の瞬間だけ、背景を落として2人を影絵にする。光が「ひかえめ」なら出さない */
const impact=(u,ts,big)=>{cam.cheer=big?1100:650;if(CALM||!opt('vflash')||opt('vlite'))return;cam.imp=big?85:60;for(const w of B.units)w.imp='';u.imp=EL[u.f.el][1];for(const t of ts)t.imp='#ffffff'};
/* 客席のカメラのフラッシュ */
const cheerDraw=c=>{if(!(cam.cheer>0)||!opt('vflash'))return;const s=cam.cheer/90|0,y0=HZ*.76;c.save();c.globalCompositeOperation='lighter';for(let i=0;i<7;i++){const x=R0f(s*7+3,i)*W,y=y0+(R0f(s*7+3,i+20)-.2)*HZ*.17,r=5+R0f(s,i+40)*8,a=1-(cam.cheer%90)/90*.2;vImg(c,VX.glow('光'),x,y,r*2.2,r*2.2,0,a);vImg(c,VX.glow('光'),x,y,r*5,2,0,a*.7)}c.restore()};
/* ----- 絵と色 ----- foot:足元の高さ（コマの中の割合） ax:先頭の位置 flip:もとの絵の向き rot:向きを少しずつ変えてよい */
const ART={aura:{foot:.845},buff:{foot:.83},heal:{foot:.76},land:{foot:.76},dash:{ax:.84},moon:{flip:1},flame:{rot:1},snow:{rot:1},bolt:{rot:1},petal:{rot:1},star:{rot:1},sun:{rot:1},critical:{rot:1},ko:{rot:1},guardbreak:{rot:1},leaf:{rot:1}},COMMON='critical guard guardbreak dash land super ko heal buff debuff star'.split(' ');
/* 色ちがい。h=色を置きかえる（明るい芯は白いまま） r=暗い色から明るい色への階調 */
const TINT={ice:['h',[80,185,255],1],gold:['h',[255,205,40],1.1],sand:['h',[255,196,110],1.3],red:['h',[225,20,34],2.3],rose:['r',[26,2,22],[196,44,110]],ink:['r',[8,4,24],[150,120,214]],thorn:['r',[18,6,30],[150,96,176]],
 火:['h',[255,96,22],1.8],氷:['h',[70,190,255],1.6],雷:['h',[160,116,255],1.6],風:['h',[64,230,120],1.6],闇:['h',[160,56,255],1.7],地:['h',[232,146,66],1.4]},
 TINTOF={elsa:'ice',ryuga:'ice',max:'gold',hachi:'gold',pico:'gold',amina:'sand',tsubaki:'red',nocturna:'rose',sumire:'ink',isolde:'thorn'};
const markOf=id=>{const m=NORMAL[id]?.[3]||'star';return m+(TINTOF[id]?'|'+TINTOF[id]:'')},auraOf=el=>'aura'+(TINT[el]?'|'+el:'');
const arts=new Map(),artW={};let artKeep=new Set(COMMON);
async function loadArt(key){if(arts.has(key))return;return artW[key]??=(async()=>{const[n,t]=key.split('|');let im=await getImg(`img/v_${n}.webp`);if(im){const w=im.width,h=im.height;if(t){const[mo,a,b]=TINT[t],q=cv(w,h),g=q.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const D=g.getImageData(0,0,w,h),d=D.data;
   for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const R=d[i],G=d[i+1],B_=d[i+2],v=Math.max(R,G,B_);if(mo==='h'){const s=v?Math.min(1,(1-Math.min(R,G,B_)/v)*b):0;for(let j=0;j<3;j++)d[i+j]=v*(1-s)+a[j]*v/255*s}else{const l=Math.min(1,(R*.3+G*.59+B_*.11)/235)**1.25;for(let j=0;j<3;j++)d[i+j]=a[j]+(b[j]-a[j])*l}}g.putImageData(D,0,0);im=q}
  try{im=await createImageBitmap(im)}catch{}arts.set(key,{q:im,n:w/4})}delete artW[key]})()}
/* 出る人の分だけ先に読みこむ。使わないものは捨てる */
function needFx(ids){const ks=new Set(COMMON);for(const i of ids)if(i&&FIGHTERS[i]){ks.add(markOf(i));ks.add(auraOf(FIGHTERS[i].el))}ks.add('flame');artKeep=ks;const go=async()=>{for(const k of ks)await loadArt(k);if(artKeep===ks)for(const k of arts.keys())if(!ks.has(k)){arts.get(k).q.close?.();arts.delete(k)}};return go()}
const artOk=k=>arts.has(k);
/* ----- 出す ----- */
function art(key,x,y,w,o={}){if(!artOk(key))return false;if(fxs.length>=FXC.cap){const i=fxs.findIndex(f=>f.k==='art'&&f.low);if(i<0){if(o.low)return true}else fxs.splice(i,1)}const a=ART[key.split('|')[0]]||{};fx('art',x,y,o.el||'光',{a:key,w,al:1,d:1,rt:a.rot?rnd(.6,-.6):0,...o});return true}
const FT=[0,.05,.12,.22,.37,.53,.7,.86];
VFX.art=(c,f,k)=>{const A=arts.get(f.a);if(!A)return;const m=ART[f.a.split('|')[0]]||{},u=f.u;if(u)c.translate(u.x-f.x,u.y-u.lift-(u.hz||0)-(f.h||0)-f.y);let i=7;while(FT[i]>k)i--;if(f.gl>=.5&&f.gy&&k<.55&&!opt('vlite')){vAdd(c);vImg(c,VX.glow(f.el),0,f.gy-f.y,f.w*1.5,f.w*.34,0,(1-k/.55)*.55*(opt('vflash')?1:.4))}if(f.gl&&k<.4&&!opt('vlite'))vGlow(c,f.el,0,0,f.w*.42,(1-k*2.5)*f.gl*(opt('vflash')?1:.4));c.scale(m.flip?-f.d:f.d,1);if(f.rt)c.rotate(f.rt);const w=f.w*(1+k*.07);c.globalCompositeOperation='source-over';c.globalAlpha=f.al*(k>.9?(1-k)*10:1);c.drawImage(A.q,i%4*A.n,(i>>2)*A.n,A.n,A.n,-w*(m.ax||.5),-w*(m.foot||.5),w,w)};
/* 前からある呼び出しも、絵があれば絵で出す */
{const mark=VFX.mark,aura=VFX.aura;VFX.mark=(c,f,k,R)=>{const key=f.key||[...arts.keys()].find(a=>a.split('|')[0]===f.m);if(!artOk(key))return mark(c,f,k,R);VFX.art(c,{...f,a:key,w:f.r*3.2,al:1,rt:ART[f.m]?.rot?f.seed%7:0},k)};
 VFX.aura=(c,f,k,R)=>{const key=auraOf(f.el);if(!artOk(key))return aura(c,f,k,R);VFX.art(c,{...f,a:key,w:FXC.aura.w*(f.u?.sc||1),al:1,d:1},k)}}
/* 命中：1回の hit() につき1度だけ呼ばれる */
function hitFx(u,t,x,y,o,cr){const C=o.lv==='m'?FXC.mid:FXC.lv[o.lv??(o.big?1:0)],el=u.f.el,key=markOf(u.id),lite=opt('vlite'),busy=fxs.length>14;
 const w=FXC.base*(o.z||C.z)*Math.min(1.25,t.sc**.6);cam.stop=Math.max(cam.stop,C.stop+(cr?FXC.crit.stop:0));shake(C.shake+(cr?FXC.crit.shake:0));if(C.hs&&!CALM)u.hs=t.hs=C.hs;
 if(!artOk(key)){fx('spark',x,y,el,{ms:240,r:cr?46:o.big?40:28});fx('cut',x,y,el,{ms:210,r:o.big||cr?66:44,a:(o.ang??0)+rnd(.3,-.3),d:u.dir});if(o.lv>1||o.lv===undefined&&o.big)fx('mark',t.x,mid(t),el,{ms:C.ms+200,r:w*.34,m:NORMAL[u.id]?.[3]||'star',d:u.dir});return C}
 if(cr)art('critical',x,y,w*FXC.crit.z,{el,ms:FXC.crit.ms,gl:.5});
 art(key,x,y,w,{el,ms:C.ms,d:u.dir,gy:t.y,al:o.broke?.5:cr?.75:1,gl:C===FXC.lv[0]?0:.55,low:C===FXC.lv[0]||C===FXC.mid});
 if(!cr&&!lite&&!busy&&key!=='star'&&C!==FXC.mid&&!(o.lv>1))art('star',x,y,w*.8,{el,ms:C.ms*.75,al:.6,low:1});return C}
/* 盾が受けとめた／割れた */
function guardFx(u,t,x,y,broke){const g=broke?FXC.gbreak:FXC.guard;if(!art(broke?'guardbreak':'guard',x-u.dir*8,y,g.w*t.sc,{el:'氷',ms:g.ms}))fx('ring',t.x,mid(t),'氷',{ms:g.ms,r:60});if(broke){cam.stop=Math.max(cam.stop,g.stop);shake(g.shake)}else if(!CALM)u.hs=t.hs=g.hs;sfx(broke?'gbreak':'guard')}
const dashFx=(u,k=1)=>{if(opt('vlite'))return;art('dash',u.x,u.y,FXC.dash.w*k*u.sc,{ms:FXC.dash.ms,u,h:48*u.sc,d:u.face||u.dir,back:1,low:1,al:.85})};
/* 着地：v は勢い 0〜1 */
const landFx=(u,v)=>{const[a,b]=FXC.land.w;v=Math.min(1,v);art('land',u.x,u.y+3,(a+(b-a)*v)*1.25*u.sc,{ms:FXC.land.ms,al:.55+v*.45,low:v<.4})||fx('dust',u.x,u.y,'地',{ms:260});if(v>.45)sfx('land')};
const superFx=u=>{art('super',u.x,mid(u),FXC.sup.w,{el:u.f.el,ms:FXC.sup.ms,back:1,gl:.5});zoomAt(u.x,mid(u),FXC.zoom.sp);sfx('super')};
const koFx=(u,t)=>{if(!art('ko',t.x,mid(t),FXC.base*FXC.ko.z*t.sc**.6,{el:'火',ms:FXC.ko.ms,gl:.7}))fx('ring',t.x,mid(t),u.f.el,{ms:420,r:90});if(ended()){drKo();if(u.at!==undefined)impact(u,[t],1);slowMo(FXC.slow.ko);zoomAt(t.x,mid(t),FXC.zoom.sp)}};
/* 回復・強化・状態異常：同じ人に同じものが続けて付いても1回だけ */
const stFx=(t,k,z=1,al=1)=>{const n=B.vt||0,m=t.stT??={};if(n-(m[k]??-1e9)<350)return;m[k]=n;const q=FXC[k];art(k,t.x,k==='debuff'?mid(t):t.y+4,q.w*z*t.sc,{ms:q.ms,u:t,h:k==='debuff'?52*t.sc:-4,al,low:z<1});if(z>=.8&&k!=='heal')sfx(k)};
const tickFx=t=>{art('flame',t.x,mid(t),74*t.sc,{el:'火',ms:420,low:1});sfx('tick')};
/* ----- 音 ----- 当たったものの手ざわり */
Object.assign(SFX,{
 m_flame(){hiss(1400,.38,.5,'lowpass',undefined,undefined,180);for(let i=0;i<3;i++)hiss(3800,.03,.25,'bandpass',AC.currentTime+.08+i*.06)},
 m_snow(){hiss(6000,.16,.3,'highpass');[2300,3100,2700].forEach((f,i)=>tone(f,f*.96,.13,.07,'sine',AC.currentTime+i*.035))},
 m_bolt(){for(let i=0;i<4;i++)hiss(3000+i*900,.045,.38,'bandpass',AC.currentTime+i*.035);tone(96,62,.24,.16,'sawtooth')},
 m_wind(){hiss(700,.28,.5,'bandpass',undefined,undefined,3800)},m_rock(){hiss(620,.42,.75,'lowpass',undefined,undefined,70);tone(76,30,.3,.5,'sine')},
 m_petal(){hiss(3200,.26,.22,'bandpass',undefined,undefined,1500);tone(1250,1660,.18,.06,'sine')},m_moon(){tone(330,58,.34,.2,'sawtooth');hiss(900,.3,.35,'bandpass',undefined,undefined,200)},
 m_claw(){for(let i=0;i<3;i++)hiss(4200-i*500,.07,.42,'highpass',AC.currentTime+i*.032)},m_sun(){[660,990,1320].forEach(f=>tone(f,f*1.02,.34,.08,'triangle'));hiss(5000,.2,.14,'highpass')},m_star(){},
 m_cross(){tone(2100,2600,.1,.09,'triangle');tone(2600,1900,.16,.09,'triangle',AC.currentTime+.055);hiss(5200,.12,.25,'highpass')},m_gear(){[311,467,743].forEach((f,i)=>tone(f,f*.97,.16-.03*i,.09,'square'));hiss(4000,.1,.25,'bandpass')},
 m_drop(){tone(260,880,.13,.22,'sine');hiss(1900,.3,.4,'bandpass',undefined,undefined,600)},m_note(){[523,659,784].forEach((f,i)=>tone(f,f,.22,.11,'triangle',AC.currentTime+i*.03))},m_leaf(){for(let i=0;i<4;i++)hiss(2400+i*300,.06,.26,'bandpass',AC.currentTime+i*.04);tone(150,70,.14,.3,'triangle')},
 crit(){hiss(7000,.12,.5,'highpass');tone(1500,240,.2,.24,'sawtooth');tone(110,32,.34,.7,'sine')},guard(){tone(880,820,.16,.15,'triangle');tone(1320,1240,.12,.1,'square');hiss(3000,.05,.3,'bandpass')},
 gbreak(){hiss(5200,.4,.5,'highpass');[1900,2500,3300,2100].forEach((f,i)=>tone(f,f*.7,.14,.08,'triangle',AC.currentTime+i*.045));tone(140,40,.3,.5,'sine')},
 land(){hiss(420,.2,.5,'lowpass',undefined,undefined,90);tone(90,42,.14,.3,'sine')},aura(){hiss(260,.5,.3,'bandpass',undefined,undefined,1500);tone(110,220,.45,.12,'triangle')},
 super(){tone(70,420,.5,.26,'sawtooth');hiss(400,.6,.5,'bandpass',undefined,undefined,7000);[880,1320].forEach(f=>tone(f,f,.5,.08,'triangle',AC.currentTime+.18))},
 buff(){[440,660,880].forEach((f,i)=>tone(f,f*1.03,.22,.1,'triangle',AC.currentTime+i*.05))},debuff(){tone(360,120,.36,.14,'sawtooth');tone(340,112,.36,.1,'square')},tick(){hiss(1500,.14,.25,'lowpass',undefined,undefined,300)}});
