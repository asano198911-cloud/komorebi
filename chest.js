/* ===== 宝箱・報酬の演出・デイリーボーナス・ポーチの絵 =====  zoo.js のあと、bgm.js の前に読み込む */
Object.assign(EX,{box:[],claim:[],chg:[],login:{d:'',n:0}});   /* セーブ: とどいた宝箱・図鑑の受け取り待ち・章のごほうび・ログイン */

/* ----- 生成機: 金とピンクのポーチと、クローゼット。中から育つ品がのぞく ----- */
const peek=(f,i,x,y,s,a=0)=>`<g transform="rotate(${a} ${x+s/2} ${y+s/2})"><svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 208 208"><image href="${pic1('i-'+f)}" x="${-i%3*208}" y="${-(i/3|0)*208}" width="624" height="624"/></svg></g>`;
const GLD='stroke="#a8620a" stroke-width="1.5" stroke-linejoin="round"';
const pouch=f=>p('M11 27Q9 14 32 12Q55 14 53 27V34H11Z','#9c2f58','stroke="#7a1f42" stroke-width="1.5"')+peek(f,2,6,2,26,-12)+peek(f,3,33,2,26,12)+peek(f,4,18,0,28)
 +p('M8 27H56Q63 46 58 55Q54 62 45 62H19Q10 62 6 55Q1 46 8 27Z','url(#cPink)','stroke="#a32a55" stroke-width="1.8"')
 +p('M14 33L26 60M26 33L42 61M40 33L54 57M50 33L38 61M38 33L22 61M24 33L10 57','none','stroke="#fff" stroke-width="1.1" opacity=".4"')+p('M10 35Q7 46 10 53','none','stroke="#fff" stroke-width="3.4" opacity=".7" stroke-linecap="round"')
 +r(5,24,54,8,'url(#cGold)',4,GLD)+p('M8 26.500H54','none','stroke="#fff" stroke-width="1.5" opacity=".8" stroke-linecap="round"')
 +c(32,42,10.5,'url(#cGold)',GLD)+c(32,42,7.6,'#fff6e6',`stroke="#d1912c" stroke-width="1"`)+peek(f,0,25.5,35.5,13)+c(28.500,27.500,3.3,'url(#cGold)',GLD)+c(35.500,27.500,3.3,'url(#cGold)',GLD);
const armoire=f=>p('M12 11Q32 -4 52 11Z','url(#cGold)',GLD)+p('M32 2L34 6L38.500 6.500L35.300 9.500L36 14L32 11.800L28 14L28.700 9.500L25.500 6.500L30 6Z','#ff7fa6','stroke="#a32a55" stroke-width="1"')+r(11,10,42,48,'#8e2b52',3,'stroke="#7a1f42" stroke-width="1.5"')+r(14,13,36,42,'#c65a82',2,NS)+r(13,14.500,38,2.600,'url(#cGold)',1.3,NS)
 +peek(f,5,10,13,24)+peek(f,6,30,13,24)+peek(f,2,13,34,20)+peek(f,3,31,34,20)
 +[[1],[0]].map(([L])=>`<g${L?'':' transform="matrix(-1 0 0 1 64 0)"'}>${p('M11 10L1 15V62L11 58Z','url(#cPink)','stroke="#a32a55" stroke-width="1.6" stroke-linejoin="round"')+p('M8.500 17L3.500 19.500V35L8.500 33.500ZM8.500 38L3.500 39.500V56.500L8.500 54.500Z','none','stroke="#ffe08a" stroke-width="1.3"')+c(9,36,1.3,'#ffd34d',NS)}</g>`).join('')+r(9,56,46,6,'url(#cGold)',3,GLD)+p('M12 58H50','none','stroke="#fff" stroke-width="1.2" opacity=".8" stroke-linecap="round"');
for(const f of FK)if(f!=='cosme')GEN[f]=(['wear','shoe','plush','hat'].includes(f)?armoire:pouch)(f);

