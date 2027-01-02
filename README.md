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

## ラストシンフォニア（`arpg/`）

4人で戦うリアルタイム戦闘RPGです。段階6（仕上げ）まで作ってあります（Lv1から始まる序章と第1章のクエスト11、石だけで引くガチャ、週がわりの祭りと曜日クエスト、交換所とショップ、ミッション、ログインボーナス、酒場の会話、仲間の加入、経験値とレベル、チュートリアル、各種スキップ、アーク、装備、技セット、限界突破、4対4で90秒のアリーナ、保存）。仕様は `アクションRPGの指示文.md` にあります。絵も音も、仮のものをすべてコードで作っています。

- 数値は `arpg/data.js` にまとめてあり、`※推定` は仮の値
- `battle.js`=戦闘の計算、`ai.js`=自動行動、`view.js`=描画とカメラ、`fx.js`=演出と必殺技、`ui.js`=戦闘の画面部品、`grow.js`=育成の数値と計算、`unit.js`/`unit.css`=育成の画面、`world.js`=段階5のデータ（物語3節、イベント、ガチャの確率、交換品、ミッション）、`bank.js`=その計算、`town.js`/`town.css`=その画面、`guide.js`/`guide.css`=遊び方、冒険ナビ、負けたときの助言、画質などの設定、`sound.js`=音の部品と効果音、`songs.js`=場面ごとの曲、`duel.js`=アリーナの計算と数値（乱数と操作を記録し、リプレイで同じ試合を再現。`battle.js`/`ai.js` では `Math.random` でなく `LS.dice` を使う）、`arena.js`/`arena.css`=アリーナの画面と演出、`tut.js`=チュートリアル、`img/`=持ち主の絵（`tools/pics.py` で書き出し。描きなおさない）、`pics.js`=絵の読みこみと動き、`fig.js`/`solid.css`=メニューの立体（回せるフィギュア、地球儀、厚みのあるボタン）、`menu.js`/`menu.css`=戦闘の前後の画面、`main.js`=戦闘まわりの流れ、`art.js`=ドット絵、`portrait.js`=顔絵、`sound.js`=音、`save.js`=保存
- あとから届いた絵（背景、タイトル、技ボタン、`foe-<敵の名前>`、`organon-fist`）は `python3 arpg/tools/add.py <PNGのフォルダ>` で足す。足りない絵の一覧は `arpg/絵の指示文.md` の上のほう
- `python3 arpg/tools/move.py <絵のフォルダ>`：攻撃などのコマが多い絵（`<キャラ>-attack`、`-skill-move`、`-ult`、`-fx`、`-fx-ult`、`-cutin`、`-state`）を `img/<キャラ>-move.webp`、`img/<キャラ>-ult.webp`、`move-map.js` にまとめる。コマの使い方は `pics.js` の `MORE`
- ゲームのファイルを変えたら、最後に `python3 arpg/tools/sw.py`（忘れると、ホーム画面に置いたアプリが古いままになる）
