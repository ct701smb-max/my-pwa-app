/**
 * エディタ下部のタグ・スニペット一覧データ
 * 新しいタグを追加する場合は、該当カテゴリの items 配列にオブジェクトを追加してください。
 */
const TAG_DATA = {
  // HTMLタブ
  html: [
    {
      title: "基本設定",
      icon: "fa-solid fa-gear",
      items: [
        { label: "CSSリンク", title: "CSSリンク", code: '<link rel="stylesheet" href="style.css">' },
        { label: "JSリンク", title: "JSリンク", code: '<script src="script.js"></script>' },
        { label: "文字コード", title: "文字コード", code: '<meta charset="UTF-8">' },
        { label: "スマホ画面対応", title: "スマホ画面対応", code: '<meta name="viewport" content="width=device-width, initial-scale=1.0">' },
        { label: "タイトル", title: "title要素", code: '<title>$0</title>' },
        { label: "スタイル", title: "style要素", code: '<style>\n  $0\n</style>' }
      ]
    },
    {
      title: "構造・レイアウト",
      icon: "fa-solid fa-cubes",
      items: [
        { label: "コメント", title: "コメント", code: '<!-- コメント -->' },
        { label: "div", title: "div要素", code: '<div class="">\n  $0\n</div>' },
        { label: "セクション", title: "section要素", code: '<section>\n  $0\n</section>' },
        { label: "メイン", title: "main要素", code: '<main>\n  $0\n</main>' },
        { label: "ヘッダー", title: "header要素", code: '<header>\n  $0\n</header>' },
        { label: "フッター", title: "footer要素", code: '<footer>\n  $0\n</footer>' }
      ]
    },
    {
      title: "テキスト・コンテンツ",
      icon: "fa-solid fa-font",
      items: [
        { label: "h1", title: "h1見出し", code: '<h1>$0</h1>' },
        { label: "h2", title: "h2見出し", code: '<h2>$0</h2>' },
        { label: "段落", title: "段落", code: '<p>$0</p>' },
        { label: "リンク", title: "リンク", code: '<a href="アドレス$0">テキスト</a>' },
        { label: "span", title: "span要素", code: '<span class="$0"></span>' }
      ]
    },
    {
      title: "メディア・コンテンツ",
      icon: "fa-solid fa-photo-film",
      items: [
        { label: "画像", title: "画像", code: '<img src="画像アドレス$0" width="200" height="200" alt="説明文">' },
        { label: "PDF", title: "PDF", code: '<embed src="PDFファイル$0" width="50%" height="400px">' },
        { label: "音楽", title: "音楽", code: '<audio controls src="音楽ファイル$0"></audio>' },
        { label: "動画", title: "動画", code: '<video controls width="400" src="動画ファイル$0"></video>' }
      ]
    },
    {
      title: "リスト・フォーム",
      icon: "fa-solid fa-list",
      items: [
        { label: "箇条書き", title: "箇条書きリスト", code: '<ul>\n  <li>$0</li>\n</ul>' },
        { label: "リスト項目", title: "リスト項目", code: '<li>$0</li>' },
        { label: "ボタン", title: "ボタン", code: '<button type="button">$0</button>' },
        { label: "入力フォーム", title: "入力フォーム", code: '<input type="text" placeholder="$0">' }
      ]
    }
  ],

  // CSSタブ
  css: [
    {
      title: "構造・レイアウト",
      icon: "fa-solid fa-arrows-alt",
      items: [
        { label: "コメント", title: "CSSコメント", code: '/* コメント */' },
        { label: "body", title: "bodyレイアウト", code: 'body{\n  $0\n}' },
        { label: "h1", title: "h1レイアウト", code: 'h1{\n  $0\n}' },
        { label: "クラス", title: "クラス", code: '.class{\n  $0\n}' },
        { label: "ID", title: "ID", code: '#ID{\n  $0\n}' },
        {
          label: "スマホ画面対応",
          title: "スマホ画面対応",
          code: '/* ====================================================\n   レスポンシブ対応【スマホ画面（768px以下）対応】\n==================================================== */\n@media (max-width: 768px) {\n  body {\n  background-attachment: scroll;  /* 背景画像の固定を解除 */\n}\n  $0\n}'
        }
      ]
    },
    {
      title: "装飾・テキスト",
      icon: "fa-solid fa-palette",
      items: [
        { label: "文字サイズ", title: "フォントサイズ", code: 'font-size: $0px; /* 文字の大きさ */' },
        { label: "文字色", title: "文字色", code: 'color: $0; /* 文字の色 */' },
        { label: "文字の位置", title: "文字の位置", code: 'text-align: center; /* 文字の位置（中央） */' },
        { label: "文字の形", title: "フォント形式", code: 'font-family: sans-serif$0; /* 文字の形 */' },
        { label: "背景色", title: "背景色", code: 'background-color: $0; /* 背景の色 */' },
        {
          label: "背景画像",
          title: "背景画像",
          code: 'background-image: url(画像アドレス$0); /* 画像アドレスを指定 */\n  background-size: cover; /* 画面にフィットさせる */\n  background-repeat: no-repeat; /* 繰り返さない */\n  background-attachment: fixed;      /* 背景を固定 */'
        },
        { label: "文字の折り返し", title: "文字の折り返し", code: 'overflow-wrap: break-word; /* 長い単語で折り返す */' },
        {
          label: "枠線",
          title: "枠線",
          code: 'border-style: solid; /* 枠線の形 */\n  border-color: orange; /* 枠線の色 */\n  border-width: 10px; /* 枠線の太さ */\n  border-bottom: 10px solid #3388dd; /* 下線の太さと色 */\n  border-radius: 90px; /* 枠線のカーブ */'
        }
      ]
    },
    {
      title: "Flexbox・レイアウト",
      icon: "fa-solid fa-border-all",
      items: [
        {
          label: "中央揃え",
          title: "Flexbox中央揃え",
          code: 'display: flex; /*中のものを自由に並べる箱にする*/\n  justify-content: center; /*横方向（左右）の位置指定*/\n  align-items: center; /*縦方向（上下）の位置してい*/'
        },
        { label: "グリッド", title: "Gridレイアウト", code: 'display: grid;\n  grid-template-columns: repeat(3$0, 1fr); /*3つの同じ幅の列をつくる*/' },
        { label: "マージン", title: "margin", code: 'margin: 10px 10px 10px 10px; /* 枠線の「外側」の余白（上・右・下・左） */' },
        { label: "パディング", title: "padding", code: 'padding: 10px 10px 10px 10px; /* 枠線の「内側」の余白（上・右・下・左） */' }
      ]
    }
  ],

  // JavaScriptタブ
  js: [
    {
      title: "構文・基本操作",
      icon: "fa-solid fa-terminal",
      items: [
        { label: "コメント", title: "JSコメント", code: '// コメント' },
        { label: "log", title: "コンソール出力", code: 'console.log("Web Studio Initialized!"$0);' },
        { label: "const", title: "定数定義", code: 'const $0 = ;' },
        { label: "let", title: "変数定義", code: 'let $0 = ;' },
        { label: "function", title: "関数定義", code: 'function $0() {\n  \n}' },
        { label: "querySelector", title: "要素取得", code: 'document.querySelector("$0")' },
        { label: "addEventListener", title: "イベントリスナー", code: '$0.addEventListener("click", (e) => {\n  \n});' }
      ]
    },
    {
      title: "イベント",
      icon: "fa-solid fa-cubes",
      items: [
        {
          label: "エンター",
          title: "エンターキー",
          code: ' // エンターキーでボタン発火\n      message.addEventListener("keydown", function(event) {\n      if (!event.isComposing && event.key === "Enter") {\n      pushButton.click();\n       }\n     });\n'
        },
          {
          label: "画像切り替え",
          title: "画像切り替え",
          code: ' //画像クリックで切り替え\n// 画像の配列（順番に切り替える）\n   const images1 = ["画像アドレス1", "画像アドレス2"];\n\n// 現在の画像インデックス\n let currentIndex1 = 0;\n\n// imgタグにidセット\n  const imgElement1 = document.getElementById("show1");\n\n// クリックイベントを設定\n   imgElement1.addEventListener("click", function() {\n// 次の画像へ（最後まで行ったら最初に戻る）\n   currentIndex1 = (currentIndex1 + 1) % images1.length;\n imgElement1.src = images1[currentIndex1];\n});'
        }
      ]
    },
  ],

  // 記号タブ
  symbols: [
    {
      title: "括弧・引用符",
      icon: "fa-solid fa-icons",
      items: [
        { label: "<", title: "小なり", code: '<' },
        { label: ">", title: "大なり", code: '>' },
        { label: "<>", title: "開始タグ", code: '<$0>' },
        { label: "</>", title: "終了タグ", code: '</$0>' },
        { label: "{", title: "波括弧(開)", code: '{' },
        { label: "}", title: "波括弧(閉)", code: '}' },
        { label: '("")', title: "丸括弧ダブルクォーテーション", code: '("$0")' },
        { label: "('')", title: "丸括弧シングルクォーテーション", code: "('$0')" },
        { label: '" "', title: "ダブルクォーテーション", code: '"$0"' },
        { label: "' '", title: "シングルクォーテーション", code: "'$0'" },
        { label: "` `", title: "バックティック", code: '`$0`' },
        { label: "../", title: "階層", code: '../' },
        { label: "[", title: "角括弧(開)", code: '[' },
        { label: "]", title: "角括弧(閉)", code: ']' }
      ]
    },
    {
      title: "区切り・演算子",
      icon: "fa-solid fa-code",
      items: [
        { label: ":", title: "コロン", code: ': ' },
        { label: ";", title: "セミコロン", code: ';' },
        { label: ",", title: "カンマ", code: ', ' },
        { label: ".", title: "ドット", code: '.' },
        { label: "=", title: "イコール", code: ' = ' },
        { label: "===", title: "厳密等価", code: ' === ' },
        { label: "=>", title: "アロー演算子", code: ' => ' },
        { label: "+", title: "プラス", code: ' + ' },
        { label: "-", title: "マイナス", code: ' - ' },
        { label: "/", title: "スラッシュ", code: ' / ' },
        { label: "*", title: "アスタリスク", code: ' * ' },
        { label: "!", title: "感嘆符", code: '!' },
        { label: "?", title: "疑問符", code: '?' },
        { label: "#", title: "シャープ", code: '#' },
        { label: "&&", title: "論理積(AND)", code: '&&' },
        { label: "||", title: "論理和(OR)", code: '||' }
      ]
    },
    {
      title: "指定",
      icon: "fa-solid fa-layer-group",
      items: [
        { label: 'class=""', title: "空クラス", code: ' class="$0"' },
        { label: 'id=""', title: "空id", code: ' id="$0"' }
      ]
    }
  ],

  // フォントタブ
  fonts: [
    {
      title: "日本語フォント",
      icon: "fa-solid fa-language",
      items: [
        { label: "ゴシック体", title: "ゴシック体（標準）", code: 'font-family: "Hiragino Sans", "メイリオ", sans-serif;' },
        { label: "明朝体", title: "明朝体（標準）", code: 'font-family: "Yu Mincho", "Hiragino Mincho ProN", serif;' },
        { label: "メイリオ", title: "メイリオ", code: 'font-family: "Arial", "メイリオ", sans-serif;' },
        { label: "游ゴシック", title: "游ゴシック", code: 'font-family: "游ゴシック", "Yu Gothic", sans-serif;' }
      ]
    },
    {
      title: "英字・汎用",
      icon: "fa-solid fa-font",
      items: [
        { label: "sans-serif", title: "サンセリフ（ゴシック系）", code: 'font-family: sans-serif;' },
        { label: "serif", title: "セリフ（明朝系）", code: 'font-family: serif;' },
        { label: "monospace", title: "等幅フォント", code: 'font-family: monospace;' },
        { label: "Roboto", title: "Roboto", code: 'font-family: "Roboto", sans-serif;' }
      ]
    },
    {
      title: "Google Fonts (HTML用)",
      icon: "fa-solid fa-cloud-arrow-down",
      items: [
        { label: "Google Fonts用(HTML)", title: "Googleサーバー用", code: '<link rel="preconnect" href="https://fonts.googleapis.com">\n  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' },
        { label: "Font Awesome5(HTML)", title: "Font Awesome5(HTML読み込み)", code: '<link href="https://use.fontawesome.com/releases/v5.6.3/css/all.css" rel="stylesheet">' },
        { label: "Noto Sans (HTML)", title: "Noto Sans JP (HTML読み込み)", code: '<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;700&display=swap" rel="stylesheet">' },
        { label: "Noto Sans (CSS)", title: "Noto Sans JP (CSS指定)", code: 'font-family: "Noto Sans JP", sans-serif;' },
        { label: "丸ゴシック (HTML)", title: "M PLUS Rounded (HTML読み込み)", code: '<link href="https://fonts.googleapis.com/css2?family=M+PLUS+Rounded+1c:wght@400;700&display=swap" rel="stylesheet">' },
        { label: "丸ゴシック (CSS)", title: "M PLUS Rounded (CSS指定)", code: 'font-family: "M PLUS Rounded 1c", sans-serif;' }
      ]
    },
    {
      title: "英字・専用",
      icon: "fa-solid fa-font",
      items: [
        { label: "Lobster (HTML)", title: "Lobster (HTML読み込み)", code: '<link href="https://fonts.googleapis.com/css2?family=Lobster&display=swap" rel="stylesheet">' },
        { label: "Lobster (CSS)", title: "Lobster", code: "font-family: 'Lobster', cursive;" },
        { label: "Geo (HTML)", title: "Geo (HTML読み込み)", code: '<link href="https://fonts.googleapis.com/css2?family=Geo&display=swap" rel="stylesheet">' },
        { label: "Geo (CSS)", title: "Geo", code: "font-family: 'Geo', sans-serif;" },
        { label: "Oswald (HTML)", title: "Oswald (HTML読み込み)", code: '<link href="https://fonts.googleapis.com/css2?family=Oswald&display=swap" rel="stylesheet">' },
        { label: "Oswald (CSS)", title: "Oswald", code: "font-family: 'Oswald', sans-serif;" },
        { label: "Pacifico (HTML)", title: "Pacifico (HTML読み込み)", code: '<link href="https://fonts.googleapis.com/css2?family=Pacifico&display=swap" rel="stylesheet">' },
        { label: "Pacifico (CSS)", title: "Pacifico", code: "font-family: 'Pacifico', cursive;" },
        { label: "Satisfy (HTML)", title: "Satisfy (HTML読み込み)", code: '<link href="https://fonts.googleapis.com/css2?family=Satisfy&display=swap" rel="stylesheet">' },
        { label: "Satisfy (CSS)", title: "Satisfy", code: "font-family: 'Satisfy', cursive;" },
        { label: "Stoke (HTML)", title: "Stoke (HTML読み込み)", code: '<link href="https://fonts.googleapis.com/css2?family=Stoke&display=swap" rel="stylesheet">' },
        { label: "Stoke (CSS)", title: "Stoke", code: "font-family: 'Stoke', serif;" },
        { label: "Yellowtail (HTML)", title: "Yellowtail (HTML読み込み)", code: '<link href="https://fonts.googleapis.com/css2?family=Yellowtail&display=swap" rel="stylesheet">' },
        { label: "Yellowtail (CSS)", title: "Yellowtail", code: "font-family: 'Yellowtail', cursive;" }
      ]
    }
  ],

  // カラータブ（※カラーピッカーUIはHTML側に残し、定型カラーのみここで定義）
  colors: [
    {
      title: "基本カラー (HEX)",
      icon: "fa-solid fa-swatchbook",
      items: [
        { label: "#FFFFFF (白)", title: "白", code: "#FFFFFF" },
        { label: "#000000 (黒)", title: "黒", code: "#000000" },
        { label: "#FF0000 (赤)", title: "赤", code: "#FF0000" },
        { label: "#00FF00 (緑)", title: "緑", code: "#00FF00" },
        { label: "#0000FF (青)", title: "青", code: "#0000FF" },
        { label: "#FFFF00 (黄)", title: "黄", code: "#FFFF00" },
        { label: "#00FFFF (水)", title: "水", code: "#00FFFF" },
        { label: "#FF00FF (紫)", title: "紫", code: "#FF00FF" }
      ]
    },
    {
      title: "CSS指定構文",
      icon: "fa-solid fa-code",
      items: [
        { label: "rgba(半透明)", title: "半透明（RGBA）", code: "background-color: rgba(0, 0, 0, 0.5);" },
        { label: "グラデーション", title: "線形グラデーション", code: "background: linear-gradient(45deg, #1976d2, #2e7d32);" },
        { label: "transparent", title: "透明", code: "background-color: transparent;" }
      ]
    }
  ],

  // プリセットタブ
  preset: [
    {
      title: "HTML設定",
      icon: "fa-brands fa-html5",
      items: [
        { label: "HTML一括生成", title: "HTML基本テンプレート", code: '<!DOCTYPE html>\n<html lang="ja">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>Document</title>\n  <link rel="stylesheet" href="style.css">\n</head>\n<body>\n  $0\n  <script src="script.js"></script>\n</body>\n</html>' },
        { label: "メニュー作成", title: "メニュー構造HTML", code: '<!-- メニュー部分 開始 -->\n<!-- ハンバーガーメニュー -->\n<div class="menu-toggle" id="menu-toggle">\n  <span></span>\n  <span></span>\n  <span></span>\n</div>\n<!-- メニュー本体 -->\n<div id="menu">\n  <ul>\n    <li><a href="アドレス$0" target="_blank">リンク１</a></li>\n    <li><a href="アドレス" target="_blank">リンク２</a></li>\n    <li><a href="アドレス" target="_blank">リンク３</a></li>\n    <li><a href="アドレス" target="_blank">リンク４</a></li>\n    <li><a href="アドレス" target="_blank">リンク５</a></li>\n  </ul>\n</div>' },
        { label: "地図（head内）", title: "Leaflet地図ライブラリ読み込み", code: '<!-- 地図 の読み込み -->\n<link rel="stylesheet" href="https://unpkg.com/leaflet@1.0.3/dist/leaflet.css">$0\n<script src="https://unpkg.com/leaflet@1.0.3/dist/leaflet.js"></script>' },
        { label: "地図(body内)", title: "地図表示（Leaflet設定）", code: '<!-- 地図 の表示 -->\n<div class="map-info">\n<div class="map" id="h_map"></div>\n</div>' },
        { label: "モーダル", title: "モーダル(html)", code: '<button id="openModalBtn" class="btn-primary">モーダルを開く</button>\n <div id="modal" class="modal">\n   <div class="modal-content">\n   <span id="closeModalBtn" class="close-btn">&times;</span>\n     <h2>モーダルのタイトル</h2>\n    <p>ここにモーダルのコンテンツが入ります。</p>\n  </div>\n</div>' },
        { label: "クイズ作成", title: "クイズ作成HTML", code: '<div class="quiz-container">\n  <p class="quiz-title">TECH QUIZ CHALLENGE</p>\n\n  <!-- 問題番号と問題文を表示する場所 -->\n  <h2 id="questionNumber">第1問</h2>\n  <p id="questionText"></p>\n\n  <!-- 入力欄とボタン -->\n  <div class="input-area" id="inputArea">\n    <input type="text" id="message" placeholder="ここに答えを入力...">\n    <input type="button" id="pushButton" value="答える">\n  </div>\n\n  <!-- 結果表示 -->\n  <div id="result"></div>\n</div>\n$0' }
      ]
    },
    {
      title: "CSS設定",
      icon: "fa-brands fa-css3-alt",
      items: [
        { label: "見出しセット", title: "見出しセット", code: 'padding: 0.4em 0.5em; /* 文字の上下・左右の余白 */\n  color: #000000; /* 文字色 */\n  background: #f4f4f4; /* 背景色 */\n  border-left: solid 5px #7db4e6;   /* 左線 */\n  border-bottom: solid 3px #d7d7d7; /* 下線 */\n  font-size: 25px; /* 文字サイズ */' },
        { label: "メニュースタイル", title: "レスポンシブ対応メニューCSS", code: '/* メニューバー */\n/*========= PC表示 ==========*/\n#menu {\n  border-top: 3px solid #cccccc;\n  border-bottom: 3px solid #cccccc;\n  background: #ffffff;\n  height: 47px;\n  width: 100%;\n  color: #ffffff;\n}\n\n#menu ul {\n  margin: 0;\n  padding: 0;\n  list-style: none;\n  display: flex;\n}\n\n#menu ul li {\n  flex: 1; /* 均等に分ける */\n  height: 47px;\n  border-right: 1px solid #ffffff;\n}\n\n#menu ul li:last-child {\n  border-right: none;\n}\n\n#menu ul li a { /* マウスを重ねる前 */\n  display: block;\n  color: #ffffff; /* 文字の色 */\n  background: #000000; /* 背景の色 */\n  font-weight: bold;\n  font-size: 18px;\n  text-align: center;\n  letter-spacing: 2px;\n  line-height: 47px;\n  text-decoration: none;\n}\n\n#menu ul li a:hover { /* マウスを重ねた後 */\n  color: #000000; /* 文字の色 */\n  background: #cccccc; /* 背景の色 */\n  text-decoration: underline;\n}\n\n/*========= ハンバーガーボタン ==========*/\n.menu-toggle {\n  display: none;\n  cursor: pointer;\n  width: 30px;\n  height: 25px;\n  position: fixed;\n  top: 15px;\n  right: 15px;\n  z-index: 1001;\n  background: rgba(0, 0, 0, 0.7);\n  border-radius: 5px;\n  padding: 5px;\n}\n\n.menu-toggle span {\n  display: block;\n  height: 3px;\n  background: #fff;\n  margin: 4px 0;\n  transition: 0.4s;\n  border-radius: 2px;\n}\n\n.menu-toggle.active span:nth-child(1) {\n  transform: rotate(45deg) translate(5px, 5px);\n}\n.menu-toggle.active span:nth-child(2) {\n  opacity: 0;\n}\n.menu-toggle.active span:nth-child(3) {\n  transform: rotate(-45deg) translate(6px, -6px);\n}\n\n/*========= スマホ表示 ==========*/\n@media screen and (max-width: 600px) {\n  #menu {\n    height: auto; /* 高さ固定しない */\n    border: none;\n    background: transparent;\n  }\n\n  #menu ul {\n    position: fixed;\n    top: 60px;\n    right: 15px;\n    width: 50vw;\n    max-height: 80vh;\n    background: #fff;\n    display: none;\n    flex-direction: column;\n    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);\n    border-radius: 5px;\n    overflow-y: auto;\n    z-index: 1000;\n  }\n\n  #menu ul.active {\n    display: flex;\n  }\n\n  #menu ul li {\n    border-bottom: 1px solid #ddd;\n    width: 100%;\n  }\n\n  #menu ul li:last-child {\n    border-bottom: none;\n  }\n\n  #menu ul li a {\n    display: block;\n    padding: 15px;\n    color: #000;\n    background: transparent;\n    font-size: 16px;\n    text-align: left;\n    line-height: 1.5;\n  }\n\n  #menu ul li a:hover {\n    background: #eee;\n    color: #000;\n  }\n\n  .menu-toggle {\n    display: block;\n  }\n}\n$0' },
        { label: "地図スタイル", title: "地図スタイル（CSS）", code: '/* 地図 */\n.map-info {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 20px;\n  justify-content: center;\n  margin-top: 20px;\n}\n\n.map {\n  width: 48%;\n  min-width: 300px;\n  height: $0300px;\n  border: 2px solid #808080;\n}' },
        { label: "モーダルスタイル", title: "モーダルスタイル（CSS）", code: '/* --- モーダルを開くボタンのデザイン --- */\n.btn-primary {\n  background-color: #007bff;\n  color: #ffffff;\n  border: none;\n  padding: 12px 24px;\n  font-size: 16px;\n  font-weight: bold;\n  border-radius: 6px;\n  cursor: pointer;\n  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);\n  transition: background-color 0.2s ease, transform 0.1s ease;\n}\n\n/* ホバー時の装飾 */\n.btn-primary:hover {\n  background-color: #0056b3;\n}\n\n/* クリック（押した瞬間）の動き */\n.btn-primary:active {\n  transform: scale(0.98);\n}\n\n/* --- モーダル本体のスタイル --- */\n.modal {\n  display: none;\n  position: fixed;\n  z-index: 1000;\n  left: 0;\n  top: 0;\n  width: 100%;\n  height: 100%;\n  background-color: rgba(0, 0, 0, 0.5);\n}\n\n.modal-content {\n  background-color: #fff;\n  margin: 15% auto;\n  padding: 24px;\n  border-radius: 8px;\n  width: 80%;\n  max-width: 500px;\n  position: relative;\n  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);\n}\n\n/* 閉じるボタン */\n.close-btn {\n  position: absolute;\n  right: 16px;\n  top: 12px;\n  font-size: 24px;\n  color: #aaa;\n  cursor: pointer;\n  transition: color 0.2s;\n}\n\n.close-btn:hover {\n  color: #333;\n}' },
        { label: "クイズスタイル", title: "クイズスタイルCSS", code: '/* クイズ全体の背景とフォント設定 */\nbody {\n  font-family: Hiragino Kaku Gothic ProN, Meiryo, sans-serif;\n  background-color: #000; /* 背景の色 */\n  min-height: 100vh;\n  margin: 0;\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  padding: 20px;\n  box-sizing: border-box;\n}\n\n/* クイズ全体を囲むカード */\n.quiz-container {\n  background-color: #ffffff;/* 背景の色 */\n  width: 100%;\n  max-width: 600px;\n  border-radius: 20px;\n  padding: 35px 30px;\n  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.3);\n  text-align: center;\n}\n\n/* タイトル */\n.quiz-title {\n  font-size: 14px;\n  font-weight: bold;\n  color: #000;/* 文字の色 */\n  letter-spacing: 0.1em;\n  margin: 0 0 10px 0;\n}\n\n/* 第◯問のバッジ風デザイン */\n#questionNumber {\n  display: inline-block;\n  background-color: #000;/* 背景の色 */\n  color: #fff;/* 文字の色 */\n  font-size: 20px;\n  padding: 6px 24px;\n  border-radius: 50px;\n  margin: 0 0 20px 0;\n  box-shadow: 0 4px 10px rgba(50, 50, 50, 0.3);\n}\n\n/* クリア時のバッジ色 */\n#questionNumber.clear {\n  background-color: #000;/* 背景の色 */\n  box-shadow: 0 4px 10px rgba(76, 175, 80, 0.3);\n}\n\n/* 問題文のボックス */\n#questionText {\n  background-color: #eee;/* 背景の色 */\n  border-left: 6px solid #000;\n  border-radius: 8px;\n  padding: 20px;\n  font-size: 18px;\n  font-weight: bold;\n  color: #333333;/* 文字の色 */\n  line-height: 1.6;\n  margin: 0 0 25px 0;\n}\n\n/* 入力欄とボタンを並べるエリア */\n.input-area {\n  display: flex;\n  justify-content: center;\n  gap: 10px;\n  margin-bottom: 20px;\n}\n\n/* テキスト入力欄 */\n#message {\n  flex: 1;\n  max-width: 320px;\n  padding: 12px 16px;\n  font-size: 16px;\n  border: 2px solid #ccc;\n  border-radius: 10px;\n  outline: none;\n  transition: border-color 0.2s;\n}\n\n#message:focus {\n  border-color: #000;\n}\n\n/* 「答える」ボタン */\n#pushButton {\n  background-color: #000;/* 背景の色 */\n  color: #fff;/* 文字の色 */\n  font-size: 16px;\n  font-weight: bold;\n  padding: 12px 24px;\n  border: none;\n  border-radius: 10px;\n  cursor: pointer;\n  box-shadow: 0 4px 0 #ccc;\n  transition: all 0.1s;\n}\n\n/*「答える」ボタンにマウスを重ねたとき*/\n#pushButton:hover {\n  background-color: #fff;/* 背景の色 */\n  color: #000;/* 文字の色 */\n}\n\n/* 「答える」ボタンを押したときに少し沈む演出 */\n#pushButton:active {\n  transform: translateY(3px);\n  box-shadow: 0 1px 0 #000;\n}\n\n/* 結果表示エリア */\n#result {\n  min-height: 40px;\n  margin-top: 15px;\n}\n\n/*正解時のコメント*/\n.correct-text {\n  color: #f00;/* 文字の色 */\n  font-size: 24px;\n  font-weight: bold;\n  margin: 10px 0;\n}\n\n/*失敗時のコメント*/\n.wrong-text {\n  color: #000;/* 文字の色 */\n  font-size: 22px;\n  font-weight: bold;\n  margin: 10px 0;\n}\n\n.next-info {\n  color: #666;/* 文字の色 */\n  font-size: 14px;\n}\n\n#result img {\n  border-radius: 12px;\n  margin-top: 10px;\n  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);\n}\n$0' }
      ]
    },
    {
      title: "JS設定",
      icon: "fa-brands fa-js",
      items: [
        { label: "メニュー制御", title: "ハンバーガーメニュー制御JS", code: 'document.addEventListener("DOMContentLoaded", function () {\n  const toggle = document.getElementById("menu-toggle");\n  const menu = document.getElementById("menu");\n  const menuLists = document.querySelectorAll("#menu ul");\n\n  // メニュー開閉\n  toggle.addEventListener("click", function (e) {\n    e.stopPropagation(); // イベントのバブリングを防止\n    toggle.classList.toggle("active");\n    menuLists.forEach(function (ul) {\n      ul.classList.toggle("active");\n    });\n  });\n\n  // メニューの外をクリックしたら閉じる\n  document.addEventListener("click", function (event) {\n    if (!toggle.contains(event.target) && !menu.contains(event.target)) {\n      toggle.classList.remove("active");\n      menuLists.forEach(function (ul) {\n        ul.classList.remove("active");\n      });\n    }\n  });\n});\n$0' },
        { label: "地図座標制御", title: "地図制御JS", code: '<!--地図の座標などを指定（日本国内限定）-->\n  window.onload = function () {\n    var map = L.map("h_map");\n\n    var tileLayer_gsi = L.tileLayer(\n      "https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png",\n      { attribution: "<a href=\'https://maps.gsi.go.jp/development/ichiran.html\' target=\'_blank\'>国土地理院</a>" }\n    );\n    tileLayer_gsi.addTo(map);\n          \n    //緯度・経度をGoogleマップなどからコピペする\n    var points = [\n      [34.687337892506655, 135.52576861539666$0]\n    ];\n\n    map.setView(points[0], 14);\n\n    //マーカーをクリックしたときに表示する名前と画像\n    var marker = L.marker(points[0]);\n    marker.bindPopup("大阪城<br><img src=\'画像アドレス\' width=\'100\' height=\'100\'>");\n    marker.addTo(map);\n\n    var polyline = L.polyline(points, { color: "blue" });\n    polyline.addTo(map);\n  }' },
        { label: "モーダル制御", title: "モーダル制御JS", code: '<!--  モーダルウインドウ制御  -->\nconst modal = document.getElementById(\'modal\');\nconst openBtn = document.getElementById(\'openModalBtn\');\nconst closeBtn = document.getElementById(\'closeModalBtn\');\n\n// ボタンクリックでモーダルを表示\nopenBtn.addEventListener(\'click\', () => {\n  modal.style.display = \'block\';\n});\n\n// 閉じるボタン（×）クリックで非表示\ncloseBtn.addEventListener(\'click\', () => {\n  modal.style.display = \'none\';\n});\n\n// モーダルの外側（背景）をクリックした時に非表示\nwindow.addEventListener(\'click\', (event) => {\n  if (event.target === modal) {\n  modal.style.display = \'none\';\n}\n});' },
        { label: "クイズ制御", title: "クイズ制御JS", code: '// クイズの問題と答えのリスト（ここに追加すれば問題を増やせます）\nconst quizzes = [\n  {\n    question: "情報機器の間で情報のやりとりをするために<br>ケーブルや無線通信などでつないだものを何という？",\n    answer: "情報通信ネットワーク"\n  },\n  {\n    question: "タッチパネルの画面を指１本で一度押すことを何という？",\n    answer: "タップ"\n  },\n  {\n    question: "コンピュータの頭脳にあたり、演算や制御を行う装置をアルファベット3文字で何という？",\n    answer: "CPU"\n  }\n];\n\n// 現在の問題番号（最初は0番目＝1問目）\nlet currentIndex = 0;\n\n// 問題を画面に表示する関数\nfunction showQuestion() {\n  questionNumber.textContent = "第" + (currentIndex + 1) + "問";\n  questionText.innerHTML = quizzes[currentIndex].question;\n  message.value = "";      // 入力欄を空にする\n  message.focus();         // 入力欄にカーソルを合わせる\n}\n\n// 最初の問題を表示\nshowQuestion();\n\n// エンターキーでボタン発火\nmessage.addEventListener("keydown", function(event) {\n  if (!event.isComposing && event.key === "Enter") {\n    pushButton.click();\n  }\n});\n\n// 「答える」ボタンが押されたときの処理\npushButton.onclick = function() {\n  let m = message.value;\n\n  // 現在の問題の答えと一致するかチェック\n  if (m == quizzes[currentIndex].answer) {\n    result.innerHTML = "<p class=\'correct-text\'>素晴らしい！！！</p>";\n    result.innerHTML += "<img src=\'画像アドレス\' width=\'200\' height=\'200\'>";\n\n    // 問題番号を1つ進める\n    currentIndex++;\n\n    // まだ次の問題がある場合\n    if (currentIndex < quizzes.length) {\n      result.innerHTML += "<p class=\'next-info\'>1.5秒後に次の問題へ進みます…</p>";\n      // 1.5秒（1500ミリ秒）待ってから次の問題を表示する\n      setTimeout(function() {\n        result.innerHTML = ""; // 正解表示を消す\n        showQuestion();        // 次の問題を表示\n      }, 1500);\n    } else {\n      // 全問正解したときの処理\n      questionNumber.textContent = "全問クリア！";\n      questionNumber.classList.add("clear"); // バッジの色を変更\n      questionText.innerHTML = "全問正解です！おめでとうございます！";\n      inputArea.style.display = "none";      // 入力エリアを隠す\n      result.innerHTML = "";                 // 結果表示をスッキリさせる\n    }\n\n  } else {\n    result.innerHTML = "<p class=\'wrong-text\'>残念・・・・</p>";\n    result.innerHTML += "<img src=\'画像アドレス\' width=\'200\' height=\'200\'>";\n  }\n};\n$0' }
      ]
    }
  ]
};
/**
 * TAG_DATAをもとにHTML要素を生成して描画する関数
 */
