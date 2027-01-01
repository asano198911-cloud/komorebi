/* 起動：ほかのファイルを全部読みこんでから始める */
layout();go('home');needPics(S.team);needSheets(S.team);setTimeout(()=>{if(scene!=='war')needFx(S.team)},1500);loadFaces().then(()=>{if(scene==='home')hud();else if(scene==='page'&&$('veil').hidden){const y=$('pbody').scrollTop;PAGE[page]();$('pbody').scrollTop=y}else if(scene==='war')UI.build()});requestAnimationFrame(frame);if(!starSum()&&!S.tk.pro)once('pro',STORY.pro,()=>{});setInterval(()=>{if(scene!=='war')hud()},20000);
document.fonts?.ready.then(()=>{for(const k in bgs)delete bgs[k]});
/* 技のエフェクトの絵を、ひまなときに少しずつ作っておく */
{const els=Object.keys(EL);let i=0;const go=()=>{if(i<els.length&&scene!=='war')VX.warm([els[i++]]);if(i<els.length)setTimeout(go,120)};setTimeout(go,900)}
