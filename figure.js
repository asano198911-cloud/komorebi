/* 人物: ミオとお客さんの絵を重ねて見せる */
const THIN='stroke-width="1.2"',FOLD='stroke="#43263a" stroke-opacity=".22" stroke-width="2"';
const bow=(x,y,s,f)=>`<g transform="translate(${x} ${y}) scale(${s})">${p('M0 0L-5 22L-11 17ZM0 0L5 22L11 17Z',f)+p('M0 0Q-18 -13 -17 1Q-17 13 0 0Q18 -13 17 1Q17 13 0 0Z',f)+p('M-3 0Q-10 -4 -14 0M3 0Q10 -4 14 0','none',FOLD)+c(0,0,3.6,f)}</g>`;
const n1=v=>Math.round(v*10)/10;

/* ----- ミオ: 1024x1536 の透過画像を重ねる。帽子とめがねだけ上に120はみ出す ----- */
const pic1=n=>globalThis.IMGS?.[n]||`img/${n}.webp`;   /* 1ファイル版では、中に入れた絵を使う */
const img=n=>{const[x,y,w,h]=BB[n];return`<image href="${pic1(n)}" x="${x}" y="${y}" width="${w}" height="${h}"/>`};
/* 長い髪は、肩の前にかかる束だけ服の上に重ねる */
const LONG={h0:1,h1:1,h4:1,h5:1,h8:1},MIDI={b2:1,b3:1,b5:1,b9:1,ba:1,bb:1},SNEAKER={sd:1,s1:1,s5:1,s8:1,sc:1};
function layers(w){const k=w.top[0],gown=k==='g',one=gown||k==='d',b=w.bottom,o=w.outer,s=w.shoes||'feet';
 /* 帽子のときは、帽子に押さえられた形の髪を使う */
 return[/^a[123567]$/.test(w.acc)?w.hair+'c':w.hair,w.make,o&&o+'u',!gown&&(one||MIDI[b]?'shin':'ankle'),!one&&b==='b0'&&b,!gown&&SNEAKER[s]&&'sock',!gown&&s,!one&&b!=='b0'&&b,!o&&'arms',w.top,o,w.bag,o?(o==='o1'?'hc1':o==='o5'?'hc3':'hc2'):'hand',w.jewel,LONG[w.hair]&&w.hair+'f',w.acc].filter(Boolean)}
/* はおりを着ているときは、そでが外にはみ出さないように上半身だけ切りぬく */
/* まばたき用に、閉じた目(mc)を顔のすぐ上に入れる */
const doll=w=>`<g transform="translate(-54 3) scale(.4)">${layers(w).map((n,i)=>{const wink=i===(w.make?1:0)?`<g class="wink">${img('mc')}</g>`:'';const c=w.outer&&/^[tdg]/.test(n)?'coatclip':'';return c?`<g clip-path="url(#${c})">${img(n)}</g>`:img(n)+wink}).join('')}</g>`;
/* 先に読みこんでから表示して、ちらつきを防ぐ */
const got={};
const fetchImg=n=>got[n]||(got[n]=new Promise(r=>{const i=new Image();i.onload=()=>{got[n].ok=true;(i.decode?i.decode():Promise.resolve()).then(r,r)};i.onerror=r;i.src=pic1(n);setTimeout(()=>got[n].i=i)}));
const parts=id=>id[0]==='o'?[id+'u',id]:LONG[id]?[id,id+'f']:[id];
function thumb(id){if(id[0]==='r')return roomThumb(id);if(id[0]==='m')return`<svg viewBox="405 62 180 180" aria-hidden="true">${img('h2')+img(id)}</svg>`;if(id[0]==='h')return`<svg viewBox="340 0 350 350" aria-hidden="true">${[id,'t5',LONG[id]&&id+'f'].filter(Boolean).map(img).join('')}</svg>`;const L=parts(id),q=L.map(n=>BB[n]),x=Math.min(...q.map(a=>a[0])),y=Math.max(Math.min(...q.map(a=>a[1])),/^b[14678c]$/.test(id)?690:id[0]==='b'?660:-120),X=Math.max(...q.map(a=>a[0]+a[2])),Y=Math.max(...q.map(a=>a[1]+a[3])),m=(X-x)*.05+4;return`<svg viewBox="${x-m} ${y-m} ${X-x+2*m} ${Y-y+2*m}" aria-hidden="true">${L.map(img).join('')}</svg>`}

/* ----- お客さん ----- */
const WHO=[['ハルさん'],['レンさん'],['ユズさん'],['ダンさん'],['リタさん'],['モモさん'],['ゲンさん'],['サラさん'],['トキさん']];
/* 絵は img/w0〜w8。full=物語の大きな立ち絵 */
const face=(n,full)=>`<svg viewBox="${full?'150 60 1000 1144':'225 50 850 1020'}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${img('w'+n)}</svg>`;
