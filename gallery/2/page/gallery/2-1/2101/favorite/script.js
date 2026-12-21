//画像クリックで切り替え１
    // 画像の配列（順番に切り替える）
    const images1 = ["sakura.jpg", "a.png"];

    // 現在の画像インデックス
    let currentIndex1 = 0;

    // imgタグを取得
    const imgElement1 = document.getElementById("show1");

    // クリックイベントを設定
    imgElement1.addEventListener("click", function() {
      // 次の画像へ（最後まで行ったら最初に戻る）
      currentIndex1 = (currentIndex1 + 1) % images1.length;
      imgElement1.src = images1[currentIndex1];
    });


//画像クリックで切り替え２
    // 画像の配列（順番に切り替える）
    const images2 = ["sakura.jpg", "a.png"];

    // 現在の画像インデックス
    let currentIndex2 = 0;

    // imgタグを取得
    const imgElement2 = document.getElementById("show2");

    // クリックイベントを設定
    imgElement2.addEventListener("click", function() {
      // 次の画像へ（最後まで行ったら最初に戻る）
      currentIndex2 = (currentIndex2 + 1) % images2.length;
      imgElement2.src = images2[currentIndex2];
    });