function renderAllTagLists() {
  Object.keys(TAG_DATA).forEach(category => {
    const container = document.getElementById(`tag-list-${category}`);
    if (!container) return;

    const groups = TAG_DATA[category];
    groups.forEach(group => {
      // サブグループ全体の枠
      const subGroupDiv = document.createElement("div");
      subGroupDiv.className = "tag-sub-group";

      // タイトル部分
      const titleDiv = document.createElement("div");
      titleDiv.className = "tag-sub-title";
      titleDiv.innerHTML = `<i class="${group.icon}"></i> ${group.title}`;
      subGroupDiv.appendChild(titleDiv);

      // チップを並べるグリッド部分
      const gridDiv = document.createElement("div");
      gridDiv.className = "tag-grid";

      group.items.forEach(item => {
        const chip = document.createElement("span");
        chip.className = "tag-chip";
        chip.textContent = item.label;
        chip.title = item.title;
        // クリック時に既存の insertTag() を呼び出す
        chip.addEventListener("click", () => {
          if (typeof insertTag === "function") {
            insertTag(item.code);
          }
        });
        gridDiv.appendChild(chip);
      });

      subGroupDiv.appendChild(gridDiv);
      container.appendChild(subGroupDiv);
    });
  });
}

// DOM読み込み完了時に自動生成を実行
document.addEventListener("DOMContentLoaded", renderAllTagLists);