/* ----- 道具の絵: 金のはさみ・生成機パーツ ----- */
TOOL.cut=p('M33 35L51 5Q58 9 53 18L37 41Z','url(#cGold)',GLD)+p('M31 35L13 5Q6 9 11 18L27 41Z','url(#cGold)',GLD)+p('M50 9L36 33M12 9L26 32','none','stroke="#fff" stroke-width="2.2" opacity=".85" stroke-linecap="round"')
 +c(20,50,8.800,'#0000','stroke="#a8620a" stroke-width="8"')+c(44,50,8.800,'#0000','stroke="#a8620a" stroke-width="8"')+c(20,50,8.800,'#0000','stroke="url(#cGold)" stroke-width="5.600"')+c(44,50,8.800,'#0000','stroke="url(#cGold)" stroke-width="5.600"')+c(32,37,4.200,'#ff7fa6','stroke="#a32a55" stroke-width="1.400"')+p('M56 24L57.500 28L61.500 29.500L57.500 31L56 35L54.500 31L50.500 29.500L54.500 28Z','#fff',NS);
TOOL.part=p(Array.from({length:8},(_,i)=>{const q=(a,R)=>{const t=(a-90)*Math.PI/180;return n1(32+R*Math.cos(t))+' '+n1(32+R*Math.sin(t))},a=i*45;return`${i?'L':'M'}${q(a-11,28)}L${q(a+11,28)}L${q(a+15,21)}L${q(a+30,21)}`}).join('')+'Z','url(#cGold)',GLD)+c(32,32,13,'url(#cPink)','stroke="#a32a55" stroke-width="1.600"')+p('M32 23L34.800 28.800L41 29.500L36.500 34L37.600 40.200L32 37.200L26.400 40.200L27.500 34L23 29.500L29.200 28.800Z','#fff',NS)+p('M14 22Q19 13 29 10','none','stroke="#fff" stroke-width="2.600" opacity=".8" stroke-linecap="round"');
TN.part='生成機パーツ';

/* ----- コイン・ダイヤ・元気・星・育つ前のポーチ: 3Dで作って1枚に焼いた絵（shitateya-genan/3d） ----- */
const art3=i=>`<svg width="64" height="64" viewBox="0 0 208 208"><image href="${pic1('i-cur')}" x="${-i%4*208}" y="${-(i>>2)*208}" width="832" height="1040"/></svg>`;
UI.coin=I(art3(0));UI.gem=I(art3(1));UI.ene=I(art3(2));
['coin','gem','ene'].forEach((k,j)=>TOOL[k]=[0,1,2,3].map(n=>art3(4+j*4+n)));
/* 画面のボタンと道具も、同じ作り方の立体の絵にそろえる */
const ui3=i=>`<svg width="64" height="64" viewBox="0 0 208 208"><image href="${pic1('i-ui')}" x="${-i%4*208}" y="${-(i>>2)*208}" width="832" height="1248"/></svg>`,U3=i=>I(ui3(i));
const GIFT=UI.parcel;
['task','closet','spark','parcel','go'].forEach((k,i)=>UI[k]=U3(i));UI.book=U3(6);UI.snd=on=>`<span class="sp${on?'':' off'}">${U3(15)}</span>`;
Object.entries({story:5,book:6,shop:7,day:8,week:9,wheel:10,cards:11,contest:12,order:13,photo:14}).forEach(([k,i])=>EXI[k]=U3(i));
const PACK3=U3(16),NUT3=U3(17),BOX3=ui3(22).replace('width="64" height="64"',''),HEAP3=ui3(23).replace('width="64" height="64"','');
TOOL.part=ui3(18);TOOL.cut=ui3(19);TOOL.magic=ui3(20);
/* メイクポーチは、LV.1〜3 を重ねて LV.4 になると、コスメが出てくる */
const POU=[16,17,18].map(art3);TOOL.pou=POU[0];TN.pou='メイクポーチ';
const genLv=q=>q.l+(q.g==='cosme'?3:0);
const partNeed=q=>q.l-(q.p||0);
/* 生成機に重ねる。レベルの数だけ集まると強くなる */
function usePart(a,b){const G=S.cells[b];S.cells[a]=null;if(!GUP[G.l]){S.e+=20;return'partmax'}G.p=(G.p||0)+1;if(G.p>=G.l){G.l++;delete G.p;return'partup'}return'part'}

