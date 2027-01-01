/* ===== バトル ===== 6対6・3ウェーブ。1ラウンド = 味方の必殺技 → 味方の通常攻撃 → 敵の番 */
let B=null,W=760,H=350,HZ=150,view={s:1};
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cam={shake:0,flash:0,flashCol:'#fff',dim:0,stop:0,slowT:0,zt:0},parts=[],texts=[],fxs=[],tweens=[],timers=[];
const fmt=n=>Math.round(n).toLocaleString('ja-JP');
/* 能力値 */
function stats(id,lv,star=1,team=null){const f=FIGHTERS[id],t=TYPE[f.type],k=(f.mob?1:RAR[f.rar].mul)*(1+(lv-1)*.085)*(1+(star-1)*.16),r={hp:t.hp*k,atk:t.atk*k,def:t.def*k,crit:.12};if(team)for(const b of BONDS)if(team.includes(b.a)&&team.includes(b.b)&&(b.a===id||b.b===id)){if(b.s==='crit')r.crit+=b.v;else r[b.s]*=1+b.v}if(team&&S.own[id]){const q=bonus(id);r.atk*=1+q.atk;r.def*=1+q.def;r.hp*=1+q.hp;r.crit+=q.crit;r.rage=q.rage;r.leech=q.leech;r.spw=q.spw;r.cut=Math.min(.4,q.cut);r.guts=q.guts}return r}
const power=(id,lv,star,team,sk=1)=>{const s=stats(id,lv,star,team);return Math.round((s.hp/9+s.atk+s.def)*(1+s.crit*.5)*(1+(sk-1)*.03)/5)};
/* 時間：スピード設定と一時停止は、ここを通る時間だけに効く */
const wait=ms=>new Promise(r=>timers.push({t:ms,r}));
const tween=(o,to,ms,ease=x=>x*x*(3-2*x))=>new Promise(r=>tweens.push({o,to,from:Object.fromEntries(Object.keys(to).map(k=>[k,o[k]])),t:0,ms,ease,r}));
function spot(side,slot){const tall=H>W,lane=slot%3,row=slot/3|0,gap=tall?H*.098:H*.118,y=HZ+(tall?H*.1:H*.107)+lane*gap,dx=(tall?W*.13:W*.075)+row*(tall?W*.21:W*.182)+lane*W*(tall?.02:.034);return{x:W/2+(side?1:-1)*dx,y}}
function unit(id,side,slot,o){const s=stats(id,o.lv,o.star||1,o.team),m=o.mul||{hp:1,atk:1},p=spot(side,slot);const ts=SPOF[id]||'';return{id,f:FIGHTERS[id],sp:spOf(id,o.aw),aw:o.aw||0,ts,side,slot,boss:o.boss,dir:side?-1:1,max:s.hp*m.hp,hp:s.hp*m.hp,atk:s.atk*m.atk,def:s.def,crit:s.crit,sk:o.sk||1,rage:side?(ts==='先陣'?50:20):ts==='先陣'?100:Math.min(100,75+(s.rage||0)),leech:s.leech||0,x:p.x,y:p.y,anim:'idle',mi:0,lift:0,vz:0,gh:[],at:rnd(900),white:0,alpha:1,eff:{},shield:0,spw:s.spw||0,cut:s.cut||0,guts:s.guts||0,sk2:side?1:spiritK(id),sc:o.boss?1.38:1}}
const play=(u,a)=>{u.hs=0;if(u.anim!==a||!ANIM[a].loop){u.anim=a;u.at=0}},live=s=>B.units.filter(u=>u.side===s&&u.hp>0),ended=()=>!live(0).length||!live(1).length;
const mid=u=>u.y-u.lift-52*u.sc;
/* ----- 演出 ----- */
function burst(x,y,el,n=14,pw=1){const cs=EL[el];for(let i=0;i<n&&parts.length<420;i++){const a=rnd(TAU),v=rnd(.34,.05)*pw;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-.05,g:el==='火'?-.0003:.0005,t:0,life:rnd(520,220),r:rnd(6,2)*pw,col:pick(cs),el})}}
const fx=(k,x,y,el,o={})=>fxs.push({k,x,y,el,t:0,ms:o.ms||300,...o,seed:Math.random()*1e4|0});
const say=(x,y,s,o={})=>{const t={x,y,s,t:0,ms:900,size:19,col:'#fff',vy:-.035,...o};texts.push(t);return t};
/* ----- ダメージ ----- */
function hit(u,t,mul,o={}){if(t.hp<=0)return 0;const b=BEAT[u.f.type]===t.f.type?1.3:BEAT[t.f.type]===u.f.type?.8:1,cr=Math.random()<u.crit+(o.crit||0),atk=u.atk*(u.eff.atkup?1.25:1),df=t.def*(t.eff.defdn?.6:1);
 let d=atk*mul*atk/(atk+df*.8)*b*(cr?1.6:1)*rnd(1.08,.92)*(o.q||1)*2.1*(1-(t.cut||0));const x=t.x+rnd(16,-16),y=mid(t)+rnd(14,-14);
 const had=t.shield>0;if(had){const a=Math.min(t.shield,d);t.shield-=a;d-=a}const broke=had&&t.shield<=0,held=had&&!broke;if(had)guardFx(u,t,x,y,broke);
 t.hp-=d;if(t.hp<=0&&t.guts){t.guts=0;t.hp=1;say(t.x,mid(t)-60,'踏みとどまった！',{col:'#ffd23c',size:22,ms:1100});sfx('ready')}if(!held)t.white=opt('vflash')?70:0;if(t.anim!=='down'&&!held){const w=t.boss?.35:1;if(o.pop){t.vz=o.pop*w;t.lift=Math.max(t.lift,1)}else if(t.lift>0)t.vz=Math.max(t.vz,.13*w);play(t,t.lift>8?'air':o.low?'gut':'hurt')}t.kx=u.dir*(held?3:t.boss?4:o.big?16:8);if(!held){hitFx(u,t,x,y,broke?{...o,broke}:o,cr);if(!opt('vlite'))burst(x,y,u.f.el,cr?10:5,cr?1.2:.9)}
 if(held){if(!(B.vt-t.gdT<500)){t.gdT=B.vt;say(t.x,y-30,'ガード',{col:'#8fe9ff',size:19,ms:600})}}else{const n=t.num,on=n&&n.t<420&&texts.includes(n);if(on)texts.splice(texts.indexOf(n),1);const sum=(on?n.sum:0)+d,c1=cr||on&&n.cr;t.num=say(t.x+(on?n.ox:rnd(16,-16)),y-30,(c1?'CRIT ':'')+fmt(sum),{col:c1?'#ffb52e':t.side?'#fff':'#ff8a7a',size:(c1?21:18)*(o.big?1.2:1),ms:750,cr:c1,sum});if(o.delayText)t.num.t=-o.delayText;t.num.ox=t.num.x-t.x;sfx(cr?'crit':o.big?'heavy':'hit');if(o.big)sfx('m_'+(NORMAL[u.id]?.[3]||'star'))}
 if(u.side===0){B.hits++;B.hitT=1600;B.total+=d;B.totT=2200}
 t.rage=Math.min(100,t.rage+(o.rage??5)*(t.side&&o.rage===HURT?.5:1)+(o.rage===HURT&&t.ts==='不屈'?(t.side?1:4*t.sk2):0));if(o.rage===HURT&&o.big&&t.ts==='不屈'&&!t.side&&t.hp>0&&t.rage<100)say(t.x,mid(t)-58,`不屈 怒り+${Math.round(12*t.sk2)}`,{col:SPIRIT.不屈.c,size:15,ms:800});
 if(t.hp<=0){t.hp=0;B.dirty=1;knock(t,u)}B.dirty=1;return d}
function knock(t,u){play(t,'down');t.vz=Math.max(t.vz,.2);t.lift=Math.max(1,t.lift);t.eff={};sfx('ko');cam.stop=Math.max(cam.stop,110);shake(9);koFx(u,t);say(t.x,mid(t)-78,'K.O.',{col:'#ff3b2e',size:32,ms:1100});u.rage=Math.min(100,u.rage+20);for(const w of B.units)if(w!==t&&w.hp>0&&w.ts==='仇討ち')rageUp(w,w.side?8:Math.round(15*w.sk2),'仇討ち');
 tween(t,{x:t.x+koBlow(t,u)},420);if(DR.on)t.vz=Math.max(t.vz,t.boss?.24:.38);drChip(t.x,t.y,u.f?.el||'地',DRC.chips[0]);if(t.side){B.coins+=t.boss?400:60+B.lv*6;for(let i=0;i<7;i++)parts.push({x:t.x,y:mid(t),vx:rnd(.16,-.16),vy:rnd(-.1,-.3),g:.0008,t:0,life:800,r:4.5,col:'#ffd23c',coin:1})}
 wait(700).then(()=>tween(t,{alpha:0},350))}
