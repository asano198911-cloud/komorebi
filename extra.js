/* ===== 物語・案内・章ごとの機能 =====  game.js より先に読み込む。S や draw など game.js のものは、動くときに使う */
const EX={scn:[],fg:[],skip:false,day:null,shelf:[null,null,null,null,null],ct:null,sp:0,ph:'room',bgm:2,news:[]};   /* セーブに足す項目 */
const chapNo=()=>chapter()<0?CH.length:chapter();
const has=id=>chapNo()>=FEAT.findIndex(f=>f?.id===id);
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const dayNo=()=>{const d=new Date();return Math.floor((d-d.getTimezoneOffset()*6e4)/864e5)};
/* 前の版のセーブには物語の記録がない。終わった章は見たことにする */
function migrate(q){if(q&&q.bgm===undefined&&q.snd===false)S.bgm=0;if(!q||q.scn)return;const n=chapNo();S.scn=[];for(let i=0;i<n;i++)S.scn.push('a'+i,'b'+i,...(i===4?['z']:[]));if(S.done.length)S.skip=true}

/* ----- 背景と肖像 ----- */
const backArt=k=>k==='room'?roomArt(S.room,null):bgImg((BGS[k]||BGS.street)[1]);
const bust=w=>`<svg viewBox="52 -12 196 250" overflow="visible" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${doll(w)}</svg>`;
const mini=()=>svg('99 2 98 98',doll(S.wear));
const LETTER=svg('0 0 64 48',r(2,2,60,44,'#fffaf0',5,'stroke="#c9a36a" stroke-width="2"')+p('M3 5L32 28L61 5','none','stroke="#c9a36a" stroke-width="2"')+c(32,27,8,'#d8415f'));

/* ----- 物語の画面 ----- */
let tale=null,calm=0;
function play(id,after){tale={id,i:0,after,met:null};tale.bg=null;$('tale').classList.remove('dark');$('temo').hidden=true;setScene(MOOD_[id]?.[0]?.[1]||STORY[id].bg);$('ttitle').textContent=STORY[id].t;$('tme').innerHTML='';layers(S.wear).forEach(fetchImg);Promise.all(layers(S.wear).map(fetchImg)).then(()=>{$('tme').innerHTML=bust(S.wear)});$('tyou').innerHTML='';$('tale').hidden=false;say()}
/* 場面をかえる。dark は、いまの場所のあかりが消える */
function setScene(k){const T=$('tale'),B=$('tback');if(k==='dark'){if(!tale.bg)setScene(STORY[tale.id].bg==='stage'?'stage':'atelier');T.classList.add('dark');return}T.classList.remove('dark');if(tale.bg===k)return;const first=!tale.bg;tale.bg=k;T.dataset.bg=k;B.innerHTML=backArt(k);if(!first&&!calmFx())B.animate([{opacity:0,transform:'scale(1.06)'},{opacity:1,transform:'none'}],{duration:520,easing:'ease-out'})}
/* 気持ちのマークを、話している人の頭のよこに出す */
function emo(k,w,n=0){const e=$('temo');e.hidden=true;if(!k)return;const t=tale,i=t.i,R=$(w==='m'?'tme':'tyou').querySelector('image')?.getBoundingClientRect();if(!R||!R.width){if(n<12)setTimeout(()=>tale===t&&t.i===i&&emo(k,w,n+1),90);return}
 const A=$('app').getBoundingClientRect(),me=w==='m';e.style.left=Math.max(8,Math.min(A.width-82,me?R.left-A.left+R.width*.74:R.left-A.left+R.width*.12))+'px';e.style.top=Math.max(96,R.top-A.top-26)+'px';e.className=k;e.innerHTML=EMO[k];e.hidden=false;
 ({bang:()=>{beep(880,.07,'square',.04);beep(1320,.14,'square',.04,.07)},heart:()=>jingle(784,988,1318),anger:()=>{beep(150,.2,'sawtooth',.06);beep(120,.2,'sawtooth',.05,.1)},spark:()=>jingle(1046,1318,1568,2093),sweat:()=>{beep(520,.1,'sine',.05);beep(390,.16,'sine',.05,.1)},ask:()=>{beep(520,.09);beep(780,.16,'triangle',.07,.1)},note:()=>jingle(659,784,659,988),tear:()=>{beep(440,.25,'sine',.05);beep(349,.4,'sine',.05,.2)}})[k]?.();
 if((k==='bang'||k==='anger')&&!calmFx())$(me?'tme':'tyou').animate([{translate:'0 0'},{translate:'0 -14px'},{translate:'0 0'},{translate:'0 -6px'},{translate:'0 0'}],{duration:360})}
