/* ===== バトル ===== 6対6・3ウェーブ。1ラウンド = 味方の必殺技 → 味方の通常攻撃 → 敵の番 */
let B=null,W=760,H=350,HZ=150,view={s:1};
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cam={shake:0,flash:0,flashCol:'#fff',dim:0,stop:0},parts=[],texts=[],fxs=[],tweens=[],timers=[];
const fmt=n=>Math.round(n).toLocaleString('ja-JP');
/* 能力値 */
function stats(id,lv,star=1,team=null){const f=FIGHTERS[id],t=TYPE[f.type],k=(f.mob?1:RAR[f.rar].mul)*(1+(lv-1)*.085)*(1+(star-1)*.16),r={hp:t.hp*k,atk:t.atk*k,def:t.def*k,crit:.12};if(team)for(const b of BONDS)if(team.includes(b.a)&&team.includes(b.b)&&(b.a===id||b.b===id)){if(b.s==='crit')r.crit+=b.v;else r[b.s]*=1+b.v}if(team&&S.own[id]){const q=bonus(id);r.atk*=1+q.atk;r.def*=1+q.def;r.hp*=1+q.hp;r.crit+=q.crit;r.rage=q.rage;r.leech=q.leech}return r}
const power=(id,lv,star,team,sk=1)=>{const s=stats(id,lv,star,team);return Math.round((s.hp/9+s.atk+s.def)*(1+s.crit*.5)*(1+(sk-1)*.03)/5)};
/* 時間：スピード設定と一時停止は、ここを通る時間だけに効く */
const wait=ms=>new Promise(r=>timers.push({t:ms,r}));
const tween=(o,to,ms,ease=x=>x*x*(3-2*x))=>new Promise(r=>tweens.push({o,to,from:Object.fromEntries(Object.keys(to).map(k=>[k,o[k]])),t:0,ms,ease,r}));
function spot(side,slot){const tall=H>W,lane=slot%3,row=slot/3|0,gap=tall?H*.098:H*.13,y=HZ+(tall?H*.1:H*.075)+lane*gap,dx=(tall?W*.13:W*.075)+row*(tall?W*.21:W*.182)+lane*W*(tall?.02:.034);return{x:W/2+(side?1:-1)*dx,y}}
function unit(id,side,slot,o){const s=stats(id,o.lv,o.star||1,o.team),m=o.mul||{hp:1,atk:1},p=spot(side,slot);return{id,f:FIGHTERS[id],side,slot,boss:o.boss,dir:side?-1:1,max:s.hp*m.hp,hp:s.hp*m.hp,atk:s.atk*m.atk,def:s.def,crit:s.crit,sk:o.sk||1,rage:side?20:Math.min(100,75+(s.rage||0)),leech:s.leech||0,x:p.x,y:p.y,anim:'idle',mi:0,lift:0,vz:0,gh:[],at:rnd(900),white:0,alpha:1,eff:{},shield:0,sc:o.boss?1.38:1}}
const play=(u,a)=>{if(u.anim!==a||!ANIM[a].loop){u.anim=a;u.at=0}},live=s=>B.units.filter(u=>u.side===s&&u.hp>0),ended=()=>!live(0).length||!live(1).length;
const mid=u=>u.y-u.lift-52*u.sc;
/* ----- 演出 ----- */
function burst(x,y,el,n=14,pw=1){const cs=EL[el];for(let i=0;i<n&&parts.length<420;i++){const a=rnd(TAU),v=rnd(.34,.05)*pw;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-.05,g:el==='火'?-.0003:.0005,t:0,life:rnd(520,220),r:rnd(6,2)*pw,col:pick(cs),el})}}
const fx=(k,x,y,el,o={})=>fxs.push({k,x,y,el,t:0,ms:o.ms||300,...o,seed:Math.random()*1e4|0});
const say=(x,y,s,o={})=>{const t={x,y,s,t:0,ms:900,size:19,col:'#fff',vy:-.035,...o};texts.push(t);return t};
const shake=v=>CALM||(cam.shake=Math.max(cam.shake,v));
/* ----- ダメージ ----- */
function hit(u,t,mul,o={}){if(t.hp<=0)return 0;const b=BEAT[u.f.type]===t.f.type?1.3:BEAT[t.f.type]===u.f.type?.8:1,cr=Math.random()<u.crit+(o.crit||0),atk=u.atk*(u.eff.atkup?1.25:1),df=t.def*(t.eff.defdn?.6:1);
 let d=atk*mul*atk/(atk+df*.8)*b*(cr?1.6:1)*rnd(1.08,.92)*(o.q||1)*2.1;const x=t.x+rnd(16,-16),y=mid(t)+rnd(14,-14);
 if(t.shield>0){const a=Math.min(t.shield,d);t.shield-=a;d-=a}
 t.hp-=d;t.white=70;if(t.anim!=='down'){const w=t.boss?.35:1;if(o.pop){t.vz=o.pop*w;t.lift=Math.max(t.lift,1)}else if(t.lift>0)t.vz=Math.max(t.vz,.13*w);play(t,t.lift>8?'air':o.low?'gut':'hurt')}t.kx=u.dir*(t.boss?4:o.big?16:8);fx('spark',x,y,u.f.el,{ms:200,r:cr?46:o.big?40:28});fx('cut',x,y,u.f.el,{ms:170,r:o.big||cr?74:48,a:(o.ang??0)+rnd(.3,-.3),d:u.dir});if(o.big||cr)cam.stop=Math.max(cam.stop,cr?65:45);burst(x,y,u.f.el,cr?12:6,cr?1.2:.9);
 {const n=t.num,on=n&&n.t<420&&texts.includes(n);if(on)texts.splice(texts.indexOf(n),1);const sum=(on?n.sum:0)+d,c1=cr||on&&n.cr;t.num=say(t.x+(on?n.ox:rnd(16,-16)),y-30,(c1?'CRIT ':'')+fmt(sum),{col:c1?'#ffb52e':t.side?'#fff':'#ff8a7a',size:(c1?21:18)*(o.big?1.2:1),ms:750,cr:c1,sum});t.num.ox=t.num.x-t.x}shake(cr?5:2.4);sfx(o.big||cr?'heavy':'hit');
 if(u.side===0){B.hits++;B.hitT=1600;B.total+=d;B.totT=2200}
 t.rage=Math.min(100,t.rage+(o.rage??5)*(t.side&&o.rage===HURT?.5:1));
 if(t.hp<=0){t.hp=0;B.dirty=1;knock(t,u)}B.dirty=1;return d}
function knock(t,u){play(t,'down');t.vz=Math.max(t.vz,.2);t.lift=Math.max(1,t.lift);t.eff={};sfx('ko');cam.stop=90;shake(9);fx('ring',t.x,mid(t),u.f.el,{ms:420,r:90});say(t.x,mid(t)-52,'K.O.',{col:'#ff3b2e',size:32,ms:1100});u.rage=Math.min(100,u.rage+20);
 tween(t,{x:t.x+u.dir*46},420);if(t.side){B.coins+=t.boss?400:60+B.lv*6;for(let i=0;i<7;i++)parts.push({x:t.x,y:mid(t),vx:rnd(.16,-.16),vy:rnd(-.1,-.3),g:.0008,t:0,life:800,r:4.5,col:'#ffd23c',coin:1})}
 wait(700).then(()=>tween(t,{alpha:0},350))}
