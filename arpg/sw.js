/* tools/sw.py が作るファイル。直接書きかえない */
const V='symphonia-c69594dc13',F=["ai.js", "art.js", "battle.js", "data.js", "fx.js", "grow.js", "icon-180.png", "icon-192.png", "icon-512.png", "index.html", "main.js", "manifest.webmanifest", "menu.css", "menu.js", "portrait.js", "save.js", "sound.js", "style.css", "tut.js", "ui.js", "unit.css", "unit.js", "view.js"],base=new URL('./',self.location).href;
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
/* このゲームの古い版だけを消す（ほかのゲームの保存には触らない） */
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('symphonia-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||!q.url.startsWith(base))return;const n=q.url.slice(base.length).split(/[?#]/)[0]||'index.html';if(F.includes(n))e.respondWith(caches.open(V).then(c=>c.match(base+n)).then(r=>r||fetch(q)))});
