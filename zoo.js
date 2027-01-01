/* ===== もりの仲間さがし =====  plus.js のあとに読み込む。動物の絵 ZA と名前 ZN は plus.js
   マス: {l}動物 {x,l}元気・コイン・ダイヤ {h}板 {w:l}まっている仲間の札 {G}門 */
const ZC=6,ZR=8;
/* #=板 数字=まっている仲間 G=門 .=あき */
const ZMAPS=['##2#3##.#G#.','#3#3#4#.#G##','4##3#4##G#.#.#....','#4#4#5##G##..#..#.','5#4##5#G###..#.#..','#5#5#6###G##.##...','6#5##6##G###.#..#.','#6#6#7###G##.#.##.'];
const ZPR=[[['coin',60],['pack',1]],[['coin',90],['e',20]],[['gem',5],['cut',1]],[['coin',160],['pack',2]],[['gem',8],['magic',1]],[['coin',260],['e',50]],[['gem',14],['pack',2]],[['gem',25],['coin',400],['magic',1]]];
const PLANK=svg('0 0 64 64',r(2,2,60,60,'#e0a95c',10,'stroke="#a86f2c" stroke-width="2.4"')+p('M14 12Q32 6 50 12V34Q48 50 32 57Q16 50 14 34Z','#cf9140','stroke="#9a6424" stroke-width="2"')+p('M32 10V56M23 11V49M41 11V49','none','stroke="#9a6424" stroke-width="1.6" opacity=".6"')+p('M9 9Q30 4 55 9','none','stroke="#fff3c4" stroke-width="3" opacity=".7"'));
const KEYP=I(c(20,22,13,'#ffc53a')+c(20,22,5.5,'#a8743e')+p('M28 30L52 54L47 59L43 55L39 58L34 53L37 49L24 36Z','#ffc53a')+p('M12 18Q15 12 21 12','none',W(3,'#fff3c0')));
const GATEP=n=>I(spr('zoo',8)+(n?c(32,33,15,'#fff6c8','stroke="none" opacity=".85"')+star5(32,33,13,'#ffc53a'):''));
const zmap=n=>[...ZMAPS[n].padEnd(ZC*ZR,'.')].map(k=>k==='#'?{h:1}:k==='G'?{G:1}:+k?{w:+k}:null);
const zPic=l=>I(ZA[l-1]);
function zooSt(){let z=S.zoo;if(!z)z=S.zoo={st:0,t:8,c:zmap(0)};
 /* 前の小さな盤からの引きつぎ */
 if(z.c.length!==ZC*ZR){const keep=z.c.filter(q=>q?.l);z.st=Math.min(z.st,2);zfill(z,keep)}
 z.n??=0;z.mx??=Math.max(1,...z.c.map(q=>q?.x?0:q?.l||0));return z}
function zfill(z,keep){z.c=zmap(z.st);for(const q of keep){const i=z.c.map((v,k)=>v?-1:k).filter(k=>k>=0).at(-1);if(i>=0)z.c[i]=q}}
const zall=z=>[...ZMAPS[z.st]].filter(k=>+k).length,zgot=z=>zall(z)-z.c.filter(q=>q?.w).length;
const zfree=z=>z.c.map((q,i)=>q?-1:i).filter(i=>i>=0);
let zmsg='',zmore=null;
function zoo(say_){const z=zooSt(),Z=$('zoo');if(say_!==undefined)zmsg=say_;const want=new Set(z.c.filter(q=>q?.w).map(q=>q.w)),got=zgot(z),all=zall(z);
 if(Z.hidden||!Z.firstChild){Z.hidden=false;Z.innerHTML=`<div id="zbg">${bgImg('forest')}</div><div id="zwrap"><div id="zsign"><i id="zface">${zPic(6)}</i><h2><span>もりの仲間さがし</span></h2><button id="zhelp" aria-label="あそびかた">i</button><button id="zx" aria-label="とじる">×</button></div><div id="zpan"><div id="zkey"></div><p id="zmsg" role="status"></p><div id="zpr"></div></div><div id="zrow"></div><div id="zbox"><b></b><div id="zm"></div><b></b></div><button class="btn green" id="zgo"></button></div>`;zbind()}
 $('zkey').innerHTML=`<i>${KEYP}</i><b>${got}/${all}</b>`;$('zmsg').innerHTML=`<small>ステージ ${z.st+1}${z.n?`　${z.n+1}周め`:''}</small>${zmsg||(got<all?'同じ仲間を重ねて育て、<em>札の仲間</em>のところへ運ぼう！':'門がひらいたよ！')}`;zmsg='';
 $('zpr').innerHTML=ZPR[z.st].slice(0,2).map(q=>`<i>${wpPic(q)}</i>`).join('');
 $('zrow').innerHTML=ZN.map((n,i)=>`<i class="${i<z.mx?'':'no'}${want.has(i+1)?' on':''}" title="${i<z.mx?n:'？'}">${zPic(i+1)}</i>`).join('<u></u>');
 $('zm').innerHTML=z.c.map((q,i)=>`<div class="zc${q?.l&&!q.x&&want.has(q.l)?' ok':''}" data-i="${i}">${!q?'':q.h?`<i class="fix">${PLANK}</i>`:q.w?`<i class="fix tag">${zPic(q.w)}</i>`:q.G?`<i class="fix gatez">${GATEP(got===all)}</i>`:`<i class="an">${q.x?tokPic(q):zPic(q.l)}</i>`}</div>`).join('');
 $('zgo').innerHTML=`<i>${NUT3}</i>プレイする<small>のこり ${z.t}</small>`;$('zgo').classList.toggle('off',!z.t);$('zgo').classList.toggle('green',!!z.t);zsize()}