function say(){const[w,t]=STORY[tale.id].s[tale.i],box=$('tbox'),M=MOOD_[tale.id]?.[tale.i];if(M?.[1]){if(M[1]==='dark'&&tale.i)beep(90,.5,'sawtooth',.07);setScene(M[1])}if(typeof w==='number'&&tale.met!==w){tale.met=w;$('tyou').innerHTML=face(w,1)}
 $('tale').dataset.who=w==='m'?'me':w==='t'?'letter':w==='-'?'none':'you';$('tname').textContent=w==='m'?'ミオ':w==='t'?'おばあちゃんの手紙':w==='-'?'':WHO[w][0];$('ttext').textContent=t;$('tcount').textContent=`${tale.i+1} / ${STORY[tale.id].s.length}`;box.classList.remove('pop');void box.offsetWidth;box.classList.add('pop');emo(M?.[0],w);taleBar()}
function nextLine(){if(!tale)return;beep(560,.04,'triangle',.04);if(++tale.i<STORY[tale.id].s.length)say();else endTale()}
function endTale(){const t=tale;if(!t)return;tale=null;auto_=false;clearTimeout(autoT);$('tlog').hidden=true;$('tale').hidden=true;if(!S.scn.includes(t.id))S.scn.push(t.id);save();calm=Date.now()+500;t.after?.()}
function pending(){const n=chapter();for(let i=0;i<chapNo();i++)for(const k of['a'+i,'b'+i,...(i===4?['z']:[])])if(!S.scn.includes(k))return k;if(n<0)return S.scn.includes('zz')?null:'zz';if(!S.scn.includes('a'+n))return'a'+n;const d=CH[n][2].filter(t=>S.done.includes(t[0])).length;return d>=Math.ceil(CH[n][2].length/2)&&!S.scn.includes('b'+n)?'b'+n:null}

