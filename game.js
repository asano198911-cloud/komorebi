const $=id=>document.getElementById(id),COLS=7,ROWS=9,KEY='komorebi-shitateya',EMAX=100,ETICK=15000;
const rnd=a=>a[Math.floor(Math.random()*a.length)];
function fresh(){const cells=Array(COLS*ROWS).fill(null).map((_,i)=>{const x=i%COLS,y=i/COLS|0,d=Math.abs(x-3)+Math.abs(y-3);
  const near=[[2,3],[3,3],[4,3],[1,4],[2,4],[3,4],[4,4],[2,5],[3,5],[3,2]].some(q=>q[0]===x&&q[1]===y);
  const f=near||d<=3?'cosme':d===4?rnd(['cosme','cafe']):d===5?rnd(['cafe','sew','flower']):rnd(['cafe','flower','drink','jewel','sew']);
  return{f,l:d<=2?rnd([1,2,3]):d===3?rnd([2,2,3,3]):d===4?rnd([2,3]):rnd([3,4,4,5]),s:2}});
 /* はじめは、ポーチ2つだけが見えている。重ねるたびに、となりが見えてくる */
 const at=(x,y,q)=>cells[y*COLS+x]=q;at(1,4,{x:'pou',l:1,s:0});at(2,4,{x:'pou',l:1,s:0});at(3,4,{x:'pou',l:2,s:1});at(3,3,{x:'pou',l:3,s:2});
 at(4,4,{f:'cosme',l:2,s:2});at(2,3,{f:'cosme',l:4,s:2});at(4,3,{f:'cosme',l:3,s:2});at(3,2,{f:'cosme',l:3,s:2});at(2,5,{f:'cosme',l:3,s:2});at(3,5,{f:'cosme',l:2,s:2});
 return{v:1,lv:1,xp:0,coin:0,gem:10,e:EMAX,et:Date.now(),cells,inbox:[],orders:[{w:0,need:[{f:'cosme',l:3}],coin:10,xp:4}],done:[],pick:null,own:['h0','t0','b0','s0','a0'],
  wear:{hair:'h0',top:'t0',bottom:'b0',shoes:'s0',outer:'',bag:'',acc:'a0',jewel:'',make:''},room:{wall:0,window:0,rug:0,lamp:0,table:0,plant:0,show:0,garland:0,pict:0,mirror:0,pet:0},seen:[],tut:0,snd:true,served:0,...structuredClone(EX)}}
let S;
function load(){let q=null;try{q=JSON.parse(localStorage.getItem(KEY))}catch(e){}q=q||window.claude?.hot?.data;S=q&&q.v===1?Object.assign(fresh(),q):fresh();if(q&&q.v===1){migrate(q);if(S.tut<4&&!S.cells.some(z=>z?.x==='pou'||z?.g==='cosme'))S.tut=5;grow()}}
/* 前のセーブ: 盤面を広げ、ふえた箱をとどける */
function grow(){for(let i=S.cells.length;i<COLS*ROWS;i++){const up=S.cells[i-COLS];S.cells[i]={f:rnd(['sew','cafe','flower','jewel']),l:rnd([2,3,4]),s:!up||up.s===0?1:2}}
 for(const f of FK)if(S.lv>=FAM[f].lv&&![...S.cells,...S.inbox].some(q=>q?.g===f))S.inbox.push({g:f,l:1,s:0})}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};

/* ===== ルール（画面にさわらない） ===== */
const need=()=>Math.round(12+9*S.lv+S.lv*S.lv*.8);
const val=l=>Math.round(2**(l-1)*1.3)+3, sell=l=>Math.max(1,Math.floor(2**(l-1)/3));
const around4=i=>[[i%COLS>0,i-1],[i%COLS<COLS-1,i+1],[i>=COLS,i-COLS],[i<COLS*(ROWS-1),i+COLS]].filter(q=>q[0]).map(q=>q[1]);
function tick(){const n=Math.floor((Date.now()-S.et)/ETICK);if(S.e>=EMAX||n<0){S.et=Date.now();return}if(n>0){S.e=Math.min(EMAX,S.e+n);S.et+=n*ETICK}}
const sameG=(a,b)=>a&&b&&a.g&&a.g===b.g&&a.l===b.l&&a.l<5&&!a.s&&!b.s;
const same=(a,b)=>sameG(a,b)||a&&b&&!a.g&&!b.g&&!a.b&&!b.b&&a.x===b.x&&a.f===b.f&&a.l===b.l&&a.l<(a.x?TV[a.x]||a.x==='pou'?4:0:8)&&b.s<2&&a.s===0;
function see(f,l){const k=f+l;if(S.seen.includes(k))return false;S.seen.push(k);S.claim.push(k);return true}
let freed=[];   /* いまの合成で、とけたマス */
/* 動かす: 'merge' | 'move' | null */
function drop(a,b){const A=S.cells[a],B=S.cells[b];if(a===b||!A||A.s)return null;extra_=-1;
 if(A.x&&!isTok(A)&&B&&!B.x&&!B.s&&(A.x==='part'||!B.g))return useTool(a,b);
 if(same(A,B)){S.cells[b]=A.g?{g:A.g,l:A.l+1,s:0}:A.x==='pou'&&A.l===3?{g:'cosme',l:1,s:0}:A.x?{x:A.x,l:A.l+1,s:0}:{f:A.f,l:A.l+1,s:0};S.cells[a]=null;if(A.f)bonus(b,A.l+1);freed=[];for(const n of around4(b)){const q=S.cells[n];if(q?.s===1){q.s=0;freed.push(n)}else if(q?.s===2)q.s=1}return'merge'}
 if(B&&B.s)return null;S.cells[b]=A;S.cells[a]=B;return'move'}
