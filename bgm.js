/* ===== BGM ===== 音源ファイルは使わず、下の楽譜から曲を作って流す（すべてこのゲームのためのオリジナル）
 1小節 = '和音|音名 長さ, 音名 長さ'   r=休み  # ♯  b=♭ */
const HOME_A=['F|C5 2,A4 1','C/E|G4 2,C5 1','Dm|F5 1.5,E5 .5,D5 1','Am|C5 3'],WORK_A=['C|E5 .5,G5 .5,r .5,E5 .5,C5 1,D5 1','Am|E5 1,C5 1,A4 2','F|A4 .5,C5 .5,r .5,F5 .5,E5 1,C5 1','G|D5 3,r 1','C|E5 .5,G5 .5,r .5,E5 .5,C5 1,D5 1','Am|E5 1,A5 1,G5 2','Dm|F5 .5,F5 .5,r .5,E5 .5,D5 1,F5 1','G|E5 1,D5 1,B4 2'];
const NIGHT_A=['Bb|F5 2,D5 1','Gm|Bb5 2,G5 1','Eb|G5 1,F5 1,Eb5 1','F|C5 3','Bb|D5 2,F5 1','Gm|G5 2,D5 1','Cm|Eb5 1,D5 1,C5 1','F|F5 3','Eb|G5 1,Bb5 1,G5 1','F|A5 2,F5 1','Dm|F5 1,A5 1,F5 1','Gm|G5 2,D5 1','Cm|Eb5 1,G5 1,C6 1','F|A5 1,G5 1,A5 1','Bb|Bb5 3','Bb|r 3'];
const SONG={
 home:{name:'こもれびのお店',bpm:92,beat:3,lead:'box',back:'waltz',bars:[...HOME_A,'Bb|D5 1,F5 1,D5 1','F|C5 2,A4 1','Gm|Bb4 1,A4 1,G4 1','C7|C5 3',...HOME_A,'Bb|D5 1,Eb5 1,F5 1','F|A5 2,F5 1','C7|G5 1,E5 1,C5 1','F|F5 3',
  'Bb|D5 1,F5 1,Bb5 1','C|G5 2,E5 1','Am|C5 1,E5 1,A5 1','Dm|F5 2,D5 1','Gm|Bb4 1,D5 1,G5 1','C|E5 2,C5 1','F|A5 1.5,G5 .5,F5 1','F7|C5 3','Bb|D5 1,F5 1,Bb5 1','C|C6 2,G5 1','Am|A5 1,E5 1,C5 1','D7|F#5 2,D5 1','Gm|G5 1,D5 1,Bb4 1','C7|E5 1,D5 1,C5 1','F|F5 3','F|r 3']},
 work:{name:'作業台のリズム',bpm:108,beat:4,lead:'pluck',back:'bounce',bars:[...WORK_A,'F|A5 1.5,G5 .5,F5 1,C5 1','G|B4 1,D5 1,G5 2','Em|G5 1.5,F#5 .5,E5 1,B4 1','Am|C5 1,E5 1,A5 2','F|A5 .5,A5 .5,G5 .5,F5 .5,A5 2','G|G5 .5,G5 .5,F5 .5,D5 .5,G5 2','C|E5 1,G5 1,C6 2','G|B5 1,G5 1,D5 2',...WORK_A]},
 tale:{name:'おばあちゃんの手紙',bpm:70,beat:4,lead:'piano',back:'arp',bars:['Dm|A4 1,D5 1,F5 2','Bb|F5 1,E5 .5,D5 .5,D5 2','F|C5 1,A4 1,C5 2','C|G4 3,r 1','Gm|Bb4 1,D5 1,G5 2','Dm|F5 1,E5 1,D5 2','Bb|D5 1,C5 .5,Bb4 .5,D5 2','A|C#5 3,r 1','Bb|D5 1,F5 1,Bb5 2','C|G5 1.5,F5 .5,E5 2','F|A5 1.5,G5 .5,F5 2','Dm|A4 1,D5 1,F5 2','Gm|G5 1,F5 .5,D5 .5,Bb4 2','C|C5 1,D5 1,E5 2','F|F5 4','A|E5 1,C#5 1,A4 2']},
 night:{name:'夜会のワルツ',bpm:120,beat:3,lead:'piano',back:'waltz',pad:1,bars:[...NIGHT_A,...NIGHT_A],box2:1}};
