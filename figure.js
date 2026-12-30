/* 人物: 輪郭線を使わず、面の陰影・髪の束・布のしわで立体に見せる。座標は 40 0 220 620 */
let uid=0;
const THIN='stroke-width="1.2"',FOLD='stroke="#43263a" stroke-opacity=".22" stroke-width="2"';
const bow=(x,y,s,f)=>`<g transform="translate(${x} ${y}) scale(${s})">${p('M0 0L-5 22L-11 17ZM0 0L5 22L11 17Z',f)+p('M0 0Q-18 -13 -17 1Q-17 13 0 0Q18 -13 17 1Q17 13 0 0Z',f)+p('M-3 0Q-10 -4 -14 0M3 0Q10 -4 14 0','none',FOLD)+c(0,0,3.6,f)}</g>`;
function pat(kind,a,b){const id='p'+(++uid);flat=true;const q={dot:[11,r(0,0,11,11,a)+c(5.5,5.5,1.9,b)],stripe:[9,r(0,0,9,9,a)+r(0,0,9,3.6,b)],check:[14,r(0,0,14,14,a)+r(0,0,14,4,b,0,'opacity=".55"')+r(0,0,4,14,b,0,'opacity=".55"')+r(0,9,14,.8,b)+r(9,0,.8,14,b)],flower:[26,r(0,0,26,26,a)+petals(8,8,5,3.4,2.3,3,b)+c(8,8,1.5,'#ffd34d')+petals(20,20,5,2.2,1.5,2,b)+c(20,20,1,'#ffd34d')+p('M14 6q3 1 3 4M4 18q3 -1 5 2','none','stroke="#5da36a" stroke-width="1"')],star:[24,r(0,0,24,24,a)+p('M7 3L8.2 6.8L12 8L8.2 9.2L7 13L5.8 9.2L2 8L5.8 6.8Z',b)+c(18,18,1.1,b)+c(17,5,.7,b)+c(5,19,.7,b)]}[kind];flat=false;
 return[`<defs><pattern id="${id}" width="${q[0]}" height="${q[0]}" patternUnits="userSpaceOnUse"><g stroke="none">${q[1]}</g></pattern></defs>`,`url(#${id})`]}
const n1=v=>Math.round(v*10)/10;
const raw=(d,f,x='')=>`<path d="${d}" fill="${f}" stroke="none" ${x}/>`;
const ln=(d,col,w,o=1)=>`<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" opacity="${o}"/>`;
const F=(id,s)=>`<g filter="url(#${id})">${s}</g>`;
/* 太さの変わる管: 腕・そで・髪の束 [[x,y,太さ],...] */
function smooth(q){let d='';for(let i=0;i<q.length-1;i++){const a=q[i-1]||q[i],b=q[i],e=q[i+1],f=q[i+2]||e;d+=`C${n1(b[0]+(e[0]-a[0])/6)} ${n1(b[1]+(e[1]-a[1])/6)} ${n1(e[0]-(f[0]-b[0])/6)} ${n1(e[1]-(f[1]-b[1])/6)} ${n1(e[0])} ${n1(e[1])}`}return d}
function tube(pts){const L=[],R=[];pts.forEach((q,i)=>{const a=pts[i-1]||q,b=pts[i+1]||q,dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1,w=q[2]/2;L.push([q[0]-dy/m*w,q[1]+dx/m*w]);R.unshift([q[0]+dy/m*w,q[1]-dx/m*w])});return`M${n1(L[0][0])} ${n1(L[0][1])}${smooth(L)}L${n1(R[0][0])} ${n1(R[0][1])}${smooth(R)}Z`}
const mline=pts=>`M${n1(pts[0][0])} ${n1(pts[0][1])}${smooth(pts)}`;
/* 布: 形 + 切り抜いた中にぼかした影としわ */
function cloth(d,f,folds='',big=''){const id='k'+(++uid);return`<clipPath id="${id}"><path d="${d}"/></clipPath>`+F('form'+big,raw(d,f))+`<g clip-path="url(#${id})">${folds}</g>`}
const dk=(d,o=.3)=>raw(d,'#4a1c48',`opacity="${o}" filter="url(#b3)"`),lt=(d,o=.4)=>raw(d,'#fff',`opacity="${o}" filter="url(#b3)"`);
const cr=(d,w=2.4,o=.28)=>`<path d="${d}" fill="none" stroke="#4a1c48" stroke-width="${w}" opacity="${o}" filter="url(#b1)"/><path d="${d}" transform="translate(-2 -1.6)" fill="none" stroke="#fff" stroke-width="${w*.7}" opacity="${o*1.1}" filter="url(#b1)"/>`;

