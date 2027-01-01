/* ===== 音楽 ===== 重い対戦ゲーム風のロック。ドラム・ベース・リードの3つを、その場で合成して重ねる（曲はこのゲームのためのオリジナル）
 音の書き方：「高さ/長さ」。長さは16分音符いくつ分。- は休み。1小節 = 16 */
const mhz=m=>440*2**((m-69)/12),NOTE={c:0,d:2,e:4,f:5,g:7,a:9,b:11},midi=s=>{const m=/^([a-g])(#?)(\d)$/.exec(s);return 12*(+m[3]+1)+NOTE[m[1]]+(m[2]?1:0)};
/* ch=和音の根の音（m:暗い M:明るい 5:力強い） bs=ベースの刻み（x:根 o:1オクターブ上 5:5度） gt=ギターの刻み（X:のばす x:短く刻む） k/s/h=キック・スネア・ハイハット（O:開く） */
const SONG={
 home:{bpm:102,drive:.62,parts:[
  {ch:'e2m e2m c2M d2M e2m e2m c2M b1M',bs:'x--x--x-5-x--o--',gt:'X---------------',k:'x------x--x-----',s:'--------x-------',h:'x-x-x-x-x-x-x-x-',
   ld:'e4/6 g4/2 a4/2 a#4/2 a4/4|g4/4 e4/12|e4/6 g4/2 a4/2 b4/2 d5/4|b4/6 a4/2 f#4/8|e5/6 d5/2 b4/2 a#4/2 a4/4|g4/4 a4/4 b4/8|c5/6 b4/2 g4/4 e4/4|f#4/4 d#4/4 b3/8'},
  {ch:'a2m a2m e2m e2m c2M d2M b1M b1M',bs:'x-xx-xx-x-xx-xo-',gt:'X-----X---X-----',k:'x-----x-x-x-----',s:'----x-------x---',h:'x-x-x-x-x-x-x-O-',br:1,
   ld:'a4/4 c5/4 e5/6 d5/2|c5/4 b4/4 a4/8|g4/4 b4/4 e5/6 d5/2|b4/12 -/4|c5/6 d5/2 e5/4 g5/4|f#5/6 e5/2 d5/4 a4/4|b4/6 c5/2 b4/4 a4/4|b4/8 d#5/8'}]},
 battle:{bpm:160,drive:1,parts:[
  {ch:'a2m a2m f2M g2M a2m a2m f2M e2M',bs:'x-xxx-xxx-xxx-xo',gt:'X-xxx-xxX-xxx-xx',k:'x--xx---x-xx----',s:'----x-------x---',h:'x-x-x-x-x-x-x-x-',
   ld:'a4/3 c5/3 e5/2 d5/2 c5/2 d5/4|e5/6 g5/2 e5/2 d5/2 c5/4|a4/3 c5/3 f5/2 e5/2 d5/2 c5/4|d5/3 b4/3 g4/2 b4/4 d5/4|a4/3 c5/3 e5/2 d5/2 c5/2 e5/4|a5/6 g5/2 e5/2 g5/2 a5/4|f5/3 e5/3 c5/2 f5/4 a5/4|g#5/6 b5/2 g#5/4 e5/4'},
  {ch:'d2m d2m a2m a2m a#1M a#1M e2M e2M',bs:'x-x-x-xxx-x-x-o-',gt:'X-----X---X-----',k:'x-----x-x-----x-',s:'----x-------x---',h:'x-x-O-x-x-x-O-x-',br:1,
   ld:'f5/2 f5/2 a5/4 g5/2 f5/2 d5/4|f5/2 e5/2 d5/4 a4/8|e5/2 e5/2 a5/4 g5/2 e5/2 c5/4|e5/2 d5/2 c5/4 a4/8|d5/3 f5/3 a#5/2 a5/2 f5/2 d5/4|a#5/4 a5/2 g5/2 f5/4 d5/4|e5/2 f5/1 e5/1 g#5/4 b5/4 g#5/4|e6/12 -/4'},
  {ch:'a2m g2M f2M e2M a2m g2M f2M e2M',bs:'xxxxxxxxxxxxxxxx',gt:'X-xxX-xxX-xxX-xx',k:'x-x-x-x-x-x-x-x-',s:'----x-------x---',h:'x-x-x-x-x-x-x-x-',
   ld:'e5/1 a4/1 c5/1 e5/1 a5/2 e5/2 c5/1 e5/1 a5/1 c6/1 b5/2 a5/2|d5/1 g4/1 b4/1 d5/1 g5/2 d5/2 b4/1 d5/1 g5/1 b5/1 a5/2 g5/2|c5/1 f4/1 a4/1 c5/1 f5/2 c5/2 a4/1 c5/1 f5/1 a5/1 g5/2 f5/2|b4/2 e5/2 g#5/2 b5/2 a5/2 g#5/2 f5/2 e5/2|e5/4 a5/4 c6/6 b5/2|b5/4 g5/4 d5/8|a5/4 f5/4 c6/6 a5/2|b5/4 g#5/4 e5/8'}]},
 boss:{bpm:174,drive:1.15,parts:[
  {ch:'d2m d2m d#2M d2m d2m d2m a#1M a1M',bs:'xxx-xxx-xxx-xxoo',gt:'X-xxX-xxX-xxX-xx',k:'x-xxx-xxx-xxx-xx',s:'----x-------x---',h:'x-x-x-x-x-x-x-x-',
   ld:'d5/2 a4/2 d5/2 d#5/2 d5/4 a4/4|f5/6 e5/2 d5/4 a4/4|d#5/2 a#4/2 d#5/2 g5/2 f5/4 d#5/4|d5/12 -/4|d5/2 a4/2 d5/2 f5/2 g#5/4 g5/4|f5/3 e5/3 f5/2 a5/8|a#5/4 a5/2 f5/2 d5/4 f5/4|e5/4 c#5/4 a5/8'},
  {ch:'g2m g2m d2m d2m d#2M c2m a1M a1M',bs:'x-xxx-xxx-xxx-xo',gt:'X-----X---X-----',k:'x--x--x-x--x--x-',s:'----x-------x---',h:'x-x-O-x-x-x-O-x-',br:1,
   ld:'a#5/6 a5/2 g5/4 d5/4|g5/4 a5/2 a#5/2 d6/8|a5/6 f5/2 d5/4 f5/4|e5/4 d5/12|g5/4 a#5/4 d#6/6 d6/2|c6/4 g5/4 d#5/4 g5/4|a5/2 a#5/2 a5/2 g5/2 e5/4 c#5/4|a5/12 -/4'}]},
 win:{bpm:148,drive:.9,next:'home',parts:[
  {ch:'a2M b1M d2M a2M',bs:'x--xx---x--xx---',gt:'X---X---X-------',k:'x--xx---x-------',s:'----x-------x-xx',h:'x-x-x-x-x-x-x-O-',br:1,end:1,
   ld:'e5/3 c#5/1 e5/4 a5/8|b5/3 a5/1 b5/4 d#6/8|d6/4 c#6/2 b5/2 c#6/2 b5/2 f#5/4|a5/16'}]}};
for(const k in SONG)for(const p of SONG[k].parts){p.ch=p.ch.split(' ').map(c=>({r:midi(c.slice(0,-1)),q:c.at(-1)}));const ev=[];p.ld.split('|').forEach((b,i)=>{let s=0;for(const w of b.split(' ')){const[n,l]=w.split('/');if(n!=='-')ev.push({at:i*16+s,n:midi(n),l:+l});s+=+l}});p.ev={};for(const e of ev)p.ev[e.at]=e;p.len=p.ch.length*16}
/* ----- 楽器 ----- */
function rockKit(ac,out,drive,noise){const G=(v,to)=>{const g=ac.createGain();g.gain.value=v;g.connect(to);return g},F=(type,f,to,q=.7,gain=0)=>{const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.gain.value=gain;b.connect(to);return b};
 const shape=(k,to)=>{const s=ac.createWaveShaper(),c=new Float32Array(1025);for(let i=0;i<1025;i++){const x=i/512-1;c[i]=Math.tanh(x*k+.12)-Math.tanh(.12)}s.curve=c;s.oversample='2x';s.connect(to);return s};
 /* ギターの箱鳴り：ひずませてから、低すぎる音と耳に痛い高音をけずる */
 const cab=(v,to,hi)=>F('highpass',130,F('peaking',1500,F('lowpass',hi,G(v,to),.8),.9,5));
 const echo=ac.createDelay(.6),fb=G(.3,echo);echo.delayTime.value=.27;echo.connect(fb);const wet=F('lowpass',2400,G(.3,out));echo.connect(wet);
 const ldOut=cab(.25,out,4600),ldIn=shape(5+5*drive,ldOut),gtIn=shape(9+9*drive,cab(.25,out,3400)),brOut=G(.62,out),bsIn=shape(1.8,G(.35,out)),dr=G(1,out);ldOut.connect(echo);brOut.connect(echo);
 const osc=(type,f,t,d,to,cent=0)=>{const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.detune.value=cent;o.connect(to);o.start(t);o.stop(t+d);return o};
 const env=(t,a,v,d,r,to)=>{const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setTargetAtTime(v*.72,t+a,.09);g.gain.setTargetAtTime(.0001,t+Math.max(a,d),r);g.connect(to);return g};
 const nz=(t,d,v,type,f,to=dr,f1=f)=>{const n=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();n.buffer=noise;b.type=type;b.frequency.setValueAtTime(f,t);if(f1!==f)b.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);n.connect(b).connect(g).connect(to);n.start(t,Math.random()*.4);n.stop(t+d+.02)};
 const drop=(f0,f1,d,v,t,type='sine',fall=d)=>{const g=ac.createGain(),o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+fall);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(dr);o.start(t);o.stop(t+d+.02)};
 return{
  kick(t,v=1){drop(185,43,.3,1.05*v,t,'sine',.085);nz(t,.014,.5*v,'highpass',2600)},
  snare(t,v=1){drop(290,170,.12,.55*v,t,'triangle',.06);nz(t,.19,.62*v,'highpass',1500);nz(t,.08,.4*v,'bandpass',3400)},
  hat(t,open,v=1){nz(t,open?.24:.045,(open?.2:.17)*v,'highpass',7800)},
  crash(t){nz(t,1.3,.34,'highpass',4200);nz(t,.5,.2,'bandpass',6500)},
  tom(t,f,v=1){drop(f*1.7,f,.26,.75*v,t,'sine',.1);nz(t,.03,.16*v,'bandpass',1200)},
  /* ベース：のこぎり波を低い音だけ通す。はじいた瞬間だけ少し開く */
  bass(t,m,d,v=1){const g=env(t,.005,.6*v,d*.82,.025,bsIn),f=F('lowpass',300,g,3);f.frequency.setValueAtTime(1100,t);f.frequency.setTargetAtTime(260,t,.045);osc('sawtooth',mhz(m),t,d+.14,f);osc('sine',mhz(m),t,d+.14,g)},
  /* 刻みギター：根・5度・オクターブをまとめてひずませる */
  guitar(t,m,d,mute,v=1){const g=env(t,.004,(mute?.2:.26)*v,mute?.05:d*.9,mute?.018:.05,gtIn),f=F('lowpass',mute?900:3200,g,.8);for(const[n,c]of[[0,-6],[7,5],[12,8]])osc('sawtooth',mhz(m+n),t,(mute?.16:d+.28),f,c)},
  /* 主旋律：少しずつずらした3つの音をひずませる。長い音は途中からビブラート */
  lead(t,m,d,br){const g=env(t,.008,.2,d*.9,.035,ldIn),f=mhz(m),os=[osc('sawtooth',f,t,d+.2,g,-9),osc('sawtooth',f,t,d+.2,g,9),osc('square',f/2,t,d+.2,G(.35,g),3)];
   for(const o of os){o.frequency.setValueAtTime(f*.965,t);o.frequency.exponentialRampToValueAtTime(f,t+.035)}
   if(d>.34){const l=ac.createOscillator(),a=ac.createGain();l.frequency.value=5.8;a.gain.setValueAtTime(0,t);a.gain.setValueAtTime(0,t+.18);a.gain.linearRampToValueAtTime(16,t+.34);l.connect(a);for(const o of os)a.connect(o.detune);l.start(t);l.stop(t+d+.2)}
   if(br)this.brass(t,m-12,d)},
  brass(t,m,d,v=1){const g=env(t,.03,.34*v,d*.88,.05,brOut),f=F('lowpass',600,g,1.2);f.frequency.setValueAtTime(500,t);f.frequency.linearRampToValueAtTime(3000,t+.06);f.frequency.setTargetAtTime(1500,t+.07,.12);for(const c of[-11,0,12])osc('sawtooth',mhz(m),t,d+.25,f,c)}}}