function spawn(i){const G=S.cells[i];if(S.e<1)return'noenergy';const free=S.cells.map((q,k)=>q?-1:k).filter(k=>k>=0);if(!free.length)return'full';
 const dist=k=>Math.hypot(k%COLS-i%COLS,(k/COLS|0)-(i/COLS|0));free.sort((a,b)=>dist(a)-dist(b));
 const k=S.e>=S.mul?S.mul:1,x=Math.random(),up=inspOn()?.14:0,[p2,p3]=GP[G.l-1],l=(x<p3+up?3:x<p3+p2+up*2.5?2:1)+Math.log2(k);if(S.e>=EMAX)S.et=Date.now();S.e-=k;S.cells[free[0]]={f:G.g,l,s:0};return free[0]}
const fams=()=>{const L=FK.filter(f=>S.cells.some(q=>q?.g===f));return L.length?L:['cosme']};
function newOrder(){const two=S.lv>=2&&S.served>3&&Math.random()<.4,used=S.orders.map(o=>o.w),lo=2+Math.floor(S.lv/6),hi=Math.min(8,3+Math.floor(S.lv/3)),nd=[];
 for(let k=0;k<(two?2:1);k++){const f=rnd(fams()),young=S.lv-FAM[f].lv<2&&f!=='cosme';let l=lo+Math.floor(Math.random()*(hi-lo+1));if(young)l=Math.min(l,3);if(two)l=Math.max(2,l-1);if(S.served<3)l=S.served<2?2:3;if(!nd.some(q=>q.f===f&&q.l===l))nd.push({f,l})}
 return{w:rnd(WHO.map((_,i)=>i).filter(i=>i<(chapNo()>4?WHO.length:8)&&!used.includes(i))),need:nd,coin:nd.reduce((a,q)=>a+val(q.l),0),xp:nd.reduce((a,q)=>a+q.l*2,0),...(S.lv>=3&&S.served>4&&Math.random()<.22?{gift:{x:'ene',l:S.lv>7?2:1}}:S.served>2?{gem:nd.length}:{})}}
const slots=()=>S.served<2?1:S.lv<3?2:S.lv<6?3:S.lv<9?4:5;
const refill=()=>{while(S.orders.length<slots())S.orders.push(newOrder())};
const find=q=>S.cells.findIndex(k=>k&&!k.s&&!k.g&&!k.b&&k.f===q.f&&k.l===q.l);
const ready=o=>o.need.every(q=>find(q)>=0);
function deliver(k){const o=S.orders[k];if(!o||!ready(o))return null;for(const q of o.need)S.cells[find(q)]=null;S.orders.splice(k,1);S.coin+=o.coin;S.gem+=o.gem||0;S.served++;if(o.gift)S.inbox.push({...o.gift,s:0});const sum=o.need.reduce((a,q)=>a+q.l,0);if(S.lv>=4&&S.served%3===0)S.packs++;if(S.lv>=6)zooSt().t+=sum;addInsp(sum);const ups=addXp(o.xp);refill();return{o,ups}}
function addXp(n){S.xp+=n;const ups=[];while(S.xp>=need()){S.xp-=need();S.lv++;S.gem+=3;S.e=Math.max(EMAX,S.e+30);S.box.push(boxOf(S.lv));const f=FK.find(f=>FAM[f].lv===S.lv);if(f)S.inbox.push({g:f,l:1,s:0});else S.inbox.push({f:rnd(fams()),l:Math.min(5,2+Math.floor(S.lv/4)),s:0});ups.push({lv:S.lv,f})}return ups}
const chapter=()=>CH.findIndex(q=>q[2].some(t=>!S.done.includes(t[0])));
function buy(id){const t=TASKS.find(t=>t[0]===id);if(S.pick||S.done.includes(id)||S.coin<t[2])return false;S.coin-=t[2];S.pick=id;return true}
function wear(id){if(id[0]==='r'){const[,s,n]=id.split('-');S.room[s]=+n}else S.wear[SLOTOF[id[0]]]=id}
function choose(id){const t=TASKS.find(t=>t[0]===S.pick);S.pick=null;S.done.push(t[0]);S.own.push(id);wear(id);return{t,ups:addXp(8+Math.round(t[2]/8))}}

/* ===== 音・光 ===== */
let ac;function beep(f,d=.09,type='triangle',v=.07,at=0){if(!S.snd)return;try{audio();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}}
const jingle=(...n)=>n.forEach((f,i)=>beep(f,.22,'triangle',.07,i*.09));
const fanfare=()=>{[[523,0],[523,.13],[523,.26],[659,.39],[784,.62],[1046,.84]].forEach(([f,t])=>{beep(f,.3,'triangle',.08,t);beep(f/2,.3,'sine',.06,t);beep(f*1.5,.22,'triangle',.025,t)});[1046,1318,1568].forEach(f=>beep(f,.9,'triangle',.045,1.02))};
function burst(e,text,n=9){const a=$('app').getBoundingClientRect(),q=e.getBoundingClientRect(),x=q.left+q.width/2-a.left,y=q.top+q.height/2-a.top;
 for(let i=0;i<n;i++){const s=document.createElement('i'),t=i/n*6.283;s.style.cssText=`left:${x}px;top:${y}px;background:${['#ffc845','#fff','#ff7d68'][i%3]};--x:${Math.cos(t)*46}px;--y:${Math.sin(t)*46}px`;$('fx').append(s);setTimeout(()=>s.remove(),600)}
 if(text){const b=document.createElement('b');b.textContent=text;b.style.cssText=`left:${Math.min(a.width-80,Math.max(80,x))}px;top:${y-24}px`;$('fx').append(b);setTimeout(()=>b.remove(),1100)}}