/* ----- 案内（暗くして、さわる所だけ照らす） ----- */
let aim=null;
const HAND=svg('0 0 64 72','<path d="M24 6c4-3 9-1 10 4l3 20 16 4c6 2 8 6 7 12l-3 14c-1 6-5 9-11 9H32c-4 0-7-2-9-5L8 46c-2-4 2-8 6-7l9 5-4-30c0-4 2-7 5-8z" fill="#ffd9bd" stroke="#8a4a3a" stroke-width="2.6"/><path d="M31 71h20l6-9c-9 5-20 5-31 1z" fill="#ec5b86" stroke="#8a2c50" stroke-width="2"/>');
const CELL=i=>$('mat').children[i];
function target(){if(tale||!$('curtain').hidden||!$('film').hidden||S.pick&&screen!=='home')return null;const veil=!$('veil').hidden;
 if(!S.skip&&S.tut<5){
  if(S.pick)return veil?null:try_?{el:[$('pok')],t:'気に入ったら<em>緑のチェック</em>で決定！'}:{el:[$('popts')],t:'3つの中から、<em>好きなもの</em>をさわって試してみてね。',top:1};
  if(veil){const b=S.tut===4&&$('cbody').querySelector('[data-buy="hair"]');return b?{el:[b],t:'ためたコインで、<em>髪をととのえよう</em>！'}:null}
  if(S.tut===0){if(screen==='home')return{el:[$('bWork')],t:'まずは<em>作業台</em>を見てみよう！'};const L=S.cells.map((q,i)=>q&&!q.s&&!q.g&&q.f==='sew'&&q.l===1?i:-1).filter(i=>i>=0);return L.length>1?{el:[CELL(L[0]),CELL(L[1])],t:'同じ<em>ボタン</em>を指で運んで、もう片方に重ねてね。',drag:1}:null}
  if(screen==='home')return S.tut===4?{el:[$('bTask')],t:'コインがたまったよ。<em>やること</em>を開いてみよう！'}:S.tut<3?{el:[$('bWork')],t:'<em>作業台</em>にもどろう！'}:null;
  if(S.tut===1){const b=$('orders').querySelector('[data-o]');return b?{el:[b],t:'お客さんのほしい糸まきができた！<em>完了</em>をおしてね。'}:null}
  if(S.tut===2){const g=S.cells.findIndex(q=>q?.g);return{el:[CELL(g)],t:`<em>さいほう箱</em>をタップすると、材料が出てくるよ。あと${Math.max(1,S.e-EMAX+2)}回！`}}
  if(S.tut===4)return{el:[$('bBack')],t:'10コインたまった！<em>お店にもどって</em>みよう。'};
  return null}
 if(veil||S.pick)return null;
 const f=FEAT.find((f,i)=>f&&i<=chapNo()&&!S.fg.includes(f.id));if(!f||pending())return null;
 if(f.id==='shelf')return screen==='home'?{el:[$('bWork')],t:'新しい棚がとどいたよ。<em>作業台</em>を見てみよう！'}:{el:[$('bBox')],t:f.tip,ok:f.id};
 return screen==='home'?{el:[$('side').querySelector(`[data-f="${f.id}"]`)],t:f.tip,ok:f.id}:null}
let akey='';
function guide(){aim=target();const g=$('guide');if(!aim||aim.el.some(e=>!e||!e.isConnected)){aim=null;g.hidden=true;akey='';return}
 const A=$('app').getBoundingClientRect(),R=aim.el.map(e=>e.getBoundingClientRect()),P=6,x=Math.min(...R.map(q=>q.left))-P,y=Math.min(...R.map(q=>q.top))-P,X=Math.max(...R.map(q=>q.right))+P,Y=Math.max(...R.map(q=>q.bottom))+P;
 aim.box=[x,y,X,Y];const k=[x,y,X,Y,aim.t,A.width,A.height].join();if(k===akey)return;akey=k;g.hidden=false;
 $('hole').style.cssText=`left:${x-A.left}px;top:${y-A.top}px;width:${X-x}px;height:${Y-y}px`;
 const h=$('hand'),l=R[0],z=R.at(-1),cx=q=>q.left+q.width/2-A.left,cy=q=>q.top+q.height/2-A.top;h.className=aim.drag?'drag':'';h.style.left=Math.min(cx(aim.drag?l:z)-14,A.width-58)+'px';h.style.top=Math.min(cy(aim.drag?l:z)+(aim.top?-20:0),A.height-62)+'px';h.style.setProperty('--dx',cx(z)-cx(l)+'px');h.style.setProperty('--dy',cy(z)-cy(l)+'px');
 $('gtext').innerHTML=aim.t;$('gava').innerHTML=mini();$('gok').hidden=!aim.ok;$('gskip').hidden=!!aim.ok;
 const b=$('gsay'),low=(y+Y)/2-A.top>A.height/2;b.style.top=low?'auto':Math.min(Y-A.top+56,A.height-190)+'px';b.style.bottom=low?A.bottom-y+26+'px':'auto'}