function heal(u,v,z=.6){if(u.hp<=0)return;stFx(u,'heal',z);u.hp=Math.min(u.max,u.hp+v);say(u.x,mid(u)-30,'+'+fmt(v),{col:'#6dff8a',size:20});B.dirty=1}
/* ----- 狙う相手 ----- 同じ段の前列から */
function target(u){const e=live(1-u.side);if(!e.length)return null;const l=u.slot%3;return e.sort((a,b)=>(a.slot/3|0)-(b.slot/3|0)||Math.abs(a.slot%3-l)-Math.abs(b.slot%3-l)||a.slot-b.slot)[0]}
function targets(u){const e=live(1-u.side),t=target(u);if(!t)return[];switch(u.sp.kind){case'one':return[t];case'lane':return e.filter(x=>x.slot%3===t.slot%3);case'front':return e.filter(x=>(x.slot/3|0)===(t.slot/3|0));default:return e}}
/* 技を1つ出して、当たる瞬間まで待つ */
const ANG={upper:-1.2,rise:-1.2,hammer:1.2,axe:1.3,slash:.8,low:.2,round:-.35,fly:.1,back:-.3},HEAVY={straight:1,upper:1,hammer:1,tackle:1,lariat:1,round:1,fly:1,axe:1,spin:1,rise:1};
/* ----- 締めの技 ----- 技名と動きは moves.js */
const FIN={rush:[110,1.1],jump:[70,.8],shot:[120,1.1]};
/* 決めの一撃の時間割り：ため・速さ・当たるまで・弾の時間 */
const finOf=([,m,mv],p)=>{const[a,b]=FIN[m],sp=b*(p.rate[1]/1.3)**(m==='jump'?.32:.5);return{pre:m==='shot'?Math.round(a*.55+p.approach*.34):Math.max(55,a+p.wind*.45),sp,at:MV[mv].at/sp,flight:m==='shot'?p.flight:0}};
async function finisher(u,t,g,nm,p=comboOf(u.id)){const[name,m,mv]=nm,{pre,sp,at,flight}=finOf(nm,p),d=u.dir,sc=u.sc,x0=u.x;if(g)g.ms=g.t+pre+at+flight+16;
 say(u.x,Math.max(66,u.y-138*u.sc),name,{col:EL[u.f.el][1],size:17,ms:620,vy:-.012});
 if(m==='rush'){play(u,nArtMove(u,3,'power'));await tween(u,{x:x0-d*p.wind},pre);sfx('whoosh');dashFx(u,p.entry==='heavy'?1.14:.9);u.ghost=at+100;tween(u,{x:x0+d*p.push,sc:sc*1.1},at*.85,k=>k*k)}
 else if(m==='jump'){play(u,nArtMove(u,3,'power'));await wait(pre);sfx('whoosh');u.ghost=at;comboHop(u,p.fhop||74,at);tween(u,{x:x0+d*p.push,sc:sc*1.1},at*.6)}
 else{play(u,nArtMove(u,3,'power'));fx('charge',u.x+d*24,mid(u),u.f.el,{ms:pre});await wait(pre)}
 await strike(u,nArtMove(u,2,mv),sp);if(m==='shot'){comboShot(u,t,flight,p,2);await wait(flight)}
 const L=m==='rush'&&['fly','spin','knee','back'].includes(mv)||mv==='rise',r=hit(u,t,.54,{big:1,...moveOpt(mv),pop:L?.3:0,rage:HURT});
 if(m==='jump'){fx('crack',t.x,t.y+3,u.f.el,{ms:360,r:.8});scar(t.x,t.y+2,u.f.el,.6);drChip(t.x,t.y,u.f.el,DRC.chips[0]);if(p.entry==='heavy')landFx(u,.8)}
 if(m!=='shot')tween(u,{sc},140);return r}
/* 殴る相手との間合い */
const reach=u=>sheets.has(u.id)?84:54;
async function strike(u,mv,sp=1){play(u,mv);u.rate=sp;await wait(MV[mv].at/sp)}
const moveOpt=mv=>({ang:ANG[mv]||0,low:mv==='low'||mv==='tackle'||mv==='palm'});
/* 通常攻撃を受けたときにたまる怒り（1発ごと、1回の攻撃で3発）。敵は半分。同じだけ増やすと難しくなりすぎる */
const HURT=6;
/* ----- 目押しコンボ ----- 手動のとき、味方の最後の一撃に合わせてタップすると追加の一撃。時間の判定は実時間 */
const MEO={PERFECT:{w:70,mul:.36,rage:12,col:'#ffe03a',se:'perfect'},GREAT:{w:120,mul:.28,rage:9,col:'#6dff8a',se:'ready'},GOOD:{w:185,mul:.2,rage:6,col:'#7ad0ff',se:'tap'}},meoRate=()=>Math.min(B.speed,1.4);
function meoRing(tg,ms){const g={tg,t:0,ms,j:''};g.p=new Promise(r=>g.done=j=>{if(g.over)return;g.over=1;g.j=j;B.meo=B.meo.filter(x=>x!==g);if(MEO[j]){B.meoN++;B.vOk++;B.meoMax=Math.max(B.meoMax,B.meoN);if((S.tk.meo||0)<3){S.tk.meo=(S.tk.meo||0)+1;save()}}else B.meoN=0;g.n=B.meoN;r()});B.meo.push(g);meoSort();B.vN++;return g}
function tapMeo(){const g=B?.meo?.[0];if(!g||B.paused||B.ring||cam.stop>0&&g.t<g.ms-60)return false;const d=(g.t-g.ms)/meoRate(),a=Math.abs(d);if(d<-420)return false;g.done(a<=MEO.PERFECT.w?'PERFECT':a<=MEO.GREAT.w?'GREAT':a<=MEO.GOOD.w?'GOOD':'BAD');if(g.j==='BAD'){say(g.tg.x,mid(g.tg)-58,'BAD',{col:'#b8a8c8',size:17,ms:500});sfx('no')}else sfx(MEO[g.j].se);return true}
async function meoHit(u,t,g,set){await g.p;const m=MEO[g.j];if(!m)return 0;const up=1+Math.min(5,g.n-1)*.06;say(u.x,mid(u)-62,g.j+'!',{col:m.col,size:g.j==='PERFECT'?27:g.j==='GREAT'?23:20,ms:700});if(g.n>1)say(W*.5,HZ*.5,`目押し ×${g.n}  威力+${Math.round((up-1)*100)}%`,{col:'#ffd23c',size:22,ms:650});u.rage=Math.min(100,u.rage+m.rage);B.dirty=1;if(t.hp<=0)return 0;
 const nm=NORMAL[u.id],p=comboOf(u.id),mv=p.moves[2];await strike(u,nArtMove(u,2,mv),1.5);if(nm[1]==='shot'){comboShot(u,t,80,p,3);await wait(80)}fx('ring',t.x,mid(t),u.f.el,{ms:320,r:70});return hit(u,t,m.mul*up,{big:1,...moveOpt(mv),rage:HURT})}
/* 総攻撃：3人以上の輪をすべて成功させたごほうび。全員で飛びかかる */
async function allOut(b){const us=live(0).filter(u=>!u.eff.stun),home=us.map(u=>[u.x,u.y]);if(!us.length)return;b.allout=(b.allout||0)+1;b.banner={s:'総攻撃！！',t:0,ms:760};sfx('cut');sfx('super');tween(cam,{dim:.5},160);art('super',W/2,HZ+(H-HZ)*.3,FXC.sup.w,{ms:620,back:1});for(const u of us){u.busy=1;u.z=1;play(u,'power');fx('aura',u.x,u.y,u.f.el,{ms:520,u})}await wait(520);
 for(let k=0;k<3&&live(1).length;k++){await Promise.all(us.map(async(u,i)=>{const e=live(1),t=e[(i+k)%e.length];await wait(i*38);if(!t)return;u.ghost=150;play(u,'run');sfx('whoosh');await tween(u,{x:t.x-u.dir*(reach(u)*t.sc**.7+(i%3)*9),y:t.y+(i%3-1)*7},120);const mv=comboOf(u.id).moves[k];await strike(u,nArtMove(u,k,mv),1.6);if(t.hp>0)hit(u,t,.17,{...moveOpt(mv),rage:2,big:k===2,pop:k===2?.32:0})}));
  if(k===2){flash(.22,'#fff3b0');for(const t of live(1))drChip(t.x,t.y,'地',DRC.chips[0])}shake(k===2?13:6)}
 await wait(130);tween(cam,{dim:0},200);us.forEach((u,i)=>{u.rate=1;u.rage=Math.min(100,u.rage+8);play(u,'hop');hopTo(u,...home[i],220,34)});b.dirty=1;await wait(230);for(const u of us){u.ghost=0;u.z=0;u.busy=0;if(u.hp>0)play(u,'idle')}}
