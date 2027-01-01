/* ===== あそびの追加 =====  幕・お助け・ストア・物語の一覧・ルーレット・7日ミッション・カード集め・もりの仲間さがし・季節
   extra.js のあと、game.js の前に読み込む */
Object.assign(EX,{mul:1,insp:{n:0,u:0},packs:0,cards:{},cstar:0,setd:[],week:null,daily:null,spins:0,zoo:null,sea:'auto',name:'ミオ',evs:[]});
const calmFx=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=t=>String(t).replace(/[&<>"'`]/g,c=>'&#'+c.charCodeAt(0)+';');

/* ----- 場面がかわるときの幕 ----- */
let booted=false,closing=false;
const arrow='<b>▸</b>';
const TIPS=[()=>[I(ITEM.sew[0])+arrow+I(ITEM.sew[1])+arrow+I(ITEM.sew[2])+arrow+I(ITEM.sew[3]),'同じものを重ねると、つぎのものに育つよ'],()=>[I(TOOL.cut)+arrow+I(ITEM.flower[3])+I(ITEM.flower[3]),'はさみは、アイテムを1つ前の2つに分けるよ'],()=>[I(TOOL.magic)+arrow+I(ITEM.cafe[5]),'まほうの糸は、アイテムを1だんかい育てるよ'],()=>[bubbleArt(I(ITEM.jewel[3])),'シャボン玉の中身は、ジュエルでもらえるよ'],()=>[face(0)+arrow+UI.coin+arrow+UI.task,'注文でコインをためて、お店とミオを変えよう'],()=>[I(TOOL.ene[0])+I(TOOL.ene[0])+arrow+I(TOOL.ene[1]),'元気のかけらは、重ねてから使うとおとく']];
function curtain(f){if(calmFx()||!booted)return f();if(closing)return;closing=true;const c=$('curtain'),[a,t]=rnd(TIPS)();$('ctip').innerHTML=`<div>${a}</div><p>${t}</p>`;c.hidden=false;c.className='';void c.offsetWidth;c.className='down';beep(300,.16,'sine',.05);setTimeout(()=>{f();setTimeout(()=>{c.className='up';closing=false;setTimeout(()=>{if(!closing)c.hidden=true},380)},520)},360)}
function opening(){booted=true;const c=$('curtain');if(calmFx()){c.hidden=true;return}const t0=Date.now();Promise.race([Promise.all(layers(S.wear).map(fetchImg)),new Promise(r=>setTimeout(r,3500))]).then(()=>setTimeout(()=>{c.className='up';setTimeout(()=>{if(!closing)c.hidden=true},380)},Math.max(0,900-(Date.now()-t0))))}

/* ----- とんでいく演出 ----- */
const rect=e=>e?.getBoundingClientRect?e.getBoundingClientRect():e;
function fly(h,a,b,{n=1,size=34,d=560,end}={}){if(calmFx()){end?.();return}a=rect(a);b=rect(b);if(!a||!b)return;const o=$('app').getBoundingClientRect(),x=a.left+a.width/2-o.left,y=a.top+a.height/2-o.top,X=b.left+b.width/2-o.left,Y=b.top+b.height/2-o.top;
 for(let i=0;i<n;i++){const s=document.createElement('u'),jx=n>1?(Math.random()-.5)*90:0,jy=n>1?(Math.random()-.5)*50:0;s.innerHTML=h;s.style.cssText=`left:${x-size/2}px;top:${y-size/2}px;width:${size}px;height:${size}px`;$('fx').append(s);
  const q=s.animate([{transform:'scale(.4)',opacity:.6},{transform:`translate(${jx}px,${jy-16}px) scale(1.15)`,opacity:1,offset:.3,easing:'cubic-bezier(.5,0,.8,.5)'},{transform:`translate(${X-x}px,${Y-y}px) scale(.7)`,opacity:1}],{duration:d+i*45,fill:'forwards'});q.onfinish=()=>{s.remove();if(i===n-1)end?.()}}}
const pulse=e=>calmFx()||e.animate([{transform:'scale(1)'},{transform:'scale(1.25)'},{transform:'scale(1)'}],{duration:260});

/* ----- お助けのアイテム ----- */
const TOOL={
 cut:p('M32 34L50 6Q56 10 52 18L36 40Z','#dfe8ee')+p('M32 34L14 6Q8 10 12 18L28 40Z','#f5fafc')+c(21,49,9,'#0000','stroke="#2fae8f" stroke-width="6.5"')+c(43,49,9,'#0000','stroke="#8a63c4" stroke-width="6.5"')+c(32,36,3,'#ffd34d'),
 magic:r(19,20,26,28,'#b58be0',4)+p('M19 27L45 24M19 34L45 31M19 41L45 38','none',W(2.4,'#fff0a8'))+r(14,11,36,10,'#ffc845',4)+r(14,46,36,10,'#ffc845',4)+p('M45 40Q60 40 54 20','none',W(3,'#fff0a8'))+p('M54 6L56.500 12L63 14L56.500 16.500L54 23L51.500 16.500L45 14L51.500 12Z','#fff7c8'),
 ene:[1,2,3,4].map(n=>n<4?[[32,32],[20,38],[44,38]].slice(0,n).map(([x,y])=>{const k=n===1?1:.72;return`<g transform="translate(${x-32*k} ${y-32*k}) scale(${k})">${p('M38 5L12 36H28L22 59L52 26H36Z','#35c3ea','stroke="#176fa8" stroke-width="2.6"')+p('M35 13L21 31','none',W(3,'#d5f6ff'))}</g>`}).join(''):r(16,10,32,48,'#5fc9ec',7)+r(20,5,24,8,'#eef8fc',3)+p('M35 18L22 36H31L28 50L43 31H34Z','#fff3a8')),
 coin:[1,2,3,4].map(n=>n<4?[[32,34],[20,40],[44,40]].slice(0,n).map(([x,y])=>{const R=n===1?20:15;return c(x,y,R,'#ffb92e')+c(x,y,R*.7,'#ffd75e',W(1.6,'#d18d14'))+c(x-R*.2,y,2,'#a8640c',NS)+c(x+R*.2,y,2,'#a8640c',NS)}).join(''):p('M22 18Q8 34 12 48Q18 58 32 58Q46 58 52 48Q56 34 42 18Z','#c98a55')+p('M20 10H44L40 20H24Z','#e0a872')+r(21,16,22,6,'#e2513f',3)+c(32,40,10,'#ffc845')+c(29,40,1.8,'#a8640c',NS)+c(35,40,1.8,'#a8640c',NS)),
 gem:[1,2,3,4].map(n=>n<4?[[32,34],[20,40],[44,40]].slice(0,n).map(([x,y])=>gem(x,y,n===1?21:14,'#ff5f8f')).join(''):r(8,26,48,30,'#b58be0',6)+p('M8 32Q8 12 20 12H44Q56 12 56 32Z','#c9a3ee')+gem(24,24,9,'#ff5f8f')+gem(40,24,9,'#ff5f8f')+r(27,32,10,11,'#ffd34d',3))};
const TV={ene:[3,8,20,50],coin:[2,6,15,40],gem:[1,3,7,16]},TN={ene:'元気のかけら',coin:'コイン',gem:'ジュエル',cut:'はさみ',magic:'まほうの糸'};
const bubbleArt=h=>`<span class="bub">${h}</span>`;
const isTok=q=>q?.x&&TV[q.x];
const tokPic=q=>I(isTok(q)?TOOL[q.x][q.l-1]:TOOL[q.x]);
const popCost=l=>Math.ceil(l*l/8);
const freeNear=i=>{const d=k=>Math.hypot(k%COLS-i%COLS,(k/COLS|0)-(i/COLS|0));return S.cells.map((q,k)=>q?-1:k).filter(k=>k>=0).sort((a,b)=>d(a)-d(b))[0]??-1};
let extra_=-1;
/* 重ねたときのおまけ: 元気のかけら・シャボン玉 */
function bonus(i,l){extra_=-1;if(S.lv<3)return;const f=freeNear(i);if(f<0)return;const x=Math.random();
 if(l>=4&&x<.10&&S.cells.filter(q=>q?.b).length<2&&S.cells.filter(q=>!q).length>3)S.cells[extra_=f]={f:S.cells[i].f,l,s:0,b:Date.now()+60000};else if(l>=3&&x<.24)S.cells[extra_=f]={x:x<.21?'ene':'coin',l:1,s:0}}
/* はさみ・まほうの糸 */
function useTool(a,b){const A=S.cells[a],B=S.cells[b];if(!B||B.s||!B.f||B.b)return null;if(A.x==='cut'){if(B.l<2)return null;S.cells[b]={f:B.f,l:B.l-1,s:0};S.cells[a]={f:B.f,l:B.l-1,s:0};return'cut'}if(B.l>6)return null;S.cells[b]={f:B.f,l:B.l+1,s:0};S.cells[a]=null;return'magic'}
function expire(){let n=0;S.cells.forEach((q,i)=>{if(q?.b&&q.b<Date.now()){S.cells[i]={x:'coin',l:1,s:0};n++}});return n}
function take(i){const q=S.cells[i],v=TV[q.x][q.l-1],at=rect(CELL(i));prize(q.x==='ene'?'e':q.x,v);S.cells[i]=null;sel=-1;msg='';fly(tokPic({x:q.x,l:1}),at,$({ene:'ie',coin:'ic',gem:'ig'}[q.x]),{n:Math.min(6,2+q.l),size:28});jingle(784,1046);burst($('mat').children[i],`${TN[q.x]} +${v}`,8);draw()}
function pop(i){const q=S.cells[i],c=popCost(q.l);if(S.gem<c){msg='ジュエルがたりないよ。';beep(180);info();msg='';return}S.gem-=c;delete q.b;jingle(988,1318);draw(i);burst($('mat').children[i],'ゲット！',14)}
/* 持っているマス数が足りないときは、とどけものへ */
function give(q){const i=S.cells.findIndex(z=>!z);if(i<0||screen!=='work')S.inbox.push(q);else S.cells[i]=q}

/* ----- まとめ出しと、ひらめき ----- */
const inspOn=()=>S.insp.u>Date.now();
const mulMax=()=>S.lv>=10?4:S.lv>=5?2:1;
function nextMul(){S.mul=S.mul>=mulMax()?1:S.mul*2;beep(500+S.mul*90);msg=S.mul>1?`まとめ出し ×${S.mul}。元気を${S.mul}つ使って、${S.mul===2?1:2}だんかい育ったものが出るよ。`:'まとめ出しをやめたよ。';tray();info();save()}
function addInsp(n){if(S.lv<3||inspOn())return;S.insp.n+=n;if(S.insp.n>=60){S.insp={n:0,u:Date.now()+180000};later(()=>{jingle(523,659,784,1046,1318);modal('ひらめきタイム！',`<div class="big glow">${I(TOOL.magic)}</div><p>これから3分間、箱から<br><b>育ったものが出やすく</b>なります。</p><br><button class="btn green" id="okk">はじめる</button>`);S.insp.u=Date.now()+180000;$('okk').onclick=shut})}}
function tray(){const on=S.lv>=3,m=$('mul'),g=$('insp');m.hidden=mulMax()<2;m.innerHTML=`<small>まとめ</small>×${S.mul}`;m.classList.toggle('on',S.mul>1);g.hidden=!on;if(on){const u=Math.max(0,Math.ceil((S.insp.u-Date.now())/1000));g.classList.toggle('on',u>0);g.style.setProperty('--p',(u?u/180:S.insp.n/60)*100+'%');g.innerHTML=`<i>${I(TOOL.magic)}</i><small>${u?`${u/60|0}:${String(u%60).padStart(2,'0')}`:'ひらめき'}</small>`}$('tray').hidden=!on&&!has('shelf')}

/* ----- 育つ順番 ----- */
function chain(q){const F=q.f||q.g;if(!F&&!isTok(q))return;const L=F?ITEM[F].map((a,i)=>[I(a),FAM[F].items[i],S.seen.includes(F+(i+1)),q.l===i+1&&!q.g]):TOOL[q.x].map((a,i)=>[I(a),'+'+TV[q.x][i],true,q.l===i+1]);
 modal(F?FAM[F].name+'の育ちかた':TN[q.x],`${F?`<div class="row"><i>${I(GEN[F])}</i><p>${FAM[F].gen}<small>タップすると、ここから出てくるよ</small></p></div>`:''}<div class="chain">${L.map(([a,n,s,on])=>`<div class="${s?'':'no'} ${on?'on':''}"><i>${a}</i>${s?n:'？'}</div>`).join('')}</div>`)}

/* ----- ストア（お金はかからない） ----- */
function daily(){const d=today();if(S.daily?.d!==d)S.daily={d,ene:0,gem:0,spin:0};return S.daily}
const STORE=[['毎日のプレゼント',[['dgem','gem',2,0,()=>UI.gem],['dene','e',25,0,()=>I(TOOL.ene[1])]]],['元気',[['e1','e',50,10,()=>UI.ene],['e2','e',130,24,()=>I(TOOL.ene[2])],['e3','e',300,50,()=>I(TOOL.ene[3])]]],['お助け道具',[['t1','cut',1,6,()=>I(TOOL.cut)],['t2','magic',1,12,()=>I(TOOL.magic)],['t3','pack',1,10,()=>PACK]]],['コイン',[['c1','coin',60,6,()=>I(TOOL.coin[1])],['c2','coin',200,18,()=>I(TOOL.coin[2])],['c3','coin',500,40,()=>I(TOOL.coin[3])]]]];
function store(note=''){const d=daily(),top=$('card').classList.contains('store')?$('cbody').scrollTop:0;modal('ストア',STORE.map(([t,L])=>`<div class="shelfb"><h3>${t}</h3><div>${L.map(([id,k,n,cost,a])=>{const got=id==='dgem'?d.gem:id==='dene'?d.ene:0,lk=k==='pack'&&S.lv<4;return`<button data-s="${id}" class="${got||lk?'got':''}"><i>${a()}</i><b>${k==='cut'||k==='magic'?TN[k]:k==='pack'?'カードパック':'+'+n}</b><span class="btn ${got||lk?'off':'green'}">${lk?'Lv.4から':cost?`<i>${UI.gem}</i>${cost}`:got?'また明日':'もらう'}</span></button>`}).join('')}</div></div>`).join('')+`<p class="note">${note||'お金はかかりません。ジュエルは、あそんでいるとたまるよ。'}</p>`,'store');$('cbody').scrollTop=top;
 $('cbody').onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;const q=STORE.flatMap(z=>z[1]).find(z=>z[0]===b.dataset.s),[id,k,n,cost]=q;if(b.classList.contains('got'))return beep(180);if(S.gem<cost){beep(180);return store('ジュエルがたりないよ。図鑑やおねがいで集めよう。')}
  if(cost&&b.dataset.ok!=='1'){for(const z of $('cbody').querySelectorAll('[data-ok]'))delete z.dataset.ok;b.dataset.ok='1';b.querySelector('.btn').textContent='買う？';beep(560);return}
  S.gem-=cost;if(id==='dgem')d.gem=1;if(id==='dene')d.ene=1;if(k==='cut'||k==='magic')S.inbox.push({x:k,l:1,s:0});else if(k==='pack')S.packs++;else prize(k,n);const at=rect(b);jingle(659,880,1046);hud();fly(q[4](),at,k==='pack'||k==='cut'||k==='magic'?$('shop'):$({gem:'ig',e:'ie',coin:'ic'}[k]),{n:k==='pack'?1:4});save();draw();store(k==='pack'?'カードパックは「カード集め」で開けられるよ。':k==='cut'||k==='magic'?'作業台の右下の荷物にとどいたよ。':'ありがとう！')}}

/* ----- 物語の一覧（フィルム） ----- */
const sceneIds=()=>CH.flatMap((q,i)=>i===4?['a4','b4','z']:['a'+i,'b'+i]).concat('zz');
const chapOf=id=>id==='z'?4:id==='zz'?CH.length-1:+id[1];
const lastWho=id=>STORY[id].s.map(q=>q[0]).filter(q=>typeof q==='number').at(-1)??0;
function film(){const n=chapNo(),cur=chapter(),q=CH[cur],d=q?q[2].filter(t=>S.done.includes(t[0])).length:0;let ch=-1;
 $('film').innerHTML=`<h2>メインストーリー</h2><button id="fx_" aria-label="とじる">×</button><div id="reel">${sceneIds().map(id=>{const ok=S.scn.includes(id),k=chapOf(id),now=cur===k&&id[0]==='a',h=k!==ch?`<h3>第${k+1}章　${k<=n?CH[k][0]:'？？？'}</h3>`:'';ch=k;return h+`<button class="frame ${ok?'':'lock'}" data-play="${ok?id:''}"><b>${ok?STORY[id].t:'？？？'}</b><div class="cover" data-bg="${STORY[id].bg}"><div>${ok?backArt(STORY[id].bg):''}</div>${ok?`<i class="cm">${bust(S.wear)}</i>`:''}<i class="cy">${face(lastWho(id))}</i>${ok?'<span class="btn green">読む</span>':'<span class="pad"></span>'}</div>${now?`<span class="bar"><i style="width:${d/q[2].length*100}%"></i><em>${Math.round(d/q[2].length*100)}%</em></span>`:''}</button>`}).join('')}</div>`;$('film').hidden=false;
 $('film').querySelector('.frame.lock')?.scrollIntoView({block:'center'});
 $('film').onclick=e=>{const b=e.target.closest('.frame');if(e.target.closest('#fx_')){$('film').hidden=true;return}if(!b)return;if(!b.dataset.play)return beep(180);$('film').hidden=true;play(b.dataset.play,film)}}

/* ----- 物語の自動送りと、読み返し ----- */
let auto_=false,autoT;
function taleBar(){$('tauto').classList.toggle('on',auto_);clearTimeout(autoT);if(auto_&&tale)autoT=setTimeout(()=>{if(auto_&&tale&&$('tlog').hidden)nextLine()},1500+STORY[tale.id].s[tale.i][1].length*85)}
const who_=w=>w==='m'?'ミオ':w==='t'?'手紙':w==='-'?'':WHO[w][0];
function taleLog(){$('tlog').innerHTML='<h3>ここまでの会話</h3>'+STORY[tale.id].s.slice(0,tale.i+1).map(([w,t])=>`<p>${who_(w)?`<b>${who_(w)}</b>`:''}${t}</p>`).join('');$('tlog').hidden=false;$('tlog').scrollTop=9e9}

/* ----- お店の横に並ぶあそび ----- */
const EV=[['week','7日ミッション',2,'7日のあいだ、毎日4つのミッション。ポイントをためて、ごほうびをもらおう！'],['wheel','ルーレット',3,'1日1回、無料で回せるよ。'],['cards','カード集め',4,'注文にこたえるとパックがとどくよ。6枚そろえるとごほうび！'],['zoo','もりの仲間',6,'注文でもらえる「どんぐり」で、もりの仲間を育てよう。']];
const PACK=svg('0 0 64 64',p('M12 10H52V56H12Z','#9a7be0')+p('M12 10L16 5L20 10L24 5L28 10L32 5L36 10L40 5L44 10L48 5L52 10M12 56L16 61L20 56L24 61L28 56L32 61L36 56L40 61L44 56L48 61L52 56','#7a5bc8')+p('M16 14L26 52','none','stroke="#fff" stroke-width="5" opacity=".35"')+c(32,33,13,'#fff3d0')+p('M32 23L35 29.500L42 30.300L37 35L38.300 42L32 38.600L25.700 42L27 35L22 30.300L29 29.500Z','#ffb92e'));
const NUT=svg('0 0 64 64',p('M14 28Q14 58 32 61Q50 58 50 28Z','#d8934f')+p('M8 28Q10 10 32 10Q54 10 56 28Q32 36 8 28Z','#8a5a36')+p('M32 10V3','none',W(5,'#6b4226'))+p('M16 24Q24 18 30 26M30 24Q38 17 46 25M22 17Q32 12 42 17','none',W(1.800,'#5f3a20')));
Object.assign(EXI,{week:I(r(9,10,46,48,'#fff',6)+r(9,10,46,13,'#ff7da0',6)+c(20,10,4,'#fff')+c(44,10,4,'#fff')+p('M17 33L21 37L27 29M17 47L21 51L27 43','none',W(3.6,'#2c9a4b'))+p('M33 34H47M33 48H47','none',W(3.6,'#c9b3a0'))),
 wheel:I(c(32,34,25,'#ffc845')+Array.from({length:8},(_,i)=>{const a=i*Math.PI/4,b=a+Math.PI/4;return p(`M32 34L${n1(32+21*Math.cos(a))} ${n1(34+21*Math.sin(a))}A21 21 0 0 1 ${n1(32+21*Math.cos(b))} ${n1(34+21*Math.sin(b))}Z`,['#ff7d8c','#fff6df','#7bc7ff','#fff6df'][i%4])}).join('')+c(32,34,5,'#fff')+p('M25 3H39L32 16Z','#e2513f')),
 cards:`<svg viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(-12 32 32)">${r(8,10,30,42,'#7bc7ff',4)}</g><g transform="rotate(10 32 32)">${r(24,10,32,44,'#fff',4,'stroke="#8a63c4" stroke-width="2.6"')+p('M40 18L43.500 26L52 27L45.700 33L47.500 42L40 37.500L32.500 42L34.300 33L28 27L36.500 26Z','#ffb92e')}</g></svg>`,
 book:UI.book});
function zooIcon(){return`<svg viewBox="0 0 64 64" aria-hidden="true">${ZA[5]}</svg>`}
const evOpen=id=>S.lv>=EV.find(q=>q[0]===id)[2];
const evDot=id=>id==='wheel'?!daily().spin||S.spins>0:id==='cards'?S.packs>0:id==='zoo'?zooSt().t>0:id==='week'?weekReady():false;
function sideHtml(){const n=chapNo(),btn=(id,t,ok,why,dot)=>`<button data-f="${id}" class="${ok?'':'lock'}"><i>${id==='zoo'?zooIcon():EXI[id]}</i><span>${ok?t:why}</span>${ok&&dot?'<b class="dot on"></b>':''}</button>`;
 const F=FEAT.map((f,i)=>f&&f.id!=='shelf'?[f,i]:0).filter(Boolean),nf=F.find(([f,i])=>i>n),feat=id=>{const q=F.find(z=>z[0].id===id);return q[1]<=n||q===nf?btn(id,id==='day'?'おねがい':q[0].name,q[1]<=n,`第${q[1]+1}章で`,q[1]<=n&&dotOf(id)):''};
 const ne=EV.find(q=>S.lv<q[2]),ev=EV.filter(q=>S.lv>=q[2]||q===ne).map(q=>btn(q[0],q[1],S.lv>=q[2],`Lv.${q[2]}で`,S.lv>=q[2]&&(evDot(q[0])||!S.evs.includes(q[0])))).join('');
 return`<div>${feat('day')+ev}</div><div>${btn('book','図鑑',true)+feat('contest')+feat('order')+feat('photo')}</div>`}
function openEv(id){const q=EV.find(z=>z[0]===id);if(!evOpen(id)){beep(180);talk(`レベル${q[2]}になると「${q[1]}」であそべるよ。`);return}const f=({week:weekly,wheel,cards,zoo})[id];if(S.evs.includes(id))return f();S.evs.push(id);save();jingle(659,880);modal(q[1],`<div class="big">${id==='zoo'?zooIcon():EXI[id]}</div><p>${q[3]}</p><br><button class="btn green" id="okk">あそぶ！</button>`);$('okk').onclick=()=>{draw();f()}}
/* 注文の列のうしろに並ぶ、あそびの札 */
function chips(){const L=[];if(evOpen('cards'))L.push(['cards',PACK,S.packs]);if(evOpen('zoo'))L.push(['zoo',NUT,zooSt().t]);if(evOpen('week'))L.push(['week',EXI.week,weekReady()?'!':0]);return L.map(([id,a,n])=>`<button class="chip" data-ev="${id}" aria-label="${EV.find(q=>q[0]===id)[1]}"><i>${a}</i>${n?`<b>${n}</b>`:''}<span>行く</span></button>`).join('')}

/* ----- ルーレット ----- */
const WP=[['e',30],['coin',20],['gem',2],['coin',50],['e',60],['pack',1],['cut',1],['gem',5]],WW=[20,20,18,10,10,10,7,5];
const wpPic=([k])=>k==='e'?UI.ene:k==='gem'?UI.gem:k==='coin'?UI.coin:k==='pack'?PACK:I(TOOL[k]);
const wpName=([k,n])=>k==='pack'?'カードパック':TN[k]&&k!=='gem'&&k!=='coin'?TN[k]:`${RN[k]} +${n}`;
function giveP([k,n]){if(k==='pack')S.packs+=n;else if(k==='cut'||k==='magic')for(let i=0;i<n;i++)S.inbox.push({x:k,l:1,s:0});else prize(k,n)}
function wheel(res){const d=daily(),can=!d.spin||S.spins>0;modal('ルーレット',`<div id="wh"><div id="disc">${svg('-100 -100 200 200',WP.map((_,i)=>{const a=(i-.5)*Math.PI/4-Math.PI/2,b=a+Math.PI/4;return p(`M0 0L${n1(94*Math.cos(a))} ${n1(94*Math.sin(a))}A94 94 0 0 1 ${n1(94*Math.cos(b))} ${n1(94*Math.sin(b))}Z`,['#ff9fb0','#fff3d6','#9bd6f5','#fff3d6'][i%4])}).join('')+c(0,0,96,'none',W(7,'#e0a12c'))+c(0,0,14,'#ffc845'))}${WP.map((q,i)=>`<span style="transform:rotate(${i*45}deg) translateY(-30%)"><i>${wpPic(q)}</i><b>${q[0]==='pack'||TN[q[0]]&&!RN[q[0]]?'':q[1]}</b></span>`).join('')}</div><u></u></div><p id="wres">${res||(can?d.spin?`おまけの券が ${S.spins} 枚あるよ`:'今日の1回は無料！':'また明日、回しにきてね。')}</p><br><button class="btn ${can?'green':'off'}" id="wgo">回す</button>`,'wheel');
 $('wgo').onclick=()=>{if(!can)return beep(180);if(d.spin)S.spins--;else d.spin=1;let x=Math.random()*WW.reduce((a,b)=>a+b),i=0;while((x-=WW[i])>0)i++;count('spin');giveP(WP[i]);save();$('wgo').disabled=true;$('wgo').className='btn off';const T=calmFx()?0:3200,D=$('disc');D.style.transition=`transform ${T}ms cubic-bezier(.12,.7,.1,1)`;D.style.transform=`rotate(${1800-i*45+(Math.random()-.5)*30}deg)`;
  const me=$('wh');for(let k=0;k<T/260;k++)setTimeout(()=>me.isConnected&&beep(700,.03,'square',.02),k*k*26);setTimeout(()=>{jingle(659,784,988,1318);draw();if(me.isConnected){burst($('wh'),wpName(WP[i])+' ゲット！',16);$('wres').innerHTML=`<b>${wpName(WP[i])}</b> をもらったよ！`;if(S.spins>0){$('wgo').disabled=false;$('wgo').className='btn green';$('wgo').textContent=`もう一度（券 ${S.spins}）`;$('wgo').onclick=()=>wheel()}else $('wgo').textContent='また明日'}},T+60)}}

/* ----- 7日ミッション ----- */
const WEEK=[[['merge','アイテムを15回重ねる',15],['serve','注文に3回こたえる',3],['spawn','箱から20回出す',20],['wear','着がえる',1]],[['merge','アイテムを30回重ねる',30],['serve','注文に6回こたえる',6],['spin','ルーレットを回す',1],['sell','3つかたづける',3]],[['merge','アイテムを40回重ねる',40],['big','レベル5以上を2つ作る',2],['spawn','箱から50回出す',50],['wear','着がえる',2]],[['serve','注文に10回こたえる',10],['pack','カードパックを1つ開ける',1],['merge','アイテムを50回重ねる',50],['spin','ルーレットを回す',1]],[['big','レベル5以上を5つ作る',5],['spawn','箱から80回出す',80],['contest','コーデ大会に出る',1],['serve','注文に12回こたえる',12]],[['merge','アイテムを70回重ねる',70],['zoo','もりの仲間を10回重ねる',10],['pack','カードパックを2つ開ける',2],['sell','5つかたづける',5]],[['serve','注文に15回こたえる',15],['big','レベル5以上を8つ作る',8],['merge','アイテムを100回重ねる',100],['wear','着がえる',3]]];
const WMS=[[40,['e',40]],[90,['cut',1]],[150,['pack',2]],[210,['magic',1]],[260,['gem',15]]];
function weekSt(){const n=dayNo();if(!S.week||n-S.week.s>6||n<S.week.s)S.week={s:n,n:{},got:[],ms:0,pt:0};return S.week}
const weekDay=()=>dayNo()-weekSt().s;
const weekReady=()=>{if(S.lv<2)return false;const w=weekSt(),d=weekDay();return WMS[w.ms]&&w.pt>=WMS[w.ms][0]||WEEK.some((L,i)=>i<=d&&L.some((t,j)=>!w.got.includes(i+'-'+j)&&(w.n[i+'-'+j]||0)>=t[2]))};
function weekCount(k,v){if(S.lv<2)return;const w=weekSt(),d=weekDay();WEEK.forEach((L,i)=>{if(i<=d)L.forEach((t,j)=>{if(t[0]===k){const id=i+'-'+j;w.n[id]=Math.min(t[2],(w.n[id]||0)+v)}})})}
function weekly(day){const w=weekSt(),now=weekDay();day=Number.isInteger(day)?day:now;const L=WEEK[day],ok=day<=now,mx=WMS.at(-1)[0];
 modal('7日ミッション',`<p>のこり ${7-now}日　<b>${w.pt}</b> ポイント</p><div class="ms"><div class="bar"><i style="width:${Math.min(100,w.pt/mx*100)}%"></i></div>${WMS.map(([p_,q],i)=>`<button data-ms="${i}" class="${i<w.ms?'got':w.pt>=p_?'can':''}" style="left:${p_/mx*100}%"><i>${wpPic(q)}</i><b>${i<w.ms?'✓':p_}</b></button>`).join('')}</div>`+L.map((t,j)=>{const id=day+'-'+j,n=w.n[id]||0,g=w.got.includes(id),can=ok&&n>=t[2]&&!g,lk=t[0]==='zoo'&&!evOpen('zoo')||t[0]==='pack'&&!evOpen('cards')||t[0]==='spin'&&!evOpen('wheel')||t[0]==='contest'&&!has('contest');return`<div class="row ${g?'done':''}"><p>${t[1]}<small>${!ok?`${day+1}日目にひらくよ`:g?'できた！':lk?'物語とレベルを進めると、あそべるよ':`${n} / ${t[2]}`}</small><span class="bar"><i style="width:${n/t[2]*100}%"></i></span></p>${g?'<b class="yes">✓</b>':`<button class="btn ${can?'green':'off'}" data-g="${j}">+10</button>`}</div>`}).join('')+`<div class="days">${WEEK.map((_,i)=>`<button data-d="${i}" class="${i===day?'on':''} ${i>now?'lk':''}">${i+1}日目</button>`).join('')}</div>`,'week');
 $('cbody').onclick=e=>{const b=e.target.closest('[data-d]'),g=e.target.closest('[data-g]'),m=e.target.closest('[data-ms]');if(b)return weekly(+b.dataset.d);
  if(g){const id=day+'-'+g.dataset.g;if(!g.classList.contains('green'))return beep(180);w.got.push(id);w.pt+=10;jingle(659,880);burst(g,'+10',8);draw();return weekly(day)}
  if(m){const i=+m.dataset.ms,q=WMS[i];if(i!==w.ms||w.pt<q[0])return beep(180);w.ms++;giveP(q[1]);jingle(523,659,784,1046);burst(m,wpName(q[1]),14);draw();weekly(day)}}}

/* ----- カード集め ----- */
const CSET=[['仕立て屋の道具','#ff8c7a',i=>[FAM.sew.items[i+2],I(ITEM.sew[i+2])]],['おやつの時間','#f0a24a',i=>[FAM.cafe.items[i+2],I(ITEM.cafe[i+2])]],['花だより','#5bb56a',i=>[FAM.flower.items[i+2],I(ITEM.flower[i+2])]],['宝石箱','#8a6ad0',i=>[FAM.jewel.items[i+2],I(ITEM.jewel[i+2])]],['町の人たち','#3a92d8',i=>{const k=[0,2,1,6,4,8][i];return[WHO[k][0],face(k)]}],['ミオのおしゃれ','#e2609a',i=>[['おさんぽ','カフェの日','配達の日','花がらの日','夜会','ショーの日'][i],cardDoll(i)]]];
const LOOK=[{hair:'h3',top:'t2',bottom:'b1',shoes:'s1',bag:'k2'},{hair:'h2',top:'t8',bottom:'b9',shoes:'s2',make:'m3'},{hair:'h1',top:'t7',bottom:'b8',shoes:'s8',acc:'a5'},{hair:'h8',top:'d7',bottom:'b0',shoes:'s3',make:'m1'},{hair:'h4',top:'g1',bottom:'b0',shoes:'s7',acc:'a4'},{hair:'h9',top:'g9',bottom:'b0',shoes:'s7',make:'m2',jewel:'j1'}];
const cardDoll=i=>`<svg viewBox="62 -10 176 210" aria-hidden="true">${doll({outer:'',bag:'',acc:'',jewel:'',make:'',...LOOK[i]})}</svg>`;
const CR=[1,1,1,2,2,3],CW=[26,26,22,11,9,6];
const cardHtml=(s,i,n,cls='')=>{const[nm,a]=CSET[s][2](i);return`<div class="tc ${n?'':'no'} ${cls}" style="--c:${CSET[s][1]}"><i>${n?a:''}</i><b>${n?nm:'？'}</b><span>${'★'.repeat(CR[i])}</span>${n>1?`<em>×${n}</em>`:''}</div>`};
const setN=s=>[0,1,2,3,4,5].filter(i=>S.cards[s+'-'+i]).length;
function cards(s=-1){const tot=CSET.reduce((a,_,i)=>a+setN(i),0);
 if(s<0){modal('カード集め',`<p>あつめたカード ${tot} / 36</p><div class="bar"><i style="width:${tot/36*100}%"></i></div><div class="pk"><i>${PACK}</i><p>カードパック <b>${S.packs}</b><small>注文3回ごとに1つとどくよ</small></p><button class="btn ${S.packs?'green':'off'}" id="popen">開ける</button></div><div class="pk"><span class="sta">★</span><p>かぶりの星 <b>${S.cstar}</b><small>20こでパック1つに交換</small></p><button class="btn ${S.cstar>=20?'green':'off'}" id="pstar">交換</button></div><div class="sets">${CSET.map(([n,c],i)=>{const k=setN(i);return`<button data-c="${i}" style="--c:${c}"><i>${CSET[i][2](k===6?5:2)[1]}</i><b>${n}</b><span class="bar"><i style="width:${k/6*100}%"></i></span><small>${S.setd.includes(i)?'そろった！':k+' / 6'}</small>${k===6&&!S.setd.includes(i)?'<u class="dot on"></u>':''}</button>`}).join('')}</div>`,'cards');
  $('popen').onclick=()=>S.packs?openPack():beep(180);$('pstar').onclick=()=>{if(S.cstar<20)return beep(180);S.cstar-=20;S.packs++;jingle(659,880);save();cards()};$('cbody').onclick=e=>{const b=e.target.closest('[data-c]');if(b)cards(+b.dataset.c)};return}
 const full=setN(s)===6,got=S.setd.includes(s);modal(CSET[s][0],`<div class="tcs">${[0,1,2,3,4,5].map(i=>cardHtml(s,i,S.cards[s+'-'+i]||0)).join('')}</div><p>${got?'ごほうびは、もらったよ！':'6枚そろえると　ジュエル +10　コイン +80'}</p><div class="two"><button class="btn" id="cbk">もどる</button>${got?'':`<button class="btn ${full?'green':'off'}" id="cget">ごほうび</button>`}</div>`,'cards');
 $('cbk').onclick=()=>cards();if(!got)$('cget').onclick=()=>{if(!full)return beep(180);S.setd.push(s);S.gem+=10;S.coin+=80;jingle(523,659,784,1046,1318);const all=S.setd.length===6;if(all)S.gem+=50;draw();burst($('card'),all?'ぜんぶそろった！ ジュエル +60':'コンプリート！',20);cards(s)}}
function pull(){let x=Math.random()*100,i=0;while((x-=CW[i])>0&&i<5)i++;const s=Math.floor(Math.random()*6),id=s+'-'+i,old=S.cards[id]||0;S.cards[id]=old+1;if(old)S.cstar+=CR[i]*2;return[s,i,old]}
function openPack(){if(!S.packs)return;S.packs--;const L=[pull(),pull(),pull()];count('pack');save();modal('カードパック',`<button id="foil" aria-label="開ける">${PACK}</button><p>タップして開けよう！</p>`,'cards dark');
 $('foil').onclick=()=>{$('foil').disabled=true;$('foil').classList.add('rip');beep(240,.2,'sawtooth',.03);setTimeout(()=>{jingle(659,784,988,1318);modal('カードパック',`<div class="tcs three">${L.map(([s,i,o],k)=>`<div class="flip" style="--d:${k*.18}s">${cardHtml(s,i,1,CR[i]===3?'rare':'')}<small>${o?`★ +${CR[i]*2}`:'<b>NEW</b>'}</small></div>`).join('')}</div><div class="two"><button class="btn" id="cbk">カードを見る</button>${S.packs?`<button class="btn green" id="more">もう1つ（${S.packs}）</button>`:''}</div>`,'cards dark');burst($('card'),'',16);$('cbk').onclick=()=>{draw();cards()};if($('more'))$('more').onclick=openPack},calmFx()?0:520)}}

/* ----- もりの仲間さがし: 小さな合成ボード ----- */
const eye2=(x,y,d,s=3)=>[-d,d].map(k=>el(x+k,y,s*.85,s,'#3a2230',NS)+c(x+k-s*.3,y-s*.4,s*.32,'#fff',NS)).join('');
const ck2=(x,y,d)=>[-d,d].map(k=>el(x+k,y,3.400,2.200,'#ff8fa0','stroke="none" opacity=".6"')).join('');
const ZN=['ふしぎなたまご','ひよこ','はりねずみ','りす','うさぎ','こぎつね','ふくろう','くまのおやかた'];
const ZA=[el(32,35,19,24,'#fff3d6')+c(25,28,4,'#ffc9a0',NS)+c(40,38,5,'#a8dcc4',NS)+c(28,47,3.600,'#f3b6c8',NS)+c(38,20,2.800,'#a8dcc4',NS),
 el(32,40,21,18,'#ffd84d')+c(32,26,15,'#ffe26e')+p('M30 11Q28 5 33 4M33 11Q36 6 39 8','none',W(2.600,'#e0a12c'))+eye2(32,25,6)+p('M28 30H36L32 36Z','#f0862c')+ck2(32,31,11)+p('M13 38Q6 44 14 50M51 38Q58 44 50 50','none',W(4,'#f2bd2e')),
 p('M6 48Q4 20 30 14Q56 12 58 48Z','#8a6248')+Array.from({length:9},(_,i)=>p(`M${14+i*4.600} ${26-Math.sin(i/8*3.140)*9}L${12+i*4.800} ${15-Math.sin(i/8*3.140)*9}L${18+i*4.600} ${24-Math.sin(i/8*3.140)*9}Z`,'#6b4a36')).join('')+el(32,43,22,15,'#f6dcc0')+eye2(32,40,8)+c(32,46,3.400,'#3a2230')+ck2(32,47,13)+el(22,58,6,3.600,'#e8bd98')+el(42,58,6,3.600,'#e8bd98'),
 p('M44 54Q66 46 58 20Q52 6 42 16Q52 24 44 38Z','#c9783c')+p('M14 58Q12 36 30 36Q46 36 46 58Z','#e29550')+el(30,52,9,8,'#fff0d6',NS)+p('M14 20L14 6L24 14ZM44 20L44 6L34 14Z','#e29550')+el(29,26,18,15,'#e29550')+el(29,32,9,7,'#fff0d6',NS)+eye2(29,24,7)+c(29,30,2.400,'#5a2f2a')+ck2(29,31,13)+p('M24 47Q30 41 36 47Q35 54 30 55Q25 54 24 47Z','#9a6240'),
 el(23,15,6,15,'#fff','transform="rotate(-8 23 15)"')+el(41,15,6,15,'#fff','transform="rotate(8 41 15)"')+el(23,16,2.800,10,'#ffc2cf',NS)+el(41,16,2.800,10,'#ffc2cf',NS)+p('M14 60Q12 42 32 42Q52 42 50 60Z','#fff')+el(32,36,19,15,'#fff')+eye2(32,34,7.500)+el(32,40,2.600,2,'#f08aa0',NS)+ck2(32,41,13)+p('M22 50Q32 55 42 50','none',W(5,'#5fb8fa')),
 p('M46 58Q64 52 60 32Q52 34 44 48Z','#f08a3c')+p('M60 32Q55 33 51 39Q57 42 60 40Z','#fff',NS)+p('M16 60Q12 42 32 42Q52 42 48 60Z','#f08a3c')+p('M10 30L9 7L26 18ZM54 30L55 7L38 18Z','#f08a3c')+p('M13 22L13 13L20 18ZM51 22L51 13L44 18Z','#5a3428',NS)+p('M8 28Q14 15 32 15Q50 15 56 28Q48 46 32 48Q16 46 8 28Z','#f08a3c')+p('M10 30Q22 30 32 44Q42 30 54 30Q46 46 32 48Q18 46 10 30Z','#fff6ea',NS)+eye2(32,30,10)+c(32,42,3,'#3a2230'),
 p('M10 34Q8 10 14 6Q22 12 32 12Q42 12 50 6Q56 10 54 34Q56 60 32 60Q8 60 10 34Z','#8f6bb0')+el(32,46,14,12,'#f0e2f6',NS)+p('M24 42L27 45L30 42M34 42L37 45L40 42M29 49L32 52L35 49','none',W(1.800,'#a98bc4'))+c(22,26,10.500,'#fff')+c(42,26,10.500,'#fff')+eye2(32,26,9.500,5)+p('M28 32H36L32 40Z','#ffb92e')+p('M10 32Q4 44 12 54M54 32Q60 44 52 54','none',W(5,'#73529a')),
 c(13,15,8,'#a8703f')+c(51,15,8,'#a8703f')+c(13,15,4,'#f0c8a0',NS)+c(51,15,4,'#f0c8a0',NS)+p('M10 61Q8 42 32 42Q56 42 54 61Z','#4f8fd0')+el(32,31,25,20,'#a8703f')+el(32,38,12,9,'#f6dcc0',NS)+eye2(32,28,10,3.400)+el(32,34,4,3,'#3a2230',NS)+p('M32 37V41M32 41Q28 44 25 42M32 41Q36 44 39 42','none',W(1.800,'#3a2230'))+p('M19 11L24 2L32 8L40 2L45 11Q32 16 19 11Z','#ffd34d')+c(32,9,2.400,'#ff6f8c',NS)];
/* #=しげみ G=もりの門 */
const ZMAP=['##G###.##...#.........###..##........'.slice(0,36),'#.G##..........#....##....##...#....','##G###..##..........#...#...........','#.G.#.#...........##..##......#...#.','##G####....#..........#....#.......#'];
const ZGOAL=[4,5,6,7,8],ZPR=[[['coin',60],['pack',1]],[['coin',100],['cut',1]],[['gem',6],['pack',2]],[['magic',1],['gem',8]],[['gem',20],['coin',300]]];
const zmap=n=>[...ZMAP[n].padEnd(36,'.')].map(k=>k==='#'?{h:1}:k==='G'?{G:1}:null);
function zooSt(){if(!S.zoo)S.zoo={st:0,t:8,c:zmap(0)};return S.zoo}
const zPic=l=>I(ZA[l-1]);
function zoo(say_){const z=zooSt(),g=ZGOAL[z.st];modal('もりの仲間さがし',`<div class="zst">${ZGOAL.map((k,i)=>`<i class="${i<z.st?'ok':i===z.st?'on':''}">${zPic(k)}</i>`).join('')}</div><p id="zmsg">${say_||`<b>${ZN[g-1]}</b>を育てて、門まで連れていこう！`}</p><div id="zm">${z.c.map((q,i)=>`<div class="zc" data-i="${i}">${!q?'':q.h?`<i class="hedge"></i>`:q.G?`<i class="gatez">${zPic(g)}</i>`:`<i class="an">${zPic(q.l)}</i>`}</div>`).join('')}</div><button class="btn ${z.t?'green':'off'}" id="zgo"><i>${NUT}</i>よぶ　<small>のこり ${z.t}</small></button>`,'zoo');
 $('zgo').onclick=()=>{if(!z.t){beep(180);$('zmsg').textContent='作業台で注文にこたえると、どんぐりがもらえるよ。';return}const f=z.c.map((q,i)=>q?-1:i).filter(i=>i>=0);if(!f.length){beep(180);$('zmsg').textContent='いっぱいだよ。同じ仲間を重ねよう！';return}z.t--;const i=rnd(f);z.c[i]={l:Math.random()<.22?2:1};beep(620);save();hud();zoo();pulse($('zm').children[i].firstElementChild)};
 let D=null;const M=$('zm'),at=(x,y)=>{const e=document.elementsFromPoint(x,y).find(e=>e.classList?.contains('zc'));return e?+e.dataset.i:-1};
 M.onpointerdown=e=>{const i=at(e.clientX,e.clientY);if(i<0||!z.c[i]?.l||D)return;D={i,x:e.clientX,y:e.clientY,el:M.children[i].firstElementChild};D.el.style.zIndex=3;M.children[i].style.zIndex=3;M.setPointerCapture(e.pointerId)};
 M.onpointermove=e=>{if(D)D.el.style.transform=`translate(${e.clientX-D.x}px,${e.clientY-D.y}px) scale(1.15)`};M.onpointercancel=()=>{D=null;zoo()};
 M.onpointerup=e=>{if(!D)return;const a=D.i,b=at(e.clientX,e.clientY),A=z.c[a],B=z.c[b];D=null;if(b<0||a===b||B?.h)return zoo();
  if(B?.G){if(A.l<g){beep(180);return zoo(`門を通れるのは <b>${ZN[g-1]}</b> だよ。`)}const P=ZPR[z.st];P.forEach(giveP);jingle(523,659,784,1046,1318);z.st=(z.st+1)%5;const keep=z.c.filter(q=>q?.l);keep.splice(keep.indexOf(A),1);z.c=zmap(z.st);for(const q of keep){const i=z.c.findIndex(v=>!v);if(i>=0)z.c[i]=q}draw();modal('門がひらいた！',`<div class="big">${zPic(g)}</div><p>${ZN[g-1]}「いっしょに行こう！」</p><div class="pz">${P.map(q=>`<span><i>${wpPic(q)}</i>${wpName(q)}</span>`).join('')}</div><br><button class="btn green" id="okk">${z.st?'つぎの森へ':'はじめの森へ'}</button>`,'zoo');$('okk').onclick=()=>zoo();burst($('card'),'',18);return}
  if(B?.l===A.l&&A.l<8){z.c[b]={l:A.l+1};z.c[a]=null;let n=0;for(const[ok,k]of[[b%6>0,b-1],[b%6<5,b+1],[b>5,b-6],[b<30,b+6]])if(ok&&z.c[k]?.h){z.c[k]=null;if(Math.random()<.4)n+=3}S.coin+=n;count('zoo');[0,4,7].forEach((s,j)=>beep(392*2**((A.l*2+s)/12),.15,'triangle',.07,j*.05));draw();zoo();burst($('zm').children[b],n?`コイン +${n}`:ZN[A.l],9);return}
  z.c[b]=A;z.c[a]=B||null;save();zoo()}}

/* ----- 季節 ----- */
const SEA={spring:'春のさくら',summer:'夏の海辺',autumn:'秋のもみじ',winter:'冬のゆき'};
const season=()=>SEA[S.sea]?S.sea:['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'][new Date().getMonth()];
const snowCap=(x,y)=>p(`M${x-5} ${y+1}L${x+17} ${y-18}L${x+39} ${y+1}Q${x+33} ${y+5} ${x+28} ${y}Q${x+22} ${y+5} ${x+17} ${y-1}Q${x+11} ${y+4} ${x+6} ${y}Q${x} ${y+5} ${x-5} ${y+1}Z`,'#fff',NS);
const crown2=(x,y,k,f)=>`<g transform="translate(${x} ${y}) scale(${k})">${p('M0 130Q6 70 0 20M2 60L-22 30M2 50L24 22','none',W(10,'#7a5038'))+[[0,-6,34],[-30,12,26],[30,8,28],[-14,-26,26],[16,-28,26]].map(([a,b,R],i)=>c(a,b,R,f[i%f.length],NS)).join('')}</g>`;
function seaArt(){const s=season();if(s==='summer')return streetArt();const A={spring:['#9fdcf5','#5cb8dc','#f0e0b4','#9fd08a',['#ffc4d6','#ffb0c8','#ffd8e4']],autumn:['#f7c98c','#4f9fc0','#e8c183','#d8a04c',['#e8743c','#f2a33c','#d8553c']],winter:['#8fb8e0','#3f86b8','#f4f8fc','#e8f0f6',['#eef4fa','#ffffff','#dfe9f3']]}[s];
 return svg('0 0 480 206',r(0,0,480,130,A[0],0,NS)+[[120,46,1],[330,32,1.2],[236,66,.7]].map(([x,y,k])=>`<g opacity=".85" transform="translate(${x} ${y}) scale(${k})">${el(0,0,34,13,'#fff',NS)+c(-12,-9,14,'#fff',NS)+c(10,-13,18,'#fff',NS)}</g>`).join('')+r(0,104,480,52,A[1],0,NS)+p('M20 118H70M120 126H190M260 116H310M210 136H250M340 130H400','none',W(2.400,'#ffffffaa'))
 +p('M480 70Q430 62 398 92Q366 96 352 122H480Z',A[3])+house(372,88,'#fff0d2','#f07a5c')+house(412,74,'#ffd3c4','#4f8fd0')+house(448,86,'#fdf6e6','#f2a33c')+(s==='winter'?snowCap(372,90)+snowCap(412,76)+snowCap(448,88)+c(420,86,3,'#ffe08a',NS):'')
 +p('M0 156Q120 132 260 148Q380 154 480 128V206H0Z',A[2],NS)+p('M0 152Q120 128 260 144Q380 150 480 124','none',W(5,'#ffffffcc'))+crown2(30,52,1,A[4])+crown2(456,46,.9,A[4])
 +(s==='winter'?c(210,148,20,'#fff')+c(210,118,14,'#fff')+eye2(210,115,5,2)+p('M210 119L222 122L210 123Z','#f0862c')+p('M198 130Q210 136 222 130','none',W(6,'#d8415f'))+p('M198 106H222M203 105V92H217V105Z','#3f6fb0',W(3,'#2a4f86')):s==='spring'?p('M170 168H260L250 150H180Z','#ff8fa8')+c(205,146,7,'#fff')+r(222,138,14,12,'#ffd76a',2):petals(214,160,6,8,6,8,'#e8743c')+petals(238,166,5,7,5,7,'#f2a33c')),'preserveAspectRatio="xMidYMax slice"')}
let seaOn='';
function dress(){const s=season();if(s===seaOn)return;seaOn=s;$('app').dataset.sea=s;$('street').innerHTML=seaArt()+(s==='summer'||calmFx()?'':`<div class="fall">${Array.from({length:12},(_,i)=>`<i style="left:${(i*37)%100}%;animation-delay:${-(i*1.7)%9}s;animation-duration:${7+i%4*1.3}s"></i>`).join('')}</div>`)}

/* ----- 設定・データのひっこし ----- */
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
const pipe=async(u,T)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(T)).arrayBuffer());
async function pack_(){const u=new TextEncoder().encode(JSON.stringify(S));return window.CompressionStream?'K1'+b64(await pipe(u,new CompressionStream('gzip'))):'K0'+b64(u)}
/* 文字に記号が混ざったデータは受けつけない（画面にそのまま出す値があるため） */
const clean=v=>typeof v==='string'?!/[<>"'`&\\]/.test(v)&&v.length<80:v&&typeof v==='object'?Object.entries(v).every(([k,x])=>clean(k)&&clean(x)):true;
async function unpack_(t){t=t.replace(/\s/g,'');const k=t.slice(0,2);if(k!=='K1'&&k!=='K0')throw 0;let u=Uint8Array.from(atob(t.slice(2)),c=>c.charCodeAt(0));if(k==='K1')u=await pipe(u,new DecompressionStream('gzip'));const q=JSON.parse(new TextDecoder().decode(u));if(q?.v!==1||!Array.isArray(q.cells)||q.cells.length!==COLS*ROWS||!q.wear||!Array.isArray(q.own)||!clean(q))throw 0;return q}
function moveData(){modal('データのひっこし',`<h3>このデータをもっていく</h3><p>コードを作って、新しいiPhoneなどで入力します。</p><button class="btn green" id="mk">コードを作る</button><textarea id="mc" readonly hidden aria-label="ひっこしコード"></textarea><br><br><h3>コードを入れる</h3><textarea id="mi" placeholder="ここにコードをはりつけ" aria-label="コードを入れる"></textarea><button class="btn" id="mg">読みこむ</button><p id="mm"><small>読みこむと、今のデータと入れかわります。</small></p>`);
 $('mk').onclick=async()=>{const t=await pack_(),m=$('mc');m.hidden=false;m.value=t;m.select();let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){}$('mm').textContent=ok?'コピーしたよ。メモなどに、はりつけておいてね。':'上のコードを長押しして、ぜんぶコピーしてね。'};
 let sure=null;$('mi').oninput=()=>{sure=null;$('mg').textContent='読みこむ'};$('mg').onclick=async()=>{if(sure){S=Object.assign(fresh(),sure);save();location.reload();return}try{sure=await unpack_($('mi').value);$('mg').textContent='入れかえる（もう一度おす）';$('mm').textContent=`レベル${Number(sure.lv)||1}・物語 ${sure.done.length} こ のデータだよ。`}catch(e){beep(180);$('mm').textContent='コードが読めなかったよ。はじめから終わりまで、ぜんぶはりつけてね。'}}}