function heal(u,v){if(u.hp<=0)return;u.hp=Math.min(u.max,u.hp+v);say(u.x,mid(u)-30,'+'+fmt(v),{col:'#6dff8a',size:20});B.dirty=1}
/* ----- 狙う相手 ----- 同じ段の前列から */
function target(u){const e=live(1-u.side);if(!e.length)return null;const l=u.slot%3;return e.sort((a,b)=>(a.slot/3|0)-(b.slot/3|0)||Math.abs(a.slot%3-l)-Math.abs(b.slot%3-l)||a.slot-b.slot)[0]}
function targets(u){const e=live(1-u.side),t=target(u);if(!t)return[];switch(u.f.sp.kind){case'one':return[t];case'lane':return e.filter(x=>x.slot%3===t.slot%3);case'front':return e.filter(x=>(x.slot/3|0)===(t.slot/3|0));default:return e}}
/* 技を1つ出して、当たる瞬間まで待つ */
const ANG={upper:-1.2,rise:-1.2,hammer:1.2,axe:1.3,slash:.8,low:.2,round:-.35,fly:.1,back:-.3},HEAVY={straight:1,upper:1,hammer:1,tackle:1,lariat:1,round:1,fly:1,axe:1,spin:1,rise:1};
/* ----- 締めの技 ----- 技名と動きは moves.js */
const FIN={rush:[110,1.1],jump:[70,.8],shot:[120,1.1]},finMs=([,m,mv])=>FIN[m][0]+MV[mv].at/FIN[m][1]+(m==='shot'?110:0)+16;
const shoot=(u,t,ms)=>{sfx('whoosh');fx('shot',u.x+u.dir*46,mid(u)-4,u.f.el,{ms,tx:t.x-u.dir*12,ty:mid(t)})};
async function finisher(u,t,g,nm){const[name,m,mv,mk]=nm,[pre,sp]=FIN[m],d=u.dir,sc=u.sc,x0=u.x,at=MV[mv].at/sp;if(g)g.ms=g.t+finMs(nm);say(u.x,Math.max(66,u.y-138*u.sc),name,{col:EL[u.f.el][1],size:17,ms:620,vy:-.012});
 if(m==='rush'){play(u,'power');await tween(u,{x:x0-d*40},pre);sfx('whoosh');u.ghost=at+120;tween(u,{x:x0+d*8,sc:sc*1.13},at*.85,k=>k*k)}
 else if(m==='jump'){play(u,'power');await wait(pre);sfx('whoosh');u.ghost=at;u.hop=78;u.hopT=0;u.hopMs=at;tween(u,{x:x0+d*10,sc:sc*1.13},at*.6)}
 else{play(u,'hop');u.hop=14;u.hopT=0;u.hopMs=pre;await tween(u,{x:x0-d*58},pre)}
 await strike(u,mv,sp);if(m==='shot'){shoot(u,t,110);await wait(110)}
 const L=m==='rush'&&['fly','spin','knee','back'].includes(mv)||mv==='rise',r=hit(u,t,.54,{big:1,...moveOpt(mv),pop:L?.3:0,rage:HURT});fx('mark',t.x,mid(t),u.f.el,{ms:430,r:41*t.sc**.5,m:mk,d});if(m==='jump')fx('crack',t.x,t.y+3,u.f.el,{ms:360,r:.8});if(m!=='shot')tween(u,{sc},140);return r}
/* 殴る相手との間合い */
const reach=u=>sheets.has(u.id)?84:54;
async function strike(u,mv,sp=1){play(u,mv);u.rate=sp;await wait(MV[mv].at/sp)}
const moveOpt=mv=>({ang:ANG[mv]||0,low:mv==='low'||mv==='tackle'||mv==='palm'});
/* 通常攻撃を受けたときにたまる怒り（1発ごと、1回の攻撃で3発）。敵は半分。同じだけ増やすと難しくなりすぎる */
const HURT=6;
/* ----- 目押しコンボ ----- 手動のとき、味方の最後の一撃に合わせてタップすると追加の一撃。時間の判定は実時間 */
const MEO={PERFECT:{w:75,mul:.34,rage:12,col:'#ffe03a',se:'perfect'},GOOD:{w:155,mul:.2,rage:6,col:'#6dff8a',se:'ready'}},meoRate=()=>Math.min(B.speed,1.4);
function meoRing(tg,ms){const g={tg,t:0,ms,j:''};g.p=new Promise(r=>g.done=j=>{if(g.over)return;g.over=1;g.j=j;B.meo=B.meo.filter(x=>x!==g);if(MEO[j]){B.meoN++;B.meoMax=Math.max(B.meoMax,B.meoN);if((S.tk.meo||0)<3){S.tk.meo=(S.tk.meo||0)+1;save()}}else B.meoN=0;g.n=B.meoN;r()});B.meo.push(g);return g}
function tapMeo(){const g=B?.meo?.[0];if(!g||B.paused||B.ring||cam.stop>0&&g.t<g.ms-60)return false;const d=(g.t-g.ms)/meoRate(),a=Math.abs(d);if(d<-420)return false;g.done(a<=MEO.PERFECT.w?'PERFECT':a<=MEO.GOOD.w?'GOOD':'EARLY');if(g.j==='EARLY'){say(g.tg.x,mid(g.tg)-58,'はやい！',{col:'#b8a8c8',size:17,ms:500});sfx('no')}else sfx(MEO[g.j].se);return true}
async function meoHit(u,t,g,set){await g.p;const m=MEO[g.j];if(!m)return 0;const up=1+Math.min(5,g.n-1)*.06;say(u.x,mid(u)-62,g.j+'!',{col:m.col,size:g.j==='PERFECT'?25:20,ms:700});if(g.n>1)say(W*.5,HZ*.5,`目押し ×${g.n}`,{col:'#ffd23c',size:22,ms:650});u.rage=Math.min(100,u.rage+m.rage);B.dirty=1;if(t.hp<=0)return 0;
 const nm=NORMAL[u.id],mv=nm[1]==='shot'?nm[2]:set[2+u.mi%2];await strike(u,mv,1.5);if(nm[1]==='shot'){shoot(u,t,80);await wait(80)}fx('ring',t.x,mid(t),u.f.el,{ms:320,r:70});return hit(u,t,m.mul*up,{big:1,...moveOpt(mv),rage:HURT})}
async function normal(u){if(u.hp<=0||ended())return;const t=target(u);if(!t)return;const hx=u.x,hy=u.y,set=SET[u.f.mv];u.busy=1;u.z=1;sfx('whoosh');play(u,'run');u.ghost=170;fx('dust',u.x,u.y,'地',{ms:300});const a=set[u.mi%2],nm=NORMAL[u.id],a2=set[(u.mi+2)%2],
  /* 最後の一撃が当たるまでの長さで、目押しの輪を出す */g=B.meoOn&&!u.side?meoRing(t,160+MV[a].at/1.25+MV[a2].at/1.35+160+finMs(nm)+40):null;await tween(u,{x:t.x-u.dir*reach(u)*t.sc**.7,y:t.y+1},160);
 u.mi++;let ld=0;await strike(u,a,1.25);ld+=hit(u,t,.24,{...moveOpt(a),rage:HURT});await wait(80);
 await strike(u,a2,1.35);ld+=hit(u,t,.26,{...moveOpt(a2),rage:HURT});await wait(80);
 ld+=await finisher(u,t,g,nm);if(g)ld+=await meoHit(u,t,g,set);if(u.leech&&ld>0)heal(u,ld*u.leech);await wait(g?90:170);
 u.rate=1;play(u,'hop');u.rage=Math.min(100,u.rage+25);B.dirty=1;hopTo(u,hx,hy,200);await wait(200);u.ghost=0;u.z=0;u.busy=0;if(u.hp>0)play(u,'idle')}