/* 最後の一撃までの時間の見こみ：[はじめから, 近づいたあと, 1発目のあと]。待ち1回につき平均半コマ、長くかかる。
   目押しの輪はこの時間で縮み、1発ごとに残り時間を合わせ直す */
function comboPlan(u){const p=comboOf(u.id),nm=NORMAL[u.id],far=nm[1]==='shot',slack=far?24:16,f=finOf(nm,p),b=i=>MV[p.moves[i]].at/p.rate[i]+p.gap[i]+(far?p.flight:0)+slack,c=b(1)+f.pre+f.at+f.flight+16+slack;return[p.approach+b(0)+c+12,b(0)+c,c]}
/* 先に縮みきる輪を先頭に。タップは先頭の輪に効く */
const meoSort=()=>B.meo.sort((a,b)=>a.ms-a.t-b.ms+b.t);
async function normal(u){if(u.hp<=0||ended())return;const t=target(u);if(!t)return;
 const hx=u.x,hy=u.y,homeSc=u.sc,nm=NORMAL[u.id],p=comboOf(u.id),ranged=nm[1]==='shot',flight=ranged?p.flight:0,px=t.x-u.dir*reach(u)*t.sc**.7;u.busy=1;u.z=1;
 const plan=comboPlan(u),g=B.meoOn&&!u.side?meoRing(t,plan[0]):null,sync=i=>{if(g){g.ms=Math.max(g.t+60,g.t+plan[i]);meoSort()}};
 await comboApproach(u,t,p,px);sync(1);u.mi++;let ld=0;
 const one=async(i,mul)=>{const m=p.moves[i],v=p.rate[i],dur=MV[m].at/v,gap=p.gap[i];
  if(ranged){await strike(u,nArtMove(u,i,m),v);comboShot(u,t,flight,p,i);await wait(flight)}
  else{u.ghost=p.entry==='heavy'?50:110;comboHop(u,p.hop[i],dur);tween(u,{x:px+u.dir*p.step[i]},Math.min(90,dur),k=>1-(1-k)**2);await strike(u,nArtMove(u,i,m),v)}
  ld+=hit(u,t,mul,{...moveOpt(m),rage:HURT});
  if(!ranged){const recoil=p.entry==='heavy'?2:p.entry==='weave'?13:7;tween(u,{x:px-u.dir*recoil},gap,k=>1-(1-k)**2)}
  await wait(gap)};
 await one(0,.24);sync(2);await one(1,.26);
 ld+=await finisher(u,t,g,nm,p);if(g)ld+=await meoHit(u,t,g,SET[u.f.mv]);if(u.leech&&ld>0)heal(u,ld*u.leech);await wait(g?90:170);
 u.rate=1;u.rage=Math.min(100,u.rage+25);if(u.ts==='猛攻')rageUp(u,u.side?10:Math.round(20*u.sk2),'猛攻');B.dirty=1;
 await comboReturn(u,hx,hy,p);u.sc=homeSc;u.ghost=0;u.z=0;u.busy=0;if(u.hp>0)play(u,'idle')}
const hopTo=(u,x,y,ms,h=26)=>{tween(u,{x,y},ms,k=>k);const o={k:0};u.hop=h;u.hopT=0;u.hopMs=ms};

/* ----- 必殺技 ----- q:タイミング倍率。体の動きは ult.js の PLAY */
async function special(u,q=1){const sp=u.sp,el=u.f.el,mul=sp.mul*(1+(u.sk-1)*.08)*(1+(u.spw||0))*q,hx=u.x,hy=u.y,set=SET[u.f.mv];u.rage=0;u.z=2;u.busy=1;u.rate=1;B.dirty=1;drStart(u,sp.kind==='heal'?[]:targets(u),sp.aw);
 tween(cam,{dim:.62},150);if(sp.aw){flash(.22,EL[el][1]);zoomAt(u.x,mid(u),FXC.zoom.sp)}play(u,sheets.get(u.id)?.x?XOPEN[u.id]||'xcharge':'power');fx('aura',u.x,u.y,el,{ms:760,u});sfx('cut');sfx('aura');if(sp.aw)fx('ring',u.x,mid(u),el,{ms:600,r:150});B.cut={id:u.id,name:sp.name,aw:sp.aw,el,side:u.side,t:0,ms:760};await wait(740);if(sp.aw){tween(cam,{dim:.74},120);superFx(u)}
 if(sp.kind==='heal'){await perform(u,sp,live(u.side),()=>{},()=>null);if(!sheets.get(u.id)?.x)play(u,'raise');sfx('heal');for(const a of live(u.side)){if(!artOk('heal'))fx('pillar',a.x,a.y,el,{ms:700,w:34});heal(a,u.atk*mul*1.15,1);a.rage=Math.min(100,a.rage+12)}flash(.26,EL[el][1]);await wait(480)}
 else{const ts=targets(u);if(ts.length){const cx=ts.reduce((s,t)=>s+t.x,0)/ts.length,cy=ts.reduce((s,t)=>s+t.y,0)/ts.length,n=sp.hits,mx=cx,my=cy;let k=0;
   const pool=()=>ts.filter(t=>t.hp>0),blow=(mv,last)=>{const p=pool(),vs=sp.kind==='rand'?(p.length?[u.aim&&u.aim.hp>0?u.aim:pick(p)]:[]):p;const solo=vs.length===1;for(const [vi,t] of vs.entries()){/* 水の人に氷の柱は出さない */if(!artOk(markOf(u.id))||last&&!(el==='氷'&&markOf(u.id)==='drop'))skillFx(el,t,last,mv);hit(u,t,mul*(last?.36:.64/Math.max(1,n-1)),{big:last,lv:last?(sp.aw?3:2):'m',z:last&&!solo?FXC.many:0,delayText:last&&!solo?vi*65:0,rage:3,...moveOpt(mv),pop:last?.46:mv==='palm'?.1:k%3===2?.2:0});if(sp.leech)B.leech=(B.leech||0)+u.atk*mul/n*sp.leech;if(sp.drain)t.rage=Math.max(0,t.rage-sp.drain)}k++;
     if(last){const C=FXC.lv[sp.aw?3:2];flash(.22,EL[el][1]);shake(C.shake);cam.stop=Math.max(cam.stop,C.stop);zoomAt(cx,cy-40,FXC.zoom[sp.aw?'sup':'sp']);impact(u,vs,sp.aw);drBlow(u,vs,sp.aw);if(sp.aw&&!ended())slowMo(FXC.slow.sup);fx('ring',cx,cy-40,el,{ms:520,r:sp.kind==='all'?W*.3:130});
      /* 何人にも当たるときは、真ん中に大きな1つを重ねる */if(!solo&&vs.length&&!art(markOf(u.id),mx,my-52,FXC.base*C.z,{el,ms:C.ms+120,d:u.dir,gl:.6}))fx('mark',mx,my-52,el,{ms:900,al:1,r:sp.aw?120:92,m:NORMAL[u.id][3],d:u.dir});if(sp.aw)fx('ring',mx,my,el,{ms:900,r:210})}};
   await perform(u,sp,ts,(mv,last,on=1)=>on&&blow(mv,last),()=>{const p=pool();return u.aim=p.length?pick(p):ts[0]});
   u.rate=1;u.aim=null;
   for(const t of ts)if(t.hp>0){if(sp.burn||sp.drain||sp.defdn)stFx(t,'debuff');if(sp.burn){t.eff.burn=sp.burn+u.side;t.burnV=u.atk*.35;say(t.x,mid(t)-38,'炎上',{col:'#ff8a3a',size:19})}if(sp.drain)say(t.x,mid(t)-56,'怒り減少',{col:'#c79bff',size:17});if(sp.stun&&Math.random()<sp.stun*(t.boss?.35:1)){t.eff.stun=1+u.side;stFx(t,'debuff');say(t.x,mid(t)-50,el==='氷'?'凍結':'気絶',{col:'#8fe9ff',size:21})}if(sp.defdn){t.eff.defdn=sp.defdn+u.side;say(t.x,mid(t)-44,'防御ダウン',{col:'#ff9a8a',size:17})}}
   if(sp.leech){heal(u,B.leech||0);B.leech=0}}
  for(const a of live(u.side)){if(sp.rally&&a!==u||sp.shield||sp.atkup)stFx(a,'buff');if(sp.rally&&a!==u){a.rage=Math.min(100,a.rage+sp.rally);say(a.x,mid(a)-60,`怒り+${sp.rally}`,{col:'#ff9a2e',size:17})}if(sp.shield){a.shield=Math.max(a.shield,a.max*sp.shield);say(a.x,mid(a)-44,'シールド',{col:'#ffe9a0',size:17});fx('ring',a.x,mid(a),'光',{ms:400,r:44})}if(sp.atkup){a.eff.atkup=sp.atkup+u.side;say(a.x,mid(a)-44,'攻撃アップ',{col:'#ffd23c',size:17})}}}
 drEnd();u.ghost=0;u.lift=0;u.vz=0;u.spinUp=0;play(u,'hop');tween(cam,{dim:0},220);hopTo(u,hx,hy,230,34);await wait(230);u.z=0;u.busy=0;if(u.hp>0)play(u,'idle')}