const SEMI={C:0,D:2,E:4,F:5,G:7,A:9,B:11},midi=n=>{const m=/^([A-G])([#b]?)(\d)$/.exec(n);return 12*(+m[3]+1)+SEMI[m[1]]+(m[2]==='#')-(m[2]==='b')},hz=m=>440*2**((m-69)/12);
/* 和音の名前 → [低い音, 3つか4つの音] */
function chord(s){const[c,b]=s.split('/'),m=/^([A-G][#b]?)(m?)(7?)$/.exec(c),r=midi(m[1]+'3'),t=[r,r+(m[2]?3:4),r+7];if(m[3])t.push(r+10);return[(midi((b||m[1])+'2')),t.map(n=>n>60?n-12:n).sort((a,z)=>a-z)]}
function note(c,out,kind,m,t,d,v){const f=hz(m),add=(type,k,a,len,att=.006)=>{const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f*k;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+att);g.gain.exponentialRampToValueAtTime(.0004,t+len);g.gain.linearRampToValueAtTime(0,t+len+.02);o.connect(g).connect(out);o.start(t);o.stop(t+len+.03)};
 if(kind==='box'){add('sine',1,v,1.9);add('sine',3,v*.16,.7);add('sine',5.4,v*.05,.25)}
 else if(kind==='pluck'){add('triangle',1,v,.42);add('sine',2,v*.35,.22);add('sine',4,v*.08,.08)}
 else if(kind==='piano'){add('triangle',1,v*.8,Math.max(1.5,d+.9));add('sine',2,v*.22,1);add('sine',3,v*.07,.5)}
 else if(kind==='bass'){add('sine',1,v,Math.max(.5,d),.012);add('triangle',1,v*.25,.4)}
 else if(kind==='tick')add('sine',1,v,.09,.003);
 else if(kind==='soft'){add('sine',1,v,.55,.012);add('triangle',1,v*.2,.3)}
 else{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.4);g.gain.linearRampToValueAtTime(0,t+d*1.25);o.connect(g).connect(out);o.start(t);o.stop(t+d*1.3)}}
/* 1曲ぶんを先に作っておき、くり返し流す。最後の余韻は頭に重ねて、つなぎ目をなくす */
const TAIL=3,songs={};
function render(id){return songs[id]??=(async()=>{const q=SONG[id],b=60/q.bpm,len=q.bars.length*q.beat*b,R=24000,c=new OfflineAudioContext(1,Math.ceil((len+TAIL)*R),R),out=c.createGain(),lp=c.createBiquadFilter(),dl=c.createDelay(1),fb=c.createGain(),wet=c.createGain();
 lp.type='lowpass';lp.frequency.value=4200;out.connect(lp).connect(c.destination);dl.delayTime.value=b*.75;fb.gain.value=.24;wet.gain.value=.2;lp.connect(dl);dl.connect(fb).connect(dl);dl.connect(wet).connect(c.destination);
 q.bars.forEach((s,i)=>{const[ch,ms]=s.split('|'),[lo,ns]=chord(ch),t0=i*q.beat*b;let p=0;
  for(const k of ms.split(',')){const[n,d]=k.split(' ');if(n!=='r'){const v=.3*(p===0?1:.85);note(c,out,q.lead,midi(n),t0+p*b,+d*b,v);if(q.box2&&i>=16)note(c,out,'box',midi(n)+12,t0+p*b,+d*b,.07)}p+=+d}
  if(q.back==='waltz'){note(c,out,'bass',lo,t0,b*2,.24);for(const k of[1,2])for(const n of ns)note(c,out,'soft',n,t0+k*b,b,.055)}
  else if(q.back==='bounce'){note(c,out,'bass',lo,t0,b,.24);note(c,out,'bass',lo+7,t0+2*b,b,.18);for(const k of[1,3])for(const n of ns)note(c,out,'pluck',n+12,t0+k*b,b,.06);for(const k of[.5,1.5,2.5,3.5])note(c,out,'tick',96,t0+k*b,.1,.01)}
  else{note(c,out,'bass',lo,t0,b*4,.2);[0,1,2,1,2,1,2,1].forEach((x,k)=>note(c,out,'soft',ns[x%ns.length]+(k>3?12:0),t0+k*b/2,b,.08))}
  if(q.pad||q.back==='arp')for(const n of ns)note(c,out,'pad',n,t0,q.beat*b,.03)});
 const r=await c.startRendering(),d=r.getChannelData(0),N=Math.round(len*R),a=new AudioBuffer({length:N,sampleRate:R,numberOfChannels:1}),z=a.getChannelData(0);z.set(d.subarray(0,N));for(let i=0;i+N<d.length&&i<N;i++)z[i]+=d[N+i];let pk=0,e=0;for(const x of z){pk=Math.max(pk,Math.abs(x));e+=x*x}const up=Math.min(.95/pk,.105/Math.sqrt(e/N));for(let i=0;i<N;i++)z[i]*=up;return a})().catch(e=>{delete songs[id];throw e})}

/* ----- 流す ----- */
const VOL=[0,.12,.24,.42];let woke=false,cur=null,want='',bus=null;
function audio(){if(!ac){try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(e){}ac=new AudioContext()}return ac}
const scene=()=>tale?(STORY[tale.id].bg==='night'?'night':'tale'):!$('photo').hidden&&S.ph==='night'?'night':screen==='work'?'work':'home';
function fade(g,v,s){const t=ac.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(v,t+s)}
function halt(){if(!cur)return;const c=cur;cur=null;fade(c.g,0,.8);c.n.stop(ac.currentTime+.9);c.n.onended=()=>c.g.disconnect()}
async function tune(){if(!woke||document.hidden)return;const id=S.bgm?scene():'';if(id===want)return;want=id;if(!id)return halt();
 try{const buf=await render(id);if(want!==id)return;halt();if(!bus){bus=ac.createGain();bus.gain.value=VOL[S.bgm];bus.connect(ac.destination)}const g=ac.createGain(),n=ac.createBufferSource();g.gain.value=0;n.buffer=buf;n.loop=true;n.connect(g).connect(bus);n.start();cur={g,n,id};fade(g,1,1);setTimeout(ahead,600)}catch(e){if(want===id)want=''}}
/* よく使う2曲は先に作っておき、場面が変わったらすぐ切りかえる */
const ahead=()=>render('home').then(()=>render('work')).catch(()=>{});
function setBgm(v){S.bgm=v;if(bus&&v)fade(bus,VOL[v],.2);save();hud();tune()}
/* 画面にさわるまで音は出せない決まりなので、最初のタップで始める */
function wake(){try{audio();if(ac.state!=='running')ac.resume();woke=true;tune()}catch(e){}}
for(const t of['pointerup','click','keydown'])addEventListener(t,()=>{if(!woke||ac.state!=='running')wake()},true);
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend();else ac.resume().catch(()=>{})});
setInterval(()=>{if(woke)tune()},250);
function sound(){const L=['切','小','中','大'];modal('音の設定',`<h3>音楽</h3><div class="tabs snds">${L.map((t,i)=>`<button data-m="${i}" class="${S.bgm===i?'on':''}">${t}</button>`).join('')}</div><h3>効果音</h3><div class="tabs snds">${['切','入'].map((t,i)=>`<button data-e="${i}" class="${+S.snd===i?'on':''}">${t}</button>`).join('')}</div><p><small>音が出ないときは、iPhoneの消音モードと音量を確かめてね。</small></p>`);
 $('cbody').onclick=e=>{const b=e.target.closest('[data-m],[data-e]');if(!b)return;if(b.dataset.m)setBgm(+b.dataset.m);else{S.snd=b.dataset.e==='1';hud();save()}beep(660);sound()}}