/* 照らした所のほかは、さわっても動かない */
function gate(e){if(!aim||$('guide').hidden||e.target.closest?.('#gsay,#snd,#curtain'))return;const[x,y,X,Y]=aim.box,inn=e.type==='click'&&e.detail===0?aim.el.some(q=>q.contains(e.target)):e.clientX>=x&&e.clientX<=X&&e.clientY>=y&&e.clientY<=Y;
 if(inn){if(aim.ok&&e.type==='click'){S.fg.push(aim.ok);save();setTimeout(guide)}return}e.stopPropagation();e.preventDefault();if(e.type==='pointerdown'){const b=$('gsay');b.classList.remove('nudge');void b.offsetWidth;b.classList.add('nudge')}}
for(const t of['pointerdown','click'])document.addEventListener(t,gate,true);

/* ----- お店の横のボタン ----- */
const EXI={album:I(r(6,10,52,44,'#8a63c4',6)+r(11,15,42,34,'#fff',3)+c(23,27,5,'#ffc845')+p('M13 46L27 32L36 41L43 34L52 46Z','#58b94c')),
 day:I(r(7,12,50,46,'#fff',7)+p('M7 26V19Q7 12 14 12H50Q57 12 57 19V26Z','#ff7d68')+p('M19 6V17M45 6V17','none',W(5))+p('M32 53Q14 42 20 34Q26 28 32 36Q38 28 44 34Q50 42 32 53Z','#ff5f8f')),
 contest:I(p('M22 38L14 60L24 56L31 62L34 42ZM42 38L50 60L40 56L33 62L30 42Z','#e2513f')+c(32,26,21,'#ffc845')+p('M32 12L36.5 21.5L47 23L39.5 30L41 40.500L32 35.500L23 40.500L24.500 30L17 23L27.500 21.500Z','#fff')),
 order:I(p('M10 8H46L56 18V58H10Z','#fff6df')+p('M46 8V18H56','#ecd6b4')+p('M18 26H46M18 34H46M18 42H34','none',W(3.4,'#b98a5a'))+c(45,47,10,'#d8415f')+p('M45 41L47 45L51 46L48 49L49 53L45 51L41 53L42 49L39 46L43 45Z','#ffd34d',NS)),
 photo:I(r(4,18,56,38,'#5b6fb8',7)+p('M20 18L24 9H40L44 18Z','#7f92d6')+c(32,37,14,'#fff')+c(32,37,9.500,'#35c3ea')+c(28.500,33.500,2.800,'#fff',NS)+c(52,26,2.600,'#ffd34d',NS))};
function side(){$('bCloset').querySelector('.dot').classList.toggle('on',fresh_().length>0);$('side').hidden=!!S.pick;$('snd').hidden=!!S.pick;const h=sideHtml();if(h!==$('side')._h){$('side')._h=h;$('side').innerHTML=h}}
const dotOf=id=>id==='day'?ensureDay().list.some(w=>!w.got&&w.n>=w.goal):id==='contest'?ensureCt().best===0:id==='order'?spReady(curSp()):false;
function openSide(id){if(EV.some(q=>q[0]===id))return openEv(id);if(id==='book')return book();const k=FEAT.findIndex(f=>f?.id===id);if(k>chapNo()){beep(180);talk(`第${k+1}章になると「${FEAT[k].name}」が使えるよ。`);return}({day:wishes,contest,order:special,photo})[id]()}