/* ----- からだ ----- */
let SK='#f7cdb4';
const AL=[[115,168,16],[110.5,192,16.5],[108.5,218,14],[104.5,250,13.5],[101,288,8.6]],AR=[[185,168,16],[195,194,16.5],[208,220,14],[211.5,231,14.5],[203,246,13.5],[185,266,9]];
const HL='M97 286C94 295 92 304 92.5 311C93 318 95 327 97.5 327C99.5 327 99.6 323 100 320C100.4 326 102 329 103.6 328C105 327 105 321 105 317C106 321 108 322 109 320C110 315 109 307 107.5 302C110 305 112 311 113.6 310C115.4 308 112 298 106 287Z';
const HR='M189 260C182 262 173 267 168.6 272C166 275 168 278 171.6 276.4C167.4 280 166 284.6 169.6 284.4C167.6 288.6 170.6 290.6 174 288C174.4 291.6 178 291.4 180.6 287.4C187 283 192 275 194 268Z';
const sh=()=>mix(SK,'#8c2f2a',.5);
const skin=d=>F('skin',raw(d,SK));
const arms=()=>skin(tube(AL))+skin(HL)+ln('M97 312L98 321M101 314L101.6 322M105 310L105.4 316',sh(),.8,.5)+skin(tube(AR))+skin(HR)+ln('M172 276.6L180 273M170.6 284L179 279.6M175 287.6L182 283',sh(),.9,.55);
const LEG='M117 288C113 322 115 372 122.5 420C124 432 122 444 120.4 462C119 492 125 530 128.6 574H140.6C141.4 540 146.6 500 146 468C146 452 143.6 444 144.6 428C147.6 390 149.4 350 149.4 316L149 288Z';
const legs=()=>mir(skin(LEG)+raw('M126 428Q133 422 140 428Q141 438 134 440Q127 438 126 428Z',sh(),'opacity=".13" filter="url(#b3)"')+raw('M128 330Q134 370 132 410Q126 370 128 330Z','#fff','opacity=".3" filter="url(#b3)"'));
const trunk=()=>skin('M139 100C140 122 140 136 137 146C131 153 119 156 111 163C113 190 122 220 129 250L118 292H182L171 250C178 220 187 190 189 163C181 156 169 153 163 146C160 136 160 122 161 100Z')+raw('M136 120Q150 134 164 120L163.4 146Q152 153 139 142Z',sh(),'opacity=".5" filter="url(#b1)"')+ln('M126 162Q138 160 146 166M174 162Q162 160 154 166',sh(),1.5,.32)+ln('M146 150L148 164M154 150L152 164',sh(),1,.2)+raw('M118 160Q128 156 136 158Q126 162 118 168Z','#fff','opacity=".4" filter="url(#b1)"');

/* ----- 服 ----- */
const NK={round:'C139 164 145 169 150 169C155 169 161 164',v:'L150 188L',high:'C142 151 158 151',boat:'C137 160 163 160'};
const torso=(h,neck,f,o={})=>{const fl=o.fl||0,k=(h-250),X=171+Math.min(12,k*.36)+fl,nk=neck==='boat'?[128,154]:[137,neck==='high'?144:152];
 return cloth(`M${nk[0]} ${nk[1]}${NK[neck]} ${300-nk[0]} ${nk[1]}C172 156 181 158 188 164C192 172 190 188 185 204C181 222 ${172+fl*.7} 236 ${171+fl} 250C${171+fl} ${250+k*.4} ${X-1} ${250+k*.7} ${X} ${h}Q${150+8} ${h+7} 150 ${h+4}Q138 ${h+7} ${300-X} ${h}C${301-X} ${250+k*.7} ${129-fl} ${250+k*.4} ${129-fl} 250C${128-fl*.7} 236 119 222 115 204C110 188 108 172 112 164C119 158 128 156 ${nk[0]} ${nk[1]}Z`,f,
 dk('M176 180Q170 214 164 250L166 300H196V170Z',.22)+dk('M128 214Q150 226 172 214Q164 232 150 232Q134 232 128 214Z',.17)+lt('M122 172Q132 176 134 196Q132 210 124 204Q118 188 122 172Z',.36)+lt('M160 178Q168 180 168 198Q164 208 158 200Z',.18)+cr('M118 206Q132 220 136 240M184 208Q172 224 168 242M130 252Q142 246 156 250')+cr(`M132 ${h-4}Q136 ${h-16} 134 ${h-26}M166 ${h-3}Q162 ${h-18} 166 ${h-28}`,2,.2)+(o.x||''))};
const along=(A,t,add)=>{const q=A.slice(0,t).map((v,i)=>[v[0],v[1],v[2]+(Array.isArray(add)?add[i]:add)]);return q};
const slv=(f,A,t,add,end)=>{const q=along(A,t,add);if(end)q.push(end);const a=q[0],l=A===AL;return cloth(tube([[a[0]+(l?3:-3),a[1]-7,a[2]*.55],...q]),f,cr(l?'M102 188Q110 194 118 190M101 214Q108 220 116 214':'M188 192Q196 198 206 190M202 226Q206 230 217 226M200 218Q206 224 216 216',2,.24))};
const sleeve=(k,f,a=5)=>k==='short'?slv(f,AL,1,[a+2],[109.5,196,19+a])+slv(f,AR,1,[a+2],[196.5,196,19+a]):k==='long'?slv(f,AL,4,a,[101.5,282,12+a*.7])+slv(f,AR,5,a,[188,263,12+a*.7]):
 [[-1,110,180],[1,190,180]].map(([s,x,y])=>cloth(`M${x-s*5} ${y-20}C${x+s*12} ${y-20} ${x+s*18} ${y-4} ${x+s*15} ${y+14}C${x+s*10} ${y+21} ${x-s*5} ${y+22} ${x-s*9} ${y+15}C${x-s*12} ${y} ${x-s*11} ${y-14} ${x-s*5} ${y-20}Z`,f,cr(`M${x+s} ${y-16}Q${x+s*5} ${y} ${x+s*3} ${y+17}M${x+s*8} ${y-12}Q${x+s*12} ${y+2} ${x+s*9} ${y+16}M${x-s*4} ${y-10}Q${x-s*5} ${y+4} ${x-s*3} ${y+16}`,1.8,.26))).join('');
