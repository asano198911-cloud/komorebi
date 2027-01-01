/* tools/make.py が作るファイル。直接書きかえない */
const V='yakata-1350155279',F=["./", "engine.js", "game.js", "homescene.js", "icon-180.png", "icon-192.png", "icon-512.png", "index.html", "kit.js", "manifest.webmanifest", "mansion.js", "meta.js", "paint.js", "props.js", "round.woff2", "sound.js", "spots.js", "style.css", "things.js", "world.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
/* 古い版だけを消す（ほかのゲームの保存には触らない） */
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('yakata-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
