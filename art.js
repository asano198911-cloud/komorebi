/* 絵はすべてSVGで描く。const の並び: 小物 → 人物 → 部屋 */
const K='#6b3f4c';
/* 色から、つやのある塗り（グラデーション）と、同じ色みの細い輪郭を作る */
const hx=q=>{q=q.slice(1);if(q.length===3)q=[...q].map(z=>z+z).join('');return[0,2,4].map(i=>parseInt(q.slice(i,i+2),16))};
const mix=(a,b,t)=>{const A=hx(a),B=hx(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const lum=q=>{const[r,g,b]=hx(q);return(r*3+g*6+b)/2550};
const edge=q=>mix(q,lum(q)>.85?'#8b6a92':'#4a1f45',lum(q)>.85?.42:.4);
const made=new Set();let flat=false;
const solid=q=>/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(q);
function G(q,round){if(flat||!solid(q))return q;const id=(round?'o':'l')+q.slice(1);
 if(!made.has(id)){made.add(id);const hi=mix(q,'#ffffff',lum(q)<.3?.22:.36),[cr,,cb]=hx(q),lo=lum(q)>.7&&lum(q)<.93&&cr-cb>40?mix(q,'#c0583a',.34):mix(q,lum(q)>.85?'#a98fc0':'#5a1f55',.24),st=`<stop offset="0" stop-color="${hi}"/><stop offset=".48" stop-color="${q}"/><stop offset="1" stop-color="${lo}"/>`;
  document.getElementById('defs').insertAdjacentHTML('beforeend',round?`<radialGradient id="${id}" cx=".36" cy=".28" r=".8">${st}</radialGradient>`:`<linearGradient id="${id}" x1=".1" y1="0" x2=".85" y2="1">${st}</linearGradient>`)}return`url(#${id})`}
const ink=(f,x)=>x.includes('stroke=')||!solid(f)||flat?'':`stroke="${edge(f)}"`;
const vol=(f,t)=>f.startsWith('url(#p')?t.replace(/fill="[^"]*"/,'fill="url(#shade)" stroke="none"'):'';
const svg=(vb,s,extra='')=>`<svg viewBox="${vb}" ${extra} aria-hidden="true"><g stroke="${K}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">${s}</g></svg>`;
const p=(d,f='none',x='')=>{const t=`<path d="${d}" fill="${G(f)}" ${ink(f,x)} ${x}/>`;return t+vol(f,`<path d="${d}" fill=""/>`)};
const c=(x,y,r,f='none',e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${G(f,1)}" ${ink(f,e)} ${e}/>`;
const el=(x,y,a,b,f='none',e='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${G(f,1)}" ${ink(f,e)} ${e}/>`;
const r=(x,y,w,h,f='none',q=0,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${G(f)}" ${ink(f,e)} ${e}/>`;
const NS='stroke="none"', W=(w,s='#fff')=>s===K?`stroke="#8a5560" stroke-width="${w-2}"`:`stroke="${s}" stroke-width="${w}"`;
const mir=(s,x=300)=>s+`<g transform="translate(${x}) scale(-1 1)">${s}</g>`;
const around=(n,f)=>Array.from({length:n},(_,i)=>f(i*360/n,i)).join('');
const petals=(x,y,n,R,a,b,f)=>around(n,d=>`<ellipse cx="${x}" cy="${y-R}" rx="${a}" ry="${b}" fill="${G(f,1)}" ${ink(f,'')} transform="rotate(${d} ${x} ${y})"/>`);
const tulip=(x,y,f)=>p(`M${x} ${y+12}Q${x-13} ${y+10} ${x-10} ${y-10}L${x-4} ${y-3}L${x} ${y-12}L${x+4} ${y-3}L${x+10} ${y-10}Q${x+13} ${y+10} ${x} ${y+12}Z`,f);
const rose=(x,y,R,f,d)=>c(x,y,R,f)+p(`M${x-R*.6} ${y}Q${x} ${y+R*.9} ${x+R*.6} ${y}M${x-R*.35} ${y-R*.2}Q${x} ${y-R*.8} ${x+R*.35} ${y-R*.2}Q${x} ${y+R*.5} ${x-R*.35} ${y-R*.2}`,d);
const gem=(x,y,s,f)=>p(`M${x-s} ${y-s*.3}L${x-s*.5} ${y-s}H${x+s*.5}L${x+s} ${y-s*.3}L${x} ${y+s}Z`,f)+p(`M${x-s} ${y-s*.3}H${x+s}M${x-s*.4} ${y-s*.3}L${x} ${y+s}L${x+s*.4} ${y-s*.3}`,'none','stroke-width="1.3"');
const I=s=>svg('0 0 64 64',s);
const machine=f=>r(5,48,54,9,'#e9b36f',3)+p('M10 48V22Q10 12 20 12H52Q57 12 57 18V48H42V29H24Q22 29 22 33V48Z',f)+p('M16 29V44M13 44H19')+c(49,24,5,'#ffd34d')+r(29,15,13,5,'#fff',2)+c(57,30,5,'#fff')+r(20,5,7,8,'#5fc3d6',2);
const ITEM={
sew:[
 c(32,33,19,'#ff7d68')+c(32,33,13,'#ff9b86',W(1.6,'#c9422f'))+[[27,28],[37,28],[27,38],[37,38]].map(a=>c(...a,2.6,K,NS)).join(''),
 r(18,16,28,32,'#2fb3a6',3)+p('M18 24L46 21M18 31L46 28M18 38L46 35M18 45L46 42','none',W(2,'#18776f'))+r(13,8,38,9,'#e9b36f',4)+r(13,47,38,9,'#e9b36f',4)+p('M46 40Q58 40 54 58'),
 el(32,38,22,17,'#ef4b45')+p('M32 22Q24 36 28 54M32 22Q40 36 36 54',"none",W(2,'#b12a2c'))+p('M32 28L22 24L29 21L32 14L35 21L42 24Z','#4fae57')+p('M46 28L56 12M50 34L60 24')+c(56,11,4,'#ffd34d')+c(60,23,3.4,'#7bc7ff'),
 p('M20 8L38 40L33 44Z','#dfe8ee')+p('M44 8L26 40L31 44Z','#f5fafc')+c(21,48,8.5,'#0000','stroke="#ff6b57" stroke-width="6"')+c(43,48,8.5,'#0000','stroke="#ff6b57" stroke-width="6"')+c(32,35,2.4,'#ffd34d'),
 r(8,40,48,14,'#ff8c7a',6)+r(10,27,44,14,'#ffd76a',6)+r(8,13,48,15,'#5fc3d6',6)+[14,24,34,44].map(x=>c(x+2,20,2.4,'#fff',NS)+c(x+4,47,2,'#fff',NS)).join('')+p('M12 34H50','none',W(2,'#e59a2c')),
 p('M28 34L16 58L25 54L30 60L34 38Z','#e33f63')+p('M36 34L48 58L39 54L34 60L30 38Z','#e33f63')+p('M32 28Q12 6 6 16Q2 34 10 42Q20 42 32 32Z','#ff6f8c')+p('M32 28Q52 6 58 16Q62 34 54 42Q44 42 32 32Z','#ff6f8c')+r(26,23,12,15,'#e33f63',5),
 machine('#ff6b57'),
 p('M32 46V56M20 60Q32 50 44 60')+r(28,3,8,8,'#e9b36f',3)+p('M23 12Q32 17 41 12Q46 22 39 28Q42 40 52 48Q32 56 12 48Q22 40 25 28Q18 22 23 12Z','#ff6f8c')+p('M25 28H39','none',W(4,'#ffd34d'))+p('M22 49Q26 40 28 31M42 49Q38 40 36 31','none',W(1.6,'#c93458'))],
cafe:[
 p('M12 26L32 16L52 26V44L32 55L12 44Z','#fff')+p('M12 26L32 36L52 26M32 36V55','none')+p('M32 36L52 26V44L32 55Z','#e6e2ee'),
 c(32,33,21,'#e8ad62')+[[24,26],[38,24],[42,38],[28,42],[33,33]].map(a=>c(...a,3.6,'#6b3a22',NS)).join('')+p('M16 28Q20 17 30 15','none',W(3,'#f9d7a0')),
 p('M10 28Q10 12 32 12Q54 12 54 28Z','#ff9fb6')+r(12,28,40,9,'#fff',4)+p('M10 37H54Q54 53 32 53Q10 53 10 37Z','#ff9fb6')+p('M18 21Q22 17 28 17','none',W(3)),
 p('M14 36H50L44 57H20Z','#5fc3d6')+p('M23 38L26 56M32 38V56M41 38L38 56')+p('M11 37Q8 27 18 26Q18 16 28 16Q32 8 37 16Q46 17 46 26Q56 28 53 37Z','#ffe3ea')+c(33,10,5.5,'#e8384a'),
 el(30,53,24,5,'#fff')+p('M48 26Q62 26 58 36Q55 44 45 43','none',W(6,K))+p('M48 26Q62 26 58 36Q55 44 45 43','none',W(2,'#fff'))+p('M10 22H50Q50 50 30 50Q10 50 10 22Z','#fff')+el(30,22,20,5.5,'#c5682f')+p('M14 34Q30 42 46 34','none',W(3,'#ff8c7a'))+p('M24 14Q20 9 25 4M34 14Q30 9 35 4','none',W(2.4,'#b9a6b1')),
 p('M8 32L46 20Q56 22 57 32V54H8Z','#fff4d6')+p('M8 32H57V40H8Z','#fff')+p('M8 43H57','none',W(5,'#ff7d8c'))+p('M8 32L46 20Q56 22 57 32Z','#fff')+p('M34 22Q26 8 38 8Q50 8 43 22Q38 27 34 22Z','#e8384a')+p('M33 9L38 12L44 8','none',W(3,'#4fae57')),
 p('M16 28Q2 26 6 36Q9 44 18 44M48 38Q56 34 57 22L62 21','none',W(6,K))+p('M16 28Q2 26 6 36Q9 44 18 44M48 38Q56 34 57 22L62 21','none',W(2.4,'#ffd34d'))+p('M14 38Q14 20 32 20Q50 20 50 38Q50 54 32 56Q14 54 14 38Z','#fff')+el(32,20,13,4,'#ffd34d')+c(32,13,4,'#ff7d68')+petals(32,38,5,5,3.6,4,'#ff8ca0')+c(32,38,3,'#ffd34d'),
 p('M32 4V56')+c(32,5,3,'#ffd34d')+el(32,22,15,4,'#fff')+el(32,39,21,4.5,'#fff')+el(32,56,26,5,'#fff')+c(26,17,5,'#ff9fb6')+c(37,17,5,'#a8dd8c')+p('M15 37L17 28H27L29 37Z','#ffd76a')+c(39,32,6,'#e8ad62')+p('M11 53Q11 44 20 44Q29 44 29 53Z','#ff9fb6')+p('M35 53V45H50V53Z','#fff4d6')+c(42,42,3.6,'#e8384a')],
flower:[
 p('M22 44Q12 26 28 16Q38 30 32 44Q27 49 22 44Z','#a8683f')+p('M38 50Q32 36 46 30Q54 42 48 51Q43 55 38 50Z','#c98a55')+p('M25 24Q22 32 25 39','none',W(2.4,'#e0ad7c')),
 p('M12 50Q32 38 52 50Q50 57 32 57Q14 57 12 50Z','#9a6240')+p('M32 48V28','none',W(4.4,'#3f9147'))+p('M32 30Q14 32 10 14Q30 10 32 30Z','#6cc765')+p('M32 30Q50 30 54 12Q34 10 32 30Z','#8bdc78'),
 p('M32 58V32','none',W(4.4,'#3f9147'))+p('M32 50Q16 50 13 36Q30 34 32 50Z','#6cc765')+p('M32 54Q48 52 51 39Q36 38 32 54Z','#6cc765')+p('M32 6Q46 20 40 34H24Q18 20 32 6Z','#ff9fb6')+p('M22 24Q24 38 32 38Q40 38 42 24Q36 28 32 32Q28 28 22 24Z','#4fae57'),
 p('M32 60V30','none',W(4.4,'#3f9147'))+p('M32 58Q12 54 13 32Q30 38 32 58ZM32 58Q52 54 51 32Q34 38 32 58Z','#6cc765')+`<g transform="translate(-16 -14) scale(1.5)">${tulip(32,23,'#ff6b57')}</g>`,
 p('M32 60V36','none',W(4.4,'#3f9147'))+p('M32 56Q48 56 52 44Q36 42 32 56Z','#6cc765')+petals(32,26,10,15,5,8.5,'#fff')+c(32,26,8.5,'#ffc845'),
 p('M32 61V38','none',W(4.4,'#3f9147'))+p('M32 57Q14 57 10 44Q28 42 32 57ZM32 57Q50 57 54 44Q36 42 32 57Z','#4fae57')+petals(32,24,5,10,11,10,'#ff5f7c')+rose(32,24,12,'#ff8ca0','#0000'),
 p('M14 30L32 61L50 30Z','#ffe9b8')+p('M20 40Q32 48 44 40')+rose(20,22,10,'#ff7d68','#0000')+rose(44,22,10,'#ffc845','#0000')+rose(32,14,10,'#ff9fb6','#0000')+rose(32,29,10,'#b58be0','#0000')+p('M32 48L22 42V54ZM32 48L42 42V54Z','#5fc3d6'),
 c(32,32,19,'none','stroke="#3f7f42" stroke-width="12"')+c(32,32,19,'none','stroke="#6cc765" stroke-width="7" stroke-dasharray="4 5"')+[[32,12,'#ff7d68'],[50,24,'#ffc845'],[47,45,'#ff9fb6'],[17,45,'#b58be0'],[14,24,'#fff']].map(a=>petals(a[0],a[1],5,5,4,4.4,a[2])+c(a[0],a[1],3,'#ffe48c')).join('')+p('M32 52L20 45V61ZM32 52L44 45V61Z','#e33f63')],
jewel:[
 c(22,38,10,'#7bc7ff')+c(42,40,9,'#ff9fb6')+c(33,22,9,'#ffd34d')+[[22,38],[42,40],[33,22]].map(a=>c(...a,2.6,K,NS)).join(''),
 p('M8 34Q32 18 56 34Q52 56 32 56Q12 56 8 34Z','#8fb9e8')+p('M16 38L22 52M32 36V54M48 38L42 52')+p('M8 34Q8 10 32 9Q56 10 56 34Q32 22 8 34Z','#b7d6f5')+c(32,33,9,'#fff')+c(29,30,2.6,'#ffdfe9',NS),
 c(32,41,15,'none',W(8,K))+c(32,41,15,'none',W(3.6,'#ffd34d'))+gem(32,17,12,'#7be0ea'),
 mir(p('M19 10Q12 10 13 18','none',W(3,'#d99a1e'))+c(19,23,6,'#ffd34d')+p('M19 30Q8 46 19 54Q30 46 19 30Z','#b58be0')+p('M17 40Q14 46 18 49','none',W(2)),64),
 petals(32,32,8,17,7,8,'#ffd34d')+c(32,32,14,'#e2513f')+p('M24 28Q27 22 33 22','none',W(3)),
 p('M8 10Q10 42 32 42Q54 42 56 10','none',W(6,K))+p('M8 10Q10 42 32 42Q54 42 56 10','none','stroke="#fff" stroke-width="5" stroke-dasharray=".1 6.4"')+gem(32,48,11,'#ff6f8c'),
 p('M22 4H42L40 18H24ZM24 46H40L42 60H22Z','#a8683f')+c(32,32,18,'#ffd34d')+c(32,32,13,'#fff')+p('M32 24V32L38 35')+c(32,32,1.6,K),
 p('M6 20L18 34L32 10L46 34L58 20L53 54H11Z','#ffd34d')+r(10,48,44,8,'#ffe48c',3)+gem(32,36,8,'#7be0ea')+c(6,18,4,'#ff6f8c')+c(58,18,4,'#ff6f8c')+c(32,9,4,'#ff6f8c')+c(19,43,2.6,'#fff')+c(45,43,2.6,'#fff')]};
const GEN={
 sew:p('M20 18Q20 5 32 5Q44 5 44 18','none',W(8,K))+p('M20 18Q20 5 32 5Q44 5 44 18','none',W(3.6,'#e9b36f'))+r(5,28,54,30,'#e2513f',7)+p('M5 34Q5 17 14 17H50Q59 17 59 34Z','#ff7d68')+r(26,29,12,12,'#ffd34d',3)+c(15,46,4.6,'#fff')+c(49,46,4.6,'#fff'),
 cafe:p('M14 28Q14 5 32 5Q50 5 50 28','none',W(8,K))+p('M14 28Q14 5 32 5Q50 5 50 28','none',W(3.6,'#c98a55'))+c(22,26,8,'#e8ad62')+c(42,26,8,'#ff9fb6')+p('M4 28H60L54 58H10Z','#e9b36f')+p('M8 38H56M10 48H54M22 29L24 57M42 29L40 57','none',W(2,'#a8683f'))+p('M4 28H60L52 41L43 30L32 42L21 30L12 41Z','#fff'),
 flower:p('M44 30Q60 28 58 42Q56 52 45 52','none',W(8,K))+p('M44 30Q60 28 58 42Q56 52 45 52','none',W(3.6,'#4aa6d8'))+p('M20 44L5 24L11 20L24 34Z','#6cc0e8')+el(8,21,7,4,'#ffd34d','transform="rotate(-38 8 21)"')+p('M18 24H47L50 58H15Z','#6cc0e8')+el(32,24,15,5,'#3f8dba')+petals(32,43,5,5.5,4,4.6,'#fff')+c(32,43,3.4,'#ffd34d')+p('M28 21Q22 8 34 6Q36 14 30 21Z','#6cc765'),
 jewel:p('M8 30L12 9H52L56 30Z','#8d63c4')+p('M14 28L17 14H47L50 28Z','#e9d6ff')+c(22,29,6,'#fff')+c(33,27,7,'#ff9fb6')+c(44,29,6,'#7be0ea')+r(5,30,54,27,'#a67ade',6)+p('M5 40H59','none',W(4,'#ffd34d'))+r(26,35,12,12,'#ffd34d',3)};
const BOX=svg('0 0 64 64',r(1.5,1.5,61,61,'#dcae52',13,'stroke="#a5742a" stroke-width="2"')+p('M9 13Q30 7 55 13','none','stroke="#fff0bd" stroke-width="3.4" opacity=".75"')+r(8.5,8.5,47,47,'none',8,'stroke="#a5742a" stroke-width="1.8" stroke-dasharray="4 4.4" opacity=".75"')+c(32,32,7,'#c9973f','stroke="#a5742a"')+c(29.5,32,1.3,'#7d531a',NS)+c(34.5,32,1.3,'#7d531a',NS)+p('M24 24Q17 21 13 14M40 24Q47 21 51 14M24 40Q17 43 13 50M40 40Q47 43 51 50','none','stroke="#a5742a" stroke-width="1.6" opacity=".6"'));
const HEAP=svg('0 0 64 64',p('M1 50Q10 40 21 46Q32 39 42 46Q54 40 63 49V56Q63 63 56 63H8Q1 63 1 56Z','#dcae52','stroke="#a5742a" stroke-width="1.8"')+p('M6 54Q20 48 32 54Q46 48 58 54','none','stroke="#a5742a" stroke-width="1.5" stroke-dasharray="3.5 3.8" opacity=".8"'));
const UI={coin:I(c(32,32,27,'#ffb92e')+c(32,32,19,'#ffd75e',W(2,'#d18d14'))+c(26,32,3.4,'#a8640c',NS)+c(38,32,3.4,'#a8640c',NS)+p('M17 25Q22 15 33 14','none',W(3.4,'#fff6cf'))),gem:I(gem(32,34,25,'#ff5f8f')),ene:I(p('M38 3L10 36H27L20 61L54 24H36Z','#35c3ea','stroke="#176fa8" stroke-width="3"')+p('M35 12L20 31','none',W(3,'#d5f6ff'))),
 task:I(r(11,8,42,50,'#fff',5)+r(22,3,20,11,'#ffc845',4)+p('M18 26L22 30L28 22M18 43L22 47L28 39','none',W(3.6,'#2c8a4b'))+p('M34 27H46M34 44H46','none',W(3.6,'#c9b3a0'))),
 closet:I(p('M32 24V18Q40 16 38 10Q32 3 26 11','none')+p('M32 23L58 42Q60 48 54 48H10Q4 48 6 42Z','#e2513f')+p('M32 31L46 42H18Z','#fff')),
 book:I(p('M32 14Q20 6 6 11V52Q20 47 32 55Q44 47 58 52V11Q44 6 32 14Z','#fff')+p('M32 14V55')+c(19,28,7,'#ff7d68')+petals(45,28,5,4,3.4,4,'#b58be0')+p('M12 42H25M39 42H52','none',W(2.4,'#c9b3a0'))),
 go:svg('0 0 64 64',p('M13 29Q16 12 33 12Q42 12 48 18M51 35Q48 52 31 52Q22 52 16 46','none','stroke="#fff" stroke-width="8"')+p('M54 8V27H35ZM10 56V37H29Z','#fff',NS)),
 back:I(p('M8 28L32 9L56 28V56H8Z','#ffe1a8')+p('M3 31L32 7L61 31','none',W(6,'#e2513f'))+r(25,36,14,20,'#1f7f79',3)),
 parcel:I(r(7,24,50,34,'#e0b07a',4)+r(4,15,56,13,'#efc793',4)+r(27,15,10,43,'#e2513f')+p('M32 15Q14 14 18 5Q28 3 32 15Q36 3 46 5Q50 14 32 15Z','#ff7d68')),
 snd:on=>I(p('M8 24H20L34 12V52L20 40H8Z','#fff')+(on?p('M42 24Q48 32 42 40M49 17Q60 32 49 47','none',W(4)):p('M44 24L58 40M58 24L44 40','none',W(4))))};

/* ===== お店 ===== 中央の幅390が必ず見える */
const plant=k=>k===1?p('M452 640Q430 560 400 548Q440 530 456 600Q450 520 432 486Q474 510 468 600Q486 540 520 540Q492 570 474 640Z','#4fae57')+p('M432 636H494L486 700H440Z','#e2714f'):k===2?p('M462 640V520','none',W(7,'#8a5a36'))+c(462,508,36,'#5cb560')+[[446,498],[474,488],[482,518],[456,522]].map(a=>c(...a,6,'#ffc845')).join('')+p('M432 636H494L486 700H440Z','#fff'):p('M450 640Q430 590 424 560M462 640V540M474 640Q490 600 500 566','none',W(5,'#3f9147'))+tulip(422,552,'#ff7d68')+tulip(462,530,'#ff9fb6')+tulip(502,556,'#ffc845')+p('M436 632H490Q496 670 482 700H444Q430 670 436 632Z','#5fa9c9');
const ROOM={
 wall:n=>n?[['#fbe3cf','#f8d3b8'],['#cfe6dd','#b9d9cc'],['#fbe7b4','#f6d88f']].map((q,i)=>i+1===n?r(0,0,600,590,q[0],0,NS)+(n===1?Array.from({length:10},(_,x)=>r(x*62,0,26,590,q[1],0,NS)).join(''):n===2?'<g opacity=".3">'+Array.from({length:60},(_,x)=>petals(30+(x%10)*62+(x/10&1)*31,40+(x/10|0)*92,5,8,5,6,'#6fb59b')).join('')+'</g>':Array.from({length:60},(_,x)=>p(`M${(x%10)*62+(x/10&1)*31+20} ${(x/10|0)*92+30}l14 14l-14 14l-14 -14Z`,q[1],NS)).join(''))+r(-5,480,610,112,'#fff8ea')+Array.from({length:10},(_,x)=>r(x*64+4,494,50,82,'#f4e6cd',4,'stroke-opacity=".3"')).join(''):'').join(''):r(0,0,600,590,'#b7a08c',0,NS)+p('M0 0H190L170 60L120 40L90 110L0 90ZM600 260L540 300L560 380L600 400Z','#9c8472',NS)+p('M330 90L350 130L338 160L360 200M90 420L110 450L98 480','none','stroke-opacity=".5"')+p('M600 0L470 0M600 0L520 90M600 0L600 130M500 0Q520 40 560 45Q560 80 600 100','none',W(2,'#e8ded4')),
 window:n=>{const f=n?'#fff8ea':'#8a6a52';return r(112,176,118,186,f,8)+r(122,186,98,166,n?'#a8def0':'#8fa3a8',4)+(n?c(196,214,14,'#fff3b0',NS)+p('M122 300Q150 270 180 296Q200 276 220 296V352H122Z','#7cc47f',NS)+p('M136 330V304L152 290L168 304V330Z','#ff9b86',THIN):p('M130 200L160 240M200 330L170 290','none',W(2,'#d5dde0'))+p('M112 240L230 200V222L112 264Z','#a07a58'))+p('M171 186V352M122 262H220','none',W(6,f))+(n?mir(p('M106 170H164Q160 250 122 300Q130 340 126 372H100Z',['','#e2513f','#fff','#3e8f7e'][n])+p('M120 174Q118 250 108 366M140 174Q136 230 118 280','none',FOLD)+r(104,292,24,8,'#ffc845',3),342)+r(96,162,150,10,'#c98a55',5):'')},
 rug:n=>n?el(300,712,176,50,['','#e2714f','#4b8fa8','#f3c1cb'][n])+el(300,712,156,42,'none',W(4,'#fff6e2'))+(n===1?around(9,a=>bow(300+122*Math.cos(a*Math.PI/180),710+31*Math.sin(a*Math.PI/180),.62,'#ffd97a')):n===2?around(12,(a)=>c(300+118*Math.cos(a*Math.PI/180),712+30*Math.sin(a*Math.PI/180),6,'#ffe08a',NS)):el(300,712,110,28,'#fff',NS)):el(300,714,120,26,'#0000001f',NS),
 lamp:n=>n===1?p('M430 -10V96')+p('M390 150Q392 98 430 94Q468 98 470 150Z','#1f7f79')+el(430,150,40,9,'#fff3b0'):n===2?p('M430 -10V90')+c(430,130,38,'#fff3cf')+p('M394 120H466M396 142H464M404 104H456','none',W(2,'#e3bd88')):n===3?p('M430 -10V90M386 112Q430 80 474 112','none',W(4,'#d99a1e'))+[386,430,474].map(x=>tulip(x,126,'#ffe48c')).join(''):p('M430 -10V104')+c(430,116,12,'#e8dfae'),
 table:n=>n?p('M66 566V704M214 566V704','none',W(9,'#8a5a36'))+r(50,548,180,20,['','#e9b36f','#fff','#a8683f'][n],5)+`<g transform="translate(96 470) scale(1.4)">${machine(['','#ff6b57','#5fc3d6','#4a3b58'][n])}</g>`+r(180,528,34,20,'#ffd76a',4)+r(176,512,42,17,'#ff9fb6',4):r(66,600,104,92,'#cf9a62',4)+r(108,600,20,92,'#efd3a0',0,NS)+r(82,536,76,64,'#d9a870',4)+r(112,536,16,64,'#efd3a0',0,NS),
 plant:n=>n?plant(n):r(430,634,74,64,'#cf9a62',4)+r(460,634,14,64,'#efd3a0',0,NS),
 show:n=>n?p('M446 470V610M414 624Q446 596 478 624','none',W(6,'#8a5a36'))+r(439,296,14,16,'#c98a55',5)+(n===1?p('M428 312Q446 322 464 312Q476 336 460 356Q470 420 494 480Q446 502 398 480Q422 420 432 356Q416 336 428 312Z','#fff')+bow(446,358,1,'#e2513f'):n===2?p('M428 312Q446 322 464 312Q476 336 460 356L484 436Q446 452 408 436L432 356Q416 336 428 312Z','#ffc845')+p('M432 356H460','none',W(6,'#1f7f79')):p('M428 312Q446 330 464 312Q476 336 460 356Q474 430 500 500Q446 520 392 500Q418 430 432 356Q416 336 428 312Z','#8d63c4')+[[436,400],[460,430],[424,460],[470,476]].map(a=>c(...a,4,'#ffe08a',NS)).join('')):''};
const RSLOT=['wall','window','rug','lamp','table','plant','show'];
const floor=n=>r(0,588,600,260,n?'#d99c66':'#94745e',0,NS)+[620,662,714,780].map(y=>p(`M0 ${y}H600`,'none','stroke-opacity=".25"')).join('')+[[90,620],[330,620],[520,662],[210,662],[60,714],[400,714],[170,588],[460,588]].map(a=>p(`M${a[0]} ${a[1]}V${a[1]+(a[1]===662?52:a[1]===714?66:a[1]===588?32:42)}`,'none','stroke-opacity=".25"')).join('')+r(-5,584,610,12,n?'#fff8ea':'#7c614f');
const roomArt=(m,w)=>svg('0 0 600 844',`<g filter="url(#soft)">${ROOM.wall(m.wall)+floor(m.wall)+ROOM.window(m.window)+ROOM.lamp(m.lamp)+ROOM.show(m.show)}</g>`+ROOM.rug(m.rug)+ROOM.table(m.table)+ROOM.plant(m.plant)+(m.window?p('M122 186H220L470 690H250Z','url(#beam)','stroke="none" filter="url(#haze)"'):'')+r(0,0,600,844,m.wall?'url(#glow)':'url(#dim)',0,NS)+(w?el(300,704,72,13,'#43263a','stroke="none" opacity=".22"')+`<svg x="197" y="140" width="206" height="580" viewBox="40 0 220 620" overflow="visible">${doll(w)}</svg>`:''),'preserveAspectRatio="xMidYMid slice"');
const RV={wall:'0 180 200 200',window:'92 156 160 224',rug:'120 650 360 124',lamp:'370 40 120 130',table:'40 460 200 254',plant:'394 470 136 240',show:'380 286 130 346'};
const roomThumb=id=>{const[,s,n]=id.split('-');return svg(RV[s],ROOM[s](+n))};
const palm=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k} 1)">${p('M0 160Q18 70 6 0L-6 0Q2 80 -18 160Z','#c08a55')+[20,40,60,80,100,120].map(v=>p(`M-8 ${v}Q2 ${v+7} 11 ${v-1}`,'none',W(1.6,'#8d5c34'))).join('')+['M0 0Q-50 -34 -84 12Q-40 -8 0 6Z','M0 0Q50 -34 84 12Q40 -8 0 6Z','M0 0Q-54 0 -66 50Q-36 14 2 8Z','M0 0Q54 0 66 50Q36 14 -2 8Z','M0 0Q-10 -50 -50 -52Q-22 -26 -4 4Z','M0 0Q14 -50 52 -50Q22 -26 4 4Z'].map((d,i)=>p(d,i%2?'#58b94c':'#3fa24a')).join('')}</g>`;
const house=(x,y,a,b)=>r(x,y,34,40,a)+p(`M${x-4} ${y+2}L${x+17} ${y-16}L${x+38} ${y+2}Z`,b)+r(x+6,y+10,8,10,'#8fd0ea',1)+r(x+20,y+10,8,10,'#8fd0ea',1)+r(x+12,y+25,10,15,'#a86a45',4);
const streetArt=()=>svg('0 0 480 206',r(0,0,480,130,'#58bdf0',0,NS)+[[110,48,1],[330,34,1.3],[230,70,.7]].map(([x,y,k])=>`<g opacity=".92" transform="translate(${x} ${y}) scale(${k})">${el(0,0,34,13,'#fff',NS)+c(-12,-9,14,'#fff',NS)+c(10,-13,18,'#fff',NS)}</g>`).join('')+r(0,104,480,52,'#1fa3d6',0,NS)+p('M20 118H70M120 126H190M260 116H310M210 136H250M340 130H400','none',W(2.4,'#c9f2ff'))
 +p('M480 70Q430 62 398 92Q366 96 352 122H480Z','#6cc060')+house(372,88,'#fff0d2','#f07a5c')+house(412,74,'#ffd3c4','#4f8fd0')+house(448,86,'#fdf6e6','#f2a33c')
 +p('M0 156Q120 132 260 148Q380 154 480 128V206H0Z','#f6dc9b',NS)+p('M0 152Q120 128 260 144Q380 150 480 124','none',W(5,'#ffffffcc'))
 +p('M203 176L197 96','none',W(5,'#fff'))+p('M130 104Q142 62 196 58Q250 60 266 102Q250 94 232 101Q214 93 197 101Q180 94 164 102Q146 95 130 104Z','#ff8fa8')+p('M164 102Q168 72 196 58Q226 72 232 101Q214 93 197 101Q180 94 164 102Z','#fff')+palm(26,34,1)+palm(462,30,-1),'preserveAspectRatio="xMidYMax slice"');
