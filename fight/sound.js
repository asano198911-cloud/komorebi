/* ===== 音 ===== 効果音も曲もその場で合成する（曲はこのゲームのためのオリジナル） */
let AC=null,sfxOut,bgmOut,noiseBuf;
const seVol=()=>{if(sfxOut)sfxOut.gain.value=.5*opt('sev')/100};
function audio(){if(!AC){try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(e){}
 AC=new(window.AudioContext||window.webkitAudioContext)();const cp=AC.createDynamicsCompressor();cp.connect(AC.destination);sfxOut=AC.createGain();seVol();sfxOut.connect(cp);bgmOut=AC.createGain();bgmOut.gain.value=.2;bgmOut.connect(cp);
 noiseBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return AC}
function tone(f0,f1,d,v=.3,type='square',t=AC.currentTime,out=sfxOut){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d+.02)}
function hiss(f,d,v=.4,type='lowpass',t=AC.currentTime,out=sfxOut,f1=f){const n=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();n.buffer=noiseBuf;b.type=type;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);n.connect(b).connect(g).connect(out);n.start(t,Math.random()*.5);n.stop(t+d+.02)}
const SFX={tap(){tone(620,900,.07,.16,'triangle')},no(){tone(200,140,.14,.2)},hit(){hiss(2600,.1,.5,'lowpass',undefined,undefined,400);tone(170,60,.1,.4,'triangle')},heavy(){hiss(1800,.3,.8,'lowpass',undefined,undefined,120);tone(130,34,.32,.8,'sine')},
 whoosh(){hiss(500,.22,.3,'bandpass',undefined,undefined,3200)},ready(){tone(520,1040,.16,.2);tone(780,1560,.2,.12,'triangle')},cut(){hiss(300,.4,.6,'bandpass',undefined,undefined,6000);tone(90,360,.35,.3,'sawtooth')},
 perfect(){[880,1175,1760].forEach((f,i)=>tone(f,f,.22,.18,'triangle',AC.currentTime+i*.05))},ko(){tone(240,30,.6,.6,'sawtooth');hiss(3000,.6,.7,'lowpass',undefined,undefined,80)},heal(){[523,659,784,1047].forEach((f,i)=>tone(f,f*1.01,.35,.14,'sine',AC.currentTime+i*.07))},
 warn(){for(let i=0;i<3;i++)tone(440,300,.3,.25,'sawtooth',AC.currentTime+i*.42)},win(){[523,523,523,698,880,1047].forEach((f,i)=>tone(f,f,i>4?.7:.16,.2,'square',AC.currentTime+[0,.12,.24,.36,.52,.68][i]))},lose(){[392,349,311,233].forEach((f,i)=>tone(f,f*.97,.4,.2,'triangle',AC.currentTime+i*.28))},
 get(){[784,988,1319].forEach((f,i)=>tone(f,f,.25,.16,'triangle',AC.currentTime+i*.08))},gacha(){for(let i=0;i<12;i++)tone(300+i*90,340+i*100,.12,.12,'triangle',AC.currentTime+i*.06)}};
/* 同じ音の重なりと、いちどに鳴る数をおさえる（音割れを防ぐ） */
const sfxAt={},sfxLog=[];
function sfx(n){if(!AC||AC.state!=='running'||!S.se)return;const t=AC.currentTime;if(t-(sfxAt[n]??-9)<.04)return;while(sfxLog.length&&t-sfxLog[0]>.15)sfxLog.shift();if(sfxLog.length>=9&&/^(hit|whoosh|m_|land|tick|guard$)/.test(n))return;sfxAt[n]=t;sfxLog.push(t);try{SFX[n]()}catch(e){}}
/* 曲：1小節16マス。数字は音階の段（A短調）、-は休み */
const TUNE={home:{bpm:112,prog:[0,5,3,4],lead:['7--9--7-5---4---','5--7--5-3---2---','3--5--7-9---7-5-','4---6---8-7-6-4-'],bass:'x--x--x-x--x--x-',k:'x-------x-------',h:'--x---x---x---x-',s:'----x-------x---',w:'triangle'},
 battle:{bpm:152,prog:[0,0,5,6,0,3,4,4],lead:['7-7-9-7-B-9-7-5-','7-7-9-7-5-4-2-4-','5-5-7-9-B---9-7-','6-8-9-8-D---B-8-','7-9-B-9-C-B-9-7-','3-5-7-5-A-9-7-5-','4-6-8-6-B-A-8-6-','B-B-A-8-B---D---'],bass:'x-xxx-xxx-xxx-xx',k:'x---x---x---x-x-',h:'x-x-x-x-x-x-x-x-',s:'----x-------x--x',w:'sawtooth'},
 boss:{bpm:166,prog:[0,1,0,6,0,1,3,4],lead:['7--7--8-7-5-4---','8--8--A-8-6-5---','7--7--B-A-9-7---','D---B---A---8---','E--E--C-B-9-7---','8-A-8-A-C-A-8---','A-9-A-9-C-A-9-7-','B---8---D-B-8-6-'],bass:'xxx-xxx-xxx-xxxx',k:'x--x--x-x--x--x-',h:'x-xxx-xxx-xxx-xx',s:'----x-------x-xx',w:'sawtooth'}};
const SC=[0,2,3,5,7,8,10],deg=n=>57+12*Math.floor(n/7)+SC[((n%7)+7)%7],mhz=m=>440*2**((m-69)/12);
let song='',stepN=0,nextT=0;
function bgm(n){if(song===n)return;song=n;stepN=0;if(AC)nextT=AC.currentTime+.08}
setInterval(()=>{if(!AC||AC.state!=='running'||!song||!S.bgm)return;const q=TUNE[song],d=60/q.bpm/4;if(nextT<AC.currentTime-.3)nextT=AC.currentTime+.05;
 while(nextT<AC.currentTime+.25){const bar=(stepN/16|0)%q.prog.length,i=stepN%16,r=q.prog[bar],t=nextT;
  if(q.bass[i]==='x')tone(mhz(deg(r-7)-12),mhz(deg(r-7)-12),d*1.5,.42,q.w==='triangle'?'triangle':'sawtooth',t,bgmOut);
  if(q.k[i]==='x')tone(150,40,.16,1,'sine',t,bgmOut);if(q.s[i]==='x')hiss(1800,.13,.6,'highpass',t,bgmOut);if(q.h[i]==='x')hiss(8000,.04,.18,'highpass',t,bgmOut);
  if(i%8===0)for(const k of[0,2,4])tone(mhz(deg(r+k)),mhz(deg(r+k)),d*7,.09,'triangle',t,bgmOut);
  const l=q.lead[bar%q.lead.length][i];if(l!=='-'){const f=mhz(deg(parseInt(l,16)));tone(f,f,d*2.6,.17,'square',t,bgmOut);tone(f*1.005,f*1.005,d*2.2,.07,'sawtooth',t,bgmOut)}
  stepN++;nextT+=d}},60);
const wake=()=>{try{audio();if(AC.state!=='running')AC.resume()}catch(e){}};for(const e of['pointerup','keydown'])addEventListener(e,wake,true);
document.addEventListener('visibilitychange',()=>{if(AC)document.hidden?AC.suspend():AC.resume()});