const skirt=(len,w,f,n=6,top=248)=>{const L=len-top,x=t=>150+t*w,q=[];for(let i=0;i<=n;i++)q.push(-1+2*i/n);
 let hem='';for(let i=n;i>0;i--){const a=q[i],b=q[i-1],m=(a+b)/2;hem+=`Q${n1(x(m))} ${n1(len+10-9*m*m)} ${n1(x(b))} ${n1(len+5-9*b*b)}`}
 const folds=q.slice(1,-1).map((t,i)=>{const e=x(t),y=len+8,wd=w/n;return dk(`M${150+t*18} ${top+16}Q${n1(150+t*w*.72)} ${n1(top+L*.55)} ${n1(e-wd*.12)} ${y}L${n1(e+wd*.7)} ${y}Q${n1(150+t*w*.8)} ${n1(top+L*.55)} ${150+t*18} ${top+16}Z`,.34)+lt(`M${150+t*18-2} ${top+24}Q${n1(150+t*w*.66)} ${n1(top+L*.55)} ${n1(e-wd*.75)} ${y}L${n1(e-wd*.25)} ${y}Z`,.3)}).join('');
 return cloth(`M129 ${top}C${n1(150-Math.min(40,w*.62))} ${n1(top+Math.min(30,L*.25))} ${n1(150-w*.86)} ${n1(top+L*.6)} ${150-w} ${len-4}${`L${x(-1)} ${len-4}`}L${x(-1)} ${len-4}${''}`.replace(/L.*$/,'')+hem.split('Q').reverse().slice(0,0).join('')+(()=>{let d='';for(let i=0;i<n;i++){const a=q[i],b=q[i+1],m=(a+b)/2;d+=`Q${n1(x(m))} ${n1(len+10-9*m*m)} ${n1(x(b))} ${n1(len+5-9*b*b)}`}return d})()+`C${n1(150+w*.86)} ${n1(top+L*.6)} ${n1(150+Math.min(40,w*.62))} ${n1(top+Math.min(30,L*.25))} 171 ${top}Z`,f,folds+dk(`M124 ${top}H176L184 ${top+16}Q150 ${top+8} 116 ${top+16}Z`,.3),'L')};
const PT={flare:'M129 247C122 262 114 286 114 312C113 350 119 396 122 432C119 474 108 536 100 588Q124 599 148.4 589C148 540 145 486 145.4 440C147 400 148.6 356 148.6 322L150 312V247Z',wide:'M129 247C120 264 112 290 111 318C108 400 104 500 101 588Q124 598 147.6 588C149 500 148.6 400 148.6 326L150 314V247Z',baggy:'M126 247C114 266 108 300 108 336C106 390 112 430 110 470C106 510 112 548 116 564Q132 571 146 563C147 520 149 480 147.6 440C149 400 148.4 360 148.4 334L150 322V247Z'};
const trousers=(k,f,o={})=>{const both=`${PT[k]}`,seam='M121 266Q115 300 117 350Q120 400 125 436Q122 500 '+(k==='baggy'?'118 560':'110 586');
 return mir(cloth(both,f,lt('M124 290Q138 300 136 390Q132 412 126 390Q120 340 124 290Z',o.fade??.3)+lt('M124 460Q134 480 130 560Q122 560 120 520Z',(o.fade??.3)*.8)+dk('M150 300Q144 380 142 440Q146 520 146 590H156V300Z',.3)+cr('M150 316Q138 312 126 318M149 324Q140 326 134 334',2.2,.3)+cr('M121 428Q132 434 143 426M121 440Q130 446 142 442M119 552Q130 560 146 552M114 568Q128 576 147 566',2.2,.26)+(o.jean?ln(seam,'#ffd9a0',1,.55)+ln('M127 264Q130 278 146 276','#ffd9a0',1.2,.8):''),'L'))+(o.jean?ln('M150 262V304Q149 312 143 314','#ffd9a0',1.1,.7)+c(150,254,2.6,'#e8b85a'):'')};
const band=(f,y=246)=>cloth(`M128.4 ${y}Q150 ${y+5} 171.6 ${y}L173 ${y+10}Q150 ${y+16} 127 ${y+10}Z`,f);
const T=(kind,a,b,f)=>()=>{const q=pat(kind,a,b);return q[0]+f(q[1])};
const collar=f=>mir(F('form',raw('M137 143C132 148 130 153 130 158L141 172L150 161C144 158 139 152 137 143Z',f)));
const shoe=(f,k='flat',s='#fff')=>mir(k==='boot'?cloth('M120 494Q134 499 148 494C149 530 143 560 142.6 578C144 588 144 600 141 606Q129 612 117 607C115 598 122 588 125 578C126 550 119 520 120 494Z',f,cr('M122 572Q132 580 143 572M121 552Q132 556 142 548',2.4,.34)+lt('M126 504Q132 540 130 570Q124 540 126 504Z',.4))+raw('M116 604Q129 610 141.6 603L141 609Q129 614 117 610Z','#3a2030'):
 k==='sneak'?skin('M128 566H141L142 584H126Z')+cloth('M126 577Q134 581 142 577C145 588 145 598 142 604H115C113 594 123 588 126 577Z',f,cr('M128 588Q134 591 140 587',1.4,.3))+cloth('M114 600Q129 605 143 600L142.6 608Q129 613 115 609Z',s)+ln('M128 584L140 586M126 589L140 591M124 594L139 596','#fff',1.6)+ln('M128 584L140 586M126 589L140 591M124 594L139 596','#6b4a6a',.5,.6):
 skin('M128.6 566H140.6C141 580 144 592 139 602Q129 607 119 602C119 594 128 584 128.6 566Z')+(k==='heel'?cloth('M118 595C122 587 126 592 130 593C135 594 141 590 142 585C145 596 143 606 138 610Q129 613 120 609C117 606 116 600 118 595Z',f,lt('M121 598Q126 594 130 598Q126 604 121 598Z',.7))+ln('M127.4 575Q134 579 141 575',f,2.6)+c(134,577,1.4,'#ffe39a'):cloth('M117 594C120 588 126 595 131 595C136 595 141 589 142.4 582C146 596 143 605 139 608Q129 612 118 608C115 604 115 598 117 594Z',f,lt('M120 599Q125 596 129 600Q125 604 120 599Z',.6))+bow(129,598,.3,s)));