const hopTo=(u,x,y,ms,h=26)=>{tween(u,{x,y},ms,k=>k);const o={k:0};u.hop=h;u.hopT=0;u.hopMs=ms};

/* ----- 必殺技 ----- q:タイミング倍率。動きの型は data.js の sty で決まる */
async function special(u,q=1){const sp=u.f.sp,el=u.f.el,mul=sp.mul*(1+(u.sk-1)*.08)*q,hx=u.x,hy=u.y,set=SET[u.f.mv];u.rage=0;u.z=2;u.busy=1;u.rate=1;B.dirty=1;
 tween(cam,{dim:.62},150);play(u,'power');fx('aura',u.x,u.y,el,{ms:700,u});sfx('cut');B.cut={id:u.id,name:sp.name,el,side:u.side,t:0,ms:760};await wait(740);
 if(sp.kind==='heal'){play(u,'raise');await wait(190);sfx('heal');for(const a of live(u.side)){fx('pillar',a.x,a.y,el,{ms:700,w:34});heal(a,u.atk*mul*1.15);a.rage=Math.min(100,a.rage+12)}cam.flash=CALM?.1:.35;cam.flashCol=EL[el][1];await wait(480)}
 else{const ts=targets(u);if(ts.length){const cx=ts.reduce((s,t)=>s+t.x,0)/ts.length,cy=ts.reduce((s,t)=>s+t.y,0)/ts.length,n=sp.hits,sty=u.f.sty||'cast';let k=0;
   const pool=()=>ts.filter(t=>t.hp>0),blow=(mv,last)=>{const p=pool(),vs=sp.kind==='rand'?(p.length?[u.aim&&u.aim.hp>0?u.aim:pick(p)]:[]):p;for(const t of vs){skillFx(el,t,last,mv);hit(u,t,mul*(last?.36:.64/Math.max(1,n-1)),{big:last,rage:3,...moveOpt(mv),pop:last?.46:sty==='cast'||sty==='beam'?.1:k%3===2?.2:0});if(sp.leech)B.leech=(B.leech||0)+u.atk*mul/n*sp.leech;if(sp.drain)t.rage=Math.max(0,t.rage-sp.drain)}k++;
     if(last){cam.flash=CALM?.12:.5;cam.flashCol=EL[el][1];shake(13);cam.stop=100;fx('ring',cx,cy-40,el,{ms:520,r:sp.kind==='all'?W*.3:130})}};
   const near=(t,d=reach(u)+4)=>({x:t.x-u.dir*d*t.sc**.6,y:t.y+1});
   if(sty==='rush'||sty==='rise'){sfx('whoosh');play(u,'run');u.ghost=2400;await tween(u,near({x:cx,y:cy,sc:ts[0].sc}),130);
     for(let i=0;i<n-1;i++){const mv=set[i%4];await strike(u,mv,2.1);blow(mv,0);u.x+=u.dir*3;await wait(46)}
     const f=sty==='rise'?'upper':set[2];if(sty==='rise'){play(u,'power');fx('aura',u.x,u.y,el,{ms:260,u});await wait(170)}await strike(u,f,1);if(sty==='rise'){u.vz=.5;u.lift=1;u.spinUp=1}blow(f,1);await wait(sty==='rise'?520:320)}
   else if(sty==='blink'){u.ghost=2600;for(let i=0;i<n-1;i++){const p=pool();if(!p.length)break;const t=sp.kind==='one'||sp.kind==='lane'?p[i%p.length]:pick(p);u.aim=t;const sd=i%2?1:-1;fx('blink',u.x,mid(u),el,{ms:220});u.gh=[];u.face=-sd;u.x=t.x+sd*(reach(u)-4);u.y=t.y+(i%3-1)*5;u.lift=i%3===1?34:0;const mv=set[i%4];sfx('whoosh');await strike(u,mv,2.3);blow(mv,0);await wait(38)}
     u.aim=null;u.lift=0;u.face=0;fx('blink',u.x,mid(u),el,{ms:220});const p=pool(),t=p[0]||ts[0];u.x=t.x-u.dir*110;u.y=t.y+1;play(u,'power');await wait(230);sfx('whoosh');play(u,'tackle');for(const t of ts)fx('dash',t.x,mid(t),el,{ms:360,d:u.dir});await tween(u,{x:Math.max(40,Math.min(W-40,t.x+u.dir*95))},90,x=>x);await wait(120);u.face=-u.dir;play(u,'win');blow('slash',1);await wait(330);u.face=0}
   else if(sty==='slam'){for(let i=0;i<n;i++){const last=i===n-1,h=last?125:60;play(u,'hammer');u.rate=last?.5:.8;u.ghost=600;sfx('whoosh');const T=last?340:220;tween(u,{x:cx-u.dir*(reach(u)-6),y:cy+1},T,x=>x);u.hop=h;u.hopT=0;u.hopMs=T;await wait(T);u.rate=1;play(u,'hammer');u.at=170;fx('crack',cx,cy+4,el,{ms:last?700:360,r:last?1.6:.9});shake(last?14:7);blow('hammer',last);await wait(last?380:120)}}
   else if(sty==='spin'){u.ghost=2600;await tween(u,{x:cx-u.dir*(reach(u)*.6),y:cy+2},200);for(let i=0;i<n-1;i++){const mv=i%2?'spin':'back';await strike(u,mv,2.2);fx('swirl',cx,cy-34,el,{ms:360,r:90+i*8});blow(mv,0);await wait(46)}await strike(u,'rise',1);u.vz=.4;u.lift=1;fx('swirl',cx,cy-50,el,{ms:640,r:170});blow('rise',1);await wait(430)}
   else if(sty==='beam'){await tween(u,{x:W/2-u.dir*W*.2,y:cy},200);play(u,'cast');u.rate=.35;fx('charge',u.x+u.dir*4,mid(u),el,{ms:380});await wait(370);u.rate=1;play(u,'cast');u.at=190;u.hold=1;sfx('heavy');const L=n*78+260;fx('beam',u.x+u.dir*46,mid(u)-2,el,{ms:L,d:u.dir,w:sp.kind==='all'?40:28});for(let i=0;i<n;i++){shake(5);await wait(78);blow('palm',i===n-1)}await wait(220);u.hold=0}
   else{await tween(u,{x:W/2-u.dir*W*.1,y:HZ+(hy-HZ)*.5+H*.1},180);for(let i=0;i<n;i++){const last=i===n-1,mv=last?'raise':i%2?'slash':'palm';if(last){play(u,'raise');fx('aura',u.x,u.y,el,{ms:300,u});await wait(210)}else await strike(u,mv,1.7);fx('shot',u.x+u.dir*30,mid(u),el,{ms:110,tx:cx,ty:cy-45});await wait(40);blow('palm',last);await wait(last?300:50)}}
   u.rate=1;u.aim=null;
   for(const t of ts)if(t.hp>0){if(sp.burn)t.eff.burn=sp.burn+u.side,t.burnV=u.atk*.35;if(sp.stun&&Math.random()<sp.stun*(t.boss?.35:1)){t.eff.stun=1+u.side;say(t.x,mid(t)-50,el==='氷'?'凍結':'気絶',{col:'#8fe9ff',size:21})}if(sp.defdn){t.eff.defdn=sp.defdn+u.side;say(t.x,mid(t)-44,'防御ダウン',{col:'#ff9a8a',size:17})}}
   if(sp.leech){heal(u,B.leech||0);B.leech=0}}
  for(const a of live(u.side)){if(sp.shield){a.shield=Math.max(a.shield,a.max*sp.shield);say(a.x,mid(a)-44,'シールド',{col:'#ffe9a0',size:17});fx('ring',a.x,mid(a),'光',{ms:400,r:44})}if(sp.atkup){a.eff.atkup=sp.atkup+u.side;say(a.x,mid(a)-44,'攻撃アップ',{col:'#ffd23c',size:17})}}}
 u.ghost=0;u.lift=0;u.vz=0;u.spinUp=0;play(u,'hop');tween(cam,{dim:0},220);hopTo(u,hx,hy,230,34);await wait(230);u.z=0;u.busy=0;if(u.hp>0)play(u,'idle')}
