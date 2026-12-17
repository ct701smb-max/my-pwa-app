console.log("Web Studio Initialized!");
 // クイズの問題と答えのリスト（ここに追加すれば問題を増やせます）
const quizzes = [
  {
    question: "情報機器の間で情報のやりとりをするために<br>ケーブルや無線通信などでつないだものを何という？",
    answer: "情報通信ネットワーク"
  },
  {
    question: "タッチパネルの画面を指１本で一度押すことを何という？",
    answer: "タップ"
  },
  {
    question: "コンピュータの頭脳にあたり、演算や制御を行う装置をアルファベット3文字で何という？",
    answer: "CPU"
  }
];

// 現在の問題番号（最初は0番目＝1問目）
let currentIndex = 0;

// 問題を画面に表示する関数
function showQuestion() {
  questionNumber.textContent = "第" + (currentIndex + 1) + "問";
  questionText.innerHTML = quizzes[currentIndex].question;
  message.value = "";      // 入力欄を空にする
  message.focus();         // 入力欄にカーソルを合わせる
}

// 最初の問題を表示
showQuestion();

// エンターキーでボタン発火
message.addEventListener("keydown", function(event) {
  if (!event.isComposing && event.key === "Enter") {
    pushButton.click();
  }
});

// 「答える」ボタンが押されたときの処理
pushButton.onclick = function() {
  let m = message.value;

  // 現在の問題の答えと一致するかチェック
  if (m == quizzes[currentIndex].answer) {
    result.innerHTML = "<p class='correct-text'>素晴らしい！！！</p>";
    result.innerHTML += "<img src='画像アドレス' width='200' height='200'>";

    // 問題番号を1つ進める
    currentIndex++;

    // まだ次の問題がある場合
    if (currentIndex < quizzes.length) {
      result.innerHTML += "<p class='next-info'>1.5秒後に次の問題へ進みます…</p>";
      // 1.5秒（1500ミリ秒）待ってから次の問題を表示する
      setTimeout(function() {
        result.innerHTML = ""; // 正解表示を消す
        showQuestion();        // 次の問題を表示
      }, 1500);
    } else {
      // 全問正解したときの処理
      questionNumber.textContent = "全問クリア！";
      questionNumber.classList.add("clear"); // バッジの色を変更
      questionText.innerHTML = "全問正解です！おめでとうございます！";
      inputArea.style.display = "none";      // 入力エリアを隠す
      result.innerHTML = "";                 // 結果表示をスッキリさせる
    }

  } else {
    result.innerHTML = "<p class='wrong-text'>残念・・・・</p>";
    result.innerHTML += "<img src='画像アドレス' width='200' height='200'>";
  }
};