const outer=(f,h,col,x='')=>sleeve('long',f,8)+mir(`<g filter="url(#drop)">${cloth(`M137 148C126 154 116 157 111 163C106 176 110 192 114 208C117 226 116 240 ${h>330?110:114} 262L${h>330?100:112} ${h}Q${h>330?116:122} ${h+6} 134 ${h}C137 ${h-70} 135 220 131 186Z`,f,cr(`M118 200Q124 230 120 ${h-10}M128 250Q124 ${(h+250)/2} 128 ${h}`,3,.26)+lt('M116 168Q124 170 124 196Q118 200 114 190Z',.3))}</g>`+cloth('M137 146C130 152 126 158 122 166L128 182L124 186L136 218C138 196 134 172 141 154Z',col,lt('M126 168L134 158L132 190Z',.25)))+x;
const bagArt=(k,f,g)=>`<g filter="url(#drop)">`+(k==='tote'?ln('M88 352C90 320 96 314 102 314C108 314 114 320 116 352',edge(g),4.6)+ln('M88 352C90 320 96 314 102 314C108 314 114 320 116 352',g,3)+cloth('M75 350Q102 354 129 350L125 408Q102 412 79 408Z',f,cr('M88 354Q92 380 88 406M118 354Q114 380 116 406',2.4,.2)+dk('M75 350H129V356Q102 361 75 356Z',.25)):k==='hand'?ln('M86 350C84 322 92 314 102 314C112 314 120 322 118 350',edge(g),6)+ln('M86 350C84 322 92 314 102 314C112 314 120 322 118 350',g,4)+ln('M86 346C85 324 92 316 101 315.6','#fff',1.2,.5)+cloth('M76 346Q102 341 128 346Q134 368 134 388Q102 396 70 388Q70 368 76 346Z',f,dk('M70 378H134V396H70Z',.3)+lt('M78 350Q90 347 100 350Q92 356 80 356Z',.5))+cloth('M75 346Q102 341 129 346Q130 362 122 369Q102 377 82 369Q74 362 75 346Z',mix(f,'#ffffff',.08),lt('M80 350H108V354H80Z',.4))+ln('M79 349Q79 361 85 366Q102 373 119 366Q125 361 125 349','#ffe2b8',.9,.8)+r(96,362,12,11,'#ffcf55',2.5)+c(102,367.5,1.6,'#a8741a'):ln('M80 362C78 324 92 314 102 314C112 314 126 324 124 362',edge(g),4.4)+ln('M80 362C78 324 92 314 102 314C112 314 126 324 124 362',g,3)+c(102,374,28,f)+[24,19,14,9,4].map(q=>`<circle cx="102" cy="374" r="${q}" fill="none" stroke="${g}" stroke-width="2.4" stroke-dasharray="4 2.4" opacity=".7"/>`).join(''))+'</g>';

