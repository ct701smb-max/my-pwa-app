// service-worker.js

const CACHE_NAME = 'my-pwa-cache-v1';
const urlsToCache = [
  './',
  '../index.html',
  'style.css',
  'script.js',
  '../web/wiki.html',
  '../web/menu.html',
  '../web/top.html',
  '../web/top.css',
  '../web/index.html',
  '../web/style.css',
  '../web/img/bar1.jpg',
  '../web/img/bar2.jpg',
  '../web/img/bg-icho.jpg',
  '../web/img/bg-sakura.jpg',
  '../web/img/bg-sea.jpg',
  '../web/img/bg-snow.jpg',
  '../web/img/bg-web.jpg',
  '../web/img/Logo1.png',
  '../web/img/Logo2.png',
  '../web/web.html',
  '../web/web.css',
  '../web/font-face.css',
  '../web/function.js',
  '../web/jquery.min.js',
  '../web/Android.html',
  '../web/Android.css',
  '../web/iPhone.html',
  '../web/iPhone.css',
  '../web/iPhone.js',
  '../web/jquery.js',
  '../web/iPhone-m/lock.mp3',
  '../web/iPhone-m/lock.ogg',
  '../web/iPhone-m/unlock.mp3',
  '../web/iPhone-m/unlock.ogg',
  '../web/company.html',
  '../web/company.css',
  '../web/recruit.html',
  '../web/login1.html',
  '../web/login2.html',
  '../web/shot.html',
  '../web/player.png',
  '../compress/compress.html',
  '../color/color.html',
  '../number/number.html',
  '../number/number.css',
  '../number/js/main.js',
  '../number/js/calc-base.js',
  '../number/js/calc-basic.js',
  '../number/js/calc-finance.js',
  '../number/js/calc-geometry.js',
  '../number/js/calc-graph.js',
  '../number/js/calc-units.js',
  '../number/js/calc-helper.js',
  '../number/js/calc-content.js',
  '../gear/radio-gear.html',
  '../gear/bike.mp4',
  '../gear/audio/cocolo.m4a',
  '../gear/audio/fm802.m4a',
  '../gear/audio/fmosaka.mp3',
  '../gear/audio/mbsfm.m4a',
  '../gear/audio/nhkfm.m4a',
  '../gear/audio/obcfm.m4a',
  '../gear/audio/abcfm.m4a',
  '../circuit/circuit.html',
  '../circuit/circuit.css',
  '../circuit/circuit.js',
  '../circuit/circuit-calc.js',
  '../circuit/circuit-parts.js',
  '../circuit/circuit-pdf.js',
  '../circuit/parts-guide.js',
  '../PDF/pdf.html',
  '../PDF/pdf.css',
  '../PDF/pdf.js',
  '../PDF/cropper.html',
  '../PDF/cropper.css',
  '../PDF/cropper.js',
  '../editor/editor.html',
  '../editor/editor.css',
  '../editor/js/core-storege.js',
  '../editor/js/editor-core.js',
  '../editor/js/file-manager.js',
  '../editor/js/io-zip.js',
  '../editor/js/preview-main.js',
  '../editor/js/tags-data.js',
  '../editor/js/ui-tools.js',
  '../font/font.html',
  '../png/png.html',
  '../png/png.css',
  '../png/png.js',
  '../CAD/cad.html',
  '../CAD/cad.css',
  '../CAD/work.html',
  '../CAD/guide.pdf',
  '../CAD/gallery/gallery.html',
  '../game/shot.html',
  '../game/osero.html',
  '../game/survival.html',
  '../game/ubongo.html',
  '../game/shogi.html',
  '../security/login1.html',
  '../security/login1.css',
  '../security/login2.html',
  '../security/login2.css',
  '../security/puzzle.js',
  '../gallery/1/gallery.html',
  '../gallery/2/web.html',
  '../gallery/2/page/style.css',
  '../gallery/2/page/quiz/quiz-top.html',
  '../gallery/2/page/quiz/quiz-menu.html',
  '../gallery/2/page/favorite/type-favorite.html',
  '../gallery/2/page/favorite/favorite-top.html',
  '../gallery/2/page/favorite/favorite-menu.html',
  '../gallery/2/page/apply/type-apply.html',
  '../gallery/2/page/apply/apply-top.html',
  '../gallery/2/page/apply/apply-menu.html',
  '../gallery/2/page/temp/quiz/index.html',
  '../gallery/2/page/temp/quiz/style.css',
  '../gallery/2/page/temp/quiz/script.js',
  '../gallery/2/page/temp/HTMLクイズ.pdf',
  '../gallery/2/page/temp/プログラミング.pdf',
  '../gallery/2/page/temp/キーボードガイド.pdf',
  '../gallery/3/apply.html',
  '../gallery/3/apply-menu.html',
  '../gallery/3/apply-top.html',
  '../gallery/3/style.css',
  '../docs/A-01-等角図.pdf',
  '../docs/A-02-工具の名称と使い方.pdf',
  '../docs/B-01生物育成.pdf',
  '../docs/C-01-発電と核エネルギー.pdf',
  '../docs/C-02-エネルギー変換.pdf',
  '../docs/C-03-電子回路.pdf',
  '../docs/D-01-情報の技術.pdf',
  '../docs/D-02-情報モラルと知的財産権.pdf',
  '../docs/D-03-SNS学びのポイント.pdf',
  '../docs/D-04-プログラミング.pdf',
  '../docs/D-05-AI.pdf',
  '../well-known/assetlinks.json',
  'manifest.json',
  'register.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
  'https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js',
  'https://cdn.jsdelivr.net/npm/@pdf-lib/fontkit@1.1.1/dist/fontkit.umd.min.js',
  'https://cdn.jsdelivr.net/npm/piexifjs@1.0.4/piexif.min.js',
  'https://use.fontawesome.com/releases/v5.6.3/css/all.css', // 外部CSS
  'https://fonts.googleapis.com/css2?family=Lobster&display=swap', // 外部フォント
  'p1.png' // アイコン画像
  // その他、オフラインで表示したいファイルや画像を追加
];

// インストール処理 (ファイルをキャッシュ)
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});

// リソースフェッチ処理 (キャッシュからリソースを取得)
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // キャッシュ内にリクエストに対応するリソースがあればそれを返す
        if (response) {
          return response;
        }
        // なければネットワークから取得
        return fetch(event.request);
      })
  );
});
