"""オフライン用の sw.js を作る。ゲームのファイルを変えたら、最後に必ず実行する。
使い方: python3 fight/tools/sw.py"""
import hashlib, json, pathlib
r = pathlib.Path(__file__).resolve().parent.parent; h = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()[:10]
core = sorted([*r.glob('*.js'), *r.glob('*.css'), *r.glob('*.html'), *r.glob('icon-*.png'), r / 'manifest.webmanifest']); core = [p for p in core if p.name != 'sw.js']
v = hashlib.sha256(''.join(p.name + h(p) for p in core).encode()).hexdigest()[:10]
img = {f'img/{p.name}': h(p) for p in sorted((r / 'img').glob('*.webp'))}
(r / 'sw.js').write_text("/* tools/sw.py が作るファイル。直接書きかえない */\nconst V='goken-" + v + "',F=" + json.dumps([p.name for p in core]) + ",IMG=" + json.dumps(img) + ";\n" + r'''const P='goken-img',G='goken-font',base=new URL('./',self.location).href,rel=u=>u.startsWith(base)?u.slice(base.length).split(/[?#]/)[0]:null,key=n=>base+n+'?h='+IMG[n];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
/* 古い版と、もう使わない絵だけを消す（ほかのゲームの保存には触らない） */
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const n of await caches.keys())if(n.startsWith('goken-')&&![V,P,G].includes(n))await caches.delete(n);const c=await caches.open(P),ok=new Set(Object.keys(IMG).map(key));for(const q of await c.keys())if(!ok.has(q.url))await c.delete(q);await self.clients.claim()})()));
const pic=async n=>{const c=await caches.open(P),k=key(n),m=await c.match(k);if(m)return m;const r=await fetch(k);if(r.ok)await c.put(k,r.clone()).catch(()=>{});return r};
const font=async q=>{const c=await caches.open(G),m=await c.match(q);if(m)return m;const r=await fetch(q);if(r.ok||r.type==='opaque')c.put(q,r.clone()).catch(()=>{});return r};
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url),n=rel(q.url);if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.host))return e.respondWith(font(q));if(n===null)return;
 if(IMG[n])return e.respondWith(pic(n));const f=n||'index.html';if(F.includes(f))e.respondWith(caches.open(V).then(c=>c.match(base+f)).then(r=>r||fetch(q)))});
/* 絵を全部保存する。4枚ずつ */
self.addEventListener('message',e=>{if(e.data!=='all')return;const p=e.ports[0],l=Object.keys(IMG),all=l.length;let n=0,bad=0;const go=async()=>{while(l.length){const k=l.shift();try{const r=await pic(k);if(!r.ok)bad++}catch{bad++}n++;p.postMessage({n,all})}};e.waitUntil(Promise.all([go(),go(),go(),go()]).then(()=>p.postMessage({n,all,bad,end:1})))});
''')
print(v, len(core), len(img))
