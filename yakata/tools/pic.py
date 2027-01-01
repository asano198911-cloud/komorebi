"""作者の背景画（4倍にしたもの）を、ゲーム用の区画 i/<ステージ>/t??.webp と全体図 m.webp に切り分ける。
使い方: python3 pic.py <ステージ> 4倍にした絵.png
もとの絵は art/src/。4倍にするのは Real-ESRGAN（realesr-animevideov3-x4）"""
import sys, pathlib
from PIL import Image
o = pathlib.Path(__file__).resolve().parent.parent / 'i' / sys.argv[1]; o.mkdir(parents=True, exist_ok=True)
a = Image.open(sys.argv[2]).convert('RGB').crop((2, 0, 4734, 3380))  # 5×4 区画、1区画 947×845。1024 をこえると描くのが重くなる（公開先は1ページ512ファイルまで）
for y in range(4):
    for x in range(5): a.crop((x * 947, y * 845, min(x * 947 + 947, 4732), y * 845 + 845)).save(o / f't{x}{y}.webp', quality=86, method=5)
a.resize((1792, 1280), Image.LANCZOS).save(o / 'm.webp', quality=82, method=5); print(sys.argv[1], sum(f.stat().st_size for f in o.iterdir()) // 1024, 'KB')