function skillFx(el,t,last,mv){const x=t.x,y=t.y;if(el==='火')fx('pillar',x,y,el,{ms:last?620:300,w:last?64:26});else if(el==='氷')fx('ice',x,y,el,{ms:last?720:380,r:last?1.5:.85});else if(el==='雷')fx('bolt',x,y,el,{ms:last?360:200,w:last?9:4});else if(el==='風')fx('slash',x,mid(t),el,{ms:260,r:last?92:58});else if(el==='闇')fx(last?'orb':'slash',x,mid(t),el,{ms:last?620:240,r:last?88:56});else if(el==='光')fx(last?'pillar':'slash',x,last?y:mid(t),el,{ms:last?620:240,w:70,r:62});else fx('rock',x,y,el,{ms:last?600:340,r:last?1.5:.8});burst(x,mid(t),el,last?22:7,last?1.7:1)}
/* ----- タイミング ----- 縮む輪が重なった瞬間にタップ。輪の速さはスピード設定に左右されない */
function timing(u){return new Promise(r=>{B.ring={u,t:0,ms:720,done:j=>{B.ring=null;const J={PERFECT:[1.4,'#ffe03a','perfect'],GREAT:[1.2,'#6dff8a','ready'],GOOD:[1,'#7ad0ff','tap'],BAD:[.85,'#b8a8c8','no']}[j];say(u.x,mid(u)-60,j+'!',{col:J[1],size:30,ms:900});sfx(J[2]);if(j==='PERFECT')B.perfect++;r(J[0])}}})}
function tapRing(){const g=B?.ring;if(!g||B.paused||g.t<130)return false;const d=Math.abs(g.t-g.ms);g.done(d<65?'PERFECT':d<130?'GREAT':d<230?'GOOD':'BAD');return true}
/* ----- 進行 ----- */
function startBattle(cfg){timers.length=tweens.length=parts.length=texts.length=fxs.length=0;Object.assign(cam,{shake:0,flash:0,dim:0,stop:0});
 B={...cfg,units:[],wave:0,round:1,hits:0,hitT:0,total:0,totT:0,coins:0,perfect:0,sps:0,deaths:0,clock:0,queue:[],dirty:1,paused:false,over:false,meo:[],meoN:0,meoMax:0,meoOn:false};
 cfg.team.forEach((id,i)=>{if(id){const o=S.own[id];B.units.push(unit(id,0,i,{lv:o.lv,star:o.star,sk:o.sk,team:cfg.team}))}});run(B)}
function spawn(i){B.units=B.units.filter(u=>u.side===0);for(const w of B.waves[i].split(' ')){const m=/^(!?)(\w+)@(\d)$/.exec(w),boss=!!m[1],mob=FIGHTERS[m[2]].mob&&!['dolga','weiss'].includes(m[2]);B.units.push(unit(m[2],1,+m[3],{lv:B.lv,star:1,boss,mul:boss?{hp:3.4/(RAR[FIGHTERS[m[2]].rar]?.mul||1)**1.6,atk:1.05/(RAR[FIGHTERS[m[2]].rar]?.mul||1)**.7}:mob?{hp:.68,atk:.62}:{hp:1.25,atk:.8}}))}
 for(const u of B.units){const p=spot(u.side,u.slot);if(u.side||i===0||u.hp>0){u.x=p.x+(u.side?1:-1)*W*.5;u.y=p.y;if(u.hp>0){play(u,'run');tween(u,{x:p.x},620).then(()=>{if(u.hp>0)play(u,'idle')})}}}B.dirty=1}
const me=b=>B===b&&!b.over;
const waveIds=w=>[...w.join(' ').matchAll(/(\w+)@/g)].map(m=>m[1]);
async function run(b){const ids=[...b.team,...waveIds(b.waves)];if(!sheetsReady(ids)){await Promise.race([needSheets(ids),new Promise(r=>setTimeout(r,6000))]);if(B!==b)return}
 bgm(b.waves.at(-1).includes('!')&&b.waves.length===1?'boss':'battle');
 for(let w=0;w<b.waves.length;w++){b.wave=w;const boss=b.waves[w].includes('!');
  if(boss){sfx('warn');b.danger=1500;bgm('boss');await wait(1500)}
  spawn(w);await wait(700);if(boss){const u=live(1).find(u=>u.boss);if(!b.auto&&u.f.text){UI.bossCard(u);await wait(2300);UI.bossCard(null)}else say(u.x,mid(u)-60,u.f.say,{ms:1500,size:18})}
  b.banner={s:w||b.round>1?'FIGHT':'ROUND 1',t:0,ms:620};await wait(560);
  while(!ended()){if(b.round>b.maxR)return finish(b,false);
   // 味方：必殺技
   b.acted=new Set();b.go=false;b.chain=0;b.clock=30000;
   while(!ended()){const rd=live(0).filter(u=>u.rage>=100&&!u.eff.stun);if(!rd.length||(b.go&&!b.queue.length))break;let u=b.queue.shift();if(u&&(u.hp<=0||u.rage<100))continue;const manual=!b.auto||!!u;if(!u){if(b.auto)u=rd[0];else{b.phase='cmd';b.dirty=1;u=await new Promise(r=>b.choose=r);b.choose=null;b.phase='';b.dirty=1;if(!u)break}}
    if(u.hp<=0||u.rage<100)continue;const q=manual&&!b.auto?await timing(u):1;b.sps++;b.chain++;if(b.chain>1)say(W*.7,HZ*.62,`連携 ×${b.chain}  +${(b.chain-1)*10}%`,{col:'#ffd23c',size:24,ms:1000});b.acted.add(u);await special(u,q*(1+(b.chain-1)*.1))}
   b.phase='';b.clock=0;b.dirty=1;
   b.meoOn=!b.auto;await volley(b,live(0).filter(u=>!b.acted.has(u)));b.meoOn=false;if(ended())break;await wait(160);
   // 敵
   for(const u of live(1)){if(ended())break;if(u.hp>0&&u.rage>=100&&!u.eff.stun){await special(u,1);u.did=1}}
   await volley(b,live(1).filter(u=>!u.did));for(const u of b.units)u.did=0;if(ended())break;
   for(const u of b.units)if(u.hp>0){if(u.eff.burn){u.hp-=u.burnV;say(u.x,mid(u)-20,'炎上 '+fmt(u.burnV),{col:'#ff8a3a',size:16});burst(u.x,mid(u),'火',8);if(u.hp<=0){u.hp=0;knock(u,{f:FIGHTERS.ren,dir:-u.dir,rage:0})}}for(const k in u.eff)if(--u.eff[k]<=0)delete u.eff[k]}
   b.round++;b.dirty=1;await wait(220)}
  await wait(850);if(!live(0).length)return finish(b,false);
  if(w<b.waves.length-1){for(const u of live(0)){u.eff={};play(u,'run');tween(u,{x:u.x+W},620,x=>x*x)}await wait(560);b.wipe={t:0,ms:460};await wait(230)}}
 finish(b,true)}