/* 今日のおねがい */
function ensureDay(){const d=today();if(S.day?.d!==d){const n=dayNo(),L=[],u=new Set();for(let i=0;i<WISH.length&&L.length<3;i++){const w=WISH[(n*5+i*3)%WISH.length];if(u.has(w[0]))continue;u.add(w[0]);L.push({k:w[0],t:w[1],goal:w[2],r:w[3],v:w[4],w:(n+i*3)%8,n:0,got:false})}S.day={d,list:L}}return S.day}
function count(k,v=1){weekCount(k,v);if(!has('day'))return;for(const w of ensureDay().list)if(w.k===k&&!w.got&&w.n<w.goal){w.n=Math.min(w.goal,w.n+v);if(w.n===w.goal)burst($('app'),'おねがい達成！',10)}}
const prize=(r,v)=>{if(r==='gem')S.gem+=v;else if(r==='e')S.e+=v;else S.coin+=v};
const RI=r=>r==='gem'?UI.gem:r==='e'?UI.ene:UI.coin,RN={gem:'ジュエル',e:'元気',coin:'コイン'};
function wishes(){const L=ensureDay().list;modal('今日のおねがい',`<p>日づけが変わると、新しいお願いがとどきます。</p>`+L.map((w,i)=>`<div class="row ${w.got?'done':''}"><i class="fc">${face(w.w)}</i><p>${w.t}<small>${w.got?'ありがとう！':`${w.n} / ${w.goal}`}</small><span class="bar"><i style="width:${w.n/w.goal*100}%"></i></span></p>${w.got?'':`<button class="btn ${w.n>=w.goal?'green':'off'}" data-w="${i}"><i>${RI(w.r)}</i>${w.v}</button>`}</div>`).join(''));
 $('cbody').onclick=e=>{const b=e.target.closest('[data-w]');if(!b)return;const w=L[b.dataset.w];if(w.n<w.goal)return beep(180);w.got=true;prize(w.r,w.v);jingle(659,784,988);draw();wishes()}}

/* とっておき棚 */
function drawShelf(){const on=has('shelf');$('shelf').hidden=!on;if(on)$('shelf').innerHTML=S.shelf.map((q,i)=>`<button class="slot" data-h="${i}" aria-label="${q?FAM[q.f].items[q.l-1]+'をもどす':'あいている棚'}">${q?I(ITEM[q.f][q.l-1]):''}</button>`).join('')}
const slotAt=(x,y)=>{const e=document.elementsFromPoint(x,y).find(e=>e.classList?.contains('slot'));return e?+e.dataset.h:-1};
function putShelf(i,h){const q=S.cells[i];if(!q||q.g||q.s||q.b||q.x){msg=q?.x||q?.b?'これはしまえないよ。使うか、作業台においてね。':'材料の箱はしまえないよ。';return false}if(S.shelf[h])h=S.shelf.findIndex(z=>!z);if(h<0){msg='棚がいっぱいだよ。';return false}S.shelf[h]=q;S.cells[i]=null;return true}
function takeShelf(h){const q=S.shelf[h];if(!q)return;const i=S.cells.findIndex(z=>!z);if(i<0){msg='あいているマスを1つ作ってね。';beep(180);info();return}S.cells[i]=q;S.shelf[h]=null;sel=i;msg='';beep(600);draw(i);drawShelf()}

/* コーデ大会 */
function ensureCt(){const d=today();if(S.ct?.d!==d)S.ct={d,best:0};return S.ct}
const theme=()=>THEME[dayNo()%THEME.length];
const PRIZE=[null,['coin',40],['e',30],['gem',4]];
function rate(){const m=theme()[1],w=S.wear,L=Object.entries(w).filter(([k,v])=>v&&!(k==='bottom'&&/^[dg]/.test(w.top))).map(([k,id])=>({k,id,ok:(TAG[id]||'').includes(m),v:k==='top'&&/^[dg]/.test(id)?2:1}));
 const all=L.reduce((a,q)=>a+q.v,0),hit=L.reduce((a,q)=>a+(q.ok?q.v:0),0),x=hit/Math.max(6,all);return{L,x,star:x>=.8?3:x>=.55?2:x>=.3?1:0}}