/* ===== 画面 ===== */
let sel=-1,screen='home',try_=null,msg='',hintAt=0,hintPair=[];
const pic=q=>q.x?tokPic(q):I(q.g?GEN[q.g]:ITEM[q.f][q.l-1]);
/* 数字を、いまの値まで動かす */
function roll(id,v){const e=$(id),a=e._v;if(a===v)return;e._v=v;if(a===undefined||calmFx()){e.textContent=v;return}const t0=performance.now(),d=v>a?520:220,n=e._n=(e._n||0)+1;const f=t=>{if(e._n!==n)return;const k=Math.min(1,Math.max(0,(t-t0)/d));e.textContent=Math.round(a+(v-a)*(1-(1-k)**3));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f);if(v>a)pulse(e.parentNode)}
function hud(){$('lv').firstChild.textContent=S.lv;$('lv').style.setProperty('--p',Math.max(0,S.xp-owe.xp)/need()*75+'%');roll('coin',Math.max(0,S.coin-owe.coin));roll('gem',Math.max(0,S.gem-owe.gem));roll('ene',Math.max(0,S.e-owe.e));
 const s=Math.max(0,Math.ceil((ETICK-(Date.now()-S.et))/1000));$('etime').textContent=S.e>=EMAX?'':`+1 ${s}秒`;$('snd').innerHTML=UI.snd(S.snd||S.bgm>0)}
let shown=0;
function home(){const w={...S.wear},m={...S.room};if(try_){if(try_[0]==='r'){const[,s,n]=try_.split('-');m[s]=+n}else w[SLOTOF[try_[0]]]=try_;if('bs'.includes(try_[0])&&try_[0]==='b'&&/^[dg]/.test(w.top))w.top=S.own.filter(i=>i[0]==='t').at(-1)}
 const turn=++shown,L=layers(w),put=()=>{if(turn===shown)$('room').innerHTML=roomArt(m,w)};L.push('mc','bg-shop');if(L.every(n=>fetchImg(n).ok))put();else Promise.all(L.map(fetchImg)).then(put);
 const n=chapter(),can=n>=0&&!S.pick&&CH[n][2].some(t=>!S.done.includes(t[0])&&S.coin>=t[2]);$('bTask').querySelector('.dot').classList.toggle('on',can);$('bWork').querySelector('.dot').classList.toggle('on',S.orders.some(ready)||S.inbox.length>0);
 $('room').dataset.z=S.pick?{h:'face',m:'face',a:'face',j:'face',t:'up',d:'up',g:'up',o:'up',k:'low',b:'low',s:'foot',r:''}[TASKS.find(t=>t[0]===S.pick)[3][0][0]]:'';$('room').classList.toggle('close',S.pick?.slice(0,4)==='make'&&!try_);zoom();$('picker').hidden=!S.pick;$('room').style.bottom=S.pick?'196px':'';$('menu').hidden=!!S.pick;$('say').hidden=!!S.pick||!$('bubble').textContent;$('ava').innerHTML=svg('99 2 98 98',doll(w));
 if(S.pick){const t=TASKS.find(t=>t[0]===S.pick);$('ptitle').innerHTML=`${t[1]}<small>3つから、好きなものを試してね</small>`;t[3].filter(id=>id[0]!=='r').flatMap(parts).forEach(fetchImg);$('popts').innerHTML=t[3].map(id=>`<button class="opt ${try_===id?'on':''}" data-id="${id}" aria-pressed="${try_===id}"><i>${thumb(id)}</i>${NAME[id]}</button>`).join('');$('pok').classList.toggle('off',!try_)}side()}
/* えらぶ場所が画面のまんなかに来るように寄る。数は roomArt の 600x844 の中の高さと倍率 */
function zoom(){const e=$('room'),q={face:[212,2.1,.56],up:[330,1.45,.5],low:[500,1.3,.5],foot:[680,1.9,.62]}[e.dataset.z];if(!q){e.style.transform='';return}const W=$('app').clientWidth,H=$('app').clientHeight-196,s=Math.max(W/600,H/844),z=Math.max(1,q[1]*Math.min(W/390,H/560)/s),y=((q[0]-422)*s+H/2)*z;e.style.transform=`translate(${W/2*(1-z)}px,${Math.min(0,Math.max(H-H*z,H*q[2]-y))}px) scale(${z})`}
let hush;function talk(t){$('bubble').textContent=t;$('say').hidden=!!S.pick;clearTimeout(hush);hush=setTimeout(()=>{$('say').hidden=true;$('bubble').textContent=''},9000)}
function matSize(){drawShelf();tray();const b=$('bench').getBoundingClientRect(),z=Math.floor(Math.min((b.width-32)/COLS,(b.height-(innerHeight<621?36:48))/ROWS));$('mat').style.width=z*COLS+10+'px';$('mat').style.gridAutoRows=z+'px'}
function board(born=-1){const want=new Set(S.orders.flatMap(o=>o.need.map(find)));
 const H=S.cells.map((q,i)=>{const k=!q?'':q.s===2?' box':q.s?' dust':'';return[`cell${k}${want.has(i)?' wanted':''}${q?.g?' gen':''}${i===sel?' sel':''}${hintPair.includes(i)?' hint':''}`,!q?'':`<div class="it${i===born?' new':''}">${q.s===2?BOX3:q.b?bubbleArt(pic(q)):pic(q)}${q.b?`<u class="tim" data-b="${q.b}"></u>`:''}${q.s===1?`<div class="heap">${HEAP3}</div>`:''}${q.g?`<span class="glv">${genLv(q)}</span><span class="bolt">${BOLT}</span>`:''}</div>${want.has(i)?'<span class="want"></span>':''}`]});
 const M=$('mat');if(M.children.length!==H.length){M.innerHTML=H.map((_,i)=>`<div data-i="${i}"></div>`).join('')}
 H.forEach(([k,h],i)=>{const e=M.children[i];if(e.className!==k)e.className=k;if(e._h!==h){e._h=h;e.innerHTML=h;e.style.zIndex=''}});gauges();drawShelf()}