async function volley(b,us){const js=[];for(const u of us){if(ended())break;if(u.eff.stun){say(u.x,mid(u)-30,'動けない',{col:'#8fe9ff',size:17});continue}js.push(normal(u));await wait(b.meoOn?430:330)}await Promise.all(js)}
async function finish(b,win){b.over=true;b.deaths=b.units.filter(u=>!u.side&&u.hp<=0).length;b.banner={s:win?'WINNER':'LOSE',t:0,ms:1700,big:1,win};bgm('');sfx(win?'win':'lose');if(win)for(const u of live(0))play(u,'win');await wait(1700);UI.result(b,win)}
/* ----- 毎フレーム ----- */
function tick(raw){if(!B||B.paused)return;if(B.ring){B.ring.t+=raw;if(B.ring.t>B.ring.ms+230)B.ring.done('BAD')}
 if(B.phase==='cmd'){const c=Math.ceil(B.clock/1000);B.clock-=raw;if(Math.ceil(B.clock/1000)!==c)B.dirty=1;if(B.clock<=0)B.choose?.(null)}
 if(cam.stop>0){cam.stop-=raw;return}let dt=B.ring?raw*.25:raw*(B.meo.length?meoRate():B.speed);for(const g of[...B.meo])if((g.t+=dt)>g.ms+MEO.GOOD.w*meoRate())g.done('');
 for(let i=timers.length;i--;){const t=timers[i];if((t.t-=dt)<=0){timers.splice(i,1);t.r()}}
 for(let i=tweens.length;i--;){const t=tweens[i];t.t+=dt;const k=Math.min(1,t.t/t.ms),e=t.ease(k);for(const n in t.to)t.o[n]=t.from[n]+(t.to[n]-t.from[n])*e;if(k===1){tweens.splice(i,1);t.r()}}
 for(const u of B.units){if(!u.hold)u.at+=dt*(u.rate||1);if(u.white>0)u.white-=dt;if(u.kx)u.kx*=.86;
  if(u.lift>0||u.vz){u.lift+=u.vz*dt;u.vz-=.00105*dt;if(u.lift<=0){u.lift=0;u.vz=0;if(!u.busy){fx('dust',u.x,u.y,'地',{ms:260});if(u.hp>0)play(u,'rise2')}}}
  if(u.hop){u.hopT+=dt;const k=u.hopT/u.hopMs;if(k>=1){u.hop=0;u.hz=0}else u.hz=Math.sin(k*Math.PI)*u.hop}
  if(u.ghost>0){u.ghost-=dt;u.gt=(u.gt||0)-dt;if(u.gt<=0){u.gt=38;u.gh.push({x:u.x,y:u.y-u.lift-(u.hz||0),an:u.anim,at:u.at,d:u.face||u.dir,l:170})}}for(let i=u.gh.length;i--;)if((u.gh[i].l-=dt)<=0)u.gh.splice(i,1);
  if((u.anim==='hurt'||u.anim==='gut'||u.anim==='rise2')&&u.at>ANIM[u.anim].ms&&!u.busy&&u.hp>0)play(u,'idle')}
 for(const a of[fxs,texts])for(let i=a.length;i--;)if((a[i].t+=dt)>a[i].ms)a.splice(i,1);
 for(let i=parts.length;i--;){const p=parts[i];p.t+=dt;if(p.t>p.life){parts.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt}
 for(const k of['cut','banner','wipe'])if(B[k]&&(B[k].t+=dt)>B[k].ms)B[k]=null;if(B.danger>0)B.danger-=dt;B.hitT-=dt;if(B.hitT<=0)B.hits=0;if((B.totT-=dt)<=0)B.total=0;cam.shake*=.88;cam.flash*=.86}
/* ----- 描画 ----- */
/* 技の軌跡：こぶしや足が通った道を、先細りの帯で描く */
function trail(c,u,d,uy){const m=MV[u.anim],key=LIMB[u.anim]||'aN',t1=Math.min(u.at,m.at+60),fade=u.at>m.at+60?1-(u.at-m.at-60)/90:1;const N=10,art=sheets.has(u.id);let pt=[];if(fade<=0)return;if(sheets.has(u.id)){pt=artTrail(u.anim,u.id,u.at);if(!pt)return;pt=pt.map(([x,y])=>[u.x+x*d*u.sc,uy+y*u.sc])}else{const t0=Math.max(t1-90,ANIM[u.anim].d[0]*.9);/* 振りかぶりには付けない */if(t1<=t0+12)return;const span=t1-t0;for(let i=0;i<=N;i++){const[x,y]=tipAt(u.id,u.anim,t1-span*(1-i/N),key);pt.push([u.x+x*d*u.sc,uy+y*u.sc])}}
 const[a,b]=EL[u.f.el],big=HEAVY[u.anim]?1.35:1;c.save();c.globalCompositeOperation='lighter';for(const[w,col,al]of[[15,a,.55],[9,b,.6],[4,'#ffffff',.9]]){c.globalAlpha=al*fade;c.fillStyle=col;c.beginPath();const L=[],R=[];for(let i=0;i<=N;i++){const p=pt[Math.max(0,i-1)],q=pt[Math.min(N,i+1)],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1,h=w*big*u.sc*(art?(i/N)**1.2*(1-(i/N)**7*.75):(i/N)**1.3)*.5;L.push([pt[i][0]-dy/l*h,pt[i][1]+dx/l*h]);R.unshift([pt[i][0]+dy/l*h,pt[i][1]-dx/l*h])}for(const p of[...L,...R])c.lineTo(...p);c.fill()}c.restore()}
const DISP='"Dela Gothic One","Hiragino Kaku Gothic StdN","Arial Black",sans-serif';
function txt(c,s,x,y,size,col,o={}){c.save();c.translate(x,y);c.transform(1,0,o.skew??-.18,1,0,0);if(o.sc)c.scale(o.sc,o.sc);c.font=`${size}px ${DISP}`;c.textAlign=o.al||'center';c.lineJoin='round';c.strokeStyle=o.ink||INK;c.lineWidth=size*.24;c.strokeText(s,0,0);if(o.g){const g=c.createLinearGradient(0,-size*.8,0,size*.1);o.g.forEach((k,i)=>g.addColorStop(i/(o.g.length-1),k));c.fillStyle=g}else c.fillStyle=col;c.fillText(s,0,0);c.restore()}
function drawFx(c,f){const k=f.t/f.ms,[a,b]=EL[f.el],R=seeded(f.seed+1+(f.t/50|0)),q=1-k;c.save();c.translate(f.x,f.y);c.globalAlpha=Math.min(1,q*1.8);
 switch(f.k){
 case'spark':{c.globalCompositeOperation='lighter';const n=8;for(let j=0;j<2;j++){c.fillStyle=j?'#fff':a;c.beginPath();for(let i=0;i<n*2;i++){const r=(i%2?.28:1)*f.r*(.5+k*.7)*(j?.55:1),t=i/n/2*TAU+f.seed;c.lineTo(Math.cos(t)*r,Math.sin(t)*r)}c.fill()}break}
 case'mark':drawMark(c,f,k,a,b);break;
 case'ring':c.strokeStyle=b;c.lineWidth=12*q+1;c.beginPath();c.ellipse(0,0,f.r*(.2+k*.8),f.r*(.2+k*.8)*.55,0,0,TAU);c.stroke();c.strokeStyle=a;c.lineWidth=5*q;c.beginPath();c.ellipse(0,0,f.r*k,f.r*k*.55,0,0,TAU);c.stroke();break;
 case'pillar':{c.globalCompositeOperation='lighter';const w=f.w*Math.sin(Math.min(1,k*1.4+.15)*Math.PI*.8);for(const[m,col]of[[1,a],[.62,mix(a,b,.6)],[.3,'#ffffff']]){c.fillStyle=col+(m===1?'99':'cc');c.beginPath();c.moveTo(-w*m,4);for(let y=0;y>-190;y-=18)c.lineTo(-w*m*(1-(-y/260))*(.75+R()*.5),y);c.lineTo(0,-215);for(let y=-190;y<=0;y+=18)c.lineTo(w*m*(1-(-y/260))*(.75+R()*.5),y);c.lineTo(w*m,4);c.fill()}c.fillStyle=a+'77';c.beginPath();c.ellipse(0,2,w*1.5,w*.4,0,0,TAU);c.fill();break}
 case'ice':for(let i=0;i<7;i++){const r=seeded(f.seed+i*37+1),x=(i-3)*13*f.r,h=(30+r()*62)*f.r*Math.min(1,k*5),l=(i-3)*5;c.fillStyle=mix(a,b,r());c.beginPath();c.moveTo(x-9*f.r,3);c.lineTo(x+l,-h);c.lineTo(x+9*f.r,3);c.fill();c.fillStyle='#ffffffcc';c.beginPath();c.moveTo(x-9*f.r,3);c.lineTo(x+l,-h);c.lineTo(x-2,3);c.fill()}break;
 case'bolt':c.globalCompositeOperation='lighter';for(let j=0;j<2;j++){let x=R()*60-30;const pt=[[x,-H]];for(let y=-H;y<0;y+=26)pt.push([x+=R()*44-22,y]);pt.push([0,0]);for(const[w,col]of[[f.w*2.6,b+'88'],[f.w*1.2,a],[f.w*.45,'#fff']]){c.strokeStyle=col;c.lineWidth=w;c.lineJoin='bevel';c.beginPath();pt.forEach(p=>c.lineTo(...p));c.stroke()}}c.fillStyle=a+'88';c.beginPath();c.ellipse(0,0,46,13,0,0,TAU);c.fill();break;
 case'slash':c.globalCompositeOperation='lighter';c.rotate(f.seed%6);for(const[m,col]of[[1,a],[.6,'#ffffff']]){c.fillStyle=col;const r=f.r*(.7+k*.5),w=r*.34*q*m;c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(0,-r*.5-w,r,0);c.quadraticCurveTo(0,-r*.5+w,-r,0);c.fill()}break;
 case'orb':{const r=f.r*(k<.6?k/.6:1+(k-.6));const g=c.createRadialGradient(0,0,r*.1,0,0,r);g.addColorStop(0,'#0a0014');g.addColorStop(.62,'#1c0436');g.addColorStop(.8,a);g.addColorStop(1,b+'00');c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.strokeStyle=b;c.lineWidth=2.5;for(let i=0;i<4;i++){const t=R()*TAU;c.beginPath();c.arc(0,0,r*(.8+R()*.4),t,t+1);c.stroke()}break}
 case'rock':for(let i=0;i<8;i++){const r=seeded(f.seed+i*91+1),x=(r()-.5)*90*f.r,h=Math.sin(Math.min(1,k*1.3)*Math.PI)*(30+r()*80)*f.r,s=(7+r()*11)*f.r;c.save();c.translate(x,-h);c.rotate(r()*6+k*5);c.fillStyle=mix(a,'#3a2418',r()*.6);c.strokeStyle=INK;c.lineWidth=2;c.beginPath();for(let j=0;j<6;j++)c.lineTo(Math.cos(j)*s*(.8+r()*.4),Math.sin(j)*s*(.8+r()*.4));c.closePath();c.fill();c.stroke();c.restore()}break;
 case'cut':{c.globalCompositeOperation='lighter';c.scale(f.d,1);c.rotate(f.a);const r=f.r*(.55+k*.75),h=f.r*.13*q;for(const[m,col]of[[1.5,a],[.7,'#ffffff']]){c.fillStyle=col;c.beginPath();c.moveTo(-r*.6,0);c.quadraticCurveTo(0,-h*m,r,0);c.quadraticCurveTo(0,h*m,-r*.6,0);c.fill()}for(let i=0;i<5;i++){const t=(i-2)*.42,x0=f.r*(.35+k*.8);c.strokeStyle=i%2?b:'#fff';c.lineWidth=2.6*q;c.beginPath();c.moveTo(Math.cos(t)*x0,Math.sin(t)*x0);c.lineTo(Math.cos(t)*(x0+f.r*.35*q),Math.sin(t)*(x0+f.r*.35*q));c.stroke()}break}
 case'blink':c.globalCompositeOperation='lighter';c.fillStyle=a;for(let i=0;i<7;i++){const y=(i-3)*13;c.fillRect(-26*q-i%3*6,y,(52+i%3*14)*q,2.6)}break;
 case'dash':c.globalCompositeOperation='lighter';for(const[w,col]of[[16,a],[6,'#fff']]){c.fillStyle=col;c.beginPath();c.moveTo(-150*f.d,14);c.quadraticCurveTo(0,-w*q-8,170*f.d,-26);c.quadraticCurveTo(0,w*q-8,-150*f.d,14);c.fill();c.beginPath();c.moveTo(-110*f.d,-44);c.quadraticCurveTo(0,-w*q*.7,120*f.d,40);c.quadraticCurveTo(0,w*q*.7,-110*f.d,-44);c.fill()}break;
 case'crack':{c.globalAlpha=Math.min(1,q*2);c.strokeStyle='#14081e';c.lineWidth=4*f.r;const r=seeded(f.seed+3);for(let i=0;i<9;i++){const t=i/9*TAU,l=(46+r()*46)*f.r*Math.min(1,k*6);c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(t+.15)*l*.5,Math.sin(t+.15)*l*.16);c.lineTo(Math.cos(t)*l,Math.sin(t)*l*.32);c.stroke()}c.globalAlpha=q;c.strokeStyle=b;c.lineWidth=7*q;c.beginPath();c.ellipse(0,0,120*f.r*k**.5,34*f.r*k**.5,0,0,TAU);c.stroke();break}
 case'swirl':c.globalCompositeOperation='lighter';for(let i=0;i<3;i++){c.strokeStyle=i===1?'#fff':i?b:a;c.lineWidth=(i===1?3:8)*q;c.beginPath();c.ellipse(0,(i-1)*18,f.r*(.4+k*.6)*(1-i*.12),f.r*.28*(.5+k*.5),0,k*9+i*2,k*9+i*2+3.6);c.stroke()}break;
 case'charge':c.globalCompositeOperation='lighter';c.globalAlpha=k;for(let i=0;i<14;i++){const t=R()*TAU,r=80*q+10;c.strokeStyle=i%2?a:b;c.lineWidth=2.4;c.beginPath();c.moveTo(Math.cos(t)*r,Math.sin(t)*r);c.lineTo(Math.cos(t)*r*.6,Math.sin(t)*r*.6);c.stroke()}c.fillStyle='#fff';c.beginPath();c.arc(0,0,20*k,0,TAU);c.fill();break;
 case'beam':{c.globalCompositeOperation='lighter';c.globalAlpha=1;const g=Math.min(1,k*7)*Math.min(1,q*5);for(const[m,col]of[[1,a],[.62,b],[.24,'#ffffff']]){c.fillStyle=col+(m===1?'77':'99');const w=f.w*g*m;c.beginPath();c.moveTo(0,-w*.5);for(let i=1;i<=14;i++)c.lineTo(f.d*i*W/14,-w*(.82+R()*.3));for(let i=14;i>0;i--)c.lineTo(f.d*i*W/14,w*(.82+R()*.3));c.lineTo(0,w*.5);c.quadraticCurveTo(-f.d*w*.8,0,0,-w*.5);c.fill()}c.strokeStyle='#fff';c.lineWidth=2;for(let i=0;i<5;i++){const x=R()*W*.7;c.beginPath();c.ellipse(f.d*x,0,8,f.w*1.25*g,0,0,TAU);c.stroke()}break}
 case'shot':{c.globalCompositeOperation='lighter';c.globalAlpha=1;c.translate((f.tx-f.x)*k,(f.ty-f.y)*k);c.rotate(Math.atan2(f.ty-f.y,f.tx-f.x));for(const[m,col]of[[1,a],[.6,b],[.3,'#fff']]){c.fillStyle=col;c.beginPath();c.moveTo(24*m,0);c.quadraticCurveTo(0,-17*m,-70*m,0);c.quadraticCurveTo(0,17*m,24*m,0);c.fill()}break}
 case'dust':c.fillStyle='#ffffff66';for(let i=0;i<4;i++){c.beginPath();c.arc((i-2)*8*(1+k),-k*10-i,7*q,0,TAU);c.fill()}break;
 case'aura':c.translate(f.u.x-f.x,f.u.y-f.y);c.globalCompositeOperation='lighter';for(let i=0;i<9;i++){const x=(R()-.5)*70,h=50+R()*90;c.fillStyle=pick([a,b])+'88';c.beginPath();c.moveTo(x-7,0);c.lineTo(x*.6,-h);c.lineTo(x+7,0);c.fill()}break}
 c.restore()}
