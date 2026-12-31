/* 起動：ほかのファイルを全部読みこんでから始める */
layout();go('home');loadPics().then(a=>{if(a.some(Boolean)&&scene==='home')go('home')});requestAnimationFrame(frame);if(!starSum()&&!S.tk.pro)once('pro',STORY.pro,()=>{});setInterval(()=>{if(scene!=='war')hud()},20000);
document.fonts?.ready.then(()=>{for(const k in bgs)delete bgs[k]});
