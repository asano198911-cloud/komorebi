"""もらった立ち絵をゲーム用に変換する。
使い方: python3 -I fight/tools/pics.py <画像のフォルダ>...
<id>.png を img/<id>.webp（立ち絵）と img/f_<id>.webp（顔）にし、data.js の PICS を更新する。"""
import sys, re, pathlib
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
# 顔の切り抜き：中心x, 中心y, 幅（画像に対する0〜1）
FACE = dict(
    balga=(.55,.19,.36), gonzo=(.5,.2,.38), hayate=(.54,.18,.34), jin=(.58,.18,.34), kai=(.6,.19,.36),
    max=(.55,.18,.34), mei=(.49,.2,.36), raika=(.52,.2,.36), ren=(.57,.18,.35), rosa=(.54,.19,.36),
    sayo=(.55,.19,.36), yuki=(.54,.19,.34), zeon=(.54,.18,.34), ako=(.54,.19,.35), gorota=(.53,.18,.36),
    kanta=(.53,.19,.32), kofi=(.54,.19,.38), konatsu=(.53,.18,.34), marin=(.54,.19,.34), pico=(.49,.2,.4),
    rio=(.51,.18,.38), ruri=(.48,.18,.34), shun=(.57,.17,.34), sumire=(.5,.17,.34), taiga=(.57,.2,.34),
    tetsu=(.5,.18,.34), elsa=(.52,.18,.34), gantz=(.54,.18,.34), gatto=(.52,.18,.42), genji=(.5,.19,.42),
    isolde=(.54,.19,.36), kagerou=(.53,.2,.36), karin=(.53,.19,.36), nina=(.55,.18,.34), ouka=(.53,.19,.34),
    ryuji=(.54,.18,.34), shion=(.55,.17,.34), touma=(.54,.18,.34), tsubaki=(.52,.2,.38), amane=(.55,.18,.34),
    amina=(.53,.2,.36), bakuen=(.55,.18,.38), dolga=(.53,.18,.34), hachi=(.51,.19,.38), hakuun=(.52,.2,.36),
    nocturna=(.52,.18,.36), ryuga=(.49,.17,.38), shizuku=(.55,.23,.36), viktor=(.54,.16,.32), weiss=(.55,.16,.32))
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from sheets import CLONE, recolor
root = pathlib.Path(__file__).resolve().parent.parent
out = root / 'img'; out.mkdir(exist_ok=True)
data = (root / 'data.js').read_text(); roster = (root / 'roster.js').read_text()
known = {m for m in re.findall(r'^ (\w+):\{', data + '\n' + roster, re.M)}
def conv(p):
    i = p.stem
    if i not in known: return f'該当するキャラなし: {p.name}'
    im = Image.open(p).convert('RGBA'); save(i, i, im)
    for c, src in CLONE.items():
        if src == i: save(c, i, recolor(im, c))
def save(i, src, im):
    w, h = im.size
    big = im.copy(); big.thumbnail((900, 900), Image.LANCZOS); big.save(out / f'{i}.webp', quality=84, method=4)
    x, y, s = FACE.get(src, (.54, .19, .36)); s *= w; l, t = min(max(0, x*w - s/2), w - s), max(0, y*h - s/2)
    im.crop(tuple(map(round, (l, t, l+s, t+s)))).resize((200, 200), Image.LANCZOS).save(out / f'f_{i}.webp', quality=88, method=4)
with ThreadPoolExecutor(4) as ex:
    for m in ex.map(conv, sorted(q for d in sys.argv[1:] for q in pathlib.Path(d).rglob('*.png'))):
        if m: print(m)
ids = sorted(p.stem for p in out.glob('*.webp') if p.stem[:2] not in ('f_', 's_'))
data = re.sub(r'const PICS=.*?;', 'const PICS=[' + ','.join(f"'{i}'" for i in ids) + '];', data, count=1, flags=0) if 'const PICS=' in data else data
(root / 'data.js').write_text(data); print(len(ids), '人分')