function skillFx(el,t,last,mv){const x=t.x,y=t.y;if(el==='火')fx('pillar',x,y,el,{ms:last?620:300,w:last?64:26});else if(el==='氷')fx('ice',x,y,el,{ms:last?720:380,r:last?1.5:.85});else if(el==='雷')fx('bolt',x,y,el,{ms:last?360:200,w:last?9:4});else if(el==='風')fx('slash',x,mid(t),el,{ms:260,r:last?92:58});else if(el==='闇')fx(last?'orb':'slash',x,mid(t),el,{ms:last?620:240,r:last?88:56});else if(el==='光')fx(last?'pillar':'slash',x,last?y:mid(t),el,{ms:last?620:240,w:70,r:62});else fx('rock',x,y,el,{ms:last?600:340,r:last?1.5:.8});burst(x,mid(t),el,last?22:7,last?1.7:1)}
/* ----- タイミング ----- 縮む輪が重なった瞬間にタップ。輪の速さはスピード設定に左右されない */
function timing(u){return new Promise(r=>{B.ring={u,t:0,ms:720,done:j=>{B.ring=null;const J={PERFECT:[1.4,'#ffe03a','perfect'],GREAT:[1.2,'#6dff8a','ready'],GOOD:[1,'#7ad0ff','tap'],BAD:[.85,'#b8a8c8','no']}[j];say(u.x,mid(u)-60,j+'!',{col:J[1],size:30,ms:900});sfx(J[2]);if(j==='PERFECT')B.perfect++;r(J[0])}}})}
function tapRing(){const g=B?.ring;if(!g||B.paused||g.t<130)return false;const d=Math.abs(g.t-g.ms);g.done(d<65?'PERFECT':d<130?'GREAT':d<230?'GOOD':'BAD');return true}
/* ----- 進行 ----- */
function startBattle(cfg){timers.length=tweens.length=parts.length=texts.length=fxs.length=0;camReset();
 B={...cfg,units:[],wave:0,round:1,hits:0,hitT:0,total:0,totT:0,coins:0,perfect:0,sps:0,deaths:0,clock:0,queue:[],dirty:1,paused:false,over:false,meo:[],meoN:0,meoMax:0,meoOn:false,vt:0};
 cfg.team.forEach((id,i)=>{if(id){const o=S.own[id];B.units.push(unit(id,0,i,{lv:o.lv,star:o.star,sk:o.sk,aw:o.aw,team:cfg.team}))}});cfg.stage.prep?.(B);run(B)}
function spawn(i){B.units=B.units.filter(u=>u.side===0);for(const w of B.waves[i].split(' ')){const m=/^(!?)(\w+)@(\d)$/.exec(w),boss=!!m[1],mob=FIGHTERS[m[2]].mob&&!['dolga','weiss'].includes(m[2]);B.units.push(unit(m[2],1,+m[3],{lv:B.lv,star:B.stage.star||1,aw:B.stage.aw,boss,mul:B.stage.pvp?{hp:1.15,atk:.85}:boss?{hp:3.4/(RAR[FIGHTERS[m[2]].rar]?.mul||1)**1.6,atk:1.05/(RAR[FIGHTERS[m[2]].rar]?.mul||1)**.7}:mob?{hp:.68,atk:.62}:{hp:1.25,atk:.8}}))}
 for(const u of B.units){const p=spot(u.side,u.slot);if(u.side||i===0||u.hp>0){u.x=p.x+(u.side?1:-1)*W*.5;u.y=p.y;if(u.hp>0){play(u,'run');tween(u,{x:p.x},620).then(()=>{if(u.hp>0)play(u,'idle')})}}}B.dirty=1}
const me=b=>B===b&&!b.over;
const waveIds=w=>[...w.join(' ').matchAll(/(\w+)@/g)].map(m=>m[1]);
async function run(b){if(b.demo)return;const ids=[...b.team,...waveIds(b.waves)];{const q=needFx(ids);if(!sheetsReady(ids)||![...artKeep].every(artOk)){await Promise.race([Promise.all([needSheets(ids),q]),new Promise(r=>setTimeout(r,6000))]);if(B!==b)return}}
 bgm(b.waves.at(-1).includes('!')&&b.waves.length===1?'boss':'battle');
 b.ini=[teamIni()+(b.stage.bonusIni||0),b.stage.ini||foeIni(b.lv)];b.first=b.ini[0]>=b.ini[1];
 for(let w=0;w<b.waves.length;w++){b.wave=w;const boss=b.waves[w].includes('!');
  if(boss){sfx('warn');b.danger=1500;bgm('boss');await wait(1500)}
  spawn(w);if(w)for(const u of live(0))if(u.ts==='先陣')rageUp(u,Math.round(40*u.sk2),'先陣');await wait(700);if(boss){const u=live(1).find(u=>u.boss);if(!b.auto&&u.f.text){UI.bossCard(u);await wait(2300);UI.bossCard(null)}else say(u.x,mid(u)-60,u.f.say,{ms:1500,size:18})}
  b.banner={s:w||b.round>1?'FIGHT':'ROUND 1',t:0,ms:620};if(!w)say(H>W?W/2:W*.3,H>W?HZ*.62:H*.72,`先制値 ${fmt(b.ini[0])} 対 ${fmt(b.ini[1])}　${b.first?'味方が先攻！':'敵が先攻！'}`,{col:b.first?'#8ff0b4':'#ff9a8a',size:H>W?19:16,ms:1900,vy:-.004});await wait(560);
  while(!ended()){if(b.round>b.maxR)return finish(b,false);
   const ally=async()=>{// 味方：必殺技
   b.acted=new Set();b.go=false;b.chain=0;b.clock=30000;
   while(!ended()){const rd=live(0).filter(u=>u.rage>=100&&!u.eff.stun);if(!rd.length||(b.go&&!b.queue.length))break;let u=b.queue.shift();if(u&&(u.hp<=0||u.rage<100))continue;const manual=!b.auto||!!u;if(!u){if(b.auto)u=rd[0];else{b.phase='cmd';b.dirty=1;u=await new Promise(r=>b.choose=r);b.choose=null;b.phase='';b.dirty=1;if(!u)break}}
    if(u.hp<=0||u.rage<100)continue;const q=manual&&!b.auto?await timing(u):1;b.sps++;b.chain++;if(b.chain>1)say(W*.7,HZ*.62,`連携 ×${b.chain}  +${(b.chain-1)*10}%`,{col:'#ffd23c',size:24,ms:1000});b.acted.add(u);await special(u,q*(1+(b.chain-1)*.1))}
   b.phase='';b.clock=0;b.dirty=1;
   b.meoOn=!b.auto;b.vN=b.vOk=0;await volley(b,live(0).filter(u=>!b.acted.has(u)));b.meoOn=false;if(b.vN>2&&b.vOk===b.vN&&!ended()){await wait(120);await allOut(b)}await wait(160)};
   const foe=async()=>{// 敵
   for(const u of live(1)){if(ended())break;if(u.hp>0&&u.rage>=100&&!u.eff.stun){await special(u,1);u.did=1}}
   await volley(b,live(1).filter(u=>!u.did));for(const u of b.units)u.did=0};
   for(const go of b.first?[ally,foe]:[foe,ally]){await go();if(ended())break}if(ended())break;
   for(const u of b.units)if(u.hp>0){if(u.eff.burn){u.hp-=u.burnV;say(u.x,mid(u)-20,'炎上 '+fmt(u.burnV),{col:'#ff8a3a',size:16});if(u.hp>0)tickFx(u);else burst(u.x,mid(u),'火',8);if(u.hp<=0){u.hp=0;knock(u,{f:FIGHTERS.ren,dir:-u.dir,rage:0})}}for(const k in u.eff)if(--u.eff[k]<=0){delete u.eff[k];if(u.hp>0)stFx(u,k==='atkup'?'buff':'debuff',.55,.4)}}
   b.round++;b.dirty=1;await wait(220)}
  await wait(850);if(!live(0).length)return finish(b,false);
  if(w<b.waves.length-1){for(const u of live(0)){u.eff={};play(u,'run');tween(u,{x:u.x+W},620,x=>x*x)}await wait(560);b.wipe={t:0,ms:460};await wait(230)}}
 finish(b,true)}