/* ----- 虹色のシャボン玉 ----- */
const BUB=`<svg class="soap" viewBox="0 0 64 64" aria-hidden="true">${c(32,32,29,'url(#cBub)','stroke="url(#cRain)" stroke-width="3.200"')+p('M10 26Q14 12 27 8','none','stroke="#fff" stroke-width="4.200" stroke-linecap="round" opacity=".95"')+c(33,8.500,2,'#fff',NS)+p('M54 40Q50 51 40 55','none','stroke="#fff" stroke-width="2.800" stroke-linecap="round" opacity=".7"')+p('M12 42Q18 54 32 56','none','stroke="#ff9fe0" stroke-width="3" stroke-linecap="round" opacity=".45"')}</svg>`;
const BUBT=60000;
function gauges(){for(const e of document.querySelectorAll('#mat [data-b]'))e.style.setProperty('--t',Math.max(0,Math.min(1,(e.dataset.b-Date.now())/BUBT)))}

/* ----- 宝箱の絵 ----- */
const CHN={wood:'木の宝箱',silver:'銀の宝箱',gold:'金の宝箱'};
const CHC={wood:['url(#cWood)','#6b3d1e','url(#cGold)','#5a2d14'],silver:['url(#cSilv)','#66788c','url(#cPink)','#3d4d63'],gold:['url(#cGold)','#a8620a','url(#cPink)','#8a3a10']};
function CHEST(k,open){const[A,L,B,D]=CHC[k],st=`stroke="${L}" stroke-width="3" stroke-linejoin="round"`,band=x=>r(x,90,15,76,B,2,st)+c(x+7.500,108,2.500,'#fff6c8',NS)+c(x+7.500,152,2.500,'#fff6c8',NS);
 const base=r(20,88,160,80,A,13,st)+p('M26 118H174M26 142H174','none',`stroke="${L}" stroke-width="2" opacity=".35"`)+p('M30 98V150','none','stroke="#fff" stroke-width="7" opacity=".45" stroke-linecap="round"')+band(42)+band(143)+r(14,84,172,17,B,7,st)+p('M22 89H176','none','stroke="#fff" stroke-width="3" opacity=".7" stroke-linecap="round"')
  +r(82,80,36,42,k==='wood'?'url(#cGold)':k==='silver'?'url(#cGold)':'url(#cPink)',8,st)+p('M100 110Q86 100 92 93Q97 89 100 95Q103 89 108 93Q114 100 100 110Z',D,NS);
 return svg('0 0 200 180',`<ellipse cx="100" cy="170" rx="88" ry="8" fill="#2b1420" opacity=".4"/>`+(open?p('M26 86L12 32Q12 10 36 8H164Q188 10 188 32L174 86Z',A,st)+p('M36 84L26 34Q27 20 42 19H158Q173 20 174 34L164 84Z',D,NS)+p('M48 82L41 9H55L62 82ZM138 82L145 9H159L152 82Z',B,st)+`<ellipse cx="100" cy="86" rx="76" ry="15" fill="#fff6b8"/><ellipse cx="100" cy="85" rx="56" ry="9" fill="#fff"/>`+base.replace(/height="42"/,'height="34"'):p('M20 90V62Q20 22 62 22H138Q180 22 180 62V90Z',A,st)+p('M42 88V30Q49 24 57 23V88ZM143 88V23Q151 24 158 30V88Z',B,st)+p('M30 70Q31 36 62 32H84','none','stroke="#fff" stroke-width="8" opacity=".6" stroke-linecap="round"')+base))}