let okey='';
function orders(){const k=JSON.stringify([S.orders,S.orders.map(o=>o.need.map(q=>find(q)>=0)),chips()]);if(k===okey)return;okey=k;
 const was=$('orders').scrollLeft;$('orders').innerHTML=S.orders.map((o,i)=>`<div class="ord${ready(o)?' rdy':''}"><button class="who" data-w="${i}" aria-label="${WHO[o.w][0]}">${face(o.w)}</button><span class="pay"><i>${UI.coin}</i>${o.coin}<i>${STAR}</i>${o.xp}${o.gift?`<i>${tokPic(o.gift)}</i>${TV[o.gift.x][o.gift.l-1]}`:''}${o.gem?`<i>${UI.gem}</i>${o.gem}`:''}</span>${ready(o)?`<button class="btn green" data-o="${i}">完了</button>`:''}<div class="need">${o.need.map(q=>`<span class="${find(q)>=0?'ok':''}">${pic(q)}</span>`).join('')}</div></div>`).join('')+chips();$('orders').scrollLeft=was}
const TUT=['<em>同じものを指で動かして</em>、もうひとつに重ねてみよう。','ほしいものができた！お客さんの<em>「完了」</em>をタップ。','ピンクの<em>さいほうポーチ</em>をタップすると、材料が出てくるよ。','注文にこたえて10コインためよう。うもれた灰色の品は、となりで合成すると取り出せるよ。','コインがたまった！右下の<em>緑のボタン</em>でお店にもどって、「やること」を見てみよう。'];
function info(){$('itext').className='';const q=S.cells[sel];let h='';
 if(msg)h=`<p>${msg}</p>`;
 else if(q?.x&&isTok(q))h=`<p><strong>${TN[q.x]} LV.${q.l}</strong>${q.l<4?'重ねると、もっとふえるよ':'いちばん大きくなったよ'}</p><button class="btn green" id="take">つかう<br><i>${UI[q.x]}</i>${TV[q.x][q.l-1]}</button>`;
 else if(q?.x&&q.s<2)h=`<p><strong>${TN[q.x]}${q.x==='pou'?' LV.'+q.l:''}</strong>${{pou:q.s?'同じものを上に重ねると、取り出せるよ':'LV.4まで重ねると、コスメが出てくるよ',cut:'LV.2以上のアイテムに重ねると、1つ前の2つに分かれるよ',magic:'育てたいアイテムに重ねると、1だんかい育つよ',part:'生成機に重ねてね。集まると1だんかい強くなるよ'}[q.x]}</p>`;
 else if(q?.b)h=`<p><strong>${FAM[q.f].items[q.l-1]} LV.${q.l}</strong>中身をもらえるよ<small> あと${Math.max(0,Math.ceil((q.b-Date.now())/1000))}秒</small></p><button class="btn green" id="pop">もらう<br><i>${UI.gem}</i>${popCost(q.l)}</button>`;
 else if(q&&!q.s&&q.g){const u=GUP[q.l];h=`<p><strong>${FAM[q.g].gen} LV.${genLv(q)}</strong>${`タップで${FAM[q.g].name}が出るよ`+(u?`<br><small>パーツ あと${partNeed(q)}こで強化</small>`:'<br><small>いちばん強いよ</small>')}</p>`+(u?`<button class="btn ${S.coin<u?'off':''}" id="up">強化<br><i>${UI.coin}</i>${u}</button>`:'')}
 else if(q&&q.s<2&&!q.g){h=`<p><strong>${FAM[q.f].items[q.l-1]} LV.${q.l}</strong>${q.s?'となりで合成するか、同じものを重ねてね':DESC[q.f][q.l-1]}</p>`+(q.s?'':`<button class="btn" id="sell">売却<br><i>${UI.coin}</i>${sell(q.l)}</button>`)}
 else h=`<p>${S.tut<5?TUT[S.tut]:'同じものを重ねて、お客さんの注文をそろえよう。'}</p>`;
 if(!msg&&q&&q.s<2&&(q.f||q.g||q.x==='pou'||isTok(q)))h=h.replace('</strong>','</strong><button id="why" aria-label="育つ順番">i</button>');$('itext').innerHTML=h;$('bBox').classList.toggle('none',!S.inbox.length&&!has('shelf'));$('bBox').lastElementChild.textContent=S.inbox.length||'';$('bBox').lastElementChild.hidden=!S.inbox.length}
function step(){if(S.tut===0&&S.orders[0]&&ready(S.orders[0]))S.tut=1;if(S.tut<3&&S.served>0)S.tut=3;if(S.tut===3&&S.coin>=10)S.tut=4;if(S.done.length)S.tut=5}
function draw(born){step();hud();if(screen==='home')home();else{board(born);orders();info()}save()}
function go(s,then){const f=()=>{go_(s);then?.()};s===screen?f():curtain(f)}
function go_(s){screen=s;sel=-1;msg='';hintPair=[];hintAt=Date.now();bag(false);$('home').hidden=s!=='home';$('work').hidden=s==='home';if(s==='work'){matSize()}draw()}
function modal(t,h,k=''){$('card').className=k;$('ctitle').textContent=t;$('cbody').onclick=null;$('cbody').innerHTML=h;$('veil').hidden=false;$('cbody').scrollTop=0;$('cx').focus({preventScroll:true})}
let queue=[];
function shut(){fromCt=false;$('veil').hidden=true;$('cbody').onclick=null;const f=queue.shift();if(f)f()}
const later=f=>$('veil').hidden?f():queue.push(f);