/* ----- 髪 ----- */
const rng=q=>()=>(q=(q*16807)%2147483647)/2147483647;
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const HGm=new Set();
function hg(f){const id='h'+f.slice(1);if(!HGm.has(id)){HGm.add(id);const D=mix(f,'#2c0f12',.42),B=mix(f,'#2c0f12',.12),L=mix(f,'#ffdfae',.36);document.getElementById('defs').insertAdjacentHTML('beforeend',`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="24" x2="0" y2="235">${[[0,B],[.05,f],[.1,L],[.17,f],[.32,D],[.46,B],[.62,f],[.72,L],[.85,f],[1,mix(f,'#fff1dc',.2)]].map(q=>`<stop offset="${q[0]}" stop-color="${q[1]}"/>`).join('')}</linearGradient>`)}return`url(#${id})`}
const tint=(f,k)=>k<0?mix(f,'#2c0f12',-k):mix(f,'#ffd9a0',k);
/* 束を重ねる: 奥は暗く、手前は明るく。最後に細い毛の線 */
function locks(f,L,q,base=0){let s='',t='';L.forEach((a,i)=>{const k=base+(q()-.5)*.13;s+=raw(tube(a),hg(tint(f,Math.round(k*20)/20)));for(let j=0;j<3;j++){const o=(q()-.5)*.8,u=q()<.5;t+=ln(mline(a.map(v=>[v[0]+o*v[2]*.9,v[1]])),u?mix(f,'#ffe2b8',.5):mix(f,'#2c0f12',.5),u?.7:.6,.22)}});return s+t}
const flip=L=>L.map(a=>a.map(v=>[300-v[0],...v.slice(1)]));
/* 分け目から耳へ流れる頭頂 */
function crown(px,o={}){const mk=(sx,m)=>{const O=[[sx,25],[137,25.6],[121.6,39],[115.6,64],[o.tuck??111,o.end??102]],N=[[sx+1,42],[141.4,49.4],[131,54.6],[124.6,67],[o.tuck?124:118,o.end??100]],R=[];for(let k=10;k>=0;k--){const t=k/10;R.push(O.map((v,i)=>[...lerp(v,N[i],t),[5,8,9,8.5,o.tuck?1.5:.8][i]]));const z=R[R.length-1][4];if(!o.tuck&&!o.end){z[1]+=(k*7)%4*7;z[0]-=1.5}}return R.reverse()};return[...mk(px),...flip(mk(300-px))]}
const long=(q,n,y0,y1,wave=6)=>Array.from({length:n},(_,k)=>{const t=k/(n-1),ph=q()*1.2,yy=y1-(1-Math.abs(t-.45))*-8-q()*22,x0=115+t*6,w=7+q()*4;return[[x0,y0,5],[110.5+t*8,102,w],[108+t*12+Math.sin(ph)*wave*.2+wave*.15,130,w+1.5],[108+t*11-wave*.55,154,w+1],[106+t*12+wave*.55,176,w],[106+t*12-wave*.55,yy-8,5],[102+t*17+wave*.4,yy+8,.6]]});
const scalp=f=>raw('M117 92C113 48 126 25 150 25C174 25 187 48 183 92L176 98Q178 60 150 44Q122 60 124 98Z',mix(f,'#2c0f12',.25));
const H=(f,back,front,o={})=>{const q=rng(o.seed||7);return{back:F('hair',(o.behind?o.behind(q):'')+raw(back,mix(f,'#2c0f12',.42))+(o.backL?locks(f,o.backL(q),q,-.28):'')),front:raw('M124 68Q131 53 142 48Q150 46 158 48Q169 53 176 68L176 78Q167 59 157 53Q149 50.6 141 54Q131 60 124 78Z','#a8482f','opacity=".42" filter="url(#b1)"')+F('hair',(o.noscalp?'':scalp(f))+locks(f,front(q),q,.02)+(o.noscalp?'':raw('M121 52Q128 38 146 33Q147 36 143 40Q131 45 124 58Z',mix(f,'#fff3dc',.72),'opacity=".34" filter="url(#b1)"')+raw('M179 52Q172 38 158 33Q155 36 159 40Q170 45 176 58Z',mix(f,'#fff3dc',.72),'opacity=".26" filter="url(#b1)"')))+(o.over||'')}};
const BK={long:'M119 60C110 100 106 130 107 160C108 182 116 192 128 178L172 178C184 192 192 182 193 160C194 130 190 100 181 60Q150 20 119 60Z',bob:'M118 60C108 92 108 116 114 130Q126 138 138 130H162Q174 138 186 130C192 116 192 92 182 60Q150 20 118 60Z',up:'M119 60C117 78 120 88 127 93Q150 100 173 93C180 88 183 78 181 60Q150 24 119 60Z'};
const backLong=q=>{const a=long(q,8,70,204,11);return[...a,...flip(long(q,8,70,204,11))]};
const bangs=(q,jag=0)=>Array.from({length:13},(_,k)=>{const x=125+k*4.2;return[[150+(x-150)*.35,27,4],[150+(x-150)*.85,42,7],[x,50,7],[x+(q()-.5)*3+jag*(q()-.5)*7,64+(q()-.5)*(4+jag*12),1.4]]});
const STY={
 wave:f=>H(f,BK.long,q=>[...long(q,9,66,206,14),...flip(long(q,9,66,206,14)),...crown(156)],{backL:backLong,seed:11}),
 straight:f=>H(f,BK.long,q=>[...long(q,8,66,214,2),...flip(long(q,8,66,214,2)),...crown(150)],{backL:backLong,seed:5}),
 messy:f=>H(f,BK.long,q=>[...long(q,8,66,194,14),...flip(long(q,7,66,198,15)),...crown(144),...bangs(q,1.6).filter((_,i)=>i%2),...Array.from({length:9},()=>{const x=126+q()*48,s=q()<.5?-1:1;return[[x,34,1.4],[x+s*6,24-q()*4,1.2],[x+s*13,27+q()*8,.4]]})],{backL:backLong,seed:23}),
 bob:f=>H(f,BK.bob,q=>{const s=Array.from({length:8},(_,k)=>[[119+k*.6,60,6],[113+k*1.3,88,9],[111+k*1.8,110,9],[115+k*1.8,126,6],[122+k*1.6,133-k*.8,1]]);return[...s,...flip(s),...crown(150,{end:84}),...bangs(q)]},{seed:9}),
 tail:f=>H(f,BK.up,q=>[...crown(158,{tuck:122,end:80}),...[[[124,64,3],[120,88,4],[122,112,.6]],[[176,64,3],[180,88,4],[177,110,.6]]]],{seed:3,noscalp:false,behind:q=>locks(f,Array.from({length:11},(_,k)=>[[172,40+k*.7,7],[190+k*1.5,40+k*2,10],[204+k*1.1-4,70+k,11],[202-k*1.2,112,11],[196+k*1.4,156,9],[190+k*1.6,196+k*2,.8]]),q,-.05)}),
 up:f=>H(f,BK.up,q=>[...crown(154,{tuck:122,end:80}),[[125,62,2.4],[120,86,3],[123,112,.5]],[[175,62,2.4],[180,86,3],[177,114,.5]]],{seed:13,behind:q=>locks(f,Array.from({length:10},(_,k)=>{const a=k*.63,R=13;return[[150+Math.cos(a)*R,18+Math.sin(a)*R*.8,6],[150+Math.cos(a+1)*R,18+Math.sin(a+1)*R*.8,8.5],[150+Math.cos(a+2)*(R-4),18+Math.sin(a+2)*(R-4)*.8,2]]}),q,.02)+raw(tube([[138,18,10],[150,10,14],[162,19,9]]),hg(f))}),
 braid:f=>H(f,BK.up,q=>[...crown(156,{tuck:121,end:92}),...Array.from({length:18},(_,i)=>{const y=104+i*7,x=117-(i<5?i:5)*1.1,s=i%2?1:-1,w=10.5-i*.18;return[[x+s*7,y-5,3],[x+s*3,y+1,w],[x-s*4,y+8,4]]}),[[112,228,6],[111,240,8],[114,256,.6]]],{seed:17}),
 curly:f=>H(f,BK.bob,q=>Array.from({length:90},()=>{const a=Math.PI*(1+q()),R=30+q()*13,x=150+Math.cos(a)*R*1.08,y=64+Math.sin(a)*R+(q()<.4&&Math.abs(x-150)>25?q()*52:0),t=q()*6;return[0,1,2,3,4].map(j=>[x+Math.cos(t+j*1.15)*4.6,y+Math.sin(t+j*1.15)*4.6,[3,5,5.6,5,3][j]])}),{seed:31}),
 short:f=>H(f,'M122 66Q120 30 150 28Q180 30 178 66L174 82H126Z',q=>Array.from({length:26},(_,k)=>{const t=k/25,x=123+t*54;return[[146+(x-146)*.5,30-q()*2,4],[x-(1-t)*3,31+Math.abs(t-.5)*22,9],[x+(t<.1||t>.9?0:6),50+Math.abs(t-.5)*36+q()*4,1.4]]}),{seed:41,noscalp:true}),
 bald:f=>H(f,'M122 74Q118 64 122 60L130 90Z',q=>[...[0,1,2].map(k=>[[125-k*.6,62+k*4,2],[121.5,74+k*3,5],[125,90+k*2,1]]),...flip([0,1,2].map(k=>[[125-k*.6,62+k*4,2],[121.5,74+k*3,5],[125,90+k*2,1]]))],{noscalp:true})};