/* 攻撃の長さは人によって違うので、輪の終わりが重ならないように始める間をあける */
async function volley(b,us){const js=[];let end=0;for(const u of us){if(ended())break;if(u.eff.stun){say(u.x,mid(u)-30,'動けない',{col:'#8fe9ff',size:17});continue}if(b.meoOn){const d=comboPlan(u)[0],gap=end+400-b.vt-d;if(gap>0)await wait(gap);if(ended())break;end=b.vt+d}js.push(normal(u));await wait(330)}await Promise.all(js)}
async function finish(b,win){b.over=true;b.deaths=b.units.filter(u=>!u.side&&u.hp<=0).length;b.banner={s:win?'WINNER':'LOSE',t:0,ms:1700,big:1,win};bgm(win?'win':'');if(!win||!S.bgm||!bgmVol())sfx(win?'win':'lose');if(win)for(const u of live(0))play(u,'win');await wait(1700);UI.result(b,win)}
/* ----- 毎フレーム ----- */
function tick(raw){if(!B||B.paused)return;if(B.ring){B.ring.t+=raw;if(B.ring.t>B.ring.ms+230)B.ring.done('BAD')}
 if(B.phase==='cmd'){const c=Math.ceil(B.clock/1000);B.clock-=raw;if(Math.ceil(B.clock/1000)!==c)B.dirty=1;if(B.clock<=0)B.choose?.(null)}
 camTick(raw);if(cam.stop>0){cam.stop-=raw;/* 止まっている間も、当たりの絵と数字は動く */for(const f of fxs)if(f.k==='art')f.t+=raw*.8;for(const t of texts)t.t+=raw;return}let dt=(B.ring?raw*.25:raw*(B.meo.length?meoRate():B.speed))*(cam.slowT>0&&!B.ring?cam.slow:1);B.vt+=dt;drTick(raw,dt);for(const g of[...B.meo])if((g.t+=dt)>g.ms+MEO.GOOD.w*meoRate())g.done('');
 for(let i=timers.length;i--;){const t=timers[i];if((t.t-=dt)<=0){timers.splice(i,1);t.r()}}
 for(let i=tweens.length;i--;){const t=tweens[i];t.t+=dt;const k=Math.min(1,t.t/t.ms),e=t.ease(k);for(const n in t.to)t.o[n]=t.from[n]+(t.to[n]-t.from[n])*e;if(k===1){tweens.splice(i,1);t.r()}}
 for(const u of B.units){if(u.hs>0)u.hs-=raw;else if(!u.hold)u.at+=dt*(u.rate||1);if(u.white>0)u.white-=dt;if(u.kx)u.kx*=.86;
  if(!u.air&&(u.lift>0||u.vz)){u.lift+=u.vz*dt;u.vz-=.00105*dt;if(u.lift<=0){const v=-u.vz;u.lift=0;u.vz=0;if(!u.busy){landFx(u,v/.5);if(u.hp>0)play(u,'rise2')}}}
  if(u.hop){u.hopT+=dt;const k=u.hopT/u.hopMs;if(k>=1){landFx(u,u.hop/130);u.hop=0;u.hz=0}else u.hz=Math.sin(k*Math.PI)*u.hop}
  if(u.ghost>0){u.ghost-=dt;u.gt=(u.gt||0)-dt;if(u.gt<=0){u.gt=FXC.ghost.gap;u.gh.push({x:u.x,y:u.y-u.lift-(u.hz||0),an:u.anim,at:u.at,d:u.face||u.dir,l:FXC.ghost.life})}}for(let i=u.gh.length;i--;)if((u.gh[i].l-=dt)<=0)u.gh.splice(i,1);
  if((u.anim==='hurt'||u.anim==='gut'||u.anim==='rise2')&&u.at>ANIM[u.anim].ms&&!u.busy&&u.hp>0)play(u,'idle')}
 for(const a of[fxs,texts])for(let i=a.length;i--;)if((a[i].t+=dt)>a[i].ms)a.splice(i,1);
 for(let i=parts.length;i--;){const p=parts[i];p.t+=dt;if(p.t>p.life){parts.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt}
 for(const k of['cut','banner','wipe'])if(B[k]&&(B[k].t+=dt)>B[k].ms)B[k]=null;if(B.danger>0)B.danger-=dt;B.hitT-=dt;if(B.hitT<=0)B.hits=0;if((B.totT-=dt)<=0)B.total=0;cam.shake*=.85;cam.flash*=.86}
/* ----- 描画 ----- */
/* 技の軌跡：こぶしや足が通った道を、先細りの帯で描く */
function trail(c,u,d,uy){const m=MV[u.anim],key=LIMB[u.anim]||'aN',t1=Math.min(u.at,m.at+60),fade=u.at>m.at+60?1-(u.at-m.at-60)/90:1;const N=10,art=sheets.has(u.id);let pt=[];if(fade<=0)return;if(sheets.has(u.id)){pt=artTrail(u.anim,u.id,u.at);if(!pt)return;pt=pt.map(([x,y])=>[u.x+x*d*u.sc,uy+y*u.sc])}else{const t0=Math.max(t1-90,ANIM[u.anim].d[0]*.9);/* 振りかぶりには付けない */if(t1<=t0+12)return;const span=t1-t0;for(let i=0;i<=N;i++){const[x,y]=tipAt(u.id,u.anim,t1-span*(1-i/N),key);pt.push([u.x+x*d*u.sc,uy+y*u.sc])}}
 const[a,b]=EL[u.f.el],big=HEAVY[u.anim]?1.35:1;c.save();c.globalCompositeOperation='lighter';for(const[w,col,al]of[[15,a,.55],[9,b,.6],[4,'#ffffff',.9]]){c.globalAlpha=al*fade;c.fillStyle=col;c.beginPath();const L=[],R=[];for(let i=0;i<=N;i++){const p=pt[Math.max(0,i-1)],q=pt[Math.min(N,i+1)],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1,h=w*big*u.sc*(art?(i/N)**1.2*(1-(i/N)**7*.75):(i/N)**1.3)*.5;L.push([pt[i][0]-dy/l*h,pt[i][1]+dx/l*h]);R.unshift([pt[i][0]+dy/l*h,pt[i][1]-dx/l*h])}for(const p of[...L,...R])c.lineTo(...p);c.fill()}c.restore()}
/* 状態の印（HPの棒の上に出す） */
const EFF={burn:['炎','#e2451a'],stun:['止','#2a8fc9'],defdn:['弱','#8a4ad0'],atkup:['強','#d08a00']};
const DISP='"Dela Gothic One","Hiragino Kaku Gothic StdN","Arial Black",sans-serif';
function txt(c,s,x,y,size,col,o={}){c.save();c.translate(x,y);c.transform(1,0,o.skew??-.18,1,0,0);if(o.sc)c.scale(o.sc,o.sc);c.font=`${size}px ${DISP}`;c.textAlign=o.al||'center';c.lineJoin='round';c.strokeStyle=o.ink||INK;c.lineWidth=size*.24;c.strokeText(s,0,0);if(o.g){const g=c.createLinearGradient(0,-size*.8,0,size*.1);o.g.forEach((k,i)=>g.addColorStop(i/(o.g.length-1),k));c.fillStyle=g}else c.fillStyle=col;c.fillText(s,0,0);c.restore()}

/* 全ステージ共通の大会スタジアム。元の街・寺・古城などの景色は、客席の向こうに残す */
const ringCache=new Map();
function battleBackdrop(kind,w,h,hz){
 const key=[kind,w,h,hz].map(v=>typeof v==='number'?Math.round(v):v).join(':');
 if(ringCache.has(key))return ringCache.get(key);if(ringCache.size>=6)ringCache.delete(ringCache.keys().next().value);
 const q=cv(Math.ceil(w*1.6),Math.ceil(h*1.6)),c=q.getContext('2d'),tall=h>w;c.scale(1.6,1.6);
 const R=seeded(215+kind.length*73),g=(y,z,...k)=>{const p=c.createLinearGradient(0,y,0,z);k.forEach((v,i)=>p.addColorStop(i/(k.length-1),v));return p},poly=(a,col)=>{c.fillStyle=col;c.beginPath();a.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fill()},line=(a,b,col,ww=1)=>{c.strokeStyle=col;c.lineWidth=ww;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()};
 c.drawImage(backdrop(kind,w,h,hz),0,0,w,h);c.fillStyle=g(0,hz,'#08060ae0','#14080c55','#14080c33');c.fillRect(0,0,w,hz);
 /* 客席：奥ほど高く、真ん中がへこんだ段 */
 const T=hz*.66,ty=(x,r)=>T-hz*.1*((x/w-.5)*2)**2+r*hz*.062;
 c.fillStyle='#0f090cf2';c.beginPath();c.moveTo(0,ty(0,-1));for(let i=0;i<=20;i++)c.lineTo(w*i/20,ty(w*i/20,-1));c.lineTo(w,hz);c.lineTo(0,hz);c.fill();
 const ppl=['#8a3a34','#c08a52','#5c3a40','#e0b070','#6c4850','#3d2a30'];
 for(let r=0;r<5;r++){for(let x=(r%2)*4;x<w;x+=7.5+R()*3.5){const y=ty(x,r)+R()*2,l=R();c.globalAlpha=.45+r*.11;c.fillStyle=ppl[R()*6|0];c.beginPath();c.arc(x,y-4.5,2.2,0,TAU);c.fill();c.fillRect(x-3,y-2.4,6,6);if(l>.93){c.globalAlpha=.95;c.fillStyle='#fff6d8';c.fillRect(x+2,y-8,1.6,1.6)}}c.globalAlpha=1}
 c.fillStyle=g(T-hz*.1,hz,'#00000066','#3a0c1222','#00000088');c.fillRect(0,T-hz*.16,w,hz-T+hz*.16);
 /* 横断幕の帯：赤い幕に金の三角 */
 const by=hz-Math.min(hz*.1,20);c.fillStyle=g(by,hz,'#a3262b','#5d1219','#2a090d');c.fillRect(0,by,w,hz-by);line([0,by],[w,by],'#f0c469',1.6);line([0,hz-1],[w,hz-1],'#8d5c26',2);
 const pw=tall?86:118;c.textAlign='center';c.textBaseline='middle';c.font=`${(hz-by)*.42}px ${DISP}`;for(let x=w/2-Math.ceil(w/pw)*pw/2,i=0;x<w+pw;x+=pw,i++){c.fillStyle='#f3c76c8c';c.save();c.translate(x,(by+hz)/2+.5);c.transform(1,0,-.18,1,0,0);c.fillText(i%2?'轟拳':'GOKEN',0,0);c.restore();poly([[x+pw/2-5,(by+hz)/2],[x+pw/2,(by+hz)/2-4],[x+pw/2+5,(by+hz)/2],[x+pw/2,(by+hz)/2+4]],'#f3c76c55')}c.textBaseline='alphabetic';
 /* 天井の鉄骨と照明 */
 const ry=tall?Math.max(hz*.3,142/view.s):hz*.16,n=tall?5:8;c.strokeStyle='#2b2023';c.lineWidth=2;for(const d of[0,9])line([0,ry+d],[w,ry+d],'#3a2c2c',2.4);for(let x=0;x<w;x+=12){line([x,ry],[x+6,ry+9],'#33272a',1.2);line([x+6,ry+9],[x+12,ry],'#33272a',1.2)}
 c.save();c.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const x=w*(i+.5)/n,tx=w/2+(x-w/2)*.35+(i%2?1:-1)*w*.1,b=w*.085,col=i%3===1?'255,120,80':'255,232,180',k=c.createLinearGradient(x,ry,tx,h*.86);k.addColorStop(0,`rgba(${col},.3)`);k.addColorStop(.55,`rgba(${col},.07)`);k.addColorStop(1,`rgba(${col},0)`);poly([[x-3,ry+9],[x+3,ry+9],[tx+b,h*.86],[tx-b,h*.86]],k);const o=c.createRadialGradient(x,ry+10,0,x,ry+10,22);o.addColorStop(0,`rgba(${col},.95)`);o.addColorStop(.25,`rgba(${col},.4)`);o.addColorStop(1,`rgba(${col},0)`);c.fillStyle=o;c.fillRect(x-24,ry-14,48,48)}c.restore();
 /* 床：奥へすぼまる。黒鉄の板と赤い帯 */
 c.fillStyle=g(hz,h,'#3b2a2b','#241b1e','#100d10');c.fillRect(0,hz,w,h-hz);
 const p=(x,y)=>[w/2+(x-w/2)*(.42+.95*y),hz+y*(h-hz)],Y=[...Array(11)].map((_,i)=>(i/10)**1.75),X=[...Array(25)].map((_,i)=>w*(i-12)/10+w/2);
 for(let r=0;r<10;r++)for(let i=0;i<24;i++)if((i+r)%2)poly([p(X[i],Y[r]),p(X[i+1],Y[r]),p(X[i+1],Y[r+1]),p(X[i],Y[r+1])],'#ffffff07');
 const ring=(a,b,t,u,col)=>poly([p(a,t),p(b,t),p(b,u),p(a,u)],col);ring(w*.04,w*.96,.07,.9,'#6d151c3d');ring(w*.1,w*.9,.12,.83,'#1a1215b8');
 for(const x of X)line(p(x,0),p(x,1),'#d9a95a2e');for(const y of Y)line([0,hz+y*(h-hz)],[w,hz+y*(h-hz)],'#d9a95a2b');
 for(const[a,t,u,col,ww]of[[.04,.07,.9,'#120b0d',7],[.04,.07,.9,'#e0ae58',2],[.1,.12,.83,'#a8282f',3],[.108,.128,.82,'#e0ae5877',1]]){c.strokeStyle=col;c.lineWidth=ww;c.lineJoin='round';c.beginPath();[p(w*a,t),p(w*(1-a),t),p(w*(1-a),u),p(w*a,u)].forEach((k,i)=>i?c.lineTo(...k):c.moveTo(...k));c.closePath();c.stroke()}
 /* 真ん中の紋章 */
 const cy=hz+(h-hz)*.42,er=w*(tall?.2:.15),ek=.34;c.save();c.translate(w/2,cy);c.scale(1,ek);for(const[r,col,ww]of[[1,'#e0ae5899',3],[.9,'#a8282f99',5],[.8,'#e0ae5866',1.5]]){c.strokeStyle=col;c.lineWidth=ww;c.beginPath();c.arc(0,0,er*r,0,TAU);c.stroke()}for(let i=0;i<8;i++){c.save();c.rotate(i*TAU/8);poly([[er*.8,0],[er*.66,-er*.05],[er*.66,er*.05]],'#e0ae5877');c.restore()}for(let i=0;i<4;i++){c.save();c.rotate(i*TAU/4);poly([[er*.6,0],[er*.13,er*.13],[0,0]],'#e0ae5866');poly([[er*.6,0],[er*.13,-er*.13],[0,0]],'#a8282f88');c.restore()}c.restore();
 /* 床に落ちる光だまり */
 c.save();c.globalCompositeOperation='lighter';for(const[x,y,r,a]of[[.5,.4,.42,.2],[.27,.5,.2,.1],[.73,.5,.2,.1]]){c.save();c.translate(w*x,hz+(h-hz)*y);c.scale(1,.3);const k=c.createRadialGradient(0,0,0,0,0,w*r);k.addColorStop(0,`rgba(255,214,150,${a})`);k.addColorStop(1,'rgba(255,190,120,0)');c.fillStyle=k;c.beginPath();c.arc(0,0,w*r,0,TAU);c.fill();c.restore()}c.restore();
 c.fillStyle=g(hz,hz+22,'#000000aa','#00000000');c.fillRect(0,hz,w,22);
 const v=c.createRadialGradient(w/2,h*.5,Math.min(w,h)*.45,w/2,h*.5,Math.hypot(w,h)*.56);v.addColorStop(0,'#00000000');v.addColorStop(1,'#000000a0');c.fillStyle=v;c.fillRect(0,0,w,h);
 ringCache.set(key,q);return q
}