/* ----- 中身と、開封 ----- */
const rand=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
function loot(k){const pk=S.lv>=4?[['pack',1]]:[];
 return k==='wood'?[['e',rand(15,30)],['coin',rand(15,30)],rnd([['gem',2],['gem',3],['cut',1],['part',1],...pk])]:k==='silver'?[['e',rand(40,60)],['coin',rand(40,70)],['gem',rand(3,5)],rnd([['cut',1],['magic',1],['part',1],['part',1],...pk])]:[['e',rand(90,120)],['coin',rand(100,150)],['gem',rand(8,12)],['part',1],rnd([['magic',1],['cut',2],['part',1]])]}
const lootName=([k,n])=>`${k==='pack'?'カードパック':TN[k]&&!RN[k]?TN[k]:RN[k]}<b>${k==='part'||k==='cut'||k==='magic'||k==='pack'?'×':'+'}${n}</b>`;
let chestT=[];
function openChest(k,after){const L=loot(k),K={coin:'coin',gem:'gem',e:'e'},E=$('chest'),T=(f,t)=>chestT.push(setTimeout(f,t));let st=0;
 chestT.forEach(clearTimeout);chestT=[];for(const[t,n]of L)if(K[t])owe[t]+=n;for(const q of L)giveP(q);save();
 E.className=k;E.innerHTML=`<h2>${CHN[k]}</h2><div class="stage"><div class="beam"></div><div class="beam b2"></div><div class="cbx">${CHEST(k)}</div><div id="loot"></div></div><p id="chp">タップして開けよう！</p><button class="btn green" id="cok" hidden>受け取る</button>`;E.hidden=false;jingle(392,523);
 const pop=()=>{if(st)return;st=1;chestT.forEach(clearTimeout);chestT=[];E.classList.add('open');E.querySelector('.cbx').innerHTML=CHEST(k,1);$('chp').textContent='';beep(180,.12,'square',.05);beep(1568,.5,'sine',.05,.06);fanfare();sparkle(E,k==='gold'?30:k==='silver'?22:16);
  L.forEach((q,i)=>T(()=>{const d=document.createElement('div');d.className='lc';d.style.setProperty('--r',(i-(L.length-1)/2)*3+'deg');d.innerHTML=`<i>${wpPic(q)}</i><span>${lootName(q)}</span>`;$('loot').append(d);beep(784*2**(i*2/12),.16,'triangle',.07);beep(1568*2**(i*2/12),.2,'sine',.03,.04)},calmFx()?0:420+i*240));
  T(()=>{st=2;$('cok').hidden=false;$('cok').focus({preventScroll:true})},calmFx()?0:520+L.length*240)};
 if(calmFx())pop();else{[0,1,2].forEach(i=>T(()=>{const q=E.querySelector('.cbx');q.classList.remove('shk');void q.offsetWidth;q.style.setProperty('--k',1+i*.7);q.classList.add('shk');[0,.09,.18,.27].forEach(t=>beep(110+i*30,.07,'square',.035+.012*i,t))},480+i*560));T(pop,2250)}
 E.onclick=e=>{if(!st)return pop();if(st<2||!e.target.closest('#cok'))return;st=3;const C=[...$('loot').children].map(rect);E.hidden=true;E.innerHTML='';
  L.forEach(([t,n],i)=>K[t]?reward(t,n,C[i],{n:Math.min(6,2+n/8|0),wait:i*130,owed:true}):fly(wpPic([t,n]),C[i],t==='pack'?$('shop'):screen==='work'?$('bBox'):$('bWork'),{size:42,d:760,wait:i*130}));draw();after?.()}}
/* とどいている宝箱を1つ開ける */
function openBox(k,after){const i=S.box.indexOf(k);if(i<0)return after?.();S.box.splice(i,1);openChest(k,after)}
function sparkle(e,n){if(calmFx())return;const B=e.querySelector('.stage');for(let i=0;i<n;i++){const s=document.createElement('s'),a=-Math.PI/2+(Math.random()-.5)*2.6,d=130+Math.random()*190,z=12+Math.random()*20;s.style.cssText=`width:${z}px;height:${z}px;background:${['#ffe14d','#fff','#ff9fc2','#9fe4ff'][i%4]}`;B.append(s);const x=Math.cos(a)*d,y=Math.sin(a)*d;s.animate([{transform:'translate(0,0) scale(.2)',opacity:1},{transform:`translate(${x*.8}px,${y}px) scale(1.2) rotate(160deg)`,opacity:1,offset:.45,easing:'ease-in'},{transform:`translate(${x*1.15}px,${y+150}px) scale(.3) rotate(420deg)`,opacity:0}],{duration:1100+Math.random()*700,delay:Math.random()*180,fill:'both',easing:'ease-out'}).onfinish=()=>s.remove()}}