const stars=n=>`<span class="stars">${[1,2,3].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}</span>`;
function contest(done){const c0=ensureCt(),[t,m]=theme(),q=rate(),nx=[1,2,3].filter(i=>i>c0.best);
 modal('コーデ大会',`<p>今日のお題</p><p class="theme">${t}</p><p>にあうのは <b class="mood">${MOOD[m]}</b> な服。小物も合わせて6つ以上がおすすめ。</p><div id="look">${svg('40 -14 220 634',doll(S.wear))}</div>`
 +(done?`<div class="judge">${[4,5,1].map((n,i)=>`<div><i>${face(n)}</i><span>${q.x>=[.3,.55,.8][i]?'すてき！':q.x>=[.3,.55,.8][i]-.25?'あと少し':'うーん'}</span></div>`).join('')}</div>${stars(q.star)}<p>${done}</p>`:`<p>きょうの最高 ${stars(c0.best)}</p>`)
 +`<div class="tags">${q.L.map(z=>`<span class="${z.ok?'ok':''}">${z.ok?'◎':'△'} ${NAME[z.id]}</span>`).join('')}</div>${nx.length?`<p><small>つぎのごほうび　★${nx[0]} で ${RN[PRIZE[nx[0]][0]]} ${PRIZE[nx[0]][1]}</small></p>`:'<p><small>今日のごほうびは、ぜんぶもらったよ！</small></p>'}<div class="two"><button class="btn" id="cdress">着がえる</button><button class="btn green" id="cgo">審査してもらう</button></div>`);
 $('cdress').onclick=()=>{fromCt=true;closet()};
 $('cgo').onclick=()=>{const s=rate().star,got=[];for(let i=c0.best+1;i<=s;i++){prize(...PRIZE[i]);got.push(RN[PRIZE[i][0]]+' +'+PRIZE[i][1])}if(s>c0.best)c0.best=s;count('contest');s?jingle(523,659,784,1046):beep(220);draw();contest(got.length?'ごほうび　'+got.join('・'):s?'今日はもう、このごほうびをもらっているよ。':`${MOOD[m]}な服をふやしてみよう。`)}}
let fromCt=false;

/* 特別注文 */
const curSp=()=>SPECIAL[(S.sp||0)%SPECIAL.length];
const spFind=q=>S.cells.findIndex(k=>k&&!k.s&&!k.g&&!k.b&&k.f===q[0]&&k.l===q[1]);
const spReady=o=>o[2].every(q=>spFind(q)>=0);
function special(){const o=curSp(),n=(S.sp||0)%SPECIAL.length;modal('特別注文',`<p>町の人の大きなお願い　${n+1} / ${SPECIAL.length}</p><div class="client"><i>${face(o[0])}</i><p><b>${WHO[o[0]][0]}</b><br>${o[1]}</p></div>`+o[2].map(q=>{const ok=spFind(q)>=0;return`<div class="row"><i>${I(ITEM[q[0]][q[1]-1])}</i><p>${FAM[q[0]].items[q[1]-1]} Lv.${q[1]}<small>${ok?'作業台にあるよ':'作業台で育てよう'}</small></p>${ok?'<b class="yes">✓</b>':''}</div>`}).join('')+`<br><p>お礼　<span class="inl">${UI.coin}</span>${o[3]}　<span class="inl">${UI.gem}</span>${o[4]}</p><br><button class="btn ${spReady(o)?'green':'off'}" id="spgo">${spReady(o)?'完了':'まだそろっていないよ'}</button>`);
 $('spgo').onclick=()=>{if(!spReady(o))return beep(180);for(const q of o[2])S.cells[spFind(q)]=null;S.coin+=o[3];S.gem+=o[4];S.sp=(S.sp||0)+1;const ups=addXp(40);jingle(523,659,784,1046);draw();modal('ありがとう！',`<div class="client"><i>${face(o[0])}</i><p><b>${WHO[o[0]][0]}</b><br>${o[5]}</p></div><br><p>コイン +${o[3]}　ジュエル +${o[4]}</p><br><button class="btn green" id="okk">どういたしまして</button>`);$('okk').onclick=shut;levelUp(ups)}}

