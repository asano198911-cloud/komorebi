"""ゲーム全体を1つのHTMLファイルにまとめる（絵も中に入れる）。
使い方: python3 fight/tools/single.py <出力先.html>"""
import base64, io, json, pathlib, re, sys
from PIL import Image
root = pathlib.Path(__file__).resolve().parent.parent; out = pathlib.Path(sys.argv[1])
h = (root / 'index.html').read_text()
def img(p):
    b = p.read_bytes()
    if p.name[:2] not in ('f_', 'v_'):  # 大きい絵は、見た目がほとんど変わらない範囲で軽くする（立ち絵は画面で使う大きさまで縮める）
        im = Image.open(p).convert('RGBA'); o = io.BytesIO()
        if p.name[:2] not in ('s_', 'x_', 'n_'): im.thumbnail((720, 740), Image.LANCZOS)
        im.save(o, 'WEBP', quality=45 if p.name[:2] in ('s_', 'x_', 'n_') else 60, alpha_quality=70, method=5)
        if o.tell() < len(b): b = o.getvalue()
    return 'data:image/webp;base64,' + base64.b64encode(b).decode()
from concurrent.futures import ThreadPoolExecutor
fs = sorted((root / 'img').glob('*.webp'))
with ThreadPoolExecutor(4) as ex: data = dict(zip([f'img/{p.name}' for p in fs], ex.map(img, fs)))
h = re.sub(r'<link rel="(?:manifest|apple-touch-icon|icon)"[^>]*>', '', h)
h = h.replace('<link rel="stylesheet" href="style.css">', '<style>\n' + (root / 'style.css').read_text() + '</style>')
h = re.sub(r'<script src="([\w.]+)"></script>', lambda m: '<script>\n' + (root / m[1]).read_text().replace('</script', '<\\/script') + '</script>\n', h)
h = h.replace('</div>\n<script>', '</div>\n<script>const IMGS_=' + json.dumps(data) + ';window.IMGS=IMGS_</script>\n<script>', 1)
assert 'window.IMGS=' in h and 'src="' not in re.sub(r'<script>.*?</script>', '', h, flags=re.S).replace('src="${', '')
out.write_text(h); print(out, round(out.stat().st_size / 2**20, 1), 'MB', len(data), '枚')
