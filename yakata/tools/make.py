"""書体を使う文字だけに軽くし、オフライン用の sw.js を作る。ゲームのファイルを変えたら最後に必ず実行する。
絵を描きなおすときは、先に node yakata/art/bake.js を実行する。
使い方: python3 yakata/tools/make.py [MPLUSRounded1c-ExtraBold.ttf]   （書体を省くと sw.js だけ作る）"""
import hashlib, json, pathlib, sys
r = pathlib.Path(__file__).resolve().parent.parent
if len(sys.argv) > 1:
    from fontTools import subset
    t = ''.join(p.read_text() for p in [*r.glob('*.js'), r / 'index.html'])
    t = ''.join(sorted({c for c in t if ord(c) > 31} | set(map(chr, range(32, 127)))))
    o = subset.Options(); o.flavor = 'woff2'; f = subset.load_font(sys.argv[1], o); s = subset.Subsetter(o); s.populate(text=t); s.subset(f); subset.save_font(f, str(r / 'round.woff2'), o)
fs = sorted(p for p in [*r.iterdir(), *(r / 'i').glob('*.webp')] if p.suffix in ('.js', '.css', '.html', '.png', '.woff2', '.webmanifest', '.webp') and p.name != 'sw.js')
st = sorted((r / 'i').glob('*/*.webp'))  # ステージの絵は大きいので、初めて遊んだときに保存する
v = hashlib.sha256(b''.join(p.name.encode() + p.read_bytes() for p in [*fs, *st])).hexdigest()[:10]
(r / 'sw.js').write_text("/* tools/make.py が作るファイル。直接書きかえない */\nconst V='yakata-" + v + "',F=" + json.dumps(['./'] + [str(p.relative_to(r)) for p in fs]) + r''';
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
/* 古い版だけを消す（ほかのゲームの保存には触らない） */
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('yakata-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request).then(n=>{if(n.ok&&/\/i\//.test(e.request.url)){const q=n.clone();caches.open(V).then(c=>c.put(e.request.url.split('?')[0],q))}return n})))});
''')
print(v, len(fs))