const pinB=(x,y,s,f)=>`<g filter="url(#drop)">${bow(x,y,s,f)}</g>`;

/* ----- 顔 ----- */
/* 少し左を向いた顔。中心線は x=145 あたり */
const FACEP='M125 70C124 78 124 86 126.4 93.4C128.6 100.6 133 106.4 138.6 110C142 112.2 144.6 112.8 147.4 112.7C151 112.5 154.8 111 158.6 108.4C165.6 103.6 171 97.4 173.4 90C175 84 175.6 77 175 70C175 48 166 36 150 36C134 36 125 48 125 70Z';
const soft=(d,f,o,b='b1')=>raw(d,f,`opacity="${o}" filter="url(#${b})"`);
/* 目: x,y=中心 k=横幅 s=外側の向き(-1 左目, 1 右目) */
function eyeball(x,y,k,s,o){const m=o.man,sk=sh(),e=o.eye||'#4f86c6',id='e'+(++uid),t=q=>`<g transform="translate(${x} ${y}) scale(${s*k} ${o.man?1:1.3})">${q}</g>`;
 const L='M-6.9 2.2C-6 -1.6 -3.2 -4.9 .6 -5C3.8 -5 6 -2.8 7.2 -.2C6 2.6 3.6 4.5 .4 4.6C-3 4.7 -5.4 3.8 -6.9 2.2Z';
 return t(soft('M-7.6 0C-5 -8.6 4 -9.6 8.6 -2.4L7.4 0Q0 -7 -7.6 2Z',mix(sk,'#7a3a4a',.35),.42)+raw(L,'#fbf3f1')+`<clipPath id="${id}"><path d="${L}"/></clipPath>`)
 +`<g transform="translate(${x} ${y}) scale(${s*k} ${o.man?1:1.3})"><g clip-path="url(#${id})"><g transform="scale(${s} 1)">
 <ellipse cx="${.2}" cy="-.3" rx="4.8" ry="4.95" fill="${mix(e,'#0c1a38',.62)}" stroke="none"/><ellipse cx=".2" cy="-.2" rx="4.2" ry="4.4" fill="${e}" stroke="none"/>${soft('M-3.4 .4Q.2 5.4 3.8 .4Q3 4.4 .2 4.4Q-2.6 4.4 -3.4 .4Z',mix(e,'#e8fbff',.62),.95,'b0')}${Array.from({length:12},(_,i)=>{const a=i*.5236;return ln(`M${n1(.2+Math.cos(a)*2.1)} ${n1(-.2+Math.sin(a)*2.3)}L${n1(.2+Math.cos(a)*3.6)} ${n1(-.2+Math.sin(a)*4)}`,i%2?mix(e,'#ffffff',.5):mix(e,'#0c1a38',.5),.35,.55)}).join('')}<ellipse cx=".2" cy="-.4" rx="2" ry="2.25" fill="#0d1022" stroke="none"/>
 </g>${soft('M-8 1Q-5 -5.6 .6 -5.6Q6 -5.6 8 0Q5 -3 .6 -3.1Q-4 -3 -8 1Z','#2a1230',.5,'b0')}</g></g>`
 +t((m?raw('M-7.2 2.2C-6 -2.2 -3 -5.6 .8 -5.6C4.2 -5.6 6.4 -3.2 7.4 -.2C5.6 -2.8 3.4 -4.3 .6 -4.3C-2.6 -4.2 -5.2 -1.6 -7.2 2.2Z','#2c1820')
 :raw('M-7.4 2.7C-6.4 -2 -3.4 -6 .8 -6.2C4.4 -6.3 6.4 -4.4 7.8 -2.4C8.8 -2.4 9.8 -3 10.8 -4.2C10.4 -2 9 -.4 7.4 .4C6 -2.2 3.6 -4 .6 -4.1C-2.8 -4.1 -5.4 -1.4 -7.4 2.7Z','#2a1620')+ln('M5.4 -4.2Q7 -4.8 8 -6M7 -2.8Q8.8 -3.4 10 -4.8','#2a1620',.9,.9)+ln('M7.2 .6Q4.6 4.8 .6 5Q-2 5 -4 4.2','#7a4048',.6,.55))
 +ln('M-6.4 -3Q-3 -7.6 1.4 -7.7Q5.4 -7.5 8 -4.6',mix(sk,'#5a2a30',.25),.7,.5)+raw('M-7.2 2.2Q-6.4 1 -5.4 1.6Q-5.4 3 -6 3Z','#e39a92','opacity=".8"'))
 +c(x-1.5,y-2.3,1.25,'#fff',NS)+c(x+1.9,y+1.8,.55,'#fff','stroke="none" opacity=".85"')}