function tasks(){const n=chapter();if(n<0){modal('物語は大成功！',`<div class="big">${I(ITEM.sew[7])}</div><p>コレクションは大成功。こもれび仕立て屋は、町じゅうの人に愛されるお店になりました。</p><br><p>これからも注文にこたえて、クローゼットの服をぜんぶ集めよう！</p>`);return}
 const q=CH[n];
 modal(`第${n+1}章　${q[0]}`,cover(n)+`<p>${q[1]}</p>${chBar(n)}`+q[2].map(t=>{const ok=S.done.includes(t[0]);return`<div class="row ${ok?'done':''}"><i>${thumb(t[3][ok?Math.max(0,t[3].findIndex(i=>S.own.includes(i))):0])}</i><p>${t[1]}<small>${ok?'できた！':`3つから選べる　<span class="inl">${STAR}</span>+${8+Math.round(t[2]/8)}`}</small></p>${ok?'':`<button class="btn gold ${S.coin<t[2]?'off':''}" data-buy="${t[0]}"><i>${UI.coin}</i>${t[2]}</button>`}</div>`}).join('')+nextFeat(n));
 $('cbody').onclick=e=>{const b=e.target.closest('[data-buy]');if(!b)return;if(buy(b.dataset.buy)){jingle(659,880);try_=null;shut();draw()}else{shut();go('work',()=>{msg='コインがたりないよ。注文にこたえてためよう！';info();msg=''})}}}
let tab='hair';
function closet(k=tab){tab=k;const rm=k==='room',sk=k==='dress'?'top':k,open=id=>S.own.includes(id)||(SHOP[id]?shopOpen(id):GEMITEM[id])||TASKS.some(t=>S.done.includes(t[0])&&t[3].includes(id));
 const ids=Object.keys(NAME).filter(id=>(rm?id[0]==='r':id[0]!=='r'&&SLOTOF[id[0]]===sk&&(sk!=='top'||/^[dg]/.test(id)===(k==='dress')))&&open(id)).sort((a,b)=>S.own.includes(b)-S.own.includes(a)||!!SHOP[b]-!!SHOP[a]),neu=ids.filter(i=>SHOP[i]&&!S.own.includes(i)&&!S.news.includes(i)),none=['make','outer','bag','acc','jewel'].includes(k),worn=id=>rm?S.room[id.split('-')[1]]===+id.split('-')[2]:S.wear[sk]===id;
 const total=Object.keys(NAME).length,top=$('cbody').scrollTop;
 modal('クローゼット',(rm?'':`<div id="look">${svg({hair:'72 -6 156 175',make:'96 14 108 121',acc:'72 -6 156 175',jewel:'84 20 132 148'}[k]||'40 -14 220 634',doll(S.wear))}</div>`)+`<div class="tabs row1">${Object.entries({hair:SLOTS.hair,make:SLOTS.make,top:SLOTS.top,dress:'ワンピース',...SLOTS,room:'お店'}).map(([a,b])=>`<button data-t="${a}" class="${a===k?'on':''}">${b}${a!==k&&fresh_().some(i=>SLOTOF[i[0]]===(a==='dress'?'top':a)&&(a!=='top'&&a!=='dress'||/^[dg]/.test(i)===(a==='dress')))?'<b class="dot on"></b>':''}</button>`).join('')}</div><div class="grid">${none?`<button class="opt ${S.wear[k]?'':'on'}" data-id=""><i></i>なし</button>`:''}${ids.map(id=>{const own=S.own.includes(id),g=GEMITEM[id];return`<button class="opt ${worn(id)?'on':''}" data-id="${id}"><i>${thumb(id)}</i>${neu.includes(id)?'<b class="new">新作</b>':''}${NAME[id]}${own?'':`<span class="price"><i>${g?UI.gem:UI.coin}</i>${g||COSTOF(id)}</span>`}</button>`}).join('')}</div>${ids.length||none?'':'<p>物語を進めると、ここに増えていくよ。</p>'}<br><p id="cmsg">あつめたもの ${S.own.length} / ${total}${chapNo()<5?`　<small>章をクリアすると新作がとどくよ</small>`:''}</p>`);if(neu.length){S.news.push(...neu);save()}{const q=$('cbody').querySelector('.tabs'),o=q.querySelector('button.on');q.scrollLeft=o.offsetLeft-q.offsetLeft-q.clientWidth/2+o.offsetWidth/2}
 $('cbody').onclick=e=>{const t=e.target.closest('[data-t]'),o=e.target.closest('[data-id]');if(t)return closet(t.dataset.t);if(!o)return;const id=o.dataset.id;
  if(!id)S.wear[k]='';else{if(!S.own.includes(id)){const g=GEMITEM[id],p=g||COSTOF(id),cur=g?'gem':'coin';if(S[cur]<p){$('cmsg').textContent=(g?'ダイヤ':'コイン')+'がたりないよ。';beep(180);return}
   if(o.dataset.sure!=='1'){o.dataset.sure='1';o.querySelector('.price').textContent='もう一度で買う';return}S[cur]-=p;S.own.push(id);jingle(659,784,988)}
   wear(id);if(id[0]==='b'&&/^[dg]/.test(S.wear.top))S.wear.top=S.own.filter(i=>i[0]==='t').at(-1)}
  count('wear');beep(700);draw();closet(k);$('cbody').scrollTop=top||$('cbody').scrollTop}}
