/* ===== 必殺技をえらぶ ===== MAXのカードをタップ → 出す技をえらぶ。もう一度同じカードをタップすると、前に使った技がすぐ出る */
OPT.wz=['必殺技の出し方',[1,0],['えらぶ','すぐ出す'],0];
let pickU=null;
const KINDN={one:'単体',all:'全体',front:'前列',lane:'縦1列',rand:'連撃',heal:'回復'},wazaOf=u=>u.aw&&WEP[u.id]?[spOf(u.id),spOf(u.id,1)]:[spOf(u.id)];
function wazaClose(){if(!pickU)return;pickU=null;$('pick').hidden=true;document.querySelectorAll('.wc.sel').forEach(e=>e.classList.remove('sel'))}
function wazaFire(u,n){const l=wazaOf(u);wazaClose();if(!B||B.over||u.hp<=0||u.rage<100||B.queue.includes(u))return sfx('no');u.sp=l[n]||l.at(-1);const o=S.own[u.id];if(o&&l.length>1&&o.ws!==n){o.ws=n;save()}sfx('ready');if(B.choose)B.choose(u);else B.queue.push(u);B.dirty=1}
castCard=function(slot){const u=B?.units.find(u=>!u.side&&u.slot===slot);if(!u||B.paused||B.over)return;if(u.hp<=0||u.rage<100){wazaClose();return sfx('no')}if(B.queue.includes(u))return;
 const l=wazaOf(u),def=Math.min(S.own[u.id]?.ws??l.length-1,l.length-1);if(pickU===u||B.auto||!opt('wz'))return wazaFire(u,B.auto?l.length-1:def);
 wazaClose();pickU=u;sfx('tap');document.querySelector(`.wc[data-u="${slot}"]`)?.classList.add('sel');
 const row=(s,n)=>`<button type="button" data-w="${n}" class="${s.aw?'aw ':''}${n===def?'on':''}"><small>${s.aw?'MAX必殺技':'必殺技'}<i>${KINDN[s.kind]}</i>${s.hits>1?`<i>${s.hits}ヒット</i>`:''}</small><b>${s.name}</b><span>${s.note||noteOf(s)}</span></button>`;
 const w=WEP[u.id],d=$('pick');d.style.setProperty('--a',EL[u.f.el][0]);d.innerHTML=`<p><b>${u.f.name}</b><span>カードをもう一度タップで「${l[def].name}」</span></p>${l.map(row).join('')}${l.length<2&&w?`<button type="button" class="lk" disabled><small>MAX必殺技</small><b>${w[1]}</b><span>武器覚醒をすると使えます</span></button>`:''}`;d.hidden=false};
{const d=document.createElement('div');d.id='pick';d.hidden=true;d.setAttribute('role','group');d.setAttribute('aria-label','必殺技をえらぶ');$('war').append(d);
 d.addEventListener('pointerdown',e=>{e.preventDefault();if(tapRing())return;const b=e.target.closest('[data-w]');if(b&&pickU)wazaFire(pickU,+b.dataset.w)});
 d.addEventListener('click',e=>{const b=e.detail===0&&e.target.closest('[data-w]');if(b&&pickU)wazaFire(pickU,+b.dataset.w)});
 $('cv').addEventListener('pointerdown',()=>wazaClose());
 const s0=UI.sync;UI.sync=()=>{s0();if(pickU&&(!B||B.over||B.auto||B.ring||B.go||pickU.hp<=0||pickU.rage<100||!B.units.includes(pickU)))wazaClose();else if(pickU)document.querySelector(`.wc[data-u="${pickU.slot}"]`)?.classList.add('sel')};
 /* 出し終わったら、いつもの技（覚醒していればMAX必殺技）にもどす */
 const sp0=special;special=async function(u,q){wazaClose();await sp0(u,q);const l=wazaOf(u);if(!u.side&&l.length>1)u.sp=l[1]}}