function face0(o={}){const s=sh(),m=o.man,bw=o.brow||'#4e342c',sad=o.mood==='sad',lip=m?'#b9796c':'#c9736e';
 return skin(FACEP)
 /* 面の陰影 */
 +soft('M176 66Q172 96 150 114Q168 112 178 92Z',s,.42,'b3')+soft('M124 84Q128 100 142 112Q130 108 124 98Z',s,.2,'b3')
 +soft('M131 50Q144 42 156 50Q156 62 144 64Q132 62 131 50Z','#fff',.34,'b3')
 +`<ellipse cx="132" cy="89" rx="6" ry="4.6" fill="#f0655c" stroke="none" opacity=".26" filter="url(#b3)"/><ellipse cx="163" cy="88.6" rx="7.6" ry="5.2" fill="#f0655c" stroke="none" opacity=".28" filter="url(#b3)"/>`+soft('M154 84Q160 82 166 85Q162 89 156 88Z','#fff',.3)
 +soft('M141.6 68Q138.6 73 140 80Q136 78 137 71Z',s,.5)+soft('M148.6 67Q152.6 72 151 80Q149.6 86 150 90Q147.4 84 147.6 76Z',s,.36)
 /* 鼻 */
 +soft('M143.4 66Q145.8 66 145.6 78Q145.6 87 144 89Q142 88 142.6 80Z','#fff',.5)+soft('M146.6 84Q150.6 88 149.6 91.6Q147 93.6 143.6 93.2Q140 93 139.6 90.8Q143 92 146 90.6Q147.6 88.6 146.6 84Z',s,.4,'b0')
 +`<ellipse cx="143.4" cy="88" rx="1.7" ry="1.4" fill="#fff" stroke="none" opacity=".62" filter="url(#b0)"/>`+ln('M139.8 91.2Q140.8 90.4 142 91.4M145.4 91.4Q147 90.2 148.4 91',mix(s,'#5a1a1a',.3),.8,.5)
 +eyeball(133.6,77.8,m?.88:1.08,-1,o)+eyeball(158,77.4,m?1:1.22,1,o)
 /* まゆ */
 +`<g filter="url(#b00)">`+(m?raw('M126.4 67Q132 61.6 140.6 65.4L140.2 68.6Q132 65.6 126.4 67ZM149 65.4Q158 60.8 166 66.2Q158 65 149.6 68.6Z',bw):sad?raw('M126.6 67.6Q132.4 62.6 140 61.6Q140.8 62.4 140.4 64Q133 64.8 126.6 67.6ZM150 61.6Q159 62.4 166.6 67.8Q158 65 149.8 64Q149.2 62.4 150 61.6Z',bw):raw('M126 67.4Q129.8 63.4 134 63.2Q138 63.4 140.8 65Q141 66.4 140.2 67.2Q136.6 65.6 133.6 65.4Q130 65.4 126 67.4ZM149.4 64.8Q153.6 62.6 158 62.3Q163.4 62.6 168 66.9Q163 64.7 158 64.6Q153.4 65 150 67Q149 66 149.4 64.8Z',bw))+'</g>'
 /* 口 */
 +soft('M139 105.4Q145 103.8 151 105.4Q145.4 108.2 139 105.4Z',s,.5,'b0')
 +(sad?raw('M138 100.6C140.6 98.8 143 97.4 144.4 98.4C146 97.4 149 98.6 152 100.6Q145 100 138 100.6Z',lip)+raw('M138.4 100.6Q145 99.8 151.6 100.6Q149 104.4 145 104.4Q141 104.4 138.4 100.6Z',mix(lip,'#ffd9cc',.38))+ln('M137.6 101Q141 99.8 144.6 100.2Q149 99.8 152.4 101','#8a4248',.65,.85)
 :raw('M137.4 98.9C140 98.4 142.8 96.6 144.4 97.7C146.2 96.6 149.8 98.2 152.8 98.7Q145.4 101.2 137.4 98.9Z',lip)+raw('M138.4 99.1Q145 100.8 151.8 98.9Q150 105 145 105.1Q140.4 105 138.4 99.1Z',mix(lip,'#ffd9cc',m?.2:.38))+ln('M137.4 98.5Q141 100.1 144.6 99.6Q149 100.1 152.8 98.3','#8a4248',.6,.75))
 +`<ellipse cx="144.4" cy="102.4" rx="2.6" ry=".75" fill="#fff" stroke="none" opacity="${m?.2:.6}" filter="url(#b0)"/>`+soft('M141 108Q146 106.6 151 108.6Q147 112 141 108Z','#fff',.26)
 +(o.old?ln('M125.8 83Q127 85.6 129.6 86.4M167.6 83Q166.4 85.6 164 86.4M135 92Q133 96 134.6 99.6M154 92Q157 96 155.6 99.6M136 53Q146 50.6 157 53',s,.9,.5):'')
 +(o.beard?F('hair',raw('M124.8 78C125 95 130 113 147 119C166 114 173 96 175 78C171 88 165 92.6 153 94Q145 92.4 137 94C131 92.4 127 88 124.8 78ZM138 98.8Q145 96.6 152 98.8Q150.6 104.2 145 104.2Q139.4 104.2 138 98.8Z',o.beard,'fill-rule="evenodd"')):'')
 +(o.glass?glasses():'')}
const glasses=()=>c(133.7,77.4,9.6,'#ffffff1c','stroke="#2c1c30" stroke-width="2"')+c(157.8,77,10.4,'#ffffff1c','stroke="#2c1c30" stroke-width="2"')+ln('M143.2 76Q145.2 74.6 147.4 75.6M168 75.6L176 73.6','#2c1c30',1.8)+ln('M127.6 73Q129.6 70.6 132 70M151 72.4Q153.4 69.6 156 69.2','#fff',1.2,.8);
const ears=()=>mir(skin('M126 78C121 74 118.6 79 120.6 85C121.8 91 125 94 127.6 92Z')+ln('M122.6 80Q124 84 124.6 89',sh(),1,.5));