function settings(){modal('設定',`<div class="prof"><i>${mini()}</i><p><label>お店の人の名前<input id="nm" maxlength="8" value="${esc(S.name)}"></label><small>レベル ${S.lv}　着せかえ ${S.own.length}点　注文 ${S.served}回</small></p></div><h3>音楽</h3><div class="tabs snds">${['切','小','中','大'].map((t,i)=>`<button data-m="${i}" class="${S.bgm===i?'on':''}">${t}</button>`).join('')}</div><h3>効果音</h3><div class="tabs snds">${['切','入'].map((t,i)=>`<button data-e="${i}" class="${+S.snd===i?'on':''}">${t}</button>`).join('')}</div><h3>作業台の季節</h3><div class="tabs snds sea">${Object.entries({auto:'自動',spring:'春',summer:'夏',autumn:'秋',winter:'冬'}).map(([k,t])=>`<button data-sea="${k}" class="${S.sea===k?'on':''}">${t}</button>`).join('')}</div><button class="btn" id="mv">データのひっこし</button><p><small>音が出ないときは、iPhoneの消音モードと音量を確かめてね。</small></p>`);
 $('nm').onchange=e=>{const v=e.target.value.replace(/[<>"'`&\\]/g,'').trim().slice(0,8);S.name=v||'ミオ';save()};$('mv').onclick=moveData;
 $('cbody').onclick=e=>{const b=e.target.closest('button[data-m],button[data-e],button[data-sea]');if(!b)return;if(b.dataset.m)setBgm(+b.dataset.m);else if(b.dataset.sea){S.sea=b.dataset.sea;dress();save()}else{S.snd=b.dataset.e==='1';hud();save()}beep(660);const t=$('cbody').scrollTop;settings();$('cbody').scrollTop=t}}

/* 最後のショーの舞台 */
const stageArt=()=>svg('0 0 480 700',r(0,0,480,700,'#1b1436',0,NS)+r(70,170,340,210,'#3b2a78',10)+r(84,184,312,182,'#5a3fa8',6,NS)+[[150,250,'#ff8fb8'],[240,290,'#ffd36b'],[330,246,'#7fd8f0']].map(([x,y,f])=>petals(x,y,6,20,13,18,f)+c(x,y,10,'#fff3c8')).join('')+[40,140,240,340,440].map((x,i)=>p(`M${x} 30L${x+(240-x)*.5-60} 520H${x+(240-x)*.5+60}Z`,['#ff9fd0','#fff0b0','#9fe0ff'][i%3],'stroke="none" opacity=".16"')+r(x-14,14,28,22,'#4a3f6a',5)).join('')+p('M150 430H330L430 700H50Z','#e9dcff')+p('M172 430H308L388 700H92Z','#fff7ff',NS)+Array.from({length:16},(_,i)=>c(i%2?40+(i*7)%50:440-(i*11)%50,470+i*15,15,['#3a2c66','#45357a'][i%2],NS)).join('')+Array.from({length:26},(_,i)=>p(`M${(i*83)%480} ${60+(i*59)%330}l5 3l-3 6l-5 -3Z`,['#ffd36b','#ff9fd0','#9fe0ff'][i%3],NS)).join(''),'preserveAspectRatio="xMidYMid slice"');

function bootPlus(){$('shop').innerHTML=svg('0 0 64 64',r(10,30,44,28,'#fff3d6',4)+r(17,40,12,18,'#8a5a36',2)+r(34,40,15,11,'#a8def0',2)+p('M6 30L11 13H53L58 30Z','#fff')+p('M6 30L11 13H19.500L17 30ZM27 30V13H37V30ZM47 30L44.500 13H53L58 30Z','#4aa6f0')+[11.500,22,32,42,52.500].map((x,i)=>p(`M${x-5.500} 30Q${x-5.500} 37 ${x} 37Q${x+5.500} 37 ${x+5.500} 30Z`,i%2?'#fff':'#4aa6f0')).join('')+p('M32 1L35 7.500L42 8.300L37 13L38.300 20L32 16.600L25.700 20L27 13L22 8.300L29 7.500Z','#ffc22e'));$('shop').onclick=()=>store();$('bStory').querySelector('i').innerHTML=I(r(4,20,40,36,'#4a90d8',5)+c(24,38,13,'#e8f4fc')+c(24,38,4,'#4a90d8')+[[24,29],[24,47],[15,38],[33,38]].map(a=>c(...a,3.200,'#4a90d8',NS)).join('')+r(36,8,24,46,'#fff',3)+[11,20,29,38,47].map(y=>r(38,y,3,4,'#4a90d8',0,NS)+r(55,y,3,4,'#4a90d8',0,NS)).join('')+r(43,12,10,17,'#ffc845',1)+r(43,33,10,17,'#ff8fa8',1));$('bStory').onclick=film;
 $('mul').onclick=nextMul;$('insp').onclick=()=>{msg=inspOn()?'ひらめきタイム中！育ったものが出やすいよ。':`注文にこたえると、ひらめきがたまるよ（${S.insp.n} / 60）`;info();msg=''};
 $('tauto').onclick=()=>{auto_=!auto_;taleBar()};$('tlogb').onclick=taleLog;$('tlog').onclick=()=>{$('tlog').hidden=true;taleBar()};dress()}