/* ----- 報酬が上の数字へ飛ぶ。とどいた分だけ数字がふえて、チャリンと鳴る ----- */
const owe={coin:0,gem:0,e:0,xp:0};
const HUDOF={coin:['ic',()=>UI.coin],gem:['ig',()=>UI.gem],e:['ie',()=>UI.ene],xp:['lv',()=>STAR]};
function reward(k,v,from,{n=6,size=27,wait=0,owed=false}={}){if(v<=0)return;n=Math.max(1,Math.min(n,v));if(!owed)owe[k]+=v;let left=v,i=0;const[t,a]=HUDOF[k],pay=x=>{x=Math.min(x,left);if(x<=0)return;left-=x;owe[k]=Math.max(0,owe[k]-x);hud()};
 fly(a(),from,$(t),{n,size,wait,d:620,gap:75,each:()=>{i++;pay(i===n?left:Math.max(1,Math.floor(v/n)));glint($(t));chime(k,i)},end:()=>pay(left)});setTimeout(()=>pay(left),4500)}
const chime=(k,i)=>{const f={coin:1318,gem:1760,e:988,xp:1175}[k]*2**(Math.min(i,8)/12);beep(f,.1,'sine',.055);beep(f*1.5,.16,'sine',.035,.045)};
const glint=e=>{const q=e.closest('.pill')||e;q.classList.remove('lit');void q.offsetWidth;q.classList.add('lit')};
/* 窓の中だけを動かして、その場所を見せる */
const seek=(b,e)=>{if(e)b.scrollTop+=rect(e).top-rect(b).top-b.clientHeight/2+rect(e).height/2};
/* 紙吹雪 */
function confetti(n=54){if(calmFx())return;const C=['#ff7fa6','#ffd34d','#7accff','#9be85a','#c9a0ff','#fff'];for(let i=0;i<n;i++){const s=document.createElement('s');s.style.cssText=`left:${Math.random()*100}%;background:${C[i%6]};width:${7+i%3*3}px;height:${i%4?12:8}px;${i%4?'':'border-radius:50%;'}--x:${(Math.random()-.5)*150}px;--r:${400+Math.random()*700}deg;animation-duration:${1.7+Math.random()*1.3}s;animation-delay:${Math.random()*.5}s`;$('fx').append(s);setTimeout(()=>s.remove(),3600)}}
let toastT;function toast(t){const e=$('toast');e.textContent=t;e.hidden=false;e.classList.remove('in');void e.offsetWidth;e.classList.add('in');clearTimeout(toastT);toastT=setTimeout(()=>{e.hidden=true},1900)}

/* ----- レベルアップ ----- */
const boxOf=l=>l%10===0?'gold':l%5===0?'silver':'wood';
function levelUp(ups){for(const u of ups)later(()=>{fanfare();confetti();modal('LEVEL UP!',`<div class="lvb"><span style="background-image:url(${pic1('i-cur')})!important">${u.lv}</span></div><p>レベル <b>${u.lv}</b> になったよ！</p>${u.f?`<div class="row gift"><i>${I(GEN[u.f])}</i><p><em>新しい生成機！</em>${FAM[u.f].gen}<small>${FAM[u.f].name}のアイテム8種類が作れるよ。バッグにとどいたよ</small></p></div>`:''}<div class="prz"><div><i>${UI.ene}</i>元気<br>全回復</div><div><i>${UI.gem}</i>ダイヤ<br>+3</div><div><i>${CHEST(boxOf(u.lv))}</i>${CHN[boxOf(u.lv)]}</div></div><button class="btn green" id="okk">宝箱を開ける</button>`,'lvup');
 $('okk').onclick=()=>{const k=boxOf(u.lv);S.box.includes(k)?openBox(k,shut):shut()}})}

