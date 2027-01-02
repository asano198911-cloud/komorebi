"""オフライン用の sw.js を作る。ゲームのファイルを変えたら、最後に必ず実行する。
使い方: python3 arpg/tools/sw.py"""
import hashlib, json, pathlib
r = pathlib.Path(__file__).resolve().parent.parent
fs = sorted(p for g in ('*.js', '*.css', '*.html', 'icon-*.png', 'manifest.webmanifest', 'img/*.webp') for p in r.glob(g) if p.name != 'sw.js')
ns = [p for p in fs if p.name.startswith(('c-', 'cf-'))]; v = hashlib.sha256(b''.join(p.name.encode() + p.read_bytes() for p in fs)).hexdigest()[:10]
(r / 'sw.js').write_text("/* tools/sw.py が作るファイル。直接書きかえない */\nconst V='symphonia-" + v + "',F=" + json.dumps([p.relative_to(r).as_posix() for p in fs if p not in ns]) + ',N=' + json.dumps([p.relative_to(r).as_posix() for p in ns]) + r''',base=new URL('./',self.location).href;
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
/* このゲームの古い版だけを消す（ほかのゲームの保存には触らない） */
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('symphonia-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||!q.url.startsWith(base))return;const n=q.url.slice(base.length).split(/[?#]/)[0]||'index.html';if(N.includes(n))e.respondWith(caches.open(V).then(c=>c.match(base+n).then(r=>r||fetch(q).then(r=>{if(r.ok)c.put(base+n,r.clone());return r}))));else if(F.includes(n))e.respondWith(caches.open(V).then(c=>c.match(base+n)).then(r=>r||fetch(q)))});
''')
print(v, len(fs))
