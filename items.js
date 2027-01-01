/* ===== アイテムの系統と絵 =====  data.js のあとに読み込む
   絵は img/i-<系統>.webp。3x3 に並んだ 1〜8 と、9番めが「箱」。作りなおしは shitateya-genan/items.py */
Object.assign(FAM,{
 drink:{name:'のみもの',gen:'コーヒーマシン',lv:7,items:['コーヒー豆','エスプレッソ','カフェラテ','持ち帰りカップ','アイスティー','いちごミルク','クリームソーダ','お花のパフェ']},
 cosme:{name:'コスメ',gen:'コスメポーチ',lv:10,items:['コットンパフ','メイクブラシ','ネイル','口紅','チーク','アイシャドウ','香水','金の鏡']},
 wear:{name:'ふく',gen:'旅行かばん',lv:12,items:['くつ下','白いTシャツ','ニット','デニムスカート','カーディガン','花がらワンピース','トレンチコート','星空のドレス']},
 shoe:{name:'くつ',gen:'くつ箱',lv:14,items:['くつひも','サンダル','スニーカー','フラットシューズ','ショートブーツ','緑のヒール','銀のヒール','ガラスの靴']},
 plush:{name:'ぬいぐるみ',gen:'おもちゃ箱',lv:16,items:['ふわふわの綿','フェルトのハート','ひよこ','うさぎ','くま','いるか','羽のあるこうま','王さまくま']},
 hat:{name:'ぼうしとバッグ',gen:'帽子箱',lv:18,items:['ヘアゴム','カチューシャ','ベレー帽','麦わら帽子','トートバッグ','ミニショルダー','ハンドバッグ','花かざりの帽子']}});
FAM.cafe.items[4]='パンケーキ';FAM.cafe.items[6]='フルーツタルト';FAM.sew.items[3]='金の布切りばさみ';
const FK=Object.keys(FAM),KINDS=FK.length*8;
const spr=(n,i)=>`<svg width="64" height="64" viewBox="0 0 208 208"><image href="img/i-${n}.webp" x="${-i%3*208}" y="${-(i/3|0)*208}" width="624" height="624"/></svg>`;
const ITEM=Object.fromEntries(FK.map(f=>[f,FAM[f].items.map((_,i)=>spr(f,i))])),GEN=Object.fromEntries(FK.map(f=>[f,spr(f,8)]));
const SHEETS=[...FK,'zoo'].map(f=>'i-'+f);
/* 背景。夜会は、ショーの舞台を使う */
const BGS={room:['お店','shop'],street:['町の通り','street'],sea:['海辺','sea'],spring:['春の庭','spring'],autumn:['秋の公園','autumn'],winter:['冬の部屋','winter'],forest:['もり','forest'],atelier:['夜の工房','night'],night:['舞台','stage'],stage:['舞台','stage']};
const bgImg=n=>`<img class="bgi" src="img/bg-${n}.webp" alt="">`;
const star5=(x,y,s,f)=>p('M'+Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,q=i%2?s*.48:s;return`${(x+q*Math.cos(a)).toFixed(1)} ${(y+q*Math.sin(a)).toFixed(1)}`}).join('L')+'Z',f);
/* ----- お店の部屋: 背景画の上に、えらんだ家具をのせる ----- */
const SHOPBG='<image href="img/bg-shop.webp" x="10" y="-26" width="580" height="870" preserveAspectRatio="none"/>',MUL='stroke="none" style="mix-blend-mode:multiply"';
ROOM.wall=n=>SHOPBG+(n?r(0,-26,600,870,['','#ffdccb','#d3efe0','#ffe9ae'][n],0,MUL):r(0,-26,600,870,'#808080',0,'stroke="none" style="mix-blend-mode:saturation" opacity=".75"')+r(0,-26,600,870,'#8d7f78',0,MUL)+p('M105 0L205 0M105 0L190 60M105 0L150 110M105 0L105 140M170 0Q165 40 140 75Q125 95 105 100M195 0Q190 60 150 100','none',W(2,'#e8ded4')));
/* 窓のカーテンは、画面の手前の左右にかける */
ROOM.window=n=>!n?'':mir(p('M84 70H176Q172 190 128 262Q118 330 122 404H84Z',['','#e2513f','#fffaf2','#3e8f7e'][n])+p('M106 74Q108 220 100 398M130 74Q130 190 108 300M154 74Q150 170 122 248','none',FOLD)+r(84,256,46,9,'#ffc845',4),600);
RV.wall='150 40 300 300';RV.window='80 66 110 200';