/* 写真館 */
function photo(){const put=()=>{$('pback').innerHTML=backArt(S.ph);$('pdoll').innerHTML=svg('40 -14 220 634',doll(S.wear),'preserveAspectRatio="xMidYMax meet"');$('photo').dataset.bg=S.ph;for(const b of $('pbar').querySelectorAll('[data-p]'))b.classList.toggle('on',b.dataset.p===S.ph)};$('pbgs').innerHTML=Object.entries(BGS).filter(q=>q[0]!=='night').map(([k,q])=>`<button class="btn" data-p="${k}">${q[0]}</button>`).join('');$('photo').hidden=false;$('photo').classList.remove('clean');put();
 $('photo').onclick=e=>{const b=e.target.closest('button');if(!b){$('photo').classList.toggle('clean');return}if(b.dataset.p){S.ph=b.dataset.p;save();put()}else $('photo').hidden=true}}

/* 章の表紙と、次に使えるもの */
const cover=n=>`<div class="cover" data-bg="${STORY['a'+n].bg}"><div>${backArt(STORY['a'+n].bg)}</div><i class="cm">${bust(S.wear)}</i><i class="cy">${face([0,0,1,4,7,8,6,4][n])}</i></div>`;
const nextFeat=n=>FEAT[n+1]?`<div class="row gift"><i>${FEAT[n+1].id==='shelf'?SHELFI:EXI[FEAT[n+1].id]}</i><p>${FEAT[n+1].name}<small>この章をクリアすると使えるよ</small></p></div>`:'';
const SHELFI=I(r(5,8,54,50,'#a86a45',4)+r(10,13,44,18,'#5c3524',2)+r(10,35,44,18,'#5c3524',2)+c(20,24,6,'#ff7d68')+r(31,18,12,13,'#ffd34d',2)+c(42,46,6,'#6cc0e8')+r(16,41,14,12,'#ff9fb6',2));
/* 新作の服 */
const shopOpen=id=>!!SHOP[id]&&chapNo()>=SHOP[id][0];
const fresh_=()=>Object.keys(SHOP).filter(id=>shopOpen(id)&&!S.own.includes(id)&&!S.news.includes(id));
const unlocked=m=>{const f=FEAT[m],L=Object.keys(SHOP).filter(id=>SHOP[id][0]===m);return(L.length?`<div class="row gift"><i>${thumb(L.find(i=>i[0]==='t'||i[0]==='d')||L[0])}</i><p><em>新作の服が${L.length}点！</em>${L.slice(0,3).map(i=>NAME[i]).join('、')}など<small>「きがえ」で買えるよ</small></p></div>`:'')+(f?`<div class="row gift"><i>${f.id==='shelf'?SHELFI:EXI[f.id]}</i><p><em>新しく使える！</em> ${f.name}<small>${f.text}</small></p></div>`:'')};

/* 起動 */
function bootExtra(){$('tale').onclick=e=>{if(e.target.closest('#tauto,#tlogb,#tlog'))return;if(e.target.closest('#tskip'))endTale();else nextLine()};$('side').onclick=e=>{const b=e.target.closest('[data-f]');if(b)openSide(b.dataset.f)};$('shelf').onclick=e=>{const b=e.target.closest('[data-h]');if(b)takeShelf(+b.dataset.h)};
 $('gok').onclick=()=>{if(aim?.ok){S.fg.push(aim.ok);save();guide()}};$('gskip').onclick=()=>{S.skip=true;save();guide()};
 $('hand').innerHTML=HAND;addEventListener('keydown',e=>{if(tale&&(e.key==='Enter'||e.key===' ')){e.preventDefault();nextLine()}});
 setInterval(()=>{if(!tale&&screen==='home'&&!S.pick&&$('veil').hidden&&$('photo').hidden&&$('film').hidden&&$('curtain').hidden&&Date.now()>calm){const id=pending();if(id)play(id)}guide()},200)}