/* 1マス（16分音符）ぶんを鳴らす */
function rockStep(kit,song,part,i,t,d){const b=i/16|0,s=i%16,p=part,c=p.ch[b],last=b===p.ch.length-1,fill=s>=8&&(last&&!p.end||b===3&&s>=12&&p.ch.length>4),on=x=>x&&x!=='-',gap=(str,s)=>{let n=1;while(s+n<16&&str[s+n]==='-')n++;return n};
 if(p.end&&last){if(s)return;kit.crash(t);kit.kick(t);kit.snare(t);kit.bass(t,c.r,d*12);kit.guitar(t,c.r,d*14);for(const n of[12,16,19,24])kit.brass(t,c.r+n,d*14,.5);kit.lead(t,p.ev[i].n,d*14);return}
 if(i===0)kit.crash(t);
 if(fill){if(last&&s>=12||s%2===0)s>=14?kit.snare(t,.9):kit.tom(t,[170,130,98,82][(s-8)>>1],.95);if(s%4===0)kit.kick(t)}
 else{if(on(p.k[s]))kit.kick(t,s%4?.86:1);if(on(p.s[s]))kit.snare(t);if(on(p.h[s]))kit.hat(t,p.h[s]==='O',s%4?.75:1)}
 if(on(p.bs[s]))kit.bass(t,c.r-(c.r>40?12:0)+({o:12,5:7}[p.bs[s]]||0),d*Math.min(3,gap(p.bs,s)),s%4?.86:1);
 if(on(p.gt[s]))kit.guitar(t,c.r+(c.r<36?12:0),d*gap(p.gt,s),p.gt[s]==='x');
 if(p.br&&s===0)for(const n of c.q==='m'?[15,19]:[16,19])kit.brass(t,c.r+12+n-(c.r>40?12:0),d*6,.42);
 const l=p.ev[i];if(l)kit.lead(t,l.n,d*l.l,p.br)}