function book(keep){modal('アイテム図鑑',`<p><b>${S.seen.length}</b> / ${KINDS} 種類を発見</p><div class="bar"><i style="width:${S.seen.length/KINDS*100}%"></i></div>${S.claim.length?`<button class="btn green" id="gall"><i>${UI.gem}</i>まとめて受け取る（${S.claim.length}）</button>`:`<p><span class="inl">${UI.gem}</span> はじめて見つけると、ここで1つもらえるよ</p>`}`+FK.map(f=>[f,FAM[f]]).map(([f,q])=>{const n=q.items.filter((_,i)=>S.seen.includes(f+(i+1))).length,on=S.lv>=q.lv;return`<div class="tree"><h3><i class="${on?'':'no'}">${I(GEN[f])}</i><span>${q.name}<small>${on?q.gen+'から出てくる':'レベル'+q.lv+'で登場'}</small></span><b>${n} / 8</b></h3><div class="book">${q.items.map((n,i)=>{const k=f+(i+1),s=S.seen.includes(k);return`<div class="${s?'ok':'no'}"><i>${s?I(ITEM[f][i]):`${I(ITEM[f][i])}<b>？</b>`}</i>${s?`<em>${i+1}</em>`:''}${S.claim.includes(k)?`<button class="btn green" data-k="${k}">受け取る</button>`:`<span>${s?n:'？？？'}</span>`}</div>`}).join('')}</div></div>`}).join(''),'bookc');const A=$('cbody').querySelector('[data-k]');if(A&&keep===undefined)seek($('cbody'),A);else if(keep)$('cbody').scrollTop=keep;
 $('cbody').onclick=e=>{const b=e.target.closest('[data-k],#gall');if(!b)return;const L=b.id?[...S.claim]:[b.dataset.k];S.claim=S.claim.filter(k=>!L.includes(k));S.gem+=L.length;reward('gem',L.length,rect(b),{n:Math.min(8,L.length)});jingle(784,988,1318);const t=$('cbody').scrollTop;draw();book(t)}}
function levels(){modal('レベル '+S.lv,`<p>注文にこたえたり、お店を変えたりすると成長します。</p><div class="bar"><i style="width:${S.xp/need()*100}%"></i></div><p>次のレベルまで あと ${need()-S.xp}</p>`+FK.map(f=>[f,FAM[f]]).map(([f,q])=>`<div class="row ${S.lv>=q.lv?'done':''}"><i>${I(GEN[f])}</i><p>${q.gen}<small>${S.lv>=q.lv?'とどいたよ':'レベル '+q.lv+' でとどく'}</small></p></div>`).join('')+EV.map(q=>`<div class="row ${S.lv>=q[2]?'done':''}"><i>${q[0]==='zoo'?zooIcon():EXI[q[0]]}</i><p>${q[1]}<small>${S.lv>=q[2]?'あそべるよ':'レベル '+q[2]+' であそべる'}</small></p></div>`).join('')+`<div class="row"><i>${UI.ene}</i><p>元気の全回復・ダイヤ +3・宝箱<small>レベルが上がるたび、かならずもらえる</small></p></div><br><button class="btn" id="reset">はじめからやり直す</button>`);
 $('reset').onclick=e=>{if(e.target.dataset.s){S=fresh();try_=null;shut();go('home');talk('おばあちゃんのお店……ほこりだらけ。まずは作業台を見てみよう。')}else{e.target.dataset.s=1;e.target.textContent='本当に消す（もう一度おす）'}}}
function energy(){modal('ひとやすみ',`<div class="big">${UI.ene}</div><p>ポーチから材料を出すと、元気を1つ使います。<br>15秒ごとに1つ、100まで自然に回復します。</p><br><button class="btn green ${S.gem<10?'off':''}" id="ebuy"><i>${UI.gem}</i>10 で 元気 +50</button><br><br><button class="btn" id="estore">ショップを見る</button>`);$('estore').onclick=()=>store();$('ebuy').onclick=()=>{if(S.gem<10)return beep(180);S.gem-=10;S.e+=50;jingle(523,784);shut();draw()}}

/* ===== 作業台の操作 ===== */
let drag=null;
const cellAt=(x,y)=>{const e=document.elementsFromPoint(x,y).find(e=>e.classList?.contains('cell'));return e?+e.dataset.i:-1};
$('mat').onpointerdown=e=>{if(drag)return;bag(false);const i=cellAt(e.clientX,e.clientY);if(i<0)return;msg='';hintPair=[];hintAt=Date.now();const q=S.cells[i];if(!q||q.s){sel=i;if(q?.s===2)msg='となりのマスを使えるようにすると、箱が開くよ。';board();info();return}
 drag={i,x:e.clientX,y:e.clientY,id:e.pointerId,el:$('mat').children[i].firstElementChild,mv:false};$('mat').setPointerCapture(e.pointerId)};