/* ----- デイリーボーナス（7日のスタンプ）と、今日のおねがい ----- */
const LOGIN=[['e',30],['coin',30],['gem',3],['cut',1],['e',60],['magic',1],['box','silver']];
const loginCan=()=>S.login.d!==today();
function wishes(){const can=loginCan(),n=S.login.n%7,on=has('day'),L=on?ensureDay().list:[];
 modal('デイリーボーナス',`<p>毎日ひらいて、スタンプを集めよう。7日目は<b>銀の宝箱</b>！</p><div class="stamps">${LOGIN.map((q,i)=>{const got=can?i<n:i<(n||7);return`<div class="${got?'got':can&&i===n?'now':''}"><em>${i+1}日目</em><i>${q[0]==='box'?CHEST('silver'):wpPic(q)}</i><b>${q[0]==='box'?'宝箱':'×'+q[1]}</b></div>`}).join('')}</div><button class="btn ${can?'green':'off'}" id="lgo">${can?'受け取る':'つぎまで <span class="until"></span>'}</button><h3 class="sec">今日のおねがい</h3>`+(on?L.map((w,i)=>`<div class="row ${w.got?'done':''}"><i class="fc">${face(w.w)}</i><p>${w.t}<small>${w.got?'ありがとう！':`${w.n} / ${w.goal}`}</small><span class="bar"><i style="width:${w.n/w.goal*100}%"></i></span></p>${w.got?'':`<button class="btn ${w.n>=w.goal?'green':'off'}" data-w="${i}"><i>${RI(w.r)}</i>${w.v}</button>`}</div>`).join(''):'<p><small>第1章をクリアすると、毎日3つのおねがいがとどくよ。</small></p>'));until();
 $('lgo').onclick=()=>{if(!loginCan())return beep(180);const q=LOGIN[S.login.n%7],at=rect($('cbody').querySelector('.now'));S.login={d:today(),n:(S.login.n+1)%7};jingle(523,659,784,1046);confetti(26);if(q[0]==='box')openChest(q[1],wishes);else{giveP(q);if(HUDOF[q[0]])reward(q[0],q[1],at);draw();wishes()}};
 $('cbody').onclick=e=>{const b=e.target.closest('[data-w]');if(!b)return;const w=L[b.dataset.w];if(w.n<w.goal)return beep(180);w.got=true;prize(w.r,w.v);reward(w.r,w.v,rect(b));jingle(659,784,988);draw();wishes()}}
/* 日づけが変わるまでの残り時間 */
function until(){const L=document.querySelectorAll('.until');if(!L.length)return;const d=new Date(),s=Math.max(0,Math.floor((new Date(d.getFullYear(),d.getMonth(),d.getDate()+1)-d)/1000)),z=n=>String(n).padStart(2,'0');for(const e of L)e.textContent=`${z(s/3600|0)}:${z((s/60|0)%60)}:${z(s%60)}`}
setInterval(()=>{until();gauges()},1000);

/* ----- 章のごほうび（物語の画面で受け取る） ----- */
const chBox=i=>i>5?'gold':'silver';
const chDone=i=>CH[i][2].filter(t=>S.done.includes(t[0])).length;
const chCan=i=>i<chapNo()&&!S.chg.includes(i);
const storyDot=()=>CH.some((_,i)=>chCan(i));
const chGift=i=>`<span class="chg ${chCan(i)?'can':S.chg.includes(i)?'got':''}"${chCan(i)?` data-gift="${i}" role="button" tabindex="0" aria-label="ごほうびを受け取る"`:''}>${CHEST(chBox(i),S.chg.includes(i))}</span>`;
const chBar=i=>{const d=chDone(i),n=CH[i][2].length;return`<div class="chb"><span class="bar"><i style="width:${d/n*100}%"></i><em>${d} / ${n}</em></span>${chGift(i)}</div>`};
