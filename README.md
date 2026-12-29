# 漢字走破

迫ってくる漢字の標識を、読みを打って突破するドライブゲームです。北海道から沖縄まで、日本の9つの地方を走ります。

**遊ぶ: https://nigimitama.github.io/kanji-souha-web/**

- 難易度は小学校、中学、高校、難読、地名の5つ
- PCはローマ字入力、スマホは画面内のかなキーボード(フリック / 50音)
- 進行はブラウザ(localStorage)に保存されます

## 開発

HTML、CSS、JavaScriptだけの静的サイトで、ビルドは不要です。`index.html` をブラウザで開くと動きます。

| ファイル | 内容 |
| --- | --- |
| `index.html` | 画面とスタイル |
| `game.js` | ルールと描画(調整値は冒頭) |
| `art.js` | 景色の部品 |
| `words.js` / `places.js` | 問題データ / 地名の問題データ |
| `romaji.js` | ローマ字からかなへの変換 |
| `map.js` | 日本地図の輪郭 |
| `tools/` | 問題データと地図の元データ、照合・生成スクリプト(ゲームの実行には不要) |

## データの出典

- 言葉の読み: [JMdict (EDRDG)](https://www.edrdg.org/) を [CC BY-SA 4.0](https://www.edrdg.org/edrdg/license.html) のもとで使用
- 地名の読みと所在地: 日本郵便の郵便番号データと照合
- 地図の輪郭: [Natural Earth](https://www.naturalearthdata.com/)(パブリックドメイン)
