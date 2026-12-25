# ただただひつじ

ひつじの群れを ただただ めでる3Dアプリ。 https://sorafjah.github.io/sheeps/

- ばしょ：牧場／仕事中の デスク　　そら：ひる・ゆうがた・よる・ゆき
- 1〜200ぴき。はじめの21ぴきは名前つき、22ひき目からは見た目も性格も組みあわせで生まれる（47ひきごとに めずらしい子）
- しぐさ：つられて行列、おしり追い、さくごえ、背中に乗る、でんぐりがえし、あおむけ、ぼけーっ、すわりこみ、こっちに来る、こわいものしらず など
- なでる、もちあげて だれかに のせる、ふやす、くさ、あつまれ、わんこ、かぞえる、おまかせカメラ、しゃしん

BGMは [BGM集♪](https://sorafjah.github.io/bgm/) の「ゆったり」。3Dモデルは [3Dモデルズ](https://sorafjah.github.io/threejs/) にもあります。

## ファイル
- `js/geo.js` 羊の形（ぜんぶ計算）　`js/flock.js` 群れをまとめて描く　`js/cast.js` なかまの見た目と性格
- `js/herd.js` 気まぐれ・つられる・ぶつかる　`js/world.js` 牧場とデスク　`js/dog.js` わんこ
- `js/fx.js` マークや毛　`js/audio.js` 音　`js/main.js` 操作・カメラ・設定
- `tools/shots.py` 説明の絵や紹介画像、`tools/export.html` .glb の書き出し
- 直したら `?v=1` の数字を ぜんぶ同じ数に上げる（`index.html` と `js/*.js`）