function drawBattle(c,now){const sh=cam.shake;c.save();if(sh>.3)c.translate(rnd(sh,-sh),rnd(sh,-sh)*.7);
 c.imageSmoothingEnabled=false;c.drawImage(backdrop(B.bg,W,H,HZ),-14,-8,W+28,H+16);
 if(cam.dim>.01){c.fillStyle=`rgba(12,4,30,${cam.dim})`;c.fillRect(-20,-20,W+40,H+40)}
 const us=[...B.units].sort((a,b)=>(a.y+(a.z||0)*2)-(b.y+(b.z||0)*2));
 for(const u of us){if(u.alpha<=0)continue;c.globalAlpha=u.alpha;c.fillStyle='#0a031866';c.beginPath();c.ellipse(u.x,u.y+1,27*u.sc*(1-Math.min(.55,(u.lift+(u.hz||0))/220)),7*u.sc,0,0,TAU);c.fill();if(u.rage>=100&&u.hp>0){c.strokeStyle='#ffd23c';c.lineWidth=2;c.globalAlpha=u.alpha*(.5+.4*Math.sin(now/110));c.beginPath();c.ellipse(u.x,u.y+1,31*u.sc,9*u.sc,0,0,TAU);c.stroke();c.globalAlpha=u.alpha}}
 for(const f of fxs)if(f.k==='aura')drawFx(c,f);
 for(const u of us){if(u.alpha<=0)continue;c.globalAlpha=u.alpha*(cam.dim>.3&&!u.z&&u.side===(B.cut?.side??-1)?.55:1);{const fd=u.face||u.dir,uy=u.y-u.lift-(u.hz||0),ga=c.globalAlpha;for(const g of u.gh){c.globalAlpha=ga*g.l/170*.5;drawFighter(c,u.id,g.an,g.at,g.x,g.y,u.sc,g.d,EL[u.f.el][0])}c.globalAlpha=ga;if(MV[u.anim]&&u.hp>0&&sheets.has(u.id))trail(c,u,fd,uy);const sx=u.white>35?rnd(2.5,-2.5):0;drawFighter(c,u.id,u.anim,u.at,u.x+(u.kx||0)+sx,uy,u.sc,fd);if(u.white>40){c.globalAlpha=ga*.55;drawFighter(c,u.id,u.anim,u.at,u.x+(u.kx||0)+sx,uy,u.sc,fd,'#ffffff');c.globalAlpha=ga}if(MV[u.anim]&&u.hp>0&&!sheets.has(u.id))trail(c,u,fd,uy)}
  if(u.eff.stun){c.fillStyle='#8fe9ff66';c.beginPath();c.moveTo(u.x-26,u.y+3);c.lineTo(u.x-18,u.y-104*u.sc);c.lineTo(u.x+16,u.y-112*u.sc);c.lineTo(u.x+28,u.y+3);c.fill()}
  if(u.shield>0){c.strokeStyle='#ffe9a0cc';c.lineWidth=2;c.beginPath();c.ellipse(u.x,mid(u),34*u.sc,54*u.sc,0,0,TAU);c.stroke()}
  if(u.hp>0&&!u.boss){const w=44,y=u.y-u.lift-124*u.sc,x=u.x-w/2;c.fillStyle='#12061f';c.fillRect(x-1.5,y-1.5,w+3,u.side?7:9);c.fillStyle=u.side?'#ff4a3d':'#5be36a';c.fillRect(x,y,w*u.hp/u.max,4);c.fillStyle=u.rage>=100?'#fff27a':'#ff9a2e';c.fillRect(x,y+5,w*u.rage/100,u.side?1.4:2)}
  c.globalAlpha=1}
 for(const f of fxs)if(f.k!=='aura')drawFx(c,f);
 for(const p of parts){c.globalAlpha=1-p.t/p.life;c.fillStyle=p.col;if(p.coin){c.beginPath();c.ellipse(p.x,p.y,p.r*Math.abs(Math.cos(p.t/70)),p.r,0,0,TAU);c.fill()}else{const s=p.r*(1-p.t/p.life*.6);c.fillRect(p.x-s/2,p.y-s/2,s,s)}}c.globalAlpha=1;
 for(const t of texts){const k=t.t/t.ms,s=k<.12?.6+k/.12*.65:k<.22?1.25-(k-.12)*2.5:1;c.globalAlpha=Math.min(1,(1-k)*3);txt(c,t.s,clamp(t.x,Math.min(W/2,t.s.length*t.size*.36),Math.max(W/2,W-t.s.length*t.size*.36)),t.y+t.vy*t.t,t.size,t.col,{sc:s,g:t.cr?['#fff6b0','#ffb52e','#ff4a1f']:null})}c.globalAlpha=1;
 for(const[i,g]of B.meo.entries()){const k=g.t/g.ms,x=g.tg.x,y=mid(g.tg),hot=Math.abs(g.t-g.ms)<MEO.PERFECT.w*meoRate();c.globalAlpha=i?.45:1;c.lineWidth=5;c.strokeStyle='#ffffffaa';c.beginPath();c.arc(x,y,24,0,TAU);c.stroke();c.lineWidth=i?3:5;c.strokeStyle=hot?'#ffe03a':'#ff8a3a';c.beginPath();c.arc(x,y,24+Math.max(0,1-k)*78,0,TAU);c.stroke();c.globalAlpha=1;if(!i&&(S.tk.meo||0)<3)txt(c,'当たる瞬間に画面をタップ！',W/2,HZ*.36+30,17,'#fff')}
 if(B.ring){const g=B.ring,u=g.u,k=g.t/g.ms,y=mid(u),r=30+Math.max(0,1-k)*92;c.fillStyle='#0c041e88';c.beginPath();c.rect(-20,-20,W+40,H+40);c.arc(u.x,y,64,0,TAU,true);c.fill();c.lineWidth=7;c.strokeStyle='#ffffff55';c.beginPath();c.arc(u.x,y,30,0,TAU);c.stroke();c.strokeStyle=Math.abs(g.t-g.ms)<75?'#ffe03a':'#4fe0ff';c.lineWidth=5;c.beginPath();c.arc(u.x,y,r,0,TAU);c.stroke();txt(c,'輪が重なったらタップ！',clamp(u.x,130,W-130),y-78,15,'#fff')}
 c.restore();
 if(B.hits>1){const p=1+Math.max(0,(B.hitT-1500)/100)*.35;txt(c,B.hits,W*(H>W?.13:.09),HZ*.66,40,'',{sc:p,g:['#fff6b0','#ffb52e','#ff3b1f']});txt(c,'HITS',W*(H>W?.27:.165),HZ*.66,19,'#cfe4ff')}
 if(B.total>0&&B.phase!=='cmd'){c.globalAlpha=Math.min(1,B.totT/300);txt(c,'総ダメージ '+fmt(B.total),W-14,H>W?H*.83:H*.735,H>W?22:21,'',{al:'right',g:['#fff','#ff9a7a','#ff2e2e']});c.globalAlpha=1}
 if(B.cut)cutIn(c,B.cut);
 if(B.danger>0){const k=B.danger;c.fillStyle=`rgba(190,10,20,${.35+.2*Math.sin(now/90)})`;c.fillRect(0,0,W,H);const y=H*.44,h=66;c.fillStyle='#1a0008dd';c.fillRect(0,y-h/2,W,h);c.save();c.beginPath();c.rect(0,y-h/2-14,W,14);c.rect(0,y+h/2,W,14);c.clip();c.fillStyle='#ffcf1f';c.fillRect(0,0,W,H);c.fillStyle='#1a0008';for(let x=-80+(now/14%40);x<W+60;x+=40){c.beginPath();c.moveTo(x,y+h);c.lineTo(x+20,y+h);c.lineTo(x+74,y-h);c.lineTo(x+54,y-h);c.fill()}c.restore();txt(c,'強敵出現',W/2,y+16,44,'#ff3b2e',{ink:'#fff'})}
 if(B.banner){const n=B.banner,k=n.t/n.ms,s=k<.2?2.6-k*8:1;c.globalAlpha=k>.8&&!n.big?(1-k)*5:1;if(n.big){c.fillStyle='#0a0318aa';c.fillRect(0,0,W,H)}txt(c,n.s,W/2,H*.45+(n.big?10:0),Math.min(n.big?88:70,W/(n.s.length*.86)),'',{sc:Math.max(1,s),g:n.big&&!n.win?['#dfe6ff','#7a86b8','#3a3f66']:['#fffbe0','#ffc22e','#ff5a1f'],ink:n.big&&!n.win?'#0c0a20':'#7a0f1a'});c.globalAlpha=1}
 if(B.wipe){const k=B.wipe.t/B.wipe.ms,x=(k*2.6-1.3)*W;c.fillStyle='#0a0318';c.beginPath();c.moveTo(x-W*.75,0);c.lineTo(x+W*.85,0);c.lineTo(x+W*.65,H);c.lineTo(x-W*.95,H);c.fill()}
 if(cam.flash>.03){c.globalAlpha=Math.min(.8,cam.flash);c.fillStyle=cam.flashCol;c.fillRect(0,0,W,H);c.globalAlpha=1}}