function zsize(){const Z=$('zoo');if(Z.hidden)return;const w=$('zwrap'),other=[...w.children].filter(e=>e.id!=='zbox').reduce((a,e)=>a+e.offsetHeight+6,0),z=Math.floor(Math.min((w.clientWidth-62)/ZC,(w.clientHeight-other-44)/ZR,74));$('zm').style.width=z*ZC+'px';$('zm').style.gridAutoRows=z+'px'}
addEventListener('resize',zsize);
function zooHelp(){modal('あそびかた',`<div class="zh"><i>${NUT3}</i><p><b>プレイする</b>で、どんぐりを1つ使って仲間をよぶよ。どんぐりは、作業台の注文でもらえる。</p><i>${zPic(2)}</i><p>同じ仲間を重ねると、つぎの仲間に育つよ。</p><i>${PLANK}</i><p>となりで重ねると、板がはずれるよ。</p><i class="tag">${zPic(3)}</i><p>札と同じ仲間を運ぶと、鍵が1つもらえるよ。</p><i>${GATEP(0)}</i><p>鍵がそろうと門がひらいて、つぎのステージへ！</p></div>`)}
/* 札に仲間がとどいた */
function zarrive(z,a,b){const l=z.c[b].w;z.c[b]=null;z.c[a]=null;S.coin+=10;count('zoo');const last=zgot(z)===zall(z);jingle(523,659,784,1046);draw();zoo(last?'鍵がそろった！':`${ZN[l-1]}「みつけてくれて、ありがとう！」`);const K=$('zm').children[b];burst(K,'鍵をゲット！',16);fly(KEYP,K,$('zkey'),{size:44,d:760,end:()=>pulse($('zkey'))});if(last){const g=z.c.findIndex(q=>q?.G);setTimeout(()=>{if(S.zoo===z&&zgot(z)===zall(z))zclear(z,g)},calmFx()?60:1100)}}
function zclear(z,g){const P=ZPR[z.st],st=z.st;if(!$('zoo').hidden)burst($('zm').children[g],'門がひらいた！',22);P.forEach(giveP);const keep=z.c.filter(q=>q&&(q.l||q.x));z.st=(z.st+1)%ZMAPS.length;if(!z.st)z.n++;zfill(z,keep);jingle(523,659,784,1046,1318);draw();later(()=>{modal(`ステージ ${st+1} クリア！`,`<div class="big glow">${GATEP(1)}</div><p>仲間たちが、つぎの森へ案内してくれるよ。</p><div class="pz">${P.map(q=>`<span><i>${wpPic(q)}</i>${wpName(q)}</span>`).join('')}</div><br><button class="btn green" id="okk">つぎの森へ</button>`,'zooc');$('okk').onclick=()=>{shut();if(!$('zoo').hidden)zoo()}})}
function zbind(){let D=null;const M=$('zm'),at=(x,y)=>{const e=document.elementsFromPoint(x,y).find(e=>e.classList?.contains('zc'));return e?+e.dataset.i:-1};
 $('zx').onclick=()=>{$('zoo').hidden=true;$('zoo').innerHTML='';draw()};$('zhelp').onclick=zooHelp;
 $('zgo').onclick=()=>{const z=zooSt(),f=zfree(z);if(!z.t){beep(180);return zoo('どんぐりがないよ。作業台の注文でもらえるよ。')}if(zgot(z)===zall(z))return;if(!f.length){beep(180);return zoo('いっぱいだよ。同じ仲間を重ねよう！')}
  z.t--;const i=rnd(f);z.c[i]={l:Math.random()<.22?2:1};z.mx=Math.max(z.mx,z.c[i].l);let j=-1;if(f.length>4&&Math.random()<.14){const x=Math.random();j=rnd(f.filter(k=>k!==i));z.c[j]={x:x<.5?'coin':x<.9?'ene':'gem',l:1}}
  beep(620);save();hud();zoo();for(const k of[i,j])if(k>=0&&!calmFx()){const e=M.children[k],A=rect($('zgo')),B=rect(e);e.style.zIndex=4;e.firstElementChild.animate([{transform:`translate(${A.left+A.width/2-B.left-B.width/2}px,${A.top-B.top}px) scale(.3)`},{transform:'scale(1.25)',offset:.75},{transform:'none'}],{duration:420,easing:'ease-out'}).onfinish=()=>{e.style.zIndex=''}}};
 M.onpointerdown=e=>{const z=zooSt(),i=at(e.clientX,e.clientY),q=z.c[i];if(D||!q)return;if(!q.l){if(q.w)zoo(`ここで<em>${ZN[q.w-1]}</em>をまっているよ。`);else if(q.h)zoo('となりで仲間を重ねると、板がはずれるよ。');else if(q.G)zoo(`鍵をあと ${zall(z)-zgot(z)} こ集めると、ひらくよ。`);return}
  D={i,x:e.clientX,y:e.clientY,id:e.pointerId,el:M.children[i].firstElementChild,mv:0};M.children[i].style.zIndex=5;M.setPointerCapture(e.pointerId)};
 M.onpointermove=e=>{if(!D||e.pointerId!==D.id)return;const x=e.clientX-D.x,y=e.clientY-D.y;if(!D.mv&&Math.hypot(x,y)<7)return;D.mv=1;D.el.style.transform=`translate(${x}px,${y}px) scale(1.18)`};
 M.onpointercancel=()=>{D=null;zoo()};
 M.onpointerup=e=>{if(!D||e.pointerId!==D.id)return;const z=zooSt(),a=D.i,mv=D.mv,b=mv?at(e.clientX,e.clientY):a,A=z.c[a];D=null;if(!A)return zoo();
  if(!mv){if(!A.x)return zoo(`<em>${ZN[A.l-1]}</em>　${A.l<8?'もう1ぴき重ねると育つよ。':'いちばん大きく育ったよ！'}`);const v=TV[A.x][A.l-1];prize(A.x==='ene'?'e':A.x,v);z.c[a]=null;jingle(784,1046);draw();zoo();return burst(M.children[a],`${TN[A.x]} +${v}`,10)}
  const B=b<0?null:z.c[b];if(b<0||a===b||B?.h||B?.G)return zoo();
  if(B?.w){if(A.x||A.l!==B.w){beep(180);return zoo(`ここは<em>${ZN[B.w-1]}</em>の場所だよ。`)}return zarrive(z,a,b)}
  if(B&&B.x===A.x&&B.l===A.l&&A.l<(A.x?4:8)){z.c[b]=A.x?{x:A.x,l:A.l+1}:{l:A.l+1};z.c[a]=null;let n=0;const X=b%ZC;
   for(const[ok,k]of[[X>0,b-1],[X<ZC-1,b+1],[b>=ZC,b-ZC],[b<ZC*(ZR-1),b+ZC]])if(ok&&z.c[k]?.h){const x=Math.random();z.c[k]=x<.25?{x:x<.13?'coin':x<.23?'ene':'gem',l:1}:null;n+=3}
   S.coin+=n;const nw=!A.x&&A.l+1>z.mx;if(nw)z.mx=A.l+1;count('zoo');[0,4,7].forEach((s,j)=>beep(392*2**((A.l*2+s)/12),.15,'triangle',.07,j*.05));draw();zoo();return burst(M.children[b],nw?`新しい仲間！${ZN[A.l]}`:n?`コイン +${n}`:'',nw?18:10)}
  z.c[b]=A;z.c[a]=B||null;save();zoo()}}