function drawBattle(c,now){const sh=cam.shake;c.save();if(sh>.3)c.translate(rnd(sh,-sh),rnd(sh,-sh)*.7);drCam(c);camZoom(c);
 c.imageSmoothingEnabled=false;c.drawImage(battleBackdrop(B.bg,W,H,HZ),-14,-8,W+28,H+16);
 if(cam.dim>.01){c.fillStyle=`rgba(12,4,30,${cam.dim})`;c.fillRect(-20,-20,W+40,H+40)}
 drSky(c);cheerDraw(c);const imp=cam.imp>0;if(imp){c.fillStyle='#08030ecc';c.fillRect(-20,-20,W+40,H+40)}
 drFloor(c);footRings(c,now);const us=[...B.units].sort((a,b)=>(a.y+(a.z||0)*2)-(b.y+(b.z||0)*2));
 for(const u of us){if(u.alpha<=0)continue;c.globalAlpha=u.alpha;c.fillStyle='#0a031866';c.beginPath();c.ellipse(u.x,u.y+1,27*u.sc*(1-Math.min(.55,(u.lift+(u.hz||0))/220)),7*u.sc,0,0,TAU);c.fill();if(u.aw&&u.hp>0){c.globalAlpha=u.alpha*.5;c.fillStyle=EL[u.f.el][0];const r=26*u.sc+Math.sin(now/160)*3;for(let i=0;i<5;i++){const a=now/900+i*TAU/5,h=(now/9+i*31)%60;c.beginPath();c.arc(u.x+Math.cos(a)*r,u.y+Math.sin(a)*r*.3-h,2.6*(1-h/60)+.6,0,TAU);c.fill()}c.globalAlpha=u.alpha}if(u.rage>=100&&u.hp>0){c.strokeStyle='#ffd23c';c.lineWidth=2;c.globalAlpha=u.alpha*(.5+.4*Math.sin(now/110));c.beginPath();c.ellipse(u.x,u.y+1,31*u.sc,9*u.sc,0,0,TAU);c.stroke();c.globalAlpha=u.alpha}}
 for(const f of fxs)if(f.k==='aura'||f.k==='crack'||f.back)drawFx(c,f);
 for(const u of us){if(u.alpha<=0)continue;c.globalAlpha=u.alpha*(cam.dim>.3&&!u.z&&u.side===(B.cut?.side??-1)?.55:1);{const fd=u.face||u.dir,uy=u.y-u.lift-(u.hz||0),ga=c.globalAlpha;for(const g of u.gh){c.globalAlpha=ga*g.l/FXC.ghost.life*FXC.ghost.al;drawFighter(c,u.id,g.an,g.at,g.x,g.y,u.sc,g.d,EL[u.f.el][0])}c.globalAlpha=ga;if(MV[u.anim]&&u.hp>0&&sheets.has(u.id))trail(c,u,fd,uy);const sx=u.white>35?rnd(2.5,-2.5):0;drawFighter(c,u.id,u.anim,u.at,u.x+(u.kx||0)+sx,uy,u.sc,fd);if(imp&&u.imp){c.globalAlpha=ga;drawFighter(c,u.id,u.anim,u.at,u.x+(u.kx||0)+sx,uy,u.sc,fd,u.imp);c.globalAlpha=ga}else if(u.white>40){c.globalAlpha=ga*.55;drawFighter(c,u.id,u.anim,u.at,u.x+(u.kx||0)+sx,uy,u.sc,fd,'#ffffff');c.globalAlpha=ga}if(MV[u.anim]&&u.hp>0&&!sheets.has(u.id))trail(c,u,fd,uy)}
  if(u.eff.stun){c.fillStyle='#8fe9ff66';c.beginPath();c.moveTo(u.x-26,u.y+3);c.lineTo(u.x-18,u.y-104*u.sc);c.lineTo(u.x+16,u.y-112*u.sc);c.lineTo(u.x+28,u.y+3);c.fill()}
  if(u.shield>0){c.strokeStyle='#ffe9a0cc';c.lineWidth=2;c.beginPath();c.ellipse(u.x,mid(u),34*u.sc,54*u.sc,0,0,TAU);c.stroke()}
  if(u.hp>0&&!u.boss){const w=44,y=u.y-u.lift-124*u.sc,x=u.x-w/2;c.fillStyle='#12061f';c.fillRect(x-1.5,y-1.5,w+3,u.side?7:9);c.fillStyle=u.side?'#ff4a3d':'#5be36a';c.fillRect(x,y,w*u.hp/u.max,4);c.fillStyle=u.rage>=100?'#fff27a':'#ff9a2e';c.fillRect(x,y+5,w*u.rage/100,u.side?1.4:2)}
  if(u.hp>0){let n=0;for(const k in u.eff){const q=EFF[k];if(!q)continue;const x=u.x-23+n++*17,y=u.y-u.lift-124*u.sc-20;c.fillStyle='#12061f';c.fillRect(x-1.5,y-1.5,18,18);c.fillStyle=q[1];c.fillRect(x,y,15,15);c.fillStyle='#fff';c.font='900 12px "M PLUS 1p",sans-serif';c.textAlign='center';c.fillText(q[0],x+7.5,y+12)}}
  c.globalAlpha=1}
 for(const f of fxs)if(f.k!=='aura'&&f.k!=='crack'&&!f.back)drawFx(c,f);
 /* 決めの瞬間は、演じている人を炎より手前に出す */for(const u of us)if(u.front&&u.alpha>0){const uy=u.y-u.lift-(u.hz||0),fd=u.face||u.dir;drawFighter(c,u.id,u.anim,u.at,u.x+(u.kx||0),uy,u.sc,fd);if(MV[u.anim])trail(c,u,fd,uy)}
 drChips(c);for(const p of parts){c.globalAlpha=1-p.t/p.life;c.fillStyle=p.col;if(p.coin){c.beginPath();c.ellipse(p.x,p.y,p.r*Math.abs(Math.cos(p.t/70)),p.r,0,0,TAU);c.fill()}else{const s=p.r*(1-p.t/p.life*.6),q=p.el==='地'?VX.rocks()[p.r*9%6|0]:VX.glow(p.el);vAdd(c,p.el!=='地');const z=s*(p.el==='地'?1.5:2.6);c.drawImage(q,p.x-z/2,p.y-z/2,z,z);vAdd(c,0)}}c.globalAlpha=1;
 for(const t of texts){if(t.t<0)continue;const k=t.t/t.ms,s=k<.12?.6+k/.12*.65:k<.22?1.25-(k-.12)*2.5:1;c.globalAlpha=Math.min(1,(1-k)*3);txt(c,t.s,clamp(t.x,Math.min(W/2,t.s.length*t.size*.36),Math.max(W/2,W-t.s.length*t.size*.36)),t.y+t.vy*t.t,t.size,t.col,{sc:s,g:t.cr?['#fff6b0','#ffb52e','#ff4a1f']:null})}c.globalAlpha=1;
 for(const[i,g]of B.meo.entries()){const k=g.t/g.ms,x=g.tg.x,y=mid(g.tg),hot=Math.abs(g.t-g.ms)<MEO.PERFECT.w*meoRate();c.globalAlpha=i?.45:1;c.lineWidth=5;c.strokeStyle='#ffffffaa';c.beginPath();c.arc(x,y,24,0,TAU);c.stroke();c.lineWidth=i?3:5;c.strokeStyle=hot?'#ffe03a':'#ff8a3a';c.beginPath();c.arc(x,y,24+Math.max(0,1-k)*78,0,TAU);c.stroke();c.globalAlpha=1;if(!i&&(S.tk.meo||0)<3)txt(c,'当たる瞬間に画面をタップ！',W/2,HZ*.36+30,17,'#fff')}
 if(B.ring){const g=B.ring,u=g.u,k=g.t/g.ms,y=mid(u),r=30+Math.max(0,1-k)*92;c.fillStyle='#0c041e88';c.beginPath();c.rect(-20,-20,W+40,H+40);c.arc(u.x,y,64,0,TAU,true);c.fill();c.lineWidth=7;c.strokeStyle='#ffffff55';c.beginPath();c.arc(u.x,y,30,0,TAU);c.stroke();c.strokeStyle=Math.abs(g.t-g.ms)<75?'#ffe03a':'#4fe0ff';c.lineWidth=5;c.beginPath();c.arc(u.x,y,r,0,TAU);c.stroke();txt(c,'輪が重なったらタップ！',clamp(u.x,130,W-130),y-78,15,'#fff')}
 c.restore();drBlur(c);drEdge(c);drRank(c);
 if(B.hits>1){const p=1+Math.max(0,(B.hitT-1500)/100)*.35;txt(c,B.hits,W*(H>W?.13:.09),HZ*(H>W?.66:.93),40,'',{sc:p,g:['#fff6b0','#ffb52e','#ff3b1f']});txt(c,'HITS',W*(H>W?.27:.165)+(B.hits>9?W*(H>W?.035:.016):0),HZ*(H>W?.66:.93),19,'#cfe4ff')}
 if(B.total>0&&B.phase!=='cmd'){c.globalAlpha=Math.min(1,B.totT/300);{const s=String(fmt(DR.tot)),z=H>W?30:31,y=H>W?H*.83:H*.735,r=W-(H>W?14:86);txt(c,s,r,y,z,'',{al:'right',sc:1+DR.pop*.16,g:['#ff9a7a','#ff3b2e','#b3080f'],ink:'#2a0408'});c.font=`${z}px ${DISP}`;const w=c.measureText(s).width;txt(c,'総ダメージ',r-w-20,y-1,H>W?15:16,'',{al:'right',g:['#fff6b0','#ffb52e','#ff7a1f']})};c.globalAlpha=1}
 if(B.cut)cutIn(c,B.cut);drFinal(c);
 if(B.danger>0){const k=B.danger;c.fillStyle=`rgba(190,10,20,${.35+.2*Math.sin(now/90)})`;c.fillRect(0,0,W,H);const y=H*.44,h=66;c.fillStyle='#1a0008dd';c.fillRect(0,y-h/2,W,h);c.save();c.beginPath();c.rect(0,y-h/2-14,W,14);c.rect(0,y+h/2,W,14);c.clip();c.fillStyle='#ffcf1f';c.fillRect(0,0,W,H);c.fillStyle='#1a0008';for(let x=-80+(now/14%40);x<W+60;x+=40){c.beginPath();c.moveTo(x,y+h);c.lineTo(x+20,y+h);c.lineTo(x+74,y-h);c.lineTo(x+54,y-h);c.fill()}c.restore();txt(c,'強敵出現',W/2,y+16,44,'#ff3b2e',{ink:'#fff'})}
 if(B.banner){const n=B.banner,k=n.t/n.ms,s=k<.2?2.6-k*8:1;c.globalAlpha=k>.8&&!n.big?(1-k)*5:1;if(n.big){c.fillStyle='#0a0318aa';c.fillRect(0,0,W,H);if(n.win)drWin(c,0)}txt(c,n.s,W/2,H*.45+(n.big?10:0),Math.min(n.big?88:70,W/(n.s.length*(n.big?1.02:.86))),'',{sc:Math.max(1,s),g:n.big&&!n.win?['#dfe6ff','#7a86b8','#3a3f66']:['#fffbe0','#ffc22e','#ff5a1f'],ink:n.big&&!n.win?'#0c0a20':'#7a0f1a'});c.globalAlpha=1;if(n.big&&n.win)drWin(c,1)}
 if(B.wipe){const k=B.wipe.t/B.wipe.ms,x=(k*2.6-1.3)*W;c.fillStyle='#0a0318';c.beginPath();c.moveTo(x-W*.75,0);c.lineTo(x+W*.85,0);c.lineTo(x+W*.65,H);c.lineTo(x-W*.95,H);c.fill()}
 if(cam.flash>.03){c.globalAlpha=Math.min(.8,cam.flash);c.fillStyle=cam.flashCol;c.fillRect(0,0,W,H);c.globalAlpha=1}}
