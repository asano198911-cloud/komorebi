# Mio's Merge Closet

同じアイテムを重ねて育てる、着せ替えと物語のゲームです。

iPhoneでは、Safariで開いて「共有」→「ホーム画面に追加」で、アプリのように全画面で遊べます。一度開いたあとは、オフラインでも動きます。

書体：Zen Maru Gothic（SIL Open Font License、`fonts/OFL.txt`）

## 轟拳ストリート（`fight/`）

6人の格闘家でチームを組む、別の格闘RPGです。絵・動き・効果音・曲は、すべてコードで作っています。追加の格闘家35人は `fight/roster.js`、そのほかのキャラクターやステージの数字は `fight/data.js`、会話・装備・心得は `fight/story.js` にまとまっています。

描いてもらった立ち絵は、`python3 -I fight/tools/pics.py <画像のフォルダ>` でゲーム用に変換して取りこみます。絵を作るための指示文は `fight/キャラ画像の指示文.md` にあります。
- 戦闘の8ポーズの絵を差しかえるとき：`python3 -I fight/tools/sheets.py <画像のフォルダ>`（`<id>_sprites.png`、横4×縦2。動きの付け方は `fight/motion.js`）
- 技の動き：通常攻撃の締めは `fight/moves.js`、必殺技の演じ方（1人1行の台本）と闘志・専用武器は `fight/ult.js`、炎や氷などのエフェクトは `fight/vfx.js`
- ランク・八門・宿命・親密度・アリーナ・究極の試練・セーブの持ち運びは `fight/grow.js`
- 第4〜6章の会話は `fight/story2.js`（ステージは `fight/data.js`）
- 1つのHTMLにまとめる：`python3 fight/tools/single.py <出力先.html>`（約16MB。絵も入る）
- 必殺技だけの8コマの絵：`python3 -I fight/tools/special.py <画像のフォルダ>`（`<id>_special.png`。指示文は `fight/必殺技の指示文.md`。絵があるキャラだけ専用の動きになる）
- 当たったとき・会心・盾・着地などの演出の絵：`python3 -I fight/tools/fx.py <画像のフォルダ>`（`hit_*.png`・`fx_*.png` を `fight/img/v_*.webp` にする）。大きさ・長さ・揺れ・止まる時間は `fight/fxart.js` の先頭の `FXC`、色ちがいは `TINT` と `TINTOF` で変える。試し見は URL の最後に `#vfx`、または「設定」の見出しを7回たたく
- ゲームのファイルを変えたら、最後に `python3 fight/tools/sw.py`（アプリ用の `fight/sw.js` を作り直す。忘れると、ホーム画面に置いたアプリが古いままになる）

## ひだまり館のさがしもの（`yakata/`）

線画の大きな絵から、かくれた小物をさがしてタップするゲームです。レベルごとに13のステージ（ひだまり館、おばけ館、雪の山小屋村、魔法学校、おかしの工場、海賊の洞くつ、みなと市場、夜の遊園地、温泉旅館、おばけの夜市、小川の雪里、魔法の塔、おばけカーニバル）が順にかわります。背景とさがす物100個は持ち主の絵です。

- 遊ぶときは、書き出した絵（`yakata/i/`）を並べて見せるだけなので、電話でも軽く動きます
- 遊びの流れとステージの一覧（`STAGES`）は `yakata/game.js`、イベントやショップなどは `yakata/meta.js`
- 背景とさがす物は、持ち主の絵（`yakata/art/src/`）。描きなおさない。大きさをそろえて Real-ESRGAN（realesr-animevideov3-x4）で高精細にし、`tools/faces.py`（つぶれた小さな顔だけを直す。位置は `tools/faces.json`）、`tools/pic.py`（区画に切り分け）、`tools/items.py`（1つずつ切り抜き）の順に通す
- いま使っている原画は、背景が `31`〜`43` と `15_onsen_ryokan`、さがす物が `17`、`18`、`25`、`26`。ほかは差しかえ前の絵。顔を直すのは温泉旅館だけ
- かくし場所は `tools/spots.py` が `yakata/spots.js` に書き出す。床、壁、人のいる所を絵の画素で書いてある。背景を変えたら見なおす
- アイコンとホーム画面（立体）は `node yakata/art/bake.js` で書き出す
- 最後に `python3 yakata/tools/make.py` を実行する。文章を変えたときは M PLUS Rounded 1c ExtraBold の ttf を引数に付ける