$('mat').onpointermove=e=>{if(!drag||e.pointerId!==drag.id)return;const x=e.clientX-drag.x,y=e.clientY-drag.y;if(!drag.mv&&Math.hypot(x,y)<8)return;if(!drag.mv){drag.mv=true;drag.el.parentNode._h=null;drag.el.classList.add('drag');drag.el.parentNode.style.zIndex=5}drag.el.style.transform=`translate(${x}px,${y}px) scale(1.15)`};
$('mat').onpointercancel=()=>{drag=null;board()};
$('mat').onpointerup=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;
 if(!d.mv){const was=sel===d.i;sel=d.i;const q=S.cells[d.i];if(was&&isTok(q))return take(d.i);if(!q.g){beep(520,.05);draw();return}
  const n=spawn(d.i);if(n==='noenergy'){draw();energy();return}if(n==='full'){msg='<strong>空きスペースがありません</strong>重ねるか、売って、マスをあけよう。';beep(180);draw();msg='';toast('空きスペースがありません');return}
  count('spawn');beep(430,.08);beep(640,.1,'sine',.06,.05);const nl=S.cells[n].l,lucky=nl>1+Math.log2(S.mul),nw=see(S.cells[n].f,nl);draw(n);toss(d.i,n);if(nw)found(n);else if(lucky)burst($('mat').children[n],'ラッキー！',8);return}
 const b=cellAt(e.clientX,e.clientY);if(b<0){const h=!has('shelf')?-1:document.elementsFromPoint(e.clientX,e.clientY).includes($('bBox'))?Math.max(0,S.shelf.findIndex(z=>!z)):slotAt(e.clientX,e.clientY);if(h>=0){sel=-1;msg='';putShelf(d.i,h)?(beep(500),pulse($('bBox')),msg='バッグの棚にしまったよ。'):beep(180)}draw();msg='';return}
 freed=[];const k=drop(d.i,b);if(freed.length){const T=freed;setTimeout(()=>{beep(1500,.12,'sine',.05);beep(2100,.16,'sine',.04,.06);for(const n of T){const q=S.cells[n];if(!q)continue;const nw=q.f&&!q.s&&see(q.f,q.l);burst($('mat').children[n],nw?'新アイテム！':'ロック解除！',9)}draw()},calmFx()?0:260)}if(!k){beep(200,.07);const x=S.cells[d.i]?.x,z=S.cells[b];if(z&&b!==d.i&&x==='cut'&&z.f&&!z.s)toast('はさみは、レベル2以上のアイテムに使えるよ');if(z&&x==='part')toast('パーツは、生成機に重ねてね');draw();return}sel=b;
 if(k.startsWith('part')){const q=S.cells[b];k==='part'?jingle(784,988):fanfare();draw(b);burst($('mat').children[b],k==='part'?`パーツ あと${partNeed(q)}こ！`:k==='partup'?'パワーアップ！':'元気 +20',k==='part'?10:18);return}
 if(k==='cut'||k==='magic'){const q=S.cells[b];count('magic');const nw=see(q.f,q.l);k==='cut'?(beep(900,.05,'square',.04),beep(700,.05,'square',.04,.07),[1568,1976,2349,3136].forEach((f,i)=>beep(f,.2,'sine',.04,.14+i*.06))):jingle(784,988,1318);draw(b);if(k==='cut'){toss(b,d.i);burst($('mat').children[d.i],'',10)}nw?found(b):burst($('mat').children[b],k==='cut'?'チョキン！ 2つになった':'育った！',12);return}
 if(k==='merge'){const q=S.cells[b];count('merge');if(q.g){fanfare();draw(b);burst($('mat').children[b],`${FAM[q.g].gen} LV.${genLv(q)}！`,18);return}if(q.x){jingle(660,880);draw(b);burst($('mat').children[b]);return}if(q.l>=5)count('big');const nw=see(q.f,q.l);[0,4,7].forEach((s,j)=>beep(330*2**((q.l*2+s)/12),.16,'triangle',.07,j*.05));draw(b);if(nw)found(b);else burst($('mat').children[b]);if(extra_>=0){toss(b,extra_);burst($('mat').children[extra_],S.cells[extra_]?.b?'シャボン玉！':'おまけ！',7);extra_=-1}}else draw()};
/* 箱からマスへ、ぽんと飛ばす */
const toss=(a,b)=>toss_($('mat').children[a],b);
function toss_(el,b){if(calmFx())return;const A=el.getBoundingClientRect(),c=$('mat').children[b],B=c.getBoundingClientRect(),x=A.left-B.left,y=A.top-B.top,e=c.firstElementChild;if(!e)return;e.classList.remove('new');c.style.zIndex=3;const h=46+Math.hypot(x,y)*.16;e.animate(Array.from({length:13},(_,i)=>{const t=i/12;return{transform:`translate(${x*(1-t)}px,${y*(1-t)-h*4*t*(1-t)}px) scale(${.35+.65*Math.min(1,t*1.5)+.35*Math.sin(t*Math.PI)})`}}),{duration:430,easing:'linear'}).onfinish=()=>{c.style.zIndex=''}}
function found(i){const q=S.cells[i];fly(pic(q),rect(CELL(i)),$('bBack'),{size:34,d:900,end:()=>pulse($('bBack'))});burst($('mat').children[i],'新アイテム！'+FAM[q.f].items[q.l-1],14)}
$('orders').onclick=e=>{const o=e.target.closest('[data-o]')||e.target.closest('.ord')?.querySelector('[data-o]'),w=e.target.closest('[data-w]');
 if(o){const at=o.closest('.ord'),R=rect(at),T=S.orders[+o.dataset.o].need.map(q=>[pic(q),rect(CELL(find(q)))]),p0=S.packs,z0=S.zoo?.t||0,k=deliver(+o.dataset.o);if(!k)return;for(const[h,r]of T)fly(h,r,R,{size:46,d:380});burst(at,'+'+k.o.coin+' コイン',14);reward('coin',k.o.coin,R,{n:7,wait:260});reward('gem',k.o.gem||0,R,{n:3,wait:620});reward('xp',k.o.xp,R,{n:5,wait:820});setTimeout(()=>{if(k.o.gift)fly(tokPic(k.o.gift),R,$('bBox'),{size:34,d:800});if(S.packs>p0)fly(PACK3,R,$('bBack'),{size:40,d:900});if(S.zoo?.t>z0)fly(NUT3,R,$('bBack'),{size:30,d:900})},calmFx()?0:300);count('serve');jingle(784,1046);sel=-1;msg='';draw();if(k.ups.length)setTimeout(()=>levelUp(k.ups),calmFx()?0:1700)}
 else if(e.target.closest('[data-ev]'))openEv(e.target.closest('[data-ev]').dataset.ev);
 else if(w){const q=S.orders[+w.dataset.w];$('itext').innerHTML=`<p><strong>${WHO[q.w][0]}</strong>${q.need.map(n=>FAM[n.f].items[n.l-1]).join('と')}がほしいな</p>`+(S.served<3?'':`<button class="btn" id="skip">ほかの<br>注文に</button>`);if($('skip'))$('skip').onclick=()=>{S.orders.splice(S.orders.indexOf(q),1);refill();draw()}}};