/* 必殺技のカットイン */
function cutIn(c,q){const k=q.t/q.ms,[a,b]=EL[q.el],e=k<.22?1-(1-k/.22)**3:k>.82?1+(k-.82)*5:1,d=q.side?-1:1,cy=H*.44,h=Math.min(H*.66,W*.46),R=seeded((q.t/40|0)+3);c.save();c.translate(W/2,cy);if(d<0)c.scale(-1,1);const open=Math.min(1,k/.12)*(k>.88?(1-k)/.12:1);
 c.beginPath();c.moveTo(-W,-h/2*open+26);c.lineTo(W,-h/2*open-26);c.lineTo(W,h/2*open-26);c.lineTo(-W,h/2*open+26);c.closePath();c.save();c.clip();const g=c.createLinearGradient(-W/2,0,W/2,0);g.addColorStop(0,dk(a,.55));g.addColorStop(.5,a);g.addColorStop(1,dk(a,.2));c.fillStyle=g;c.fillRect(-W,-H,W*2,H*2);
 for(let i=0;i<26;i++){c.fillStyle=(i%3?b:'#ffffff')+'88';const y=(R()-.5)*h*1.2,l=80+R()*W*.6,x=(R()-.5)*W*1.4;c.beginPath();c.moveTo(x,y);c.lineTo(x+l,y-l*.052-1);c.lineTo(x+l,y-l*.052+1+R()*3);c.fill()}
 const im=bustImg(q.id),ih=h*1.42,iw=ih*im.width/im.height;c.imageSmoothingEnabled=true;c.drawImage(im,-W*.62+e*W*.36-iw*.32,-h*.66,iw,ih);c.restore();
 c.strokeStyle='#fff';c.lineWidth=4;c.beginPath();c.moveTo(-W,-h/2*open+26);c.lineTo(W,-h/2*open-26);c.moveTo(-W,h/2*open+26);c.lineTo(W,h/2*open-26);c.stroke();c.restore();
 if(k>.12){const s=[...q.name].length;if(q.aw)txt(c,'MAX必殺技',W/2+d*W*.17,cy-h*.2,24,'',{g:['#fff','#ffe03a','#ff8a1f'],ink:'#5a1400'});txt(c,q.name,W/2+d*W*.17,cy+h*.27,Math.min(50,W*.58/s),'',{sc:k<.24?2-(k-.12)*8.3:1,g:['#fff','#fff3b0',b]});txt(c,FIGHTERS[q.id].name,W/2+d*W*.17,cy+h*.27-Math.min(50,W*.58/s)-4,15,'#fff')}}