/* ----- 流す ----- */
const bgmVol=()=>S.bgmv??70;
function bgmGain(){if(!AC)return;const v=S.bgm?(bgmVol()/100)**1.5*.5:0,g=bgmOut.gain,t=AC.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(v,t,.04)}
let song='',deck=null;
function bgm(n){if(song===n)return;song=n;stopDeck()}
function stopDeck(fade=.12){if(!deck)return;const o=deck.out;deck=null;o.gain.setTargetAtTime(0,AC.currentTime,fade);setTimeout(()=>o.disconnect(),1200)}
function startDeck(){const q=SONG[song],out=AC.createGain();out.connect(bgmOut);bgmGain();deck={q,out,kit:rockKit(AC,out,q.drive,noiseBuf),part:0,i:0,t:AC.currentTime+.12}}
setInterval(()=>{if(!AC||AC.state!=='running')return;if(!song||!S.bgm||!bgmVol())return stopDeck();if(!deck)startDeck();
 const k=deck,d=60/k.q.bpm/4;if(k.t<AC.currentTime-.3)k.t=AC.currentTime+.05;
 while(k.t<AC.currentTime+.28){if(k.wait){if(k.t<k.wait)return void(k.t=Math.min(k.wait,AC.currentTime+.28));song=k.q.next;return stopDeck(.3)}
  const p=k.q.parts[k.part];rockStep(k.kit,k.q,p,k.i,k.t,d);k.t+=d;if(++k.i>=p.len){k.i=0;if(p.end)k.wait=k.t+.9;else k.part=(k.part+1)%k.q.parts.length}}},60);