const STAR=I(art3(3));
$('itext').onclick=e=>{const q=S.cells[sel];if(e.target.closest('#why'))return chain(q);if(e.target.closest('#take'))return take(sel);if(e.target.closest('#pop'))return pop(sel);if(e.target.closest('#sell')){S.coin+=sell(q.l);S.cells[sel]=null;sel=-1;count('sell');beep(300);draw()}
 else if(e.target.closest('#up')){const u=GUP[q.l];if(S.coin<u){msg='コインがたりないよ。注文にこたえてためよう！';info();msg='';beep(180);return}S.coin-=u;q.l++;jingle(523,659,784);const i=sel;draw(i);burst($('mat').children[i],'パワーアップ！',14)}};
/* バッグ: とどけものと、とっておき棚 */
function bag(on=$('bagp').hidden){const P=$('bagp');P.hidden=!on;if(!on)return;drawShelf();$('inb').innerHTML=S.inbox.length?S.inbox.slice(0,12).map((q,i)=>`<button class="slot" data-in="${i}" aria-label="取り出す">${pic(q)}</button>`).join(''):`<p>とどけものは、レベルが上がるとやってくるよ。</p>`;$('inh').textContent=`とどけもの　${S.inbox.length}`;$('shh').hidden=!has('shelf')}
function unpack(n){const i=S.cells.findIndex(q=>!q);if(i<0){toast('空きスペースがありません');beep(180);return}const q=S.inbox.splice(n,1)[0];if(!q)return;S.cells[i]=q;sel=i;msg='';const nw=!!q.f&&see(q.f,q.l);jingle(659,880);draw(i);toss_($('bBox'),i);nw?found(i):burst($('mat').children[i],q.g?FAM[q.g].gen:'');bag(S.inbox.length>0)}
$('inb').onclick=e=>{const b=e.target.closest('[data-in]');if(b)unpack(+b.dataset.in)};
$('bBox').onclick=()=>{beep(520,.05);S.inbox.length===1&&!S.shelf.some(Boolean)?unpack(0):bag()};
$('bBack').onclick=()=>go('home',()=>talk(S.coin>=10&&!S.done.length?'コインがたまった！「やること」から変身しよう。':rnd(LINES)));
$('bWork').onclick=()=>go('work');$('bTask').onclick=tasks;$('bCloset').onclick=()=>closet();$('lv').onclick=levels;$('en').onclick=energy;$('gp').onclick=()=>store();
$('snd').onclick=sound;$('cx').onclick=()=>{if(fromCt&&$('ctitle').textContent==='クローゼット'){fromCt=false;contest();return}shut()};$('veil').onclick=e=>{if(e.target===$('veil'))shut()};
$('poke').onclick=()=>{if(!S.pick){talk(rnd(LINES));beep(620)}};
$('popts').onclick=e=>{const b=e.target.closest('[data-id]');if(!b)return;try_=b.dataset.id;beep(600);home();const R=$('room').getBoundingClientRect();if(!calmFx())for(let i=0;i<4;i++)setTimeout(()=>burst({getBoundingClientRect:()=>({left:R.left+R.width*(.25+Math.random()*.5),top:R.top+R.height*(.2+Math.random()*.5),width:0,height:0})},'',7),i*90)};
$('pok').onclick=()=>{if(!try_)return beep(180);calm=Date.now()+2600;const n=chapter(),k=choose(try_);try_=null;jingle(523,659,784,1046);draw();talk(k.t[4]);burst($('poke'),NAME[S.own.at(-1)],18);confetti();
 if(chapter()!==n)later(()=>{fanfare();const m=chapter();modal(m<0?'コレクションは大成功！':`第${n+1}章 クリア！`,`<div class="big">${I(ITEM.flower[6])}</div><p>${m<0?'光の花道で、ミオのドレスがきらめきます。こもれび仕立て屋の物語は、まだまだ続きます。':`次は第${m+1}章「${CH[m][0]}」。`}</p><div class="prz"><div><i>${UI.gem}</i>ダイヤ<br>+5</div><div><i>${CHEST(chBox(n))}</i>「物語」で<br>受け取れるよ</div></div>${unlocked(m<0?CH.length:m)}<br><button class="btn green" id="okk">つづける</button>`);S.gem+=5;hud();save();$('okk').onclick=shut});levelUp(k.ups)};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('veil').hidden)shut()});
addEventListener('resize',()=>{if(screen==='work')matSize();else zoom()});
/* 5秒さわらないと、重ねられる組を教える */
function findPair(){for(let a=0;a<S.cells.length;a++)for(let b=0;b<S.cells.length;b++)if(a!==b&&same(S.cells[a],S.cells[b]))return[a,b];return[]}
setInterval(()=>{tick();hud();if(expire()&&screen==='work'&&!drag)board();else if(screen==='work'&&S.cells[sel]?.b&&$('veil').hidden)info();if(screen==='work'&&$('veil').hidden)tray();if(screen==='work'&&!drag&&!hintPair.length&&Date.now()-hintAt>5000&&$('veil').hidden){hintPair=findPair();if(!hintPair.length&&S.tut===0)hintPair=[S.cells.findIndex(q=>q?.g)];if(hintPair.length)board()}},1000);

$('pok').innerHTML=U3(21);
$('lv').firstChild.style.backgroundImage=`url(${pic1('i-cur')})`;
for(const[i,k]of[['ic','coin'],['ig','gem'],['ie','ene']])$(i).innerHTML=UI[k];
for(const[i,k]of[['bTask','task'],['bCloset','closet'],['bWork','spark'],['bBack','go'],['bBox','parcel']])$(i).querySelector('i').innerHTML=UI[k];
load();tick();refill();[...SHEETS,'bg-shop'].forEach(fetchImg);window.claude?.hot?.snapshot?.(()=>S);bootExtra();bootPlus();
talk(S.done.length?'おかえり！今日も仕立て屋を開けよう。':'おばあちゃんのお店……ほこりだらけ。まずは作業台を見てみよう。');go('home');opening();
