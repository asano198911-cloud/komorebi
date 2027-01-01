/* ===== 音 ===== 効果音も曲もその場で合成する（曲はこのゲームのためのオリジナル） */
let AC=null,sfxOut,bgmOut,noiseBuf;
const seVol=()=>{if(sfxOut)sfxOut.gain.value=.5*opt('sev')/100};
function audio(){if(!AC){try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(e){}
 AC=new(window.AudioContext||window.webkitAudioContext)();const cp=AC.createDynamicsCompressor();cp.connect(AC.destination);sfxOut=AC.createGain();seVol();sfxOut.connect(cp);bgmOut=AC.createGain();bgmOut.gain.value=0;bgmOut.connect(cp);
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
const wake=()=>{try{audio();if(AC.state!=='running')AC.resume()}catch(e){}};for(const e of['pointerup','keydown'])addEventListener(e,wake,true);
document.addEventListener('visibilitychange',()=>{if(AC)document.hidden?AC.suspend():AC.resume()});