/* ----- スイッチと音量 ----- 上の帯・ポーズ・設定に同じものを置く */
const bgmHtml=()=>`<div class="bgmc${S.bgm?'':' off'}"><button type="button" data-bgm aria-pressed="${!!S.bgm}"><i aria-hidden="true">${S.bgm?'🔊':'🔇'}</i> BGM <b>${S.bgm?'ON':'OFF'}</b></button><input type="range" min="0" max="100" step="5" value="${bgmVol()}" data-bgmv aria-label="BGMの音量" style="--v:${bgmVol()}%"></div>`;
function bgmSync(skip){bgmGain();for(const e of document.querySelectorAll('.bgmc')){e.classList.toggle('off',!S.bgm);const b=e.querySelector('button'),r=e.querySelector('input');b.setAttribute('aria-pressed',!!S.bgm);b.querySelector('i').textContent=S.bgm?'🔊':'🔇';b.querySelector('b').textContent=S.bgm?'ON':'OFF';if(r!==skip)r.value=bgmVol();r.style.setProperty('--v',bgmVol()+'%')}}
document.addEventListener('click',e=>{if(!e.target.closest?.('[data-bgm]'))return;S.bgm=!S.bgm;if(S.bgm&&!bgmVol())S.bgmv=70;save();sfx('tap');bgmSync()});
document.addEventListener('input',e=>{if(!e.target.matches?.('[data-bgmv]'))return;S.bgmv=+e.target.value;S.bgm=S.bgmv>0;bgmSync(e.target)});
document.addEventListener('change',e=>{if(e.target.matches?.('[data-bgmv]'))save()});
{const s0=settings;settings=function(){s0();const b=$('cb').querySelector('[data-k="bgm"]');if(b){b.remove();$('cb').querySelector('.tabs').insertAdjacentHTML('beforebegin',bgmHtml())}};$('gear').onclick=()=>{sfx('tap');settings()};
 const p0=pause;pause=function(){const was=B?.paused;p0();if(B?.paused&&!was&&$('res'))$('cb').insertAdjacentHTML('beforeend',bgmHtml())};$('bPause').onclick=()=>pause();
 $('top').insertAdjacentHTML('beforeend',bgmHtml())}