/* ----- 部品 ----- */
const buttons=(ys,f='#fff',x=150)=>ys.map(y=>c(x,y,1.9,f)).join('');
const lace=(y,w,col='#fff')=>ln(`M${150-w} ${y}Q150 ${y+18} ${150+w} ${y}`,col,5,.95)+`<path d="M${150-w} ${y+3}Q150 ${y+21} ${150+w} ${y+3}" fill="none" stroke="${col}" stroke-width="5" stroke-dasharray=".1 6" stroke-linecap="round"/>`;
const HT=s=>`<g transform="translate(150 130) scale(1.24 1.17) translate(-150 -113)">${s}</g>`;
const head=(h,o)=>ears()+face0(o)+h.front;

/* ----- ミオ: 1024x1536 の透過画像を重ねる。帽子とめがねだけ上に120はみ出す ----- */
const pic1=n=>`img/${n}.webp`;
const img=n=>{const[x,y,w,h]=BB[n];return`<image href="${pic1(n)}" x="${x}" y="${y}" width="${w}" height="${h}"/>`};
/* 長い髪は、肩の前にかかる束だけ服の上に重ねる */
const LONG={h0:1,h1:1,h4:1,h5:1},MIDI={b2:1,b3:1,b5:1,b9:1,ba:1,bb:1},SNEAKER={s1:1,s5:1,s8:1,sc:1};
function layers(w){const k=w.top[0],gown=k==='g',one=gown||k==='d',b=w.bottom,o=w.outer,s=w.shoes||'feet';
 /* 帽子のときは、帽子に押さえられた形の髪を使う */
 return[/^a[123567]$/.test(w.acc)?w.hair+'c':w.hair,o&&o+'u',!gown&&(one||MIDI[b]?'shin':'ankle'),!one&&b==='b0'&&b,!gown&&SNEAKER[s]&&'sock',!gown&&s,!one&&b!=='b0'&&b,!o&&'arms',w.top,o,w.bag,o?(o==='o1'?'hc1':o==='o5'?'hc3':'hc2'):'hand',w.jewel,LONG[w.hair]&&w.hair+'f',w.acc].filter(Boolean)}
/* はおりを着ているときは、そでが外にはみ出さないように上半身だけ切りぬく */
const doll=w=>`<g transform="translate(-54 3) scale(.4)">${layers(w).map(n=>{const c=w.outer&&/^[tdg]/.test(n)?'coatclip':'';return c?`<g clip-path="url(#${c})">${img(n)}</g>`:img(n)}).join('')}</g>`;
/* 先に読みこんでから表示して、ちらつきを防ぐ */
const got={};
const fetchImg=n=>got[n]||(got[n]=new Promise(r=>{const i=new Image();i.onload=()=>{got[n].ok=true;(i.decode?i.decode():Promise.resolve()).then(r,r)};i.onerror=r;i.src=pic1(n);setTimeout(()=>got[n].i=i)}));
const parts=id=>id[0]==='o'?[id+'u',id]:LONG[id]?[id,id+'f']:[id];
function thumb(id){if(id[0]==='r')return roomThumb(id);if(id[0]==='h')return`<svg viewBox="340 0 350 350" aria-hidden="true">${[id,'t5',LONG[id]&&id+'f'].filter(Boolean).map(img).join('')}</svg>`;const L=parts(id),q=L.map(n=>BB[n]),x=Math.min(...q.map(a=>a[0])),y=Math.max(Math.min(...q.map(a=>a[1])),/^b[14678c]$/.test(id)?690:id[0]==='b'?660:-120),X=Math.max(...q.map(a=>a[0]+a[2])),Y=Math.max(...q.map(a=>a[1]+a[3])),m=(X-x)*.05+4;return`<svg viewBox="${x-m} ${y-m} ${X-x+2*m} ${Y-y+2*m}" aria-hidden="true">${L.map(img).join('')}</svg>`}

/* ----- お客さん ----- */
const WHO=[['ハルさん','#f3c4a8','#cfc9d6','up','#6d9160',{old:1,glass:1,brow:'#a9a0b0',eye:'#5a7a9a'}],['レンさん','#dba27c','#33262a','short','#355d8a',{man:1,brow:'#2a1c20',eye:'#6b4a2f'}],['ユズさん','#f7cdb4','#d98d38','bob','#f2b632',{eye:'#4a8a4a'}],['ダンさん','#c08a62','#2a2024','short','#97303f',{man:1,beard:'#2a2024',brow:'#241a1e',eye:'#5a3a24'}],['リタさん','#8d5a3e','#2a1c22','curly','#9a72cc',{brow:'#24161a',eye:'#5a3420'}],['モモさん','#f7cdb4','#a8492f','wave','#7fcab1',{eye:'#3f7fc0'}],['ゲンさん','#ecbb98','#ece6e6','bald','#b98448',{man:1,old:1,beard:'#ece6e6',brow:'#d5cdd0',eye:'#5a7a9a'}],['サラさん','#d69a74','#3f2830','straight','#cf3f45',{glass:1,brow:'#2f1c22',eye:'#5a3a24'}]];
function face(n){const[,s,h,k,cl,o]=WHO[n];SK=s;const q=STY[k](h),w=o.man?1.12:1;
 return`<svg viewBox="84 8 132 158" aria-hidden="true">${HT(q.back)}<g transform="translate(150 0) scale(${w} 1) translate(-150 0)">${trunk()+torso(300,o.man?'round':'v',cl)+slv(cl,AL,2,6,[106,240,18])+slv(cl,AR,2,6,[202,240,18])}</g>${HT(head(q,o))}</svg>`}
