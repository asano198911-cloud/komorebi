/* ===== 通常攻撃の締めの技 ===== id:[技名, 動き, 使う型, 当たったときの形]
 動き: rush=踏みこんで突進 / jump=跳んで叩きつけ / shot=間合いを取って飛ばす */
const NORMAL={
 ren:['灼熱正拳','rush','straight','flame'],yuki:['霜の指先','shot','palm','snow'],gonzo:['岩盤プレス','jump','hammer','rock'],raika:['電光ハイキック','rush','round','bolt'],hayate:['かまいたち','shot','slash','wind'],
 mei:['白蓮掌','rush','palm','petal'],max:['ボルトフック','rush','hook','bolt'],rosa:['花風スピン','rush','spin','petal'],balga:['マグマボディプレス','jump','hammer','flame'],sayo:['影の針','shot','palm','moon'],
 jin:['黒爪','rush','slash','claw'],kai:['金獅子落とし','jump','hammer','sun'],zeon:['蝕の波','shot','palm','moon'],thug:['どんぐりパンチ','rush','hook','star'],shade:['闇苦無','shot','slash','cross'],
 guard:['鋼鉄タックル','rush','tackle','gear'],dolga:['瓦礫落とし','jump','hammer','rock'],weiss:['氷の指揮','shot','slash','snow'],
 taiga:['イノシシ当たり','rush','tackle','star'],konatsu:['しぶき蹴り','jump','axe','drop'],tetsu:['大槌の一打','jump','hammer','flame'],ruri:['早矢','shot','straight','wind'],kofi:['太鼓ステップ','jump','axe','note'],
 sumire:['筆のしみ','shot','slash','drop'],gorota:['丸太ラリアット','rush','lariat','leaf'],pico:['弱弱強パンチ','rush','straight','star'],shun:['手すり越えキック','rush','fly','wind'],marin:['放水正拳','shot','straight','drop'],
 kanta:['鐘つき掌底','rush','palm','sun'],rio:['かかと風車','jump','axe','wind'],ako:['熱々岡持ちアタック','rush','tackle','flame'],genji:['波切り手刀','rush','slash','drop'],nina:['ピッケル落とし','jump','hammer','rock'],
 touma:['線香花火','shot','palm','star'],karin:['マイクパフォーマンス','shot','rise','note'],ryuji:['スパナフック','rush','hook','gear'],shion:['トランプ投げ','shot','slash','cross'],elsa:['銀のサーブル','rush','straight','claw'],
 gatto:['角突き','rush','tackle','star'],tsubaki:['椿の扇','rush','back','petal'],gantz:['排熱パンチ','rush','straight','gear'],ouka:['桜ストレート','rush','straight','petal'],kagerou:['残像の裏','rush','knee','moon'],
 isolde:['茨のむち','shot','back','leaf'],hachi:['雷太鼓割り','jump','hammer','bolt'],amina:['砂の舞い','rush','spin','wind'],viktor:['重い一手','jump','hammer','snow'],amane:['鈴の光','shot','rise','sun'],
 bakuen:['溶岩肘','jump','hammer','flame'],nocturna:['薔薇の一礼','shot','back','petal'],ryuga:['竜の爪','rush','slash','claw'],shizuku:['稲妻膝','rush','knee','bolt'],hakuun:['雲押し','shot','palm','wind']};
const NMK={rush:'突進',jump:'ジャンプ',shot:'飛び道具'};