/* 必殺技のカットイン */
function cutIn(c,q){const k=q.t/q.ms,[a,b]=EL[q.el],e=k<.22?1-(1-k/.22)**3:k>.82?1+(k-.82)*5:1,d=q.side?-1:1,cy=H*.44,h=Math.min(H*.66,W*.46),R=seeded((q.t/40|0)+3);c.save();c.translate(W/2,cy);if(d<0)c.scale(-1,1);const open=Math.min(1,k/.12)*(k>.88?(1-k)/.12:1);
 c.beginPath();c.moveTo(-W,-h/2*open+26);c.lineTo(W,-h/2*open-26);c.lineTo(W,h/2*open-26);c.lineTo(-W,h/2*open+26);c.closePath();c.save();c.clip();const g=c.createLinearGradient(-W/2,0,W/2,0);g.addColorStop(0,dk(a,.55));g.addColorStop(.5,a);g.addColorStop(1,dk(a,.2));c.fillStyle=g;c.fillRect(-W,-H,W*2,H*2);
 for(let i=0;i<26;i++){c.fillStyle=(i%3?b:'#ffffff')+'88';const y=(R()-.5)*h*1.2,l=80+R()*W*.6,x=(R()-.5)*W*1.4;c.beginPath();c.moveTo(x,y);c.lineTo(x+l,y-l*.052-1);c.lineTo(x+l,y-l*.052+1+R()*3);c.fill()}
 const im=bustImg(q.id),ih=h*1.42,iw=ih*im.width/im.height;c.imageSmoothingEnabled=true;c.drawImage(im,-W*.62+e*W*.36-iw*.32,-h*.66,iw,ih);c.restore();
 c.strokeStyle='#fff';c.lineWidth=4;c.beginPath();c.moveTo(-W,-h/2*open+26);c.lineTo(W,-h/2*open-26);c.moveTo(-W,h/2*open+26);c.lineTo(W,h/2*open-26);c.stroke();c.restore();
 if(k>.12){const s=[...q.name].length;txt(c,q.name,W/2+d*W*.17,cy+h*.27,Math.min(50,W*.58/s),'',{sc:k<.24?2-(k-.12)*8.3:1,g:['#fff','#fff3b0',b]});txt(c,FIGHTERS[q.id].name,W/2+d*W*.17,cy+h*.27-Math.min(50,W*.58/s)-4,15,'#fff')}}
