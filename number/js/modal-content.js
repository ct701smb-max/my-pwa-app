document.addEventListener('DOMContentLoaded', () => {
  const modalContainer = document.getElementById('modal-container');
  if (!modalContainer) return;

  modalContainer.innerHTML = `
<!-- ========================================== -->
<!-- 解説選択用モーダル（親モーダル） -->
<!-- ========================================== -->
<div id="explanation-menu-modal" class="modal" hidden>
  <div class="modal-content">
    <div class="modal-header">
      <h2>解説メニュー</h2>
      <button type="button" class="close-btn" aria-label="閉じる">&times;</button>
    </div>
    <div class="modal-body">
      <p style="font-size: 13px; color: #64748b; margin-bottom: 16px;">確認したい解説を選択してください。</p>

      <div class="modal-menu-list">
        <!-- 1. 計算方法 -->
        <button type="button" class="menu-item-btn" onclick="switchModal('explanation-menu-modal', 'calc-modal')">
          <span class="help-icon">🧮</span>
          <div class="menu-text">
            <strong>計算方法の解説</strong>
            <small>四則演算・割合・パーセント計算など</small>
          </div>
          <span class="arrow">›</span>
        </button>

        <!-- 2. 進数 -->
        <button type="button" class="menu-item-btn" onclick="switchModal('explanation-menu-modal', 'radix-modal')">
          <span class="help-icon">💡</span>
          <div class="menu-text">
            <strong>進数の解説</strong>
            <small>2進数・10進数・16進数やビット計算</small>
          </div>
          <span class="arrow">›</span>
        </button>

        <!-- 3. ローン -->
        <button type="button" class="menu-item-btn" onclick="switchModal('explanation-menu-modal', 'loan-modal')">
          <span class="help-icon">🏦</span>
          <div class="menu-text">
            <strong>ローンの解説</strong>
            <small>元利均等・元金均等・金利計算など</small>
          </div>
          <span class="arrow">›</span>
        </button>

        <!-- 4. 面積・体積の公式 -->
        <button type="button" class="menu-item-btn" onclick="switchModal('explanation-menu-modal', 'area-modal')">
          <span class="help-icon">📐</span>
          <div class="menu-text">
            <strong>面積・体積の公式</strong>
            <small>三角形・円・立体図形などの公式一覧</small>
          </div>
          <span class="arrow">›</span>
        </button>

        <!-- 5. 関数とグラフ -->
        <button type="button" class="menu-item-btn" onclick="switchModal('explanation-menu-modal', 'graph-modal')">
          <span class="help-icon">📈</span>
          <div class="menu-text">
            <strong>関数とグラフの解説</strong>
            <small>1次・2次関数から円・ハート曲線までわかりやすく解説</small>
          </div>
          <span class="arrow">›</span>
        </button>
        
        <!-- 6. 長さ -->
        <button type="button" class="menu-item-btn" onclick="switchModal('explanation-menu-modal', 'length-modal')">
          <span class="help-icon">📏</span>
          <div class="menu-text">
            <strong>長さの解説</strong>
            <small>メートル法・ヤードポンド法・尺貫法など</small>
          </div>
          <span class="arrow">›</span>
        </button>

        <!-- 7. 重さ -->
        <button type="button" class="menu-item-btn" onclick="switchModal('explanation-menu-modal', 'weight-modal')">
          <span class="help-icon">⚖️</span>
          <div class="menu-text">
            <strong>重さの解説</strong>
            <small>グラム・オンス・ポンド・貫など</small>
          </div>
          <span class="arrow">›</span>
        </button>

        <!-- 8. 広さ -->
        <button type="button" class="menu-item-btn" onclick="switchModal('explanation-menu-modal', 'size-modal')">
          <span class="help-icon">🏡</span>
          <div class="menu-text">
            <strong>広さの解説</strong>
            <small>平方メートル・坪・畳・エーカーなど</small>
          </div>
          <span class="arrow">›</span>
        </button>

        <!-- 9. 容量 -->
        <button type="button" class="menu-item-btn" onclick="switchModal('explanation-menu-modal', 'capacity-modal')">
          <span class="help-icon">🫗</span>
          <div class="menu-text">
            <strong>容量の解説</strong>
            <small>リットル・ガロン・合・一升瓶など</small>
          </div>
          <span class="arrow">›</span>
        </button>
      </div>
    </div>
  </div>
</div>

<!-- ========================================== -->
<!-- 1. 計算方法の解説モーダル -->
<!-- ========================================== -->
<div id="calc-modal" class="modal" hidden>
  <div class="modal-content">
    <div class="modal-header">
      <div class="modal-title-group">
        <h3>🧮 計算方法の解説</h3>
        <button type="button" class="back-btn" onclick="switchModal('calc-modal', 'explanation-menu-modal')">
          ‹ メニューへ戻る
        </button>
      </div>
      <button type="button" class="close-btn" onclick="closeModal('calc-modal')">&times;</button>
    </div>
    <div class="modal-body">
      <section class="help-section">
        <h3>🌱 基本・定数</h3>
        <div class="card">
          <h4>円周率（π（パイ） ≒ 3.14）</h4>
          <p>円のまわりの長さや、円の面積を計算するときに使う特別な数。</p>
          <div class="formula-box">円周：直径 × π<br>円の面積：半径 × 半径 × π</div>
        </div>
        <div class="card">
          <h4>平方根（ √（ルート））</h4>
          <p>「2乗（同じ数を2回かける）するとその数になる元の数」のこと。</p>
          <div class="formula-box">例：√9 = 3 （3 × 3 = 9 だから）</div>
          <hr>
          <h5>【よく使うルートの語呂合わせ】</h5>
          <ul class="mnemonic-list">
            <li><strong>√2 ≒ 1.41421356</strong><br>「一夜一夜に人見頃（ひとよひとよにひとみごろ）」</li>
            <li><strong>√3 ≒ 1.7320508</strong><br>「人並みに奢れや（ひとなみにおごれや）」</li>
            <li><strong>√5 ≒ 2.2360679</strong><br>「富士山麓オウム鳴く（ふじさんろくおうむなく）」</li>
          </ul>
        </div>
        <div class="card">
          <h4>三平方の定理（ピタゴラスの定理）</h4>
          <p>直角三角形の斜めの長さ（斜辺 c）を求めることができる特別な公式。</p>
          <div style="display: flex; align-items: center; justify-content: start; gap: 10px; margin: 10px 0;">
            <div class="formula-box" style="padding: 8px 24px; margin: 0; font-size: 0.9em; white-space: nowrap; flex-shrink: 0;">
              a² ＋ b² ＝ c²<br>
              斜辺 c ＝ √(a² ＋ b²)
            </div>
            <svg width="240" height="85" viewBox="0 0 240 85" style="background: #fff; border-radius: 6px; border: 1px solid #e0e0e0; flex-shrink: 0;">
              <path d="M 60 60 L 68 60 L 68 68" fill="none" stroke="#999" stroke-width="1.5"/>
              <polygon points="60,68 200,68 60,15" fill="rgba(66, 133, 244, 0.1)" stroke="#4285f4" stroke-width="2"/>
              <text x="130" y="79" font-size="11" font-weight="bold" fill="#333" text-anchor="middle">a (底辺)</text>
              <text x="52" y="45" font-size="11" font-weight="bold" fill="#333" text-anchor="end">b (高さ)</text>
              <text x="135" y="38" font-size="12" font-weight="bold" fill="#d93025">c (斜辺)</text>
            </svg>
          </div>
          <p>※錐体の「斜高」や円錐の「母線」を求めるときに大活躍するよ！</p>
        </div>

        <div class="card">
          <h4>数の分解・展開・因数分解・方程式</h4>
          <p>数や式を掛け算の形に分解すること、カッコを外す（展開）こと、そして方程式を解くことはすべて深く関連しています。</p>

          <h5>1. 「素因数分解」</h5>
          <p><strong>自然数(0を含まない正の整数)</strong>を「<strong>これ以上割れない素数（2, 3, 5, 7…）</strong>」の掛け算の形に分解することです。</p>
          <div class="formula-box">
            <strong>【素因数分解の例】</strong> 60 ➔ 2 × 2 × 3 × 5 ➔ <strong>2² × 3 × 5</strong><br>
            <small style="color: #666;">※因数分解（文字式）の数バージョンです。</small>
          </div>
          <hr>

          <h5>2. 分配法則と「展開」</h5>
          <p>カッコの外にある数を、中のすべてに順番にかける計算ルール（分配法則）。カッコを外して単項式の和にすることを<strong>「展開」</strong>といいます。</p>
          <div class="formula-box">
            <strong>【分配法則の基本】</strong> a(b + c) = ab + ac<br>
            <strong>【展開の例】</strong> 3x(x + 2) ➔ <strong>3x² + 6x</strong><br>
            <strong>【多項式の展開】</strong> (x + 2)(x + 3) ➔ x² + 3x + 2x + 6 ➔ <strong>x² + 5x + 6</strong>
          </div>
          <p class="tip-text">💡 <strong>電卓での使い方：</strong> 『 <strong><code>x^2+3x+2x+2+4</code></strong> 』<strong>(x²はx^2)</strong>と入力！</p>
          <hr>

          <h5>3. 「因数分解」</h5>
          <p>展開の逆で、式を掛け算の形（カッコの形）に戻す計算のこと。</p>
          <div class="formula-box">
            <strong>【共通因数をくくる】</strong> 3x² + 6x ➔ <strong>3x(x + 2)</strong><br>
            <strong>【公式を使う】</strong> x² + 5x + 6 ➔ <strong>(x + 2)(x + 3)</strong><br>
            <small style="color: #666;">※「たして 5、かけて 6」になる組み合わせ（2 と 3）を見つける！</small>
          </div>
          <p class="tip-text">💡 <strong>関係性：</strong> (x + 2)(x + 3) ➔ 【展開】 ➔ x² + 5x + 6 ➔ 【因数分解】 ➔ (x + 2)(x + 3)</p>
          <hr>

          <h5>4. 2次方程式の「解の公式」</h5>
          <p>因数分解が難しい2次方程式 <code>ax² + bx + c = 0</code> でも、確実に解（xの値）を求められる公式です。</p>
          <div class="formula-box">
            <strong>【解の公式】</strong> x = <strong>(-b ± √(b² - 4ac)) / (2a)</strong><br>
            <strong>【計算例】</strong> x² - 3x + 1 = 0 の場合（a=1, b=-3, c=1）<br>
            x = (3 ± √((-3)² - 4×1×1)) / (2×1) ➔ <strong>(3 ± √5) / 2</strong><br>結果：<strong>(3 ＋ √5) / 2</strong> と <strong>(3 ー √5) / 2</strong>の２つが解となる
          </div>
          <p class="tip-text">💡 <strong>電卓での使い方：</strong> 分子全体をカッコで囲って『 <strong><code>(3+√(5))/2</code></strong> 』や『 <strong><code>(3-√(5))/2</code></strong> 』と入力！</p>
        </div>
      </section>

      <section class="help-section">
        <h3>🚀 微分・積分の考え方と計算例</h3>
        <div class="card">
          <h4>微分（びぶん）＝ 瞬間の変化スピード</h4>
          <p>
            <strong>【例：ボールを落としたときのスピード】</strong><br>
            ボールを落とすと、時間がたつほど加速するよ（重力加速度 約9.8m/s<sup>2</sup>）。<br>
            時間 <i>t</i> 秒と距離 <i>y</i> m の関係は <strong>y = 5t<sup>2</sup></strong>（※約 4.9t<sup>2</sup>）で表せます。<br>
            ここで<strong>「2秒後の“その瞬間”のスピード」</strong>を知りたいときに微分を使います！
          </p>
          <div class="formula-box">
            <strong>計算式：</strong> (5t<sup>2</sup>)' = 10t<br>
            <i>t</i> = 2 を代入 ➔ 10 × 2 = <strong>秒速20m！</strong>
          </div>
          <p class="tip-text">💡 <strong>電卓での使い方：</strong> 微分ボタンを押して『 <strong><code>d/dx(5x^2, 2)</code></strong> 』と入力！</p>
        </div>

        <div class="card">
          <h4>積分（せきぶん）＝ 変化を集めた全体の量（距離・面積）</h4>
          <p>
            <strong>【例：加速する電車が進んだ距離】</strong><br>
            スピードが変化する電車（スピード：10<i>t</i> m/s）が、<strong>「0秒から3秒間で進んだ合計距離」</strong>を求めたいときに積分を使います！<br>
            細切れのスピードを足し合わせて、全体の距離（グラフの面積）を出す計算だよ。
          </p>
          <div class="formula-box">
            <strong>計算式：</strong> ∫ 10t dt = 5t<sup>2</sup><br>
            0秒〜3秒まで ➔ 5 × 3<sup>2</sup> = <strong>合計 45m！</strong>
          </div>
          <p class="tip-text">💡 <strong>電卓での使い方：</strong> 積分ボタンを押して『 <strong><code>∫(10x, 0, 3)</code></strong> 』と入力！</p>
        </div>
      </section>
    </div>
  </div>
</div>

<!-- ========================================== -->
<!-- 2. 進数の解説モーダル -->
<!-- ========================================== -->
<div id="radix-modal" class="modal" hidden>
  <div class="modal-content">
    <div class="modal-header">
      <div class="modal-title-group">
        <h3>💡 進数の解説</h3>
        <button type="button" class="back-btn" onclick="switchModal('radix-modal', 'explanation-menu-modal')">
          ‹ メニューへ戻る
        </button>
      </div>
      <button type="button" class="close-btn" onclick="closeModal('radix-modal')">&times;</button>
    </div>
    <div class="modal-body">
      <div class="card">
        <h4>1. 進数とは？（数の数え方のルール）</h4>
        <p>普段私たちが使っているのは「10進数（0〜9の数字を使い、10で桁上がりする）」です。コンピュータの世界では「2進数（0と1のみ）」や「16進数（0〜9とA〜F）」が使われます。</p>
        <div class="formula-box">
          ・10進数： 0, 1, 2 ... 8, 9 ➔ 10<br>
          ・2進数  ： 0, 1 ➔ 10 (10進数の2)<br>
          ・16進数 ： 0 ... 9, A(10), B(11) ... F(15) ➔ 10 (10進数の16)
        </div>
      </div>

      <div class="card" style="margin-top: 12px;">
        <h4>2. 2進数とビット（Bit）の仕組み</h4>
        <p>スイッチの「OFF(0)」と「ON(1)」の集まりで数を表現します。右端の桁（2⁰＝1）から左に向かって2倍（2¹＝2, 2²＝4, 2³＝8...）ずつ大きくなります。</p>
        <div class="example-box" style="background:#f8fafc; padding:8px 12px; border-left:3px solid #3b82f6; margin-top:8px; font-size:13px;">
          <strong>💡 10進数「13」を2進数にする例：</strong>
          <p style="margin:4px 0 0 0;">8(ON) + 4(ON) + 2(OFF) + 1(ON) ➔ <b>1101</b></p>
        </div>
      </div>

      <div class="card" style="margin-top: 12px;">
        <h4>3. ビット（bit）とバイト（Byte）〜 データの単位</h4>
        <p>データの最小単位が<strong>ビット（bit）</strong>です。これが8個集まると<strong>バイト（Byte）</strong>になり、英数字1文字分などのデータを表せます。</p>
        <div class="formula-box">
          ・<strong>1 bit</strong> ＝ ON/OFF（0か1）の1桁<br>
          ・<strong>1 Byte（B）</strong> ＝ 8 bits（2進数8桁 ＝ 2⁸ ＝ 256通りの情報）
        </div>
        <hr style="margin: 10px 0;">
        <p style="margin-bottom: 6px;"><strong>【単位の広がり（1,024 ≒ 2¹⁰ 倍ずつ増加）】</strong></p>
        <p style="font-size: 0.85em; color: #666; margin-top: 0; line-height: 1.4;">
          ※内部処理（2進数）では <strong>1,024（2¹⁰）倍</strong>で繰り上がりますが、市販のHDD・SDカードの容量表記や一般的な店舗では、キリの良い <strong>1,000（10³）倍</strong> で計算・表記されることが多くなっています（例：1 KB = 1,000 B）。
        </p>
        <div class="formula-box" style="font-size: 0.9em; line-height: 1.6;">
          ・<strong>KB</strong>（キロバイト） ＝ 1,024 B<br>
          ・<strong>MB</strong>（メガバイト） ＝ 1,024 KB（写真1枚程度）<br>
          ・<strong>GB</strong>（ギガバイト） ＝ 1,024 MB（スマホの容量でおなじみ）<br>
          ・<strong>TB</strong>（テラバイト） ＝ 1,024 GB（外付けHDDなど）<br>
          ・<strong>PB</strong>（ペタバイト） ＝ 1,024 TB（大型データセンター級）<br>
          ・<strong>EB</strong>（エクサバイト） ＝ 1,024 PB（世界規模のクラウドや素粒子実験データなど）<br>
          ・<strong>ZB</strong>（ゼタバイト） ＝ 1,024 EB（全世界の年間データ通信量規模）<br>
          ・<strong>YB</strong>（ヨタバイト） ＝ 1,024 ZB（現在定義されている最大級の単位）
        </div>
      </div>

      <div class="card" style="margin-top: 12px;">
        <h4>4. 16進数が使われる理由</h4>
        <p>2進数は桁数が長くなりやすいため、2進数4桁分（0000〜1111＝0〜15）をぴったり1文字で表せる16進数がWEBデザイン（カラーコード #FF0000 など）やプログラミングで重宝されます。</p>
      </div>
    </div>
  </div>
</div>

<!-- ========================================== -->
<!-- 3. ローンの解説モーダル -->
<!-- ========================================== -->
<div id="loan-modal" class="modal" hidden>
  <div class="modal-content">
    <div class="modal-header">
      <div class="modal-title-group">
        <h3>🏦 ローンの解説</h3>
        <button type="button" class="back-btn" onclick="switchModal('loan-modal', 'explanation-menu-modal')">
          ‹ メニューへ戻る
        </button>
      </div>
      <button type="button" class="close-btn" onclick="closeModal('loan-modal')">&times;</button>
    </div>
    <div class="modal-body">
      <div class="card">
        <h4>1. 返済方式の違い（元利均等 vs 元金均等）</h4>
        <div class="formula-box">
          <strong>【元利均等返済】</strong> 毎月の支払額（元金＋利息）が一定<br>
          ・メリット：毎月いくら払うか決まっていて返済計画が立てやすい<br>
          ・デメリット：初期は利息の割合が多く、元金が減りにくい
        </div>
        <div class="formula-box" style="margin-top: 8px;">
          <strong>【元金均等返済】</strong> 毎月返す「元金」が一定<br>
          ・メリット：元金が早く減るため、総返済額（総利息）が少なく済む<br>
          ・デメリット：返済開始直後の毎月の支払額が一番高くなる
        </div>
      </div>

      <div class="card" style="margin-top: 12px;">
        <h4>2. 金利タイプ（固定金利と変動金利）</h4>
        <p>・<b>固定金利</b>：返済終了まで金利が変わらない。将来の金利上昇リスクを回避したい人向け。<br>
           ・<b>変動金利</b>：定期的に金利が見直される。固定より金利が低く設定されていることが多いが、将来上昇するリスクがある。</p>
      </div>

      <div class="card" style="margin-top: 12px;">
        <h4>3. 金利計算の基本（単利と複利）</h4>
        <div class="formula-box">
          利息 ＝ 借りた金額（残高） × 年利 × 期間
        </div>
        <p>金利のつき方には「単利」と「複利」の2種類があります。</p>
        <div class="formula-box">
          ・<strong>単利（たんり）</strong>：最初の元金に対してのみ利息がつく仕組み<br>
          ・<strong>複利（ふくり）</strong>：ついた利息を元の金（元金）に組み入れて、利息が利息を生む仕組み
        </div>

        <div class="example-box" style="background:#f8fafc; padding:10px 12px; border-left:3px solid #f59e0b; margin-top:10px; font-size:13px;">
          <strong>💡 違いがわかる具体例（100万円を年利5%で運用・借入した場合）</strong>
          <ul style="margin:6px 0 0 18px; padding:0; line-height: 1.6;">
            <li><strong>1年目：</strong><br>
              ・単利：利息 5万円 ➔ 合計 105万円<br>
              ・複利：利息 5万円 ➔ 合計 105万円（1年目は同じ）
            </li>
            <li><strong>2年目：</strong><br>
              ・単利：100万円に5% ➔ 利息 5万円（合計 110万円）<br>
              ・複利：105万円に5% ➔ 利息 5.25万円（合計 <strong>110.25万円</strong>）
            </li>
            <li><strong>3年目：</strong><br>
              ・単利：100万円に5% ➔ 利息 5万円（合計 115万円）<br>
              ・複利：110.25万円に5% ➔ 利息 約5.51万円（合計 <strong>115.76万円</strong>）
            </li>
            <li><strong>10年後：</strong><br>
              ・単利：100万円 ＋ (5万円 × 10年) ＝ <strong>150万円</strong><br>
              ・複利：100万円 × (1.05)¹⁰ ＝ <strong>約162.9万円</strong>（約13万円の差！）
            </li>
          </ul>
        </div>
        <p style="margin-top: 8px; font-size: 0.85em; color: #666;">※ローン（借入）の場合は複利や月割り計算により利息が増えやすくなり、資産運用の場合は複利効果で雪だるま式にお金が増えていきます。住宅ローンなどは残りの元金（残高）に対して毎月日割り・月割りで計算されます。</p>
      </div>
    </div>
  </div>
</div>

<!-- ========================================== -->
<!-- 4. 面積・体積の公式モーダル -->
<!-- ========================================== -->
<div id="area-modal" class="modal" hidden>
  <div class="modal-content">
    <div class="modal-header">
      <div class="modal-title-group">
        <h3>📐 面積・体積の公式</h3>
        <button type="button" class="back-btn" onclick="switchModal('area-modal', 'explanation-menu-modal')">
          ‹ メニューへ戻る
        </button>
      </div>
      <button type="button" class="close-btn" onclick="closeModal('area-modal')">&times;</button>
    </div>
    <div class="modal-body">
      <section class="help-section">
        <h3>📏 面積と角度の公式一覧（平面図形）</h3>

        <div class="card">
          <h4>長方形・正方形</h4>
          <div class="formula-box">面積 = 縦 × 横</div>
        </div>

        <div class="card">
          <h4>三角形</h4>
          <div class="formula-box">面積 = 底辺 × 高さ ÷ 2</div>
        </div>

        <div class="card">
          <h4>平行四辺形</h4>
          <div class="formula-box">面積 = 底辺 × 高さ</div>
        </div>

        <div class="card">
          <h4>台形</h4>
          <div class="formula-box">面積 = (上底 + 下底) × 高さ ÷ 2</div>
        </div>

        <div class="card">
          <h4>ひし形</h4>
          <div class="formula-box">面積 = 対角線 × 対角線 ÷ 2</div>
        </div>

        <div class="card">
          <h4>円</h4>
          <div class="formula-box">面積 = 半径 × 半径 × π</div>
        </div>

        <div class="card">
          <h4>扇形（おうぎがた）</h4>
          <div style="display: flex; align-items: center; justify-content: start; gap: 10px; margin: 10px 0;">
            <div class="formula-box" style="margin: 0; flex: 1; padding: 10px 12px;">
              <div><strong>弧の長さ</strong> ＝ 直径 × π × (中心角 ÷ 360)</div>
              <div style="margin-top: 6px;"><strong>面 積</strong> ＝ 半径 × 半径 × π × (中心角 ÷ 360)</div>
            </div>
            <svg width="200" height="85" viewBox="0 0 200 85" style="background: #fff; border-radius: 6px; border: 1px solid #e0e0e0; flex-shrink: 0;">
              <path d="M 25 68 L 140 68 A 115 115 0 0 0 82 12 Z" fill="rgba(66, 133, 244, 0.1)" stroke="#4285f4" stroke-width="2"/>
              <path d="M 45 68 A 20 20 0 0 0 37 54" fill="none" stroke="#999" stroke-width="1.5"/>
              <text x="56" y="63" font-size="10" font-weight="bold" fill="#333" text-anchor="middle">中心角</text>
              <text x="82" y="80" font-size="10" font-weight="bold" fill="#333" text-anchor="middle">半径（母線）</text>
              <text x="135" y="32" font-size="11" font-weight="bold" fill="#d93025" text-anchor="middle">弧</text>
            </svg>
          </div>
          <p>円をピザみたいに切り分けた形！</p>
          <p style="margin-top: 4px; font-size: 0.9em; line-height: 1.5;">
            ・<strong>弧の長さ</strong>：円周（直径 × π）に中心角の割合（中心角 ÷ 360）をかけるよ。<br>
            ・<strong>面 積</strong>：円の面積（半径 × 半径 × π）に中心角の割合をかけるよ。<br>
            ・<strong>公式のコツ</strong>：円錐の側面（おうぎ形）になるときは「<strong>半径 ＝ 母線</strong>」になるよ！<br>
            ・<strong>面積の別解</strong>：(1/2) × 半径（母線）× 弧の長さ でも求められるよ。
          </p>
        </div>

        <div class="card">
          <h4>正多角形の面積</h4>
          <div class="formula-box">面積 = (三角形1つ分の面積) × n</div>
          <p>正 n 角形は、中心から角に線を引くと「同じ形の三角形 n 個」に分けられるんだ。1つの三角形の面積を出して n 倍すればOK！</p>
        </div>

        <div class="card">
          <h4>多角形の内角の和・外角の和</h4>
          <div class="formula-box">
            内角の和 = 180° × (n - 2)<br>
            外角の和 = どんな多角形でも 360°
          </div>
          <p>
            ・<b>内角の和</b>：n 角形は「(n - 2) 個の三角形」に分けられるから 180° をかけるよ。<br> 例：四角形なら 180° × 2 = 360°<br>
            ・<b>外角の和</b>：三角形でも十角形でも、外側の角をぜんぶ足すと<strong>必ず 360°</strong> になるよ！
          </p>
        </div>
      </section>

      <section class="help-section">
        <h3>📐 体積と表面積の公式一覧（立体図形）</h3>

        <div class="card">
          <h4>直方体・立方体</h4>
          <div class="formula-box">
            体積 = 縦 × 横 × 高さ<br>
            表面積 = 2 × (縦×横 + 横×高さ + 高さ×縦)
          </div>
          <p>※表面積は、向かい合う3種類の長方形がそれぞれ2枚ずつあるよ！</p>
        </div>

        <div class="card">
          <h4>三角柱（すべての柱体）</h4>
          <div class="formula-box">
            体積 = 底面積 × 高さ<br>
            表面積 = 底面積 × 2 + 側面積
          </div>
          <p>※側面積は「(底面の周の長さ) × 立体の高さ」でまとめて計算できるよ！</p>
        </div>

        <div class="card">
          <h4>円柱</h4>
          <div class="formula-box">
            体積 = (半径 × 半径 × π) × 高さ<br>
            表面積 = 2 × (半径 × 半径 × π) + (底周長 × 高さ)<br>
            底周長（円周） = 2 × 半径 × π
          </div>
          <p>※展開図にすると「円2つ」と「大きな長方形1枚（横＝底面の周の長さ）」になるよ！</p>
        </div>

        <div class="card">
          <h4>三角錐・四角錐（すべての錐体）</h4>
          <div class="formula-box">
            体積 = 底面積 × 高さ ÷ 3<br>
            表面積 = 底面積 + 側面積（すべての側面の合計）<br>
            斜高 = √(立体の高さ² + 底面中心から辺までの距離²)
          </div>
          <p>
            ※側面の三角形の高さ（斜高）は三平方の定理（ピタゴラスの定理）で求めるよ！<br>
            【底面中心からの距離の目安】<br>
            ・<strong>四角錐</strong>：反対側の辺の長さ ÷ 2<br>
            ・<strong>三角錐</strong>：底面の高さ ÷ 3（※底辺に向かう距離）
          </p>
        </div>

        <div class="card">
          <h4>円錐</h4>
          <div class="formula-box">
            体積 = (半径 × 半径 × π) × 高さ ÷ 3<br>
            表面積 = (半径 × 半径 × π) + (母線 × 半径 × π)<br>
            母線 = √(立体の高さ² + 半径²)
          </div>
          <p>※側面積（おうぎ形）は「母線 × 底面の半径 × π」で簡単に計算できるよ！</p>
        </div>

        <div class="card">
          <h4>球の体積・表面積</h4>
          <div class="formula-box">
            体積 = (4/3) × π × r<sup>3</sup><br>
            表面積 = 4 × π × r<sup>2</sup>
          </div>
          <p>
            ・体積：「身の上に心配あり（4/3 π r<sup>3</sup>）」<br>
            ・表面積：「心配ある事情（4 π r<sup>2</sup>）」という語呂合わせで覚えると覚えやすいよ！
          </p>
        </div>
      </section>
    </div>
  </div>
</div>

<!-- ========================================== -->
<!-- 5.関数とグラフの解説モーダル -->
<!-- ========================================== -->
<div id="graph-modal" class="modal" hidden>
  <div class="modal-content">
    <div class="modal-header">
      <div class="modal-title-group">
        <h3>📈 関数とグラフの解説</h3>
        <button type="button" class="back-btn" onclick="switchModal('graph-modal', 'explanation-menu-modal')">
          ‹ メニューへ戻る
        </button>
      </div>
      <button type="button" class="close-btn" onclick="closeModal('graph-modal')">&times;</button>
    </div>
    <div class="modal-body">

      <!-- 1. 関数とは？ -->
      <section class="help-section">
        <h3>🌱 そもそも「関数（かんすう）」ってなに？</h3>

        <div class="card">
          <h4>① 数字を入れると、決まったルールで答えが出てくる「箱」</h4>
          <p>
            関数とは、<strong>「x（エックス）の値を1つ決めると、y（ワイ）の値がたった1つに決まる関係」</strong>のことです。<br>
            イメージは<strong>「自動販売機」</strong>や<strong>「計算マシン」</strong>！ボタンを押す（xを入れる）と、ルール通りにジュース（y）が1本出てきます。
          </p>
          <div class="formula-box">
            例：y = 2x - 1 のマシン<br>
            ・x = 1 を入れる ➔ 2×1 - 1 = <strong>1</strong> がでてくる（点 (1, 1)）<br>
            ・x = 3 を入れる ➔ 2×3 - 1 = <strong>5</strong> がでてくる（点 (3, 5)）
          </div>
          <p class="tip-text">💡 この (x, y) のペアを方眼紙にたくさん打ってつないだ線が<strong>「グラフ」</strong>だよ！</p>
        </div>

        <div class="card">
          <h4>②「陽関数（ようかんすう）」と「陰関数（いんかんすう）」のちがい</h4>
          <p>グラフの式には大きく分けて2つの書き方があります。</p>
          <div class="formula-box">
            ・<strong>陽関数（y = 〜 の形）</strong>：y = 2x - 1 や y = x² など<br>
             ➔ x を1つ決めると、y も<strong>1つだけ</strong>決まる（たて線と1回しか交わらない）。<br><br>
            ・<strong>陰関数（x と y が混ざった形）</strong>：x² + y² = 9 など<br>
             ➔ 円やハートのように、1つの x に対して y が<strong>上下2つ</strong>出てくる図形を表すときに使うよ！
          </div>
        </div>
      </section>

      <!-- 2. 陽関数の種類 -->
      <section class="help-section">
        <h3>📊 陽関数（y = f(x)）のグラフ一覧</h3>

        <div class="card">
          <h4>1. 1次関数（まっすぐな直線）</h4>
          <div class="formula-box">式：y = ax + b （例：y = 2x - 1）</div>
          <p>
            中2で習う基本のグラフで、定規で引いたような<strong>まっすぐな直線</strong>になります。<br>
            ・<strong>傾き (a)</strong>：x が 1 増えたときに y がどれだけ増えるか（プラスなら右上がり、マイナスなら右下がり）。<br>
            ・<strong>切片 (b)</strong>：グラフが y 軸（たての軸）とぶつかる場所の高さ。
          </p>
        </div>

        <div class="card">
          <h4>2. 2次関数（放物線・U字カーブ）</h4>
          <div class="formula-box">式：y = ax² + bx + c （例：y = x² - 2x - 3）</div>
          <p>
            中3〜高1で習うグラフで、ボールを投げたときの軌道のような<strong>「放物線（ほうぶつせん）」</strong>になります。<br>
            ・<strong>頂点と軸</strong>：U字のいちばん底（または山のてっぺん）が<strong>頂点</strong>、左右対称の真ん中の線が<strong>軸</strong>だよ。<br>
            ・a がプラスなら下にとがった谷型、マイナスなら上にとがった山型になります。
          </p>
        </div>

        <div class="card">
          <h4>3. 3次関数（S字カーブ・山と谷がある波）</h4>
          <div class="formula-box">式：y = ax³ + bx² + cx + d （例：y = x³ - 3x）</div>
          <p>
            高校数学IIで習うグラフで、<strong>「山（極大）」と「谷（極小）」の2つのカーブを持つS字のような形</strong>になります。<br>
            坂のカーブの向き（上にふくらむ・下にふくらむ）が切り替わる真ん中の点を<strong>「変曲点（へんきょくてん）」</strong>と呼びます。
          </p>
        </div>

        <div class="card">
          <h4>4. 分数関数（近づくけれど交わらない線）</h4>
          <div class="formula-box">式：y = (x² + 1) / x や y = 1 / x</div>
          <p>
            分母に x が入っている関数（中1の「反比例」の仲間）です。<br>
            分母が 0 になる場所（x = 0 など）は計算できないため、グラフが2つに分かれます。グラフがどこまでも近づいていくけれど<strong>決してぶつからない案内線</strong>を<strong>「漸近線（ぜんきんせん）」</strong>といいます。
          </p>
        </div>

        <div class="card">
          <h4>5. 無理関数（√ ルートがついたカーブ）</h4>
          <div class="formula-box">式：y = √(x + 2)</div>
          <p>
            ルート（√）の中に x が入っている関数で、放物線を横倒しにして半分にしたようなカーブを描きます。<br>
            ルートの中身はマイナスになれない（例：x + 2 ≧ 0 ➔ x ≧ -2）ため、<strong>あるスタート地点から片側にだけ伸びていく</strong>のが特徴です。
          </p>
        </div>

        <div class="card">
          <h4>6. 三角関数（ずっと続くきれいな波）</h4>
          <div class="formula-box">式：y = sin(x) , y = cos(x) , y = tan(x)</div>
          <p>
            音や電波、海の波のように<strong>同じ形の波が永遠にくり返されるグラフ</strong>です。<br>
            ・<strong>周期（しゅうき）</strong>：波1つ分の長さ（sin と cos は 2π ≒ 6.28 ごとに同じ形に戻ります）。<br>
            ・<strong>振幅（しんぷく）</strong>：波の中心からてっぺんまでの高さ（振れ幅）。
          </p>
        </div>

        <div class="card">
          <h4>7. 指数関数（爆発的に急上昇するカーブ）</h4>
          <div class="formula-box">式：y = eˣ や y = 2ˣ</div>
          <p>
            「2倍、4倍、8倍、16倍…」のように、x が1増えるごとに一定の倍率で増えていくグラフです。<br>
            最初はゆるやかですが、途中からロケットのように<strong>一気に急上昇</strong>します（e ≒ 2.718 は自然対数の底（ネイピア数）という特別な数だよ）。
          </p>
        </div>

        <div class="card">
          <h4>8. 対数関数（ゆるやかに増え続けるカーブ）</h4>
          <div class="formula-box">式：y = log(x)</div>
          <p>
            指数関数のちょうど逆（y = x について線対称）のグラフで、地震のマグニチュードや音の大きさ（デシベル）などに使われます。<br>
            x が 0 より大きいプラスの範囲（x &gt; 0）にだけ存在し、<strong>最初は急に上がり、だんだんゆるやかになる</strong>のが特徴です。
          </p>
        </div>

        <div class="card">
          <h4>9. 合成・応用関数（数IIIのミックス関数）</h4>
          <div class="formula-box">例：y = x · e⁻ˣ</div>
          <p>
            「1次関数（x）」と「指数関数（e⁻ˣ）」のように、2種類以上の関数を掛け合わせた高校数学IIIの応用グラフです。<br>
            最初はぐっと上がっててっぺん（極大値）を迎えたあと、だんだん 0 に近づいていく減衰カーブ（薬の血中濃度やバネの揺れなどのモデル）になります。
          </p>
        </div>
      </section>

      <!-- 3. 陰関数・2次曲線の種類 -->
      <section class="help-section">
        <h3>⭕ 陰関数・2次曲線（F(x, y) = 0）のグラフ一覧</h3>

        <div class="card">
          <h4>10. 円（中心からの距離がすべて同じ図形）</h4>
          <div class="formula-box">式：x² + y² = r² （例：x² + y² = 9 ➔ 半径3の円）</div>
          <p>
            原点 (0, 0) からの距離がいつも r になる点を集めた図形です。<br>
            三平方の定理「横² + たて² = 斜め²」そのものの式で、右辺の数字のルート（√9 = 3）が<strong>半径</strong>になります。
          </p>
        </div>

        <div class="card">
          <h4>11. 楕円（だえん・円をたて横に引き伸ばした形）</h4>
          <div class="formula-box">式：x²/a² + y²/b² = 1 （例：x²/16 + y²/4 = 1）</div>
          <p>
            円を横やたてにグッと引き伸ばした、陸上競技のトラックや惑星（地球など）の軌道と同じ形です。<br>
            ・x² の下の数字（16 = 4²）から<strong>横の半径が 4（長軸は 8）</strong><br>
            ・y² の下の数字（4 = 2²）から<strong>たての半径が 2（短軸は 4）</strong>とすぐにわかります！
          </p>
        </div>

        <div class="card">
          <h4>12. ♥ ハート曲線（数式で描くアートグラフ）</h4>
          <div class="formula-box">式：x² + (y - ³√(x²))² = 1</div>
          <p>
            円の式「x² + y² = 1」の y の部分を少しアレンジして、<strong>³√(x²)（xの2乗の3乗根）</strong>を引き算することで、上のくぼみと下のとがった形を作り出した特別な方程式です。<br>左右対称（y軸対称）になっていて、数式だけで美しいハートの形が描けます！</p><hr>
            <p>
            ※3乗根は立方根（<sup>3</sup>√）を表すcbrt(cuberoot)と書くこともあります。<br>立方根：3回かける（3乗する）と中身の数になる値<br>
            例：<sup>3</sup>√8 = 2 （ 2 × 2 × 2 = 8 のため ）
          </p>
        </div>
      </section>

    </div>
  </div>
</div>

<!-- ========================================== -->
<!-- 6. 長さの解説モーダル -->
<!-- ========================================== -->
<div id="length-modal" class="modal" hidden>
  <div class="modal-content">
    <div class="modal-header">
      <div class="modal-title-group">
        <h3>📏 長さの単位と使い分けガイド</h3>
        <button type="button" class="back-btn" onclick="switchModal('length-modal', 'explanation-menu-modal')">
          ‹ メニューへ戻る
        </button>
      </div>
      <button type="button" class="close-btn" onclick="closeModal('length-modal')">&times;</button>
    </div>
    <div class="modal-body">
      <div class="card">
        <h4>1. 国際単位系（SI） / メートル法</h4>
        <div class="formula-box">
          1 km = 1,000 m | 1 m = 100 cm | 1 cm = 10 mm<br>
          1 μm = 0.001 mm | 1 nm = 0.000001 mm
        </div>
        <p>世界中で最も広く使われている長さの基準単位です。10倍・1,000倍単位で桁が変わるため計算がスムーズです。</p>
        <div class="example-box" style="background:#f8fafc; padding:8px 12px; border-left:3px solid #3b82f6; margin-top:8px; font-size:13px;">
          <strong>💡 具体的な使用例：</strong>
          <ul style="margin:4px 0 0 18px; padding:0;">
            <li><strong>km（キロメートル）：</strong> マラソンの距離（42.195km）、都市間の移動距離</li>
            <li><strong>m（メートル）：</strong> 部屋の広さや家具のサイズ、水泳のコース長</li>
            <li><strong>cm / mm：</strong> 文房具、服のサイズ（ウエスト・着丈）、雨量（mm）</li>
            <li><strong>μm（マイクロメートル）：</strong> 花粉（約30μm）、細胞や細菌の大きさ</li>
            <li><strong>nm（ナノメートル）：</strong> 半導体の回路幅（3nmプロセスなど）、ウイルスの大きさ</li>
          </ul>
        </div>
      </div>

      <div class="card" style="margin-top: 12px;">
        <h4>2. ヤード・ポンド法（欧米・スポーツ）</h4>
        <div class="formula-box">
          1 mile ≒ 1.609 km | 1 yd = 0.9144 m | 1 ft = 30.48 cm | 1 in = 2.54 cm
        </div>
        <p>アメリカやイギリスを中心に日常・スポーツ・各種規格で広く使われている単位系です。</p>
        <div class="example-box" style="background:#f8fafc; padding:8px 12px; border-left:3px solid #3b82f6; margin-top:8px; font-size:13px;">
          <strong>💡 具体的な使用例：</strong>
          <ul style="margin:4px 0 0 18px; padding:0;">
            <li><strong>in（インチ）：</strong> スマホ・TVの画面サイズ（6.1インチ）、タイヤのホイール径</li>
            <li><strong>ft（フィート）：</strong> 航空機の飛行高度（3万フィート ≒ 約9,000m）、船の長さ</li>
            <li><strong>yd（ヤード）：</strong> ゴルフの飛距離、アメリカンフットボールのゲイン距離</li>
            <li><strong>mile（マイル）：</strong> アメリカの道路標識・速度制限（mph）、メジャーリーグの球速</li>
          </ul>
        </div>
      </div>

      <div class="card" style="margin-top: 12px;">
        <h4>3. 尺貫法（日本の伝統単位）</h4>
        <div class="formula-box">
          1 尺 ≒ 30.30 cm | 1 寸 ≒ 3.03 cm | 1 間 ≒ 1.818 m (6尺)<br>
          1 町 ≒ 109.09 m | 1 里 ≒ 3.927 km
        </div>
        <p>日本の伝統的な単位系です。建築や伝統工芸、不動産業界で現在も慣習的に残っています。</p>
        <div class="example-box" style="background:#f8fafc; padding:8px 12px; border-left:3px solid #3b82f6; margin-top:8px; font-size:13px;">
          <strong>💡 具体的な使用例：</strong>
          <ul style="margin:4px 0 0 18px; padding:0;">
            <li><strong>尺 / 寸：</strong> 和服（着物）の仕立てサイズ、日本刀の長さ、針の長さ</li>
            <li><strong>間（けん）：</strong> 建築のモジュール（1間＝約1.82m。畳の長辺や押し入れの幅の基準）</li>
            <li><strong>町 / 里：</strong> 慣用句「一歩一里」「一刀両断」、昔の街道の距離表示</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- ========================================== -->
<!-- 7. 重さの解説モーダル -->
<!-- ========================================== -->
<div id="weight-modal" class="modal" hidden>
  <div class="modal-content">
    <div class="modal-header">
      <div class="modal-title-group">
        <h3>⚖️ 重さの単位と使い分けガイド</h3>
        <button type="button" class="back-btn" onclick="switchModal('weight-modal', 'explanation-menu-modal')">
          ‹ メニューへ戻る
        </button>
      </div>
      <button type="button" class="close-btn" onclick="closeModal('weight-modal')">&times;</button>
    </div>
    <div class="modal-body">
      <div class="card">
        <h4>1. 国際単位系（SI） / メートル法</h4>
        <div class="formula-box">
          1 t = 1,000 kg | 1 kg = 1,000 g | 1 g = 1,000 mg
        </div>
        <p>質量（重さ）の世界的基準単位です。水1リットルの重さがちょうど「1kg」となります。</p>
        <div class="example-box" style="background:#f8fafc; padding:8px 12px; border-left:3px solid #10b981; margin-top:8px; font-size:13px;">
          <strong>💡 具体的な使用例：</strong>
          <ul style="margin:4px 0 0 18px; padding:0;">
            <li><strong>t（トン）：</strong> 自動車・大型トラックの車両重量、船の排水量、大型貨物</li>
            <li><strong>kg（キログラム）：</strong> 人の体重、スーパーで買う米や肉・野菜の重量</li>
            <li><strong>g（グラム）：</strong> 料理レシピの調味料（塩・砂糖）、郵便物の定形外料金区分</li>
            <li><strong>mg（ミリグラム）：</strong> 薬の有効成分量（「ビタミンC 1000mg配合」など）</li>
          </ul>
        </div>
      </div>

      <div class="card" style="margin-top: 12px;">
        <h4>2. ヤード・ポンド法（アメリカ・スポーツ・航空）</h4>
        <div class="formula-box">
          1 lb（ポンド） ≒ 453.6 g | 1 oz（オンス） ≒ 28.35 g<br>
          1 st（ストーン） ≒ 6.35 kg | 1 gr（グレーン） ≒ 0.065 g
        </div>
        <p>英米圏の日常生活や特定のアウトドア・スポーツ用品で広く利用されています。</p>
        <div class="example-box" style="background:#f8fafc; padding:8px 12px; border-left:3px solid #10b981; margin-top:8px; font-size:13px;">
          <strong>💡 具体的な使用例：</strong>
          <ul style="margin:4px 0 0 18px; padding:0;">
            <li><strong>lb（ポンド）：</strong> ボウリングの球（12ポンド等）、プロレス・ボクシングの階級</li>
            <li><strong>oz（オンス）：</strong> ステーキの肉の大きさ（8oz ≒ 約225g）、ボクシンググローブ</li>
            <li><strong>st（ストーン）：</strong> イギリスでの日常的な体重測定（10ストーン等）</li>
            <li><strong>gr（グレーン）：</strong> 薬学の古風な単位、弾丸（銃弾）の重量表示</li>
          </ul>
        </div>
      </div>

      <div class="card" style="margin-top: 12px;">
        <h4>3. 尺貫法 ＆ その他の特殊単位</h4>
        <div class="formula-box">
          1 貫 = 3.75 kg | 1 斤 = 600 g | 1 匁 = 3.75 g<br>
          1 ct（カラット） = 0.2 g
        </div>
        <p>日本の伝統的な取引や、ジュエリー・宝石業界で使用される専門単位です。</p>
        <div class="example-box" style="background:#f8fafc; padding:8px 12px; border-left:3px solid #10b981; margin-top:8px; font-size:13px;">
          <strong>💡 具体的な使用例：</strong>
          <ul style="margin:4px 0 0 18px; padding:0;">
            <li><strong>斤（きん）：</strong> 食パンの分け方（標準規格は1斤＝340g以上ですが、元々は600gが1斤）</li>
            <li><strong>匁（もんめ）：</strong> 真珠（パール）の国際取引単位（Momme）、5円玉の重さ（ちょうど1匁＝3.75g）</li>
            <li><strong>貫（かん）：</strong> 昔の通貨単位や横綱の体重表現（例：「四十五貫」＝約168.75kg）</li>
            <li><strong>ct（カラット）：</strong> ダイヤモンドなどの宝石の質量（1ct ＝ 0.2g）</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- ========================================== -->
<!-- 8. 広さの解説モーダル -->
<!-- ========================================== -->
<div id="size-modal" class="modal" hidden>
  <div class="modal-content">
    <div class="modal-header">
      <div class="modal-title-group">
        <h3>🏡 広さ（面積）の単位と使い分けガイド</h3>
        <button type="button" class="back-btn" onclick="switchModal('size-modal', 'explanation-menu-modal')">
          ‹ メニューへ戻る
        </button>
      </div>
      <button type="button" class="close-btn" onclick="closeModal('size-modal')">&times;</button>
    </div>
    <div class="modal-body">
      <div class="card">
        <h4>1. メートル法・公制単位</h4>
        <div class="formula-box">
          1 ㎢ = 100 ha | 1 ha = 100 a | 1 a = 100 ㎡ | 1 ㎡ = 10,000 ㎠
        </div>
        <p>国際的に使用される面積の標準単位です。1㎡は一辺が1メートルの正方形の広さを表します。</p>
        <div class="example-box" style="background:#f8fafc; padding:8px 12px; border-left:3px solid #10b981; margin-top:8px; font-size:13px;">
          <strong>💡 具体的な使用例：</strong>
          <ul style="margin:4px 0 0 18px; padding:0;">
            <li><strong>㎢（平方キロメートル）：</strong> 市区町村・都道府県や国の面積、湖の大きさ</li>
            <li><strong>ha（ヘクタール）：</strong> ゴルフ場の敷地面積、大きめの公園、大型商業施設の敷地</li>
            <li><strong>a（アール）：</strong> 農家が管理する畑や田んぼの区画単位</li>
            <li><strong>㎡（平方メートル/平米）：</strong> 賃貸マンションの専有面積、部屋・土地の広さ表記</li>
            <li><strong>㎠（平方センチメートル）：</strong> 折り紙のサイズ、ノートやスマホ画面の面積</li>
          </ul>
        </div>
      </div>

      <div class="card" style="margin-top: 12px;">
        <h4>2. ヤード・ポンド法（アメリカ・英米圏）</h4>
        <div class="formula-box">
          1 acre（エーカー） ≒ 4,047 ㎡ | 1 sq yd ≒ 0.836 ㎡<br>
          1 sq ft ≒ 0.093 ㎡ | 1 sq in ≒ 6.45 ㎠
        </div>
        <p>アメリカやイギリスの不動産・土地・スポーツ施設等で頻繁に使われます。</p>
        <div class="example-box" style="background:#f8fafc; padding:8px 12px; border-left:3px solid #10b981; margin-top:8px; font-size:13px;">
          <strong>💡 具体的な使用例：</strong>
          <ul style="margin:4px 0 0 18px; padding:0;">
            <li><strong>acre（エーカー）：</strong> アメリカの農場・牧場の広さ（1エーカー≒サッカー場1面分強）</li>
            <li><strong>sq ft（平方フィート）：</strong> 海外不動産の部屋の広さ表記（例：1,000 sq ft ≒ 約93㎡・約28坪）</li>
            <li><strong>sq yd（平方ヤード）：</strong> アメフトやゴルフのグラウンド関連、絨毯（カーペット）の取引</li>
            <li><strong>sq in（平方インチ）：</strong> ディスプレイの画素密度（ppi）やピザの面積計算</li>
          </ul>
        </div>
      </div>

      <div class="card" style="margin-top: 12px;">
        <h4>3. 日本独自 ＆ 尺貫法</h4>
        <div class="formula-box">
          1 坪 ≒ 3.306 ㎡ | 1 畳（中京間） = 1.62 ㎡<br>
          1 町 ≒ 9,917 ㎡ | 1 反 ≒ 991.7 ㎡ | 1 畝 ≒ 99.17 ㎡
        </div>
        <p>日本の建築・不動産・農地取引で現在も深く根付いている伝統的な単位です。</p>
        <div class="example-box" style="background:#f8fafc; padding:8px 12px; border-left:3px solid #10b981; margin-top:8px; font-size:13px;">
          <strong>💡 具体的な使用例：</strong>
          <ul style="margin:4px 0 0 18px; padding:0;">
            <li><strong>坪（つぼ）：</strong> 戸建て住宅の敷地面積・建築面積（「30坪の家」など）、建売住宅の坪単価</li>
            <li><strong>畳（じょう）：</strong> 部屋の広さ（「6畳間」「LDK 15畳」など、不動産広告では1畳＝1.62㎡以上で計算）</li>
            <li><strong>反（たん）・畝（せ）：</strong> 農業における田畑の単位（「1反の田んぼ」≒約1,000㎡＝約300坪）</li>
            <li><strong>町（ちょう）：</strong> 山林や広大な農地の面積単位（「1町歩」≒約1ヘクタール）</li>
          </ul>
        </div>
      </div>

      <div class="card" style="margin-top: 12px;">
        <h4>4. 日常でよく使われる広さの例え（換算目安）</h4>
        <div class="formula-box">
          東京ドーム ≒ 4.77 ha（46,755 ㎡ / 約14,143坪）<br>
          サッカー場 ≒ 0.71 ha（7,140 ㎡）| テニスコート ≒ 260 ㎡
        </div>
        <p>大きな敷地や公園、施設などの広さをイメージしやすくするための定番の表現です。</p>
        <div class="example-box" style="background:#f8fafc; padding:8px 12px; border-left:3px solid #10b981; margin-top:8px; font-size:13px;">
          <strong>💡 覚えておくと便利な目安：</strong>
          <ul style="margin:4px 0 0 18px; padding:0;">
            <li><strong>東京ドーム1個分：</strong> 約 4.7 ヘクタール（建築面積は約 3.7 ヘクタール）</li>
            <li><strong>サッカー場（国際規格）：</strong> 約 7,140 ㎡（東京ドームの約1/6の広さ）</li>
            <li><strong>テニスコート（一面）：</strong> 約 260 ㎡（約78.8坪・約160畳分）</li>
            <li><strong>25mプール（コース含む）：</strong> 約 325 ㎡（幅13mの場合・約98坪）</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- ========================================== -->
<!-- 9. 容量の解説モーダル -->
<!-- ========================================== -->
<div id="capacity-modal" class="modal" hidden>
  <div class="modal-content">
    <div class="modal-header">
      <div class="modal-title-group">
        <h3>🫗 容量（体積・液量）の単位と使い分けガイド</h3>
        <button type="button" class="back-btn" onclick="switchModal('capacity-modal', 'explanation-menu-modal')">
          ‹ メニューへ戻る
        </button>
      </div>
      <button type="button" class="close-btn" onclick="closeModal('capacity-modal')">&times;</button>
    </div>
    <div class="modal-body">
      <div class="card">
        <h4>1. メートル法（容積・液体）</h4>
        <div class="formula-box">
          1 ㎥ = 1,000 L | 1 kL = 1,000 L | 1 L = 10 dL = 1,000 mL<br>
          ※ 1 mL = 1 cm³ = 1 cc（すべて同じ体積）
        </div>
        <p>液体や気体の量、空間の容積を表す世界共通の単位です。1Lは10cm×10cm×10cmの立方体の容積です。</p>
        <div class="example-box" style="background:#f8fafc; padding:8px 12px; border-left:3px solid #10b981; margin-top:8px; font-size:13px;">
          <strong>💡 具体的な使用例：</strong>
          <ul style="margin:4px 0 0 18px; padding:0;">
            <li><strong>㎥（立方メートル）：</strong> 水道使用量のメーター表示、部屋の換気量・土砂の搬出量</li>
            <li><strong>L（リットル）：</strong> 牛乳パック（1L）、ペットボトル、車のガソリンタンク容量、冷蔵庫の容量</li>
            <li><strong>dL（デシリットル）：</strong> 小学校の算数の授業、医療における血液検査値（「100mLあたり」の意味で表記）</li>
            <li><strong>mL / cm³：</strong> 缶ジュース（350mL）、エンジンの排気量（「50cc」「1,500cc」は1,500cm³のこと）</li>
          </ul>
        </div>
      </div>

      <div class="card" style="margin-top: 12px;">
        <h4>2. ヤード・ポンド法（米国・液量単位）</h4>
        <div class="formula-box">
          1 gal（ガロン） ≒ 3.785 L | 1 qt（クォート） ≒ 0.946 L<br>
          1 pt（パイント） ≒ 0.473 L | 1 fl oz（液量オンス） ≒ 29.57 mL
        </div>
        <p>アメリカで使われる液体の単位です。イギリスのガロン（英ガロン≒4.546L）とは量が異なるため注意が必要です。</p>
        <div class="example-box" style="background:#f8fafc; padding:8px 12px; border-left:3px solid #10b981; margin-top:8px; font-size:13px;">
          <strong>💡 具体的な使用例：</strong>
          <ul style="margin:4px 0 0 18px; padding:0;">
            <li><strong>gal（ガロン）：</strong> アメリカのガソリンスタンド（$/ガロン表記）、コストコなどで売られている牛乳タンク</li>
            <li><strong>pt（パイント）：</strong> パブや居酒屋でのクラフトビール（「1パイント」≒約473mL、英パイントは約568mL）</li>
            <li><strong>fl oz（液量オンス）：</strong> スタバなど海外発カフェのカップサイズ（Short=8oz, Tall=12oz, Grande=16oz等）、香水</li>
            <li><strong>qt（クォート）：</strong> エンジンオイルの缶、海外のアイスクリームの容器サイズ</li>
          </ul>
        </div>
      </div>

      <div class="card" style="margin-top: 12px;">
        <h4>3. 尺貫法（お酒・お米・神事）</h4>
        <div class="formula-box">
          1 石 = 10 斗 = 100 升 = 1,000 合 ≒ 180.39 L<br>
          1 合 ≒ 180.39 mL（お米1合は質量約150g）
        </div>
        <p>日本酒やお米の計算、伝統行事や歴史的表記で現在も生きている日本の伝統単位です。</p>
        <div class="example-box" style="background:#f8fafc; padding:8px 12px; border-left:3px solid #10b981; margin-top:8px; font-size:13px;">
          <strong>💡 具体的な使用例：</strong>
          <ul style="margin:4px 0 0 18px; padding:0;">
            <li><strong>合（ごう）：</strong> 炊飯器で炊くお米の量（「お米2合」）、日本酒の注文（「熱燗一合」）</li>
            <li><strong>升（しょう）：</strong> 日本酒の一升瓶（1.8L）、お祝いの「一升餅（いっしょうもち）」</li>
            <li><strong>斗（と）：</strong> 灯油缶（ポリタンク）の別名「一斗缶（いっとかん＝約18L）」、醤油や味噌の大容量取引</li>
            <li><strong>石（こく）：</strong> 歴史上の加賀百万石などの「石高（こくだか）」、酒造メーカーの年間製造能力（「酒蔵の石数」）</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</div>
  `;
});