/* ----- お手本 ----- 育成画面から、通常技と必殺技の動きを見る */
async function demo(id,aw,onlyNormal=false){go('war');layout();const ids=[id,'guard','thug','shade'];startBattle({stage:{},name:'',lv:1,bg:'temple',waves:['guard@0 thug@1 shade@2'],team:[],auto:true,speed:1,maxR:1,demo:id});const b=B;$('war').classList.add('demo');$('bPause').textContent='もどる';
 const u=unit(id,0,1,{lv:20,aw});b.units=[u];if(u.sp.kind==='heal')b.units.push(unit(id==='ren'?'kai':'ren',0,0,{lv:9}),unit('gonzo',0,2,{lv:9}));for(const u of b.units)u.rage=0;await Promise.all([needSheets([...ids,'ren','gonzo']),needFx(ids)]);if(B!==b)return;spawn(0);for(const w of b.units){w.max=1e9;w.hp=w.side?1e9:6e8}
 await wait(800);if(B!==b)return;await normal(u);if(B!==b)return;await wait(350);if(B!==b)return;if(!onlyNormal)await special(u,1);await wait(700);if(B===b)endDemo()}
let demoBack="detail";function endDemo(){$('war').classList.remove('demo');$('bPause').textContent='ポーズ';cur=B.demo;B.over=true;B=null;go('page',demoBack||'detail')}
