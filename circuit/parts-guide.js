/*
パーツ解説モーダル内SVG描画
*/

const PARTS_GUIDE_HTML = `
<div class="modal-content parts-modal-content">
    <div class="modal-header">
      <h2>パーツ解説と参考回路</h2>
      <button type="button" class="modal-close" id="modal-close-btn">&times;</button>
    </div>
    
    <div class="modal-body parts-modal-body">
      <!-- 左側：縦並びボタンメニュー -->
      <nav class="parts-menu">
        <button type="button" class="parts-menu-btn active" data-target="panel-overview">パーツの説明</button>
        <button type="button" class="parts-menu-btn" data-target="panel-DCAC">直列と並列</button>
        <button type="button" class="parts-menu-btn" data-target="panel-resistor">抵抗器の役割</button>
        <button type="button" class="parts-menu-btn" data-target="panel-led">LEDの点灯回路</button>
        <button type="button" class="parts-menu-btn" data-target="panel-switch">スイッチの利用</button>
        <button type="button" class="parts-menu-btn" data-target="panel-motor">モーターの回転回路</button>
        <button type="button" class="parts-menu-btn" data-target="panel-rgb">フルカラーLEDの活用</button>
        <button type="button" class="parts-menu-btn" data-target="panel-cds">CdSセルの活用</button>
        <button type="button" class="parts-menu-btn" data-target="panel-transistor">トランジスタの活用</button>
        <button type="button" class="parts-menu-btn" data-target="panel-board">ブレッドボードの使い方</button>
      </nav>

      <!-- 右側：詳細・参考回路表示エリア -->
      <div class="parts-detail-container">
        
        <!-- 1. パーツの説明 -->
<div id="panel-overview" class="parts-panel active">
  <h3>パーツの説明</h3>
  <h4>※ パーツを選択中にCtrl + Cでコピペができます</h4>
  <ul class="parts-info-list">
    <li style="display: inline-flex; align-items: center; gap: 5px; margin-bottom: 8px;">
    <span class="palette-icon" style="background: #ffffff; color: #000000; border: 1.5px solid #000000; font-size: 11px; font-weight: bold; display: flex; align-items: center; justify-content: center; width: 45px; height: 24px; border-radius: 4px; flex-shrink: 0;">
      回路1
    </span> 
    <strong>ラベル:</strong> 回路のナンバーを振るラベルです。
  </li>
    <li><strong>🔋 乾電池:</strong> 電気を供給する電源です。通常、約1.5Vの電圧です。</li>
    <li>
      <strong>
        <svg viewBox="0 0 20 16" style="height: 1.1em; width: auto; vertical-align: -0.15em; margin-right: 2px; display: inline-block;">
          <line x1="0" y1="8" x2="20" y2="8" stroke="#9ca3af" stroke-width="1.5" />
          <rect x="4" y="4" width="12" height="8" rx="2" fill="#fef08a" stroke="#ca8a04" stroke-width="1" />
          <line x1="7" y1="4" x2="7" y2="12" stroke="#ef4444" stroke-width="1" />
          <line x1="9" y1="4" x2="9" y2="12" stroke="#3b82f6" stroke-width="1" />
          <line x1="11" y1="4" x2="11" y2="12" stroke="#10b981" stroke-width="1" />
          <line x1="13" y1="4" x2="13" y2="12" stroke="#ca8a04" stroke-width="1" />
        </svg>抵抗器:
      </strong> 電流の流れを制限し、他のパーツを保護します。
    </li>
    <li><strong>🔘 スイッチ:</strong> 回路を開閉して、電流のON/OFFを切り替えます。</li>
    <li><strong>💡 LED:</strong> 電流が流れると点滅・発光するダイオードです。</li>
    <li><strong>⚙️ モーター:</strong> 電気エネルギーを回転運動に変換します。</li>
    <li><strong>🌈 フルカラーLED:</strong> 赤・緑・青の光を組み合わせて多彩な色を出せます。</li>
    <li><strong>☀️ CdSセル:</strong> 周囲の明るさに応じて抵抗値が変わる光センサーです。</li>
    <li>
      <strong>
        <svg viewBox="0 0 18 18" style="height: 1.1em; width: auto; vertical-align: -0.15em; margin-right: 2px; display: inline-block;">
          <line x1="5" y1="9" x2="5" y2="17" stroke="#9ca3af" stroke-width="1.2" />
          <line x1="9" y1="9" x2="9" y2="17" stroke="#9ca3af" stroke-width="1.2" />
          <line x1="13" y1="9" x2="13" y2="17" stroke="#9ca3af" stroke-width="1.2" />
          <path d="M 3 9 C 3 2, 15 2, 15 9 Z" fill="#374151" stroke="#111827" stroke-width="1" />
        </svg>トランジスタ:
      </strong> 弱電流で大電流を制御（スイッチング・増幅）します。
    </li>
  </ul>
</div>

<!-- 2. 直列と並列 -->
<div id="panel-DCAC" class="parts-panel hidden">
  <h3>直列と並列</h3>

 <!-- 1. 乾電池の直列と並列 -->
<section style="margin-bottom: 32px;">
  <h4 style="margin-bottom: 12px; color: #1e293b;">1. 乾電池の直列接続と並列接続</h4>
  <svg viewBox="0 0 560 220" class="parts-img" xmlns="http://www.w3.org/2000/svg">
    <style>
      .label-title { font-size: 12px; font-weight: bold; fill: #0f172a; text-anchor: middle; }
      .wire { stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; fill: none; }
      .wire-pos { stroke: #ef4444; }
      .wire-neg { stroke: #3b82f6; }
      .wire-series { stroke: #475569; stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; fill: none; }
      .zoom-btn { cursor: pointer; transition: opacity 0.2s; }
      .zoom-btn:hover { opacity: 0.8; }
    </style>

    <!-- 外枠背景 -->
    <rect x="10" y="8" width="540" height="204" rx="10" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.5"/>

    <!-- 中央区切り線 -->
    <line x1="280" y1="20" x2="280" y2="196" stroke="#cbd5e1" stroke-dasharray="4"/>

    <!-- 🔍️ 拡大ボタン -->
    <g class="zoom-btn" transform="translate(515, 18)" title="拡大表示">
    <circle cx="12" cy="12" r="13" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
    <text x="12" y="16" font-size="11" text-anchor="middle">🔍️</text>
  </g>

    <!-- ============ 左側: 直列接続 ============ -->
    <text x="145" y="28" class="label-title">🔋 乾電池の直列接続</text>
    
    <!-- 電池1 (左) -->
    <g transform="translate(60, 75)">
      <rect x="0" y="8" width="4" height="10" rx="1" fill="#94a3b8"/>
      <rect x="4" y="0" width="46" height="26" rx="3" fill="#334155" stroke="#1e293b" stroke-width="1.5"/>
      <text x="14" y="17" fill="#f8fafc" font-size="11" font-weight="bold" text-anchor="middle">+</text>
      <text x="40" y="17" fill="#94a3b8" font-size="11" font-weight="bold" text-anchor="middle">-</text>
      <text x="27" y="38" font-size="9" fill="#64748b" text-anchor="middle">1.5V</text>
    </g>

    <!-- 電池2 (右) -->
    <g transform="translate(150, 75)">
      <rect x="0" y="8" width="4" height="10" rx="1" fill="#94a3b8"/>
      <rect x="4" y="0" width="46" height="26" rx="3" fill="#334155" stroke="#1e293b" stroke-width="1.5"/>
      <text x="14" y="17" fill="#f8fafc" font-size="11" font-weight="bold" text-anchor="middle">+</text>
      <text x="40" y="17" fill="#94a3b8" font-size="11" font-weight="bold" text-anchor="middle">-</text>
      <text x="27" y="38" font-size="9" fill="#64748b" text-anchor="middle">1.5V</text>
    </g>

    <!-- 直列配線 -->
    <path d="M 35 88 L 60 88" class="wire wire-pos"/>
    <path d="M 110 88 L 150 88" class="wire-series"/>
    <path d="M 200 88 L 245 88" class="wire wire-neg"/>

    <!-- 端子ラベル -->
    <text x="35" y="73" font-size="9" font-weight="bold" fill="#ef4444" text-anchor="middle">(+)</text>
    <text x="245" y="73" font-size="9" font-weight="bold" fill="#3b82f6" text-anchor="middle">(-)</text>

    <!-- 仕様バナー -->
    <rect x="35" y="165" width="220" height="30" rx="4" fill="#ffffff" stroke="#cbd5e1"/>
    <text x="145" y="179" font-size="10" font-weight="bold" fill="#dc2626" text-anchor="middle">電圧 3.0V (2倍) / 容量は1本分</text>
    <text x="145" y="190" font-size="8.5" fill="#64748b" text-anchor="middle">（＋極と−極を順番につなぐ）</text>

    <!-- ============ 右側: 並列接続 ============ -->
    <text x="415" y="28" class="label-title">🔋 乾電池の並列接続</text>
    
    <!-- 電池1 (上) -->
    <g transform="translate(370, 42)">
      <rect x="0" y="8" width="4" height="10" rx="1" fill="#94a3b8"/>
      <rect x="4" y="0" width="46" height="26" rx="3" fill="#334155" stroke="#1e293b" stroke-width="1.5"/>
      <text x="14" y="17" fill="#f8fafc" font-size="11" font-weight="bold" text-anchor="middle">+</text>
      <text x="40" y="17" fill="#94a3b8" font-size="11" font-weight="bold" text-anchor="middle">-</text>
    </g>

    <!-- 電池2 (下) -->
    <g transform="translate(370, 107)">
      <rect x="0" y="8" width="4" height="10" rx="1" fill="#94a3b8"/>
      <rect x="4" y="0" width="46" height="26" rx="3" fill="#334155" stroke="#1e293b" stroke-width="1.5"/>
      <text x="14" y="17" fill="#f8fafc" font-size="11" font-weight="bold" text-anchor="middle">+</text>
      <text x="40" y="17" fill="#94a3b8" font-size="11" font-weight="bold" text-anchor="middle">-</text>
    </g>

    <!-- 並列配線 -->
    <path d="M 305 88 L 340 88" class="wire wire-pos"/>
    <path d="M 340 55 L 340 120" class="wire wire-pos"/>
    <path d="M 340 55 L 370 55" class="wire wire-pos"/>
    <path d="M 340 120 L 370 120" class="wire wire-pos"/>
    
    <path d="M 420 55 L 450 55" class="wire wire-neg"/>
    <path d="M 420 120 L 450 120" class="wire wire-neg"/>
    <path d="M 450 55 L 450 120" class="wire wire-neg"/>
    <path d="M 450 88 L 515 88" class="wire wire-neg"/>

    <!-- 電圧ラベル (中央) -->
    <text x="395" y="93" font-size="8.5" fill="#64748b" text-anchor="middle">各 1.5V</text>

    <!-- 端子ラベル -->
    <text x="305" y="73" font-size="9" font-weight="bold" fill="#ef4444" text-anchor="middle">(+)</text>
    <text x="515" y="73" font-size="9" font-weight="bold" fill="#3b82f6" text-anchor="middle">(-)</text>

    <!-- 仕様バナー -->
    <rect x="305" y="165" width="220" height="30" rx="4" fill="#ffffff" stroke="#cbd5e1"/>
    <text x="415" y="179" font-size="10" font-weight="bold" fill="#2563eb" text-anchor="middle">電圧 1.5V (不変) / 容量2倍 (長持ち)</text>
    <text x="415" y="190" font-size="8.5" fill="#64748b" text-anchor="middle">（＋極どうし・−極どうしをまとめる）</text>
  </svg>

  <ul style="margin-top: 10px; font-size: 13px; line-height: 1.6; color: #334155;">
    <li><strong>直列接続:</strong> ＋極と−極を順番につなぎ、左から右へ1本道で接続します。電圧が加算されてパワーが上がります。</li>
    <li><strong>並列接続:</strong> 電池を上下に並べ、＋極どうし・−極どうしを分岐回路でまとめる接続です。電圧は変わりませんが長持ちします。</li>
  </ul>
</section>

  <!-- 2. 抵抗器の直列と並列 -->
  <section style="margin-bottom: 32px;">
    <h4 style="margin-bottom: 12px; color: #1e293b;">2. 抵抗器の直列接続と並列接続</h4>
    <svg viewBox="0 0 560 220" class="parts-img" xmlns="http://www.w3.org/2000/svg">
      <style>
        .label-title { font-size: 12px; font-weight: bold; fill: #0f172a; text-anchor: middle; }
        .wire { stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; fill: none; }
        .wire-pos { stroke: #ef4444; }
        .wire-neg { stroke: #3b82f6; }
        .wire-main { stroke: #475569; stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; fill: none; }
        .zoom-btn { cursor: pointer; transition: opacity 0.2s; }
        .zoom-btn:hover { opacity: 0.8; }
      </style>

      <rect x="10" y="8" width="540" height="204" rx="10" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.5"/>
      <line x1="280" y1="20" x2="280" y2="196" stroke="#cbd5e1" stroke-dasharray="4"/>

      <!-- 🔍️ 拡大ボタン -->
      <g class="zoom-btn" transform="translate(515, 18)" title="拡大表示">
    <circle cx="12" cy="12" r="13" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
    <text x="12" y="16" font-size="11" text-anchor="middle">🔍️</text>
  </g>

      <!-- ============ 左側: 直列接続 ============ -->
      <text x="145" y="28" class="label-title">⚡ 抵抗器の直列接続</text>

      <!-- 抵抗1 -->
      <g transform="translate(65, 80)">
        <line x1="-15" y1="8" x2="45" y2="8" stroke="#9ca3af" stroke-width="2"/>
        <rect x="0" y="1" width="30" height="14" rx="3" fill="#fef08a" stroke="#ca8a04" stroke-width="1"/>
        <line x1="6" y1="1" x2="6" y2="15" stroke="#ef4444" stroke-width="2"/>
        <line x1="12" y1="1" x2="12" y2="15" stroke="#3b82f6" stroke-width="2"/>
        <line x1="18" y1="1" x2="18" y2="15" stroke="#10b981" stroke-width="2"/>
        <text x="15" y="-6" font-size="10" font-weight="bold" fill="#0f172a" text-anchor="middle">R₁</text>
      </g>

      <!-- 抵抗2 -->
      <g transform="translate(165, 80)">
        <line x1="-15" y1="8" x2="45" y2="8" stroke="#9ca3af" stroke-width="2"/>
        <rect x="0" y="1" width="30" height="14" rx="3" fill="#fef08a" stroke="#ca8a04" stroke-width="1"/>
        <line x1="6" y1="1" x2="6" y2="15" stroke="#ef4444" stroke-width="2"/>
        <line x1="12" y1="1" x2="12" y2="15" stroke="#3b82f6" stroke-width="2"/>
        <line x1="18" y1="1" x2="18" y2="15" stroke="#10b981" stroke-width="2"/>
        <text x="15" y="-6" font-size="10" font-weight="bold" fill="#0f172a" text-anchor="middle">R₂</text>
      </g>

      <!-- 配線 -->
      <path d="M 35 88 L 50 88" class="wire wire-pos"/>
      <path d="M 110 88 L 150 88" class="wire-main"/>
      <path d="M 210 88 L 245 88" class="wire wire-neg"/>

      <!-- 電流方向矢印 -->
      <path d="M 125 120 L 135 120 L 130 116 Z" fill="#475569"/>
      <line x1="105" y1="120" x2="135" y2="120" stroke="#475569" stroke-width="1.5"/>
      <text x="120" y="135" font-size="9" fill="#475569" text-anchor="middle">共通の電流 I</text>

      <!-- 仕様バナー -->
      <rect x="35" y="165" width="220" height="30" rx="4" fill="#ffffff" stroke="#cbd5e1"/>
      <text x="145" y="179" font-size="10" font-weight="bold" fill="#0f172a" text-anchor="middle">合成抵抗: R = R₁ + R₂</text>
      <text x="145" y="190" font-size="8.5" fill="#64748b" text-anchor="middle">（全体の抵抗値は増加する）</text>

      <!-- ============ 右側: 並列接続 ============ -->
      <text x="415" y="28" class="label-title">⚡ 抵抗器の並列接続</text>

      <!-- 抵抗1 (上) -->
      <g transform="translate(390, 55)">
        <line x1="-15" y1="8" x2="45" y2="8" stroke="#9ca3af" stroke-width="2"/>
        <rect x="0" y="1" width="30" height="14" rx="3" fill="#fef08a" stroke="#ca8a04" stroke-width="1"/>
        <line x1="6" y1="1" x2="6" y2="15" stroke="#ef4444" stroke-width="2"/>
        <line x1="12" y1="1" x2="12" y2="15" stroke="#3b82f6" stroke-width="2"/>
        <line x1="18" y1="1" x2="18" y2="15" stroke="#10b981" stroke-width="2"/>
        <text x="15" y="-5" font-size="9.5" font-weight="bold" fill="#0f172a" text-anchor="middle">R₁</text>
      </g>

      <!-- 抵抗2 (下) -->
      <g transform="translate(390, 105)">
        <line x1="-15" y1="8" x2="45" y2="8" stroke="#9ca3af" stroke-width="2"/>
        <rect x="0" y="1" width="30" height="14" rx="3" fill="#fef08a" stroke="#ca8a04" stroke-width="1"/>
        <line x1="6" y1="1" x2="6" y2="15" stroke="#ef4444" stroke-width="2"/>
        <line x1="12" y1="1" x2="12" y2="15" stroke="#3b82f6" stroke-width="2"/>
        <line x1="18" y1="1" x2="18" y2="15" stroke="#10b981" stroke-width="2"/>
        <text x="15" y="-5" font-size="9.5" font-weight="bold" fill="#0f172a" text-anchor="middle">R₂</text>
      </g>

      <!-- 分岐・合流配線 -->
      <path d="M 305 88 L 345 88" class="wire wire-pos"/>
      <path d="M 345 63 L 345 113 L 375 113" class="wire wire-main"/>
      <path d="M 345 63 L 375 63" class="wire wire-main"/>
      <path d="M 435 63 L 465 63 L 465 113" class="wire wire-main"/>
      <path d="M 435 113 L 465 113" class="wire wire-main"/>
      <path d="M 465 88 L 515 88" class="wire wire-neg"/>

      <!-- 仕様バナー -->
      <rect x="305" y="165" width="220" height="30" rx="4" fill="#ffffff" stroke="#cbd5e1"/>
      <text x="415" y="179" font-size="10" font-weight="bold" fill="#0f172a" text-anchor="middle">合成抵抗: 1/R = 1/R₁ + 1/R₂</text>
      <text x="415" y="190" font-size="8.5" fill="#64748b" text-anchor="middle">（全体の抵抗値は減少する）</text>
    </svg>

    <ul style="margin-top: 10px; font-size: 13px; line-height: 1.6; color: #334155;">
      <li><strong>直列接続:</strong> 電流の通り道が1つになり、抵抗値が単純に足し合わされます。全体の電気のづらさ（抵抗）は大きくなります。</li>
      <li><strong>並列接続:</strong> 電流の分岐ルートが増えるため、電気の流れやすさが上がり、合成抵抗値はもとのどの抵抗器よりも小さくなります。</li>
    </ul>
  </section>

  <!-- 3. LEDの直列と並列 -->
  <section style="margin-bottom: 32px;">
    <h4 style="margin-bottom: 12px; color: #1e293b;">3. LEDの直列接続と並列接続</h4>
    <svg viewBox="0 0 560 220" class="parts-img" xmlns="http://www.w3.org/2000/svg">
      <style>
        .label-title { font-size: 12px; font-weight: bold; fill: #0f172a; text-anchor: middle; }
        .wire { stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; fill: none; }
        .wire-pos { stroke: #ef4444; }
        .wire-neg { stroke: #3b82f6; }
        .wire-main { stroke: #475569; stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; fill: none; }
        .zoom-btn { cursor: pointer; transition: opacity 0.2s; }
        .zoom-btn:hover { opacity: 0.8; }
      </style>

      <rect x="10" y="8" width="540" height="204" rx="10" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.5"/>
      <line x1="280" y1="20" x2="280" y2="196" stroke="#cbd5e1" stroke-dasharray="4"/>

      <!-- 🔍️ 拡大ボタン -->
      <g class="zoom-btn" transform="translate(515, 18)" title="拡大表示">
    <circle cx="12" cy="12" r="13" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
    <text x="12" y="16" font-size="11" text-anchor="middle">🔍️</text>
  </g>

      <!-- ============ 左側: LEDの直列接続 ============ -->
      <text x="145" y="28" class="label-title">💡 LEDの直列接続</text>

      <!-- 保護抵抗 -->
      <g transform="translate(55, 80)">
        <line x1="-15" y1="8" x2="45" y2="8" stroke="#9ca3af" stroke-width="2"/>
        <rect x="0" y="1" width="30" height="14" rx="3" fill="#fef08a" stroke="#ca8a04" stroke-width="1"/>
        <line x1="6" y1="1" x2="6" y2="15" stroke="#ef4444" stroke-width="2"/>
        <line x1="12" y1="1" x2="12" y2="15" stroke="#3b82f6" stroke-width="2"/>
        <line x1="18" y1="1" x2="18" y2="15" stroke="#10b981" stroke-width="2"/>
        <text x="15" y="-6" font-size="8.5" fill="#64748b" text-anchor="middle">保護抵抗</text>
      </g>

      <!-- LED 1 -->
      <g transform="translate(135, 88)">
        <line x1="-12" y1="0" x2="0" y2="0" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="24" y1="0" x2="36" y2="0" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="10" cy="0" r="14" fill="#fef08a" opacity="0.45"/>
        <path d="M 0 -9 L 10 -9 A 9 9 0 0 1 10 9 L 0 9 Z" fill="#ef4444"/>
        <rect x="-2" y="-10" width="3" height="20" rx="1" fill="#dc2626"/>
        <path d="M 14 -9 L 19 -14 M 19 -14 L 16 -14 M 19 -14 L 19 -11" stroke="#eab308" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="10" y="-16" font-size="9.5" font-weight="bold" fill="#0f172a" text-anchor="middle">LED 1</text>
      </g>

      <!-- LED 2 -->
      <g transform="translate(200, 88)">
        <line x1="-12" y1="0" x2="0" y2="0" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="24" y1="0" x2="36" y2="0" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="10" cy="0" r="14" fill="#fef08a" opacity="0.45"/>
        <path d="M 0 -9 L 10 -9 A 9 9 0 0 1 10 9 L 0 9 Z" fill="#ef4444"/>
        <rect x="-2" y="-10" width="3" height="20" rx="1" fill="#dc2626"/>
        <path d="M 14 -9 L 19 -14 M 19 -14 L 16 -14 M 19 -14 L 19 -11" stroke="#eab308" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="10" y="-16" font-size="9.5" font-weight="bold" fill="#0f172a" text-anchor="middle">LED 2</text>
      </g>

      <!-- 配線接続 (左: 直列) -->
      <path d="M 35 88 L 55 88" class="wire wire-pos"/>
      <path d="M 95 88 L 123 88" class="wire-main"/>
      <path d="M 171 88 L 188 88" class="wire-main"/>
      <path d="M 236 88 L 245 88" class="wire wire-neg"/>

      <text x="35" y="105" font-size="9" font-weight="bold" fill="#ef4444" text-anchor="middle">(+)</text>
      <text x="245" y="105" font-size="9" font-weight="bold" fill="#3b82f6" text-anchor="middle">(-)</text>

      <!-- 注釈バナー -->
      <rect x="35" y="165" width="220" height="30" rx="4" fill="#ffffff" stroke="#cbd5e1"/>
      <text x="145" y="179" font-size="10" font-weight="bold" fill="#0f172a" text-anchor="middle">全体の順電圧: V = V_F1 + V_F2</text>
      <text x="145" y="190" font-size="8.5" fill="#64748b" text-anchor="middle">（各LEDの順電圧の合計が必要）</text>

      <!-- ============ 右側: LEDの並列接続 ============ -->
      <text x="415" y="28" class="label-title">💡 LEDの並列接続</text>

      <!-- ブランチ 1 (上) -->
      <g transform="translate(355, 47)">
        <line x1="-15" y1="8" x2="45" y2="8" stroke="#9ca3af" stroke-width="2"/>
        <rect x="0" y="1" width="30" height="14" rx="3" fill="#fef08a" stroke="#ca8a04" stroke-width="1"/>
        <line x1="6" y1="1" x2="6" y2="15" stroke="#ef4444" stroke-width="2"/>
        <line x1="12" y1="1" x2="12" y2="15" stroke="#3b82f6" stroke-width="2"/>
        <line x1="18" y1="1" x2="18" y2="15" stroke="#10b981" stroke-width="2"/>
      </g>
      <g transform="translate(425, 55)">
        <line x1="-12" y1="0" x2="0" y2="0" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="24" y1="0" x2="36" y2="0" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="10" cy="0" r="14" fill="#fef08a" opacity="0.45"/>
        <path d="M 0 -9 L 10 -9 A 9 9 0 0 1 10 9 L 0 9 Z" fill="#ef4444"/>
        <rect x="-2" y="-10" width="3" height="20" rx="1" fill="#dc2626"/>
        <path d="M 14 -9 L 19 -14 M 19 -14 L 16 -14 M 19 -14 L 19 -11" stroke="#eab308" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      </g>

      <!-- ブランチ 2 (下) -->
      <g transform="translate(355, 107)">
        <line x1="-15" y1="8" x2="45" y2="8" stroke="#9ca3af" stroke-width="2"/>
        <rect x="0" y="1" width="30" height="14" rx="3" fill="#fef08a" stroke="#ca8a04" stroke-width="1"/>
        <line x1="6" y1="1" x2="6" y2="15" stroke="#ef4444" stroke-width="2"/>
        <line x1="12" y1="1" x2="12" y2="15" stroke="#3b82f6" stroke-width="2"/>
        <line x1="18" y1="1" x2="18" y2="15" stroke="#10b981" stroke-width="2"/>
      </g>
      <g transform="translate(425, 115)">
        <line x1="-12" y1="0" x2="0" y2="0" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="24" y1="0" x2="36" y2="0" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="10" cy="0" r="14" fill="#fef08a" opacity="0.45"/>
        <path d="M 0 -9 L 10 -9 A 9 9 0 0 1 10 9 L 0 9 Z" fill="#ef4444"/>
        <rect x="-2" y="-10" width="3" height="20" rx="1" fill="#dc2626"/>
        <path d="M 14 -9 L 19 -14 M 19 -14 L 16 -14 M 19 -14 L 19 -11" stroke="#eab308" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      </g>

      <!-- 配線接続 (右: 並列) -->
      <path d="M 305 88 L 340 88" class="wire wire-pos"/>
      <path d="M 340 55 L 340 115" class="wire wire-pos"/>
      <path d="M 340 55 L 355 55" class="wire wire-main"/>
      <path d="M 340 115 L 355 115" class="wire wire-main"/>
      <path d="M 395 55 L 413 55" class="wire-main"/>
      <path d="M 395 115 L 413 115" class="wire-main"/>
      <path d="M 461 55 L 475 55" class="wire-main"/>
      <path d="M 461 115 L 475 115" class="wire-main"/>
      <path d="M 475 55 L 475 115" class="wire wire-neg"/>
      <path d="M 475 88 L 515 88" class="wire wire-neg"/>

      <text x="305" y="105" font-size="9" font-weight="bold" fill="#ef4444" text-anchor="middle">(+)</text>
      <text x="515" y="105" font-size="9" font-weight="bold" fill="#3b82f6" text-anchor="middle">(-)</text>

      <!-- 注釈バナー -->
      <rect x="305" y="165" width="220" height="30" rx="4" fill="#ffffff" stroke="#cbd5e1"/>
      <text x="415" y="179" font-size="10" font-weight="bold" fill="#0f172a" text-anchor="middle">各枝の電圧: V = V_F (不変)</text>
      <text x="415" y="190" font-size="8.5" fill="#64748b" text-anchor="middle">（低い電圧で可 / 各枝に保護抵抗を配置）</text>
    </svg>

    <ul style="margin-top: 10px; font-size: 13px; line-height: 1.6; color: #334155;">
      <li><strong>直列接続:</strong> 全てのLEDに同じ電流が流れます。LEDごとの順電圧（VF）が足し合わされるため、高めの電源電圧（例えばLED2個なら約4V以上）が必要です。</li>
      <li><strong>並列接続:</strong> 各LEDの枝が独立しているため、乾電池2本（3V）などの低い電圧で複数のLEDを点灯できます。LEDの個体差による破損を防ぐため、1列ごとに抵抗器を接続します。</li>
    </ul>
  </section>
</div>
          

        <!-- 3. 抵抗器の役割 -->
<div id="panel-resistor" class="parts-panel hidden">
  <h3>抵抗器の役割</h3>
  
  <!-- 比較SVG回路図 -->
  <svg viewBox="0 0 560 210" class="parts-img" xmlns="http://www.w3.org/2000/svg">
      
    <style>
      .label-ng { font-size: 13px; font-weight: bold; fill: #dc2626; text-anchor: middle; }
      .label-ok { font-size: 13px; font-weight: bold; fill: #16a34a; text-anchor: middle; }
      .sub-text-ng { font-size: 11px; font-weight: bold; fill: #b91c1c; text-anchor: middle; }
      .sub-text-ok { font-size: 11px; font-weight: bold; fill: #15803d; text-anchor: middle; }
      .wire { stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; fill: none; }
      .wire-pos { stroke: #ef4444; }
      .wire-neg { stroke: #3b82f6; }
      .zoom-btn { cursor: pointer; transition: opacity 0.2s; }
      .zoom-btn:hover { opacity: 0.8; }
    </style>

    <!-- 【左側】抵抗器がない回路 (NG) -->
    <rect x="10" y="10" width="265" height="190" rx="10" fill="#fef2f2" stroke="#fca5a5" stroke-width="1.5"/>
      
    <text x="142" y="34" class="label-ng">⚠️ 抵抗器がない回路（危険）</text>

    <!-- 乾電池 (左) -->
    <g transform="translate(35, 75)">
      <rect x="0" y="0" width="30" height="50" rx="4" fill="#334155" stroke="#1e293b" stroke-width="1.5"/>
      <rect x="10" y="-5" width="10" height="5" rx="1" fill="#94a3b8"/>
      <text x="15" y="18" fill="#f8fafc" font-size="12" font-weight="bold" text-anchor="middle">+</text>
      <text x="15" y="42" fill="#94a3b8" font-size="12" font-weight="bold" text-anchor="middle">-</text>
      <text x="15" y="30" fill="#fbbf24" font-size="9" font-weight="bold" text-anchor="middle">1.5V</text>
    </g>

    <!-- LED (破損・煙) -->
    <g transform="translate(195, 75)">
      <line x1="8" y1="-15" x2="8" y2="10" stroke="#9ca3af" stroke-width="2"/>
      <line x1="20" y1="50" x2="20" y2="10" stroke="#9ca3af" stroke-width="2"/>
      <path d="M 2 20 A 12 12 0 0 1 26 20 L 26 32 L 2 32 Z" fill="#ef4444" opacity="0.8"/>
      <path d="M 2 32 L 26 32 L 22 36 L 6 36 Z" fill="#dc2626"/>
      <path d="M 4 12 L 10 22 L 16 14 L 22 25" stroke="#f59e0b" stroke-width="2" fill="none"/>
      <text x="13" y="-2" font-size="15" text-anchor="middle">💥</text>
    </g>

    <!-- 配線 (左) -->
    <path d="M 50 70 L 50 50 L 203 50 L 203 60" class="wire wire-pos"/>
    <path d="M 215 125 L 215 145 L 50 145 L 50 125" class="wire wire-neg"/>

    <!-- 注釈 (左) -->
    <rect x="25" y="160" width="235" height="26" rx="5" fill="#ffffff" stroke="#fca5a5"/>
    <text x="142" y="177" class="sub-text-ng">過電流でLEDが焼き切れ破損！</text>


    <!-- 【右側】抵抗器がある回路 (OK) -->
    <rect x="285" y="10" width="265" height="190" rx="10" fill="#f0fdf4" stroke="#86efac" stroke-width="1.5"/>
    <text x="417" y="34" class="label-ok">✅ 抵抗器がある回路（安全）</text>

    <!-- 乾電池 (右) -->
    <g transform="translate(310, 85)">
      <rect x="0" y="0" width="30" height="50" rx="4" fill="#334155" stroke="#1e293b" stroke-width="1.5"/>
      <rect x="10" y="-5" width="10" height="5" rx="1" fill="#94a3b8"/>
      <text x="15" y="18" fill="#f8fafc" font-size="12" font-weight="bold" text-anchor="middle">+</text>
      <text x="15" y="42" fill="#94a3b8" font-size="12" font-weight="bold" text-anchor="middle">-</text>
      <text x="15" y="30" fill="#fbbf24" font-size="9" font-weight="bold" text-anchor="middle">1.5V</text>
    </g>

    <!-- 抵抗器 -->
    <g transform="translate(385, 41)">
      <line x1="0" y1="9" x2="50" y2="9" stroke="#9ca3af" stroke-width="2"/>
      <rect x="10" y="2" width="30" height="14" rx="3" fill="#fef08a" stroke="#ca8a04" stroke-width="1"/>
      <line x1="16" y1="2" x2="16" y2="16" stroke="#ef4444" stroke-width="2"/>
      <line x1="21" y1="2" x2="21" y2="16" stroke="#3b82f6" stroke-width="2"/>
      <line x1="26" y1="2" x2="26" y2="16" stroke="#10b981" stroke-width="2"/>
      <line x1="32" y1="2" x2="32" y2="16" stroke="#ca8a04" stroke-width="2"/>
    </g>

    <!-- LED (点灯) -->
    <g transform="translate(470, 85)">
      <circle cx="14" cy="20" r="20" fill="#fef08a" opacity="0.4"/>
      <line x1="-2" y1="8" x2="-7" y2="3" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/>
      <line x1="30" y1="8" x2="35" y2="3" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/>
      <line x1="14" y1="-4" x2="14" y2="-10" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/>
      <line x1="8" y1="-10" x2="8" y2="10" stroke="#9ca3af" stroke-width="2"/>
      <line x1="20" y1="50" x2="20" y2="10" stroke="#9ca3af" stroke-width="2"/>
      <path d="M 2 20 A 12 12 0 0 1 26 20 L 26 32 L 2 32 Z" fill="#ef4444"/>
      <path d="M 2 32 L 26 32 L 22 36 L 6 36 Z" fill="#dc2626"/>
    </g>

    <!-- 配線 (右) -->
    <path d="M 325 80 L 325 50 L 385 50" class="wire wire-pos"/>
    <path d="M 435 50 L 478 50 L 478 75" class="wire wire-pos"/>
    <path d="M 490 135 L 490 155 L 325 155 L 325 135" class="wire wire-neg"/>

    <!-- 注釈 (右) -->
    <rect x="300" y="160" width="235" height="26" rx="5" fill="#ffffff" stroke="#86efac"/>
    <text x="417" y="177" class="sub-text-ok">適正電流に制限され安全に点灯！</text>

    <!-- ★ 拡大ボタン -->
    <g class="zoom-btn" transform="translate(515, 18)" title="拡大表示">
      <circle cx="12" cy="12" r="13" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
      <text x="12" y="16" font-size="11" text-anchor="middle">🔍️</text>
    </g>
  </svg>

  <!-- 解説文 -->
  <p class="parts-desc">
    LEDなどの精密な電子パーツに大きな電流が流れすぎるのを防ぐ<strong>「電流制限（保護）」</strong>の役割を果たします。<br>
    抵抗器を挟まない回路では、過電流によってLEDが瞬時に焼き切れたり発熱・破損する原因となります。
  </p>
</div>

        <!-- 4. LEDの点灯回路 -->
<div id="panel-led" class="parts-panel hidden">
  <h3>LEDの点灯回路</h3>
  
  <!-- LED点灯回路SVG -->
<svg viewBox="0 0 560 240" class="parts-img" xmlns="http://www.w3.org/2000/svg">
  <style>
    .label-title { font-size: 13px; font-weight: bold; fill: #1e293b; text-anchor: middle; }
    .label-anode { font-size: 10px; font-weight: bold; fill: #dc2626; text-anchor: end; }
    .label-cathode { font-size: 10px; font-weight: bold; fill: #2563eb; text-anchor: start; }
    .wire { stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; fill: none; }
    .wire-pos { stroke: #ef4444; }
    .wire-neg { stroke: #3b82f6; }
    .wire-series { stroke: #475569; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; fill: none; }
    .zoom-btn { cursor: pointer; transition: opacity 0.2s; }
    .zoom-btn:hover { opacity: 0.8; }
  </style>

  <!-- 背景パネル -->
  <rect x="10" y="10" width="540" height="220" rx="10" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.5"/>
  <text x="280" y="32" class="label-title">💡 乾電池 3.0V による基本LED点灯回路</text>

  <!-- 乾電池 3.0V (1.5V x 2本直列) -->
  <g transform="translate(45, 92)">
    <!-- 電池1 (左) -->
    <rect x="0" y="0" width="28" height="46" rx="3" fill="#334155" stroke="#1e293b" stroke-width="1.5"/>
    <rect x="9" y="-4" width="10" height="4" rx="1" fill="#94a3b8"/>
    <text x="14" y="16" fill="#f8fafc" font-size="10" font-weight="bold" text-anchor="middle">+</text>
    <text x="14" y="38" fill="#94a3b8" font-size="10" font-weight="bold" text-anchor="middle">-</text>

    <!-- 電池2 (右) -->
    <rect x="32" y="0" width="28" height="46" rx="3" fill="#334155" stroke="#1e293b" stroke-width="1.5"/>
    <rect x="41" y="-4" width="10" height="4" rx="1" fill="#94a3b8"/>
    <text x="46" y="16" fill="#f8fafc" font-size="10" font-weight="bold" text-anchor="middle">+</text>
    <text x="46" y="38" fill="#94a3b8" font-size="10" font-weight="bold" text-anchor="middle">-</text>

    <!-- 電池テキスト -->
    <text x="68" y="22" font-size="11" font-weight="bold" fill="#0f172a" text-anchor="start">乾電池 3.0V</text>
    <text x="68" y="36" font-size="9" fill="#64748b" text-anchor="start">(1.5V × 2本 直列)</text>
  </g>

  <!-- 保護抵抗器 -->
  <g transform="translate(230, 52)">
    <line x1="0" y1="8" x2="60" y2="8" stroke="#9ca3af" stroke-width="2"/>
    <rect x="12" y="1" width="36" height="14" rx="3" fill="#fef08a" stroke="#ca8a04" stroke-width="1"/>
    <line x1="18" y1="1" x2="18" y2="15" stroke="#ef4444" stroke-width="2"/>
    <line x1="24" y1="1" x2="24" y2="15" stroke="#3b82f6" stroke-width="2"/>
    <line x1="30" y1="1" x2="30" y2="15" stroke="#10b981" stroke-width="2"/>
    <line x1="38" y1="1" x2="38" y2="15" stroke="#ca8a04" stroke-width="2"/>
    <text x="30" y="30" font-size="11" font-weight="bold" fill="#0f172a" text-anchor="middle">保護抵抗器</text>
  </g>

  <!-- 電流の流れ -->
  <path d="M 185 56 L 195 60 L 185 64 Z" fill="#ef4444"/>
  <text x="135" y="74" font-size="10" font-weight="bold" fill="#ef4444">電流の流れ (+ → -)</text>

  <!-- LED (点灯状態) -->
  <g transform="translate(430, 78)">
    <circle cx="14" cy="20" r="22" fill="#fef08a" opacity="0.45"/>
    <line x1="-4" y1="6" x2="-10" y2="0" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/>
    <line x1="32" y1="6" x2="38" y2="0" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/>
    <line x1="14" y1="-6" x2="14" y2="-12" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/>

    <path d="M 2 20 A 12 12 0 0 1 26 20 L 26 32 L 2 32 Z" fill="#ef4444"/>
    <path d="M 2 32 L 26 32 L 22 36 L 6 36 Z" fill="#dc2626"/>

    <line x1="6" y1="36" x2="6" y2="80" stroke="#9ca3af" stroke-width="2.5"/>
    <line x1="22" y1="36" x2="22" y2="68" stroke="#9ca3af" stroke-width="2.5"/>

    <text x="-22" y="55" class="label-anode" text-anchor="end">アノード (+)</text>
    <text x="-22" y="67" font-size="8.5" fill="#ef4444" text-anchor="end">（長足）</text>

    <text x="48" y="55" class="label-cathode" text-anchor="start">カソード (-)</text>
    <text x="48" y="67" font-size="8.5" fill="#2563eb" text-anchor="start">（短足）</text>

    <text x="42" y="24" font-size="11" font-weight="bold" fill="#0f172a" text-anchor="start">LED</text>
  </g>

  <!-- 配線接続 -->
  <!-- プラス線（左乾電池プラス極 -> 抵抗器 -> 手前で下折返し -> LEDアノード下端） -->
  <path d="M 59 88 L 59 60 L 230 60" class="wire wire-pos"/>
  <path d="M 290 60 L 415 60 L 415 162 L 436 162 L 436 158" class="wire wire-pos"/>
  
  <!-- 直列接続線（左乾電池マイナス極 -> 右乾電池プラス極） -->
  <path d="M 59 138 L 59 148 L 75 148 L 75 80 L 91 80 L 91 88" class="wire-series"/>

  <!-- マイナス線（LEDカソード -> 右乾電池マイナス極） -->
  <path d="M 452 146 L 452 175 L 91 175 L 91 138" class="wire wire-neg"/>

  <!-- 下部注釈バナー -->
  <rect x="30" y="198" width="500" height="22" rx="4" fill="#ffffff" stroke="#cbd5e1"/>
  <text x="280" y="213" font-size="10.5" fill="#334155" text-anchor="middle">
    <tspan font-weight="bold" fill="#dc2626">プラス側</tspan>にアノード（長足）、<tspan font-weight="bold" fill="#2563eb">マイナス側</tspan>にカソード（短足）を接続
  </text>
  <!-- ★ 拡大ボタン -->
  <g class="zoom-btn" transform="translate(515, 18)" title="拡大表示">
    <circle cx="12" cy="12" r="13" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
    <text x="12" y="16" font-size="11" text-anchor="middle">🔍️</text>
  </g>
</svg>

  <!-- 解説文 -->
  <p class="parts-desc">
    <strong>【極性と接続】</strong><br>
    LEDには電気を流す方向（極性）が決まっています。足の長い方「アノード（+）」を電源のプラス側、足の短い方「カソード（-）」をマイナス側に接続します。逆向きに繋ぐと電流が流れず点灯しません。<br><br>
    
    <strong>【LEDに必要な電圧（順方向電圧 VF）】</strong><br>
    LEDを発光させるには、一定以上の電圧（<strong>順方向電圧 VF</strong>）が必要です。この電圧はLEDの発光色によって異なります。
    <ul>
      <li>赤・黄・緑色LED: 約 <strong>1.8V 〜 2.2V</strong></li>
      <li>青・白色・フルカラーLED: 約 <strong>3.0V 〜 3.2V</strong></li>
    </ul>
    乾電池3.0Vで赤色LED（VF ＝ 約2.0V）を点灯する場合、差し引いた「約1.0V」分が過剰な電圧となります。この残りの電圧を保護抵抗器に負担させることで、安全な適正電流（約10〜20mA）に抑えてLEDを保護しています。
</p>
</div>

        <!-- 5. スイッチの利用 -->
<div id="panel-switch" class="parts-panel hidden">
  <h3>スイッチの利用</h3>
  
  <!-- スイッチ回路SVG (クリックで開閉インタラクティブ対応) -->
<svg viewBox="0 0 560 240" class="parts-img" xmlns="http://www.w3.org/2000/svg">
  <style>
    .label-title { font-size: 13px; font-weight: bold; fill: #1e293b; text-anchor: middle; }
    .label-anode { font-size: 10px; font-weight: bold; fill: #dc2626; text-anchor: end; }
    .label-cathode { font-size: 10px; font-weight: bold; fill: #2563eb; text-anchor: start; }
    .wire { stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; fill: none; }
    .wire-pos { stroke: #ef4444; }
    .wire-neg { stroke: #3b82f6; }
    .wire-series { stroke: #475569; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; fill: none; }
    .clickable { cursor: pointer; }
    .clickable:hover .switch-bg { fill: #f1f5f9; stroke: #2563eb; }
    .smooth-transition { transition: all 0.25s ease-in-out; }
  </style>

  <script>
    <![CDATA[
    // ★ event（evt）を受け取ってクリックされた側のSVG要素を動的に取得する
    function toggleSwitch(evt) {
      const svg = evt ? evt.currentTarget.closest('svg') : document;
      
      const lever = svg.querySelector('#switch-lever');
      const switchText = svg.querySelector('#switch-text');
      const ledGlow = svg.querySelector('#led-glow');
      const ledRays = svg.querySelector('#led-rays');
      const ledBody = svg.querySelector('#led-body');
      const ledBase = svg.querySelector('#led-base');
      const currentFlow = svg.querySelector('#current-flow');
      const bannerText = svg.querySelector('#banner-text');

      if (!lever) return;
      const isOff = lever.getAttribute('y2') === '4';

      if (isOff) {
        // ON状態へ切り替え（LEDを赤色に点灯）
        lever.setAttribute('x2', '48');
        lever.setAttribute('y2', '18');
        lever.setAttribute('stroke', '#10b981');
        switchText.textContent = 'ON (通電)';
        switchText.setAttribute('fill', '#16a34a');
        
        // LED関連の表示変更
        ledBody.setAttribute('fill', '#ef4444'); // ドーム部：赤
        ledBase.setAttribute('fill', '#dc2626'); // 土台部：濃い赤
        ledGlow.style.opacity = '0.45';
        ledRays.style.opacity = '1';
        
        currentFlow.style.opacity = '1';
        bannerText.innerHTML = 'スイッチを閉じると<tspan font-weight="bold" fill="#16a34a">回路がつながり（ON）</tspan>電流が流れてLEDが点灯します';
      } else {
        // OFF状態へ切り替え（LEDをグレーに消灯）
        lever.setAttribute('x2', '42');
        lever.setAttribute('y2', '4');
        lever.setAttribute('stroke', '#ef4444');
        switchText.textContent = 'OFF (遮断)';
        switchText.setAttribute('fill', '#dc2626');
        
        // LED関連の表示変更
        ledBody.setAttribute('fill', '#94a3b8'); // ドーム部：グレー
        ledBase.setAttribute('fill', '#64748b'); // 土台部：濃いグレー
        ledGlow.style.opacity = '0';
        ledRays.style.opacity = '0';
        
        currentFlow.style.opacity = '0.2';
        bannerText.innerHTML = 'スイッチを開くと<tspan font-weight="bold" fill="#dc2626">回路が遮断され（OFF）</tspan>電流が止まります（クリックで操作）';
      }
    }
    ]]>
  <\/script>

  <!-- 背景パネル -->
  <rect x="10" y="8" width="540" height="224" rx="10" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.5"/>
  <text x="280" y="28" class="label-title">🔘 スイッチによる回路の制御（クリックでON/OFF切り替え）</text>

  <!-- 乾電池 3.0V (1.5V x 2本直列) -->
  <g transform="translate(45, 100)">
    <!-- 電池1 (左) -->
    <rect x="0" y="0" width="28" height="46" rx="3" fill="#334155" stroke="#1e293b" stroke-width="1.5"/>
    <rect x="9" y="-4" width="10" height="4" rx="1" fill="#94a3b8"/>
    <text x="14" y="16" fill="#f8fafc" font-size="10" font-weight="bold" text-anchor="middle">+</text>
    <text x="14" y="38" fill="#94a3b8" font-size="10" font-weight="bold" text-anchor="middle">-</text>

    <!-- 電池2 (右) -->
    <rect x="32" y="0" width="28" height="46" rx="3" fill="#334155" stroke="#1e293b" stroke-width="1.5"/>
    <rect x="41" y="-4" width="10" height="4" rx="1" fill="#94a3b8"/>
    <text x="46" y="16" fill="#f8fafc" font-size="10" font-weight="bold" text-anchor="middle">+</text>
    <text x="46" y="38" fill="#94a3b8" font-size="10" font-weight="bold" text-anchor="middle">-</text>

    <text x="68" y="22" font-size="11" font-weight="bold" fill="#0f172a" text-anchor="start">乾電池 3.0V</text>
    <text x="68" y="36" font-size="9" fill="#64748b" text-anchor="start">(1.5V × 2本 直列)</text>
  </g>

  <!-- 電流の流れ（初期状態はOFFのため薄表示） -->
  <g id="current-flow" class="smooth-transition" style="opacity: 0.2;">
    <path d="M 140 64 L 150 68 L 140 72 Z" fill="#ef4444"/>
    <text x="140" y="84" font-size="10" font-weight="bold" fill="#ef4444" text-anchor="middle">電流の流れ (+ → -)</text>
  </g>

  <!-- スイッチ (初期状態: OFF) -->
  <g id="switch-group" class="clickable" transform="translate(210, 50)" onclick="toggleSwitch(event)">
    <rect class="switch-bg smooth-transition" x="0" y="0" width="60" height="36" rx="5" fill="#ffffff" stroke="#94a3b8" stroke-width="1.5"/>
    <circle cx="12" cy="18" r="3.5" fill="#0f172a"/>
    <circle cx="48" cy="18" r="3.5" fill="#0f172a"/>
    <line id="switch-lever" class="smooth-transition" x1="12" y1="18" x2="42" y2="4" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/>
    <text x="30" y="-6" font-size="11" font-weight="bold" fill="#0f172a" text-anchor="middle">スイッチ 👆</text>
    <text id="switch-text" class="smooth-transition" x="30" y="30" font-size="9" font-weight="bold" fill="#dc2626" text-anchor="middle">OFF (遮断)</text>
  </g>

  <!-- 保護抵抗器 -->
  <g transform="translate(300, 60)">
    <line x1="0" y1="8" x2="60" y2="8" stroke="#9ca3af" stroke-width="2"/>
    <rect x="12" y="1" width="36" height="14" rx="3" fill="#fef08a" stroke="#ca8a04" stroke-width="1"/>
    <line x1="18" y1="1" x2="18" y2="15" stroke="#ef4444" stroke-width="2"/>
    <line x1="24" y1="1" x2="24" y2="15" stroke="#3b82f6" stroke-width="2"/>
    <line x1="30" y1="1" x2="30" y2="15" stroke="#10b981" stroke-width="2"/>
    <line x1="38" y1="1" x2="38" y2="15" stroke="#ca8a04" stroke-width="2"/>
    <text x="30" y="30" font-size="11" font-weight="bold" fill="#0f172a" text-anchor="middle">保護抵抗器</text>
  </g>

  <!-- LED -->
  <g transform="translate(430, 86)">
    <!-- 発光エフェクト (初期状態: 消灯) -->
    <circle id="led-glow" class="smooth-transition" cx="14" cy="20" r="22" fill="#fef08a" style="opacity: 0;"/>
    <g id="led-rays" class="smooth-transition" style="opacity: 0;">
      <line x1="-4" y1="6" x2="-10" y2="0" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/>
      <line x1="32" y1="6" x2="38" y2="0" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/>
      <line x1="14" y1="-6" x2="14" y2="-12" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/>
    </g>

    <!-- LED本体（初期状態: グレー / クラス smooth-transition 追加） -->
    <path id="led-body" class="smooth-transition" d="M 2 20 A 12 12 0 0 1 26 20 L 26 32 L 2 32 Z" fill="#94a3b8"/>
    <path id="led-base" class="smooth-transition" d="M 2 32 L 26 32 L 22 36 L 6 36 Z" fill="#64748b"/>

    <!-- 端子足（アノード＝長足、カソード＝短足） -->
    <line x1="6" y1="36" x2="6" y2="80" stroke="#9ca3af" stroke-width="2.5"/>
    <line x1="22" y1="36" x2="22" y2="68" stroke="#9ca3af" stroke-width="2.5"/>

    <!-- 極性表記（アノード / カソード） -->
    <text x="-25" y="52" class="label-anode">アノード (+)</text>
    <text x="-25" y="64" font-size="8.5" fill="#ef4444" text-anchor="end">（長足）</text>

    <text x="36" y="52" class="label-cathode">カソード (-)</text>
    <text x="36" y="64" font-size="8.5" fill="#2563eb" text-anchor="start">（短足）</text>

    <text x="42" y="20" font-size="11" font-weight="bold" fill="#0f172a" text-anchor="start">LED</text>
  </g>

  <!-- 配線接続 -->
  <path d="M 59 96 L 59 68 L 222 68" class="wire wire-pos"/>
  <path d="M 258 68 L 300 68" class="wire wire-pos"/>
  <path d="M 360 68 L 415 68 L 415 170 L 436 170 L 436 166" class="wire wire-pos"/>
  
  <!-- 電池直列線 -->
  <path d="M 59 146 L 59 154 L 75 154 L 75 96 L 91 96 L 91 104" class="wire-series"/>

  <!-- マイナス線 -->
  <path d="M 452 154 L 452 180 L 91 180 L 91 146" class="wire wire-neg"/>

  <!-- 下部注釈バナー -->
  <rect x="30" y="202" width="500" height="22" rx="4" fill="#ffffff" stroke="#cbd5e1"/>
  <text id="banner-text" x="280" y="217" font-size="10.5" fill="#334155" text-anchor="middle">
    スイッチを開くと<tspan font-weight="bold" fill="#dc2626">回路が遮断され（OFF）</tspan>電流が止まります（クリックで操作）
  </text>
  <!-- 拡大ボタン -->
  <g class="zoom-btn" transform="translate(515, 18)" title="拡大表示">
    <circle cx="12" cy="12" r="13" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
    <text x="12" y="16" font-size="11" text-anchor="middle">🔍️</text>
  </g>
</svg>


  <!-- 解説文 -->
  <p class="parts-desc">
    <strong>【スイッチの基本的な役割】</strong><br>
    回路の途中で物理的に線を繋いだり離したり（開閉）することで、電流のON/OFFをコントロールするパーツです。スイッチを開くと回路が遮断（OFF）され、閉じると電流が流れます（ON）。<br><br>
    
    <strong>【トグルスイッチと主な構造の種類】</strong><br>
    操作方法や状態の保持のしかたによって、以下のような種類があります。
    <ul>
      <li>
        <strong>トグルスイッチ:</strong> レバーを倒して操作するスイッチ。手で切り替えた状態（ONまたはOFF）が機械的にそのまま維持されます（オルタネイト動作）。電源スイッチなどによく使われます。
      </li>
      <li>
        <strong>プッシュ（押ボタン）スイッチ:</strong> ボタンを押している間だけ通電するモーメンタリ動作と、1回押すとON・もう1回押すとOFFが切り替わるオルタネイト動作のタイプがあります。
      </li>
      <li>
        <strong>スライドスイッチ:</strong> つまみを横にスライドさせて回路を切り替える省スペースなスイッチです。
      </li>
    </ul>
  </p>
</div>

        <!-- 6. モーターの回転回路 -->
          
<div id="panel-motor" class="parts-panel hidden">
  <h3>モーターの回転回路</h3>
<!-- 1. モーターの回転 -->
<section style="margin-bottom: 32px;">
  <h4 style="margin-bottom: 12px; color: #1e293b;">1.モーターの回転方向</h4>
  <!-- モーター回路SVG -->
<svg viewBox="0 0 560 240" class="parts-img" xmlns="http://www.w3.org/2000/svg">
  <style>
    .label-title { font-size: 13px; font-weight: bold; fill: #1e293b; text-anchor: middle; }
    .wire { stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; fill: none; }
    .wire-pos { stroke: #ef4444; }
    .wire-neg { stroke: #3b82f6; }
    .wire-series { stroke: #475569; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; fill: none; }
    .clickable { cursor: pointer; }
    .clickable:hover .motor-body { fill: #e2e8f0; stroke: #2563eb; }
    .smooth-transition { transition: all 0.3s ease-in-out; }
    .zoom-btn { cursor: pointer; transition: opacity 0.2s; }
    .zoom-btn:hover { opacity: 0.8; }

    /* モーター回転アニメーション（中心軸(0,0)で自転させる） */
    @keyframes spinCW {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    @keyframes spinCCW {
      from { transform: rotate(0deg); }
      to { transform: rotate(-360deg); }
    }
    .spin-cw {
      transform-origin: 0px 0px;
      animation: spinCW 0.8s linear infinite;
    }
    .spin-ccw {
      transform-origin: 0px 0px;
      animation: spinCCW 0.8s linear infinite;
    }
  </style>

  <script>
    <![CDATA[
    // ★ evt を受け取り、クリックされたSVG内の要素を動的に取得・更新する
    function toggleMotorPolarity(evt) {
      const svg = evt ? evt.currentTarget.closest('svg') : document;

      const propeller = svg.querySelector('#propeller');
      const rotLabel = svg.querySelector('#rot-label');
      const polTop = svg.querySelector('#pol-top');
      const polBottom = svg.querySelector('#pol-bottom');
      const bannerText = svg.querySelector('#banner-text');

      if (!propeller) return;

      // 現在反時計回り（spin-ccw）かどうか判定し、反転させる
      const isReverse = propeller.classList.contains('spin-ccw');
      const nextIsReverse = !isReverse;

      if (nextIsReverse) {
        // 端子逆接続 (モーター内部電流が逆になり反時計回り)
        propeller.setAttribute('class', 'spin-ccw');
        if (rotLabel) {
          rotLabel.textContent = '↺ 反時計回り (逆回転)';
          rotLabel.setAttribute('fill', '#2563eb');
        }
        if (polTop) {
          polTop.textContent = '-';
          polTop.setAttribute('fill', '#2563eb');
        }
        if (polBottom) {
          polBottom.textContent = '+';
          polBottom.setAttribute('fill', '#dc2626');
        }
        if (bannerText) {
          bannerText.innerHTML = '電池の＋極にー端子をつなぐと<tspan font-weight="bold" fill="#2563eb">モーター内部の電流が逆向き</tspan>になり<tspan font-weight="bold" fill="#2563eb">反時計回りに逆回転</tspan>します';
        }
      } else {
        // 正方向接続 (時計回り)
        propeller.setAttribute('class', 'spin-cw');
        if (rotLabel) {
          rotLabel.textContent = '↻ 時計回り (正回転)';
          rotLabel.setAttribute('fill', '#16a34a');
        }
        if (polTop) {
          polTop.textContent = '+';
          polTop.setAttribute('fill', '#dc2626');
        }
        if (polBottom) {
          polBottom.textContent = '-';
          polBottom.setAttribute('fill', '#2563eb');
        }
        if (bannerText) {
          bannerText.innerHTML = 'モーターをクリックすると<tspan font-weight="bold" fill="#dc2626">端子の接続が反転</tspan>して回転方向が変わります';
        }
      }
    }
    ]]>
  <\/script>

  <!-- 背景パネル -->
  <rect x="10" y="8" width="540" height="224" rx="10" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.5"/>
  <text x="280" y="28" class="label-title">⚙️ モーターの回転回路（クリックで極性反転・逆回転）</text>

  <!-- 乾電池 3.0V (1.5V x 2本直列) -->
  <g transform="translate(45, 100)">
    <!-- 電池1 (左) -->
    <rect x="0" y="0" width="28" height="46" rx="3" fill="#334155" stroke="#1e293b" stroke-width="1.5"/>
    <rect x="9" y="-4" width="10" height="4" rx="1" fill="#94a3b8"/>
    <text x="14" y="16" fill="#f8fafc" font-size="10" font-weight="bold" text-anchor="middle">+</text>
    <text x="14" y="38" fill="#94a3b8" font-size="10" font-weight="bold" text-anchor="middle">-</text>

    <!-- 電池2 (右) -->
    <rect x="32" y="0" width="28" height="46" rx="3" fill="#334155" stroke="#1e293b" stroke-width="1.5"/>
    <rect x="41" y="-4" width="10" height="4" rx="1" fill="#94a3b8"/>
    <text x="46" y="16" fill="#f8fafc" font-size="10" font-weight="bold" text-anchor="middle">+</text>
    <text x="46" y="38" fill="#94a3b8" font-size="10" font-weight="bold" text-anchor="middle">-</text>

    <text x="68" y="22" font-size="11" font-weight="bold" fill="#0f172a" text-anchor="start">乾電池 3.0V</text>
    <text x="68" y="36" font-size="9" fill="#64748b" text-anchor="start">(1.5V × 2本 直列)</text>
  </g>

  <!-- 電流の向き表記 -->
  <g id="current-flow-group">
    <path id="current-flow-arrow" d="M 130 64 L 140 68 L 130 72 Z" fill="#ef4444"/>
    <text id="current-flow-text" x="135" y="54" font-size="10" font-weight="bold" fill="#ef4444" text-anchor="middle">電流の流れ (+ → -)</text>
  </g>

  <!-- ★ 保護抵抗器 -->
  <g transform="translate(220, 60)">
    <line x1="0" y1="8" x2="60" y2="8" stroke="#9ca3af" stroke-width="2"/>
    <rect x="12" y="1" width="36" height="14" rx="3" fill="#fef08a" stroke="#ca8a04" stroke-width="1"/>
    <line x1="18" y1="1" x2="18" y2="15" stroke="#ef4444" stroke-width="2"/>
    <line x1="24" y1="1" x2="24" y2="15" stroke="#3b82f6" stroke-width="2"/>
    <line x1="30" y1="1" x2="30" y2="15" stroke="#10b981" stroke-width="2"/>
    <line x1="38" y1="1" x2="38" y2="15" stroke="#ca8a04" stroke-width="2"/>
    <text x="30" y="30" font-size="10" font-weight="bold" fill="#0f172a" text-anchor="middle">保護抵抗器</text>
  </g>

  <!-- ★ モーター本体ユニット (onclick に event を渡す) -->
  <g id="motor-unit" class="clickable" transform="translate(380, 118)" onclick="toggleMotorPolarity(event)">
    <!-- 操作誘導ラベル -->
    <text x="0" y="-58" font-size="11" font-weight="bold" fill="#2563eb" text-anchor="middle">モーター 👆 (クリックで＋ー反転)</text>

    <!-- モーター本体外枠 -->
    <circle class="motor-body smooth-transition" cx="0" cy="0" r="34" fill="#ffffff" stroke="#64748b" stroke-width="2.5"/>
    <circle cx="0" cy="0" r="28" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1"/>

    <!-- 端子 (上) -->
    <rect x="-12" y="-42" width="24" height="10" rx="2" fill="#94a3b8"/>
    <!-- ＋/ー表記を右側に配置 (x="20", text-anchor="start") -->
    <text id="pol-top" x="20" y="-33" font-size="14" font-weight="bold" fill="#dc2626" text-anchor="start" class="smooth-transition">+</text>

    <!-- 端子 (下) -->
    <rect x="-12" y="32" width="24" height="10" rx="2" fill="#94a3b8"/>
    <!-- ＋/ー表記を右側に配置 (x="20", text-anchor="start") -->
    <text id="pol-bottom" x="20" y="42" font-size="14" font-weight="bold" fill="#2563eb" text-anchor="start" class="smooth-transition">-</text>

    <!-- プロペラ（回転部） -->
    <g id="propeller" class="spin-cw">
      <!-- 羽根4枚 -->
      <path d="M 0 0 C -12 -22 -6 -30 0 -30 C 6 -30 12 -22 0 0 Z" fill="#3b82f6" opacity="0.85"/>
      <path d="M 0 0 C 22 -12 30 -6 30 0 C 30 6 22 12 0 0 Z" fill="#3b82f6" opacity="0.85"/>
      <path d="M 0 0 C 12 22 6 30 0 30 C -6 30 -12 22 0 0 Z" fill="#3b82f6" opacity="0.85"/>
      <path d="M 0 0 C -22 12 -30 6 -30 0 C -30 -6 -22 -12 0 0 Z" fill="#3b82f6" opacity="0.85"/>
      <!-- 中心軸 -->
      <circle cx="0" cy="0" r="6" fill="#0f172a"/>
      <circle cx="0" cy="0" r="2" fill="#ffffff"/>
    </g>

    <!-- 回転方向テキスト -->
    <text id="rot-label" x="0" y="78" font-size="11" font-weight="bold" fill="#16a34a" text-anchor="middle" class="smooth-transition">↻ 時計回り (正回転)</text>
  </g>

  <!-- 配線接続（抵抗器を通過するように分割・更新） -->
  <path id="wire-top" d="M 59 96 L 59 68 L 220 68 M 280 68 L 380 68 L 380 76" class="wire wire-pos"/>
  <path d="M 59 146 L 59 154 L 75 154 L 75 96 L 91 96 L 91 104" class="wire-series"/>
  <path id="wire-bottom" d="M 380 160 L 380 180 L 91 180 L 91 146" class="wire wire-neg"/>

  <!-- 下部注釈バナー -->
  <rect x="30" y="202" width="500" height="22" rx="4" fill="#ffffff" stroke="#cbd5e1"/>
  <text id="banner-text" x="280" y="217" font-size="10.5" fill="#334155" text-anchor="middle">
    モーターをクリックすると<tspan font-weight="bold" fill="#dc2626">端子の接続が反転</tspan>して回転方向が変わります
  </text>
  
  <!-- 拡大ボタン -->
  <g class="zoom-btn" transform="translate(515, 18)" title="拡大表示">
    <circle cx="12" cy="12" r="13" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
    <text x="12" y="16" font-size="11" text-anchor="middle">🔍️</text>
  </g>
</svg>

  <!-- 解説文 -->
  <p class="parts-desc">
    <strong>【モーターの仕組みと回転】</strong><br>
    電気エネルギーを磁石とコイルの力で機械的な回転運動に変換するパーツです。<br><br>
    
    <strong>【極性と逆回転の仕組み】</strong><br>
    端子に接続する＋（プラス）とー（マイナス）の極性を入れ替えると、内部のコイルに流れる電流の向きが反対になり、発生する磁界の引き合い・退け合いの方向も反転します。<br>
    その結果、<strong>モーターの回転方向が逆（時計回り ↔ 反時計回り）</strong>になります。模型（ミニ四駆やラジコン、電動工具など）の進行方向や動作を切り替える際にこの仕組みが活用されています。
  </p>
</section>

    <!-- 2. ラジコンの前進と後退 -->
<section style="margin-bottom: 32px;">
  <h4 style="margin-bottom: 12px; color: #1e293b;">2. ラジコンの前進と後退</h4>
<!-- 電流一巡（＋から出てーに戻る）可視化回路SVG -->
<svg viewBox="0 0 580 255" class="parts-img" xmlns="http://www.w3.org/2000/svg" data-state="0">
  <style>
    .label-title { font-size: 13px; font-weight: bold; fill: #1e293b; text-anchor: middle; }
    .wire { stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; fill: none; transition: stroke 0.25s; }
    .wire-pos { stroke: #ef4444; }
    .wire-neg { stroke: #3b82f6; }
    .wire-series { stroke: #475569; stroke-width: 2; fill: none; }

    /* 電流流動アニメーション (破線が動く) */
    .flow-anim {
      stroke: #ffffff;
      stroke-width: 2.5;
      stroke-dasharray: 6, 6;
      fill: none;
      stroke-linecap: round;
      stroke-linejoin: round;
      animation: flowFwd 0.4s linear infinite;
    }
    .flow-rev {
      animation-direction: reverse;
    }

    @keyframes flowFwd {
      from { stroke-dashoffset: 12; }
      to { stroke-dashoffset: 0; }
    }

    .clickable { cursor: pointer; }
    .clickable:hover .switch-box { fill: #cbd5e1; }
    
    #toggle-lever {
      transform-origin: 270px 120px;
      transition: transform 0.15s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .smooth-transition { transition: all 0.25s ease-in-out; }
    
    /* モーター回転アニメーション */
    @keyframes spinCW { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    @keyframes spinCCW { from { transform: rotate(0deg); } to { transform: rotate(-360deg); } }
    .spin-cw { transform-origin: 0px 0px; animation: spinCW 0.7s linear infinite; }
    .spin-ccw { transform-origin: 0px 0px; animation: spinCCW 0.7s linear infinite; }
  </style>

  <script>
    <![CDATA[
    function cycleSwitchState(evt) {
      const svg = evt ? evt.currentTarget.closest('svg') : document;
      const lever = svg.querySelector('#toggle-lever');
      const propeller = svg.querySelector('#propeller');
      const rotLabel = svg.querySelector('#rot-label');
      const polTop = svg.querySelector('#pol-top');
      const polBottom = svg.querySelector('#pol-bottom');
      const bannerText = svg.querySelector('#banner-text');
      const statusBadge = svg.querySelector('#status-badge');
      
      const motorFlowArrow = svg.querySelector('#motor-flow-arrow');
      const motorFlowText = svg.querySelector('#motor-flow-text');
      
      const wireOutTop = svg.querySelector('#wire-out-top');
      const wireOutBottom = svg.querySelector('#wire-out-bottom');
      const flowOutTop = svg.querySelector('#flow-out-top');
      const flowOutBottom = svg.querySelector('#flow-out-bottom');

      const switchInternalPos = svg.querySelector('#switch-internal-pos');
      const switchInternalNeg = svg.querySelector('#switch-internal-neg');

      let currentState = parseInt(svg.getAttribute('data-state') || '0', 10);
      let nextState = (currentState + 1) % 2; // 0:前進 <-> 1:後退
      svg.setAttribute('data-state', nextState);

      if (nextState === 0) {
        // 前進 (正転): 上が＋、下がー
        lever.style.transform = 'rotate(-25deg)';
        propeller.setAttribute('class', 'spin-cw');
        rotLabel.textContent = '↻ 前進 (時計回り)'; rotLabel.setAttribute('fill', '#16a34a');
        
        polTop.textContent = '＋極'; polTop.setAttribute('fill', '#dc2626');
        polBottom.textContent = '－極'; polBottom.setAttribute('fill', '#2563eb');
        
        statusBadge.textContent = '【 前進 (正転) 】'; statusBadge.setAttribute('fill', '#16a34a');
        
        // 配線色：上が赤(+)、下が青(-)
        wireOutTop.setAttribute('class', 'wire wire-pos');
        wireOutBottom.setAttribute('class', 'wire wire-neg');

        // 電流アニメ：上は「右向き(モーターへ)」、下は「左向き(電池へ戻る)」
        flowOutTop.setAttribute('class', 'flow-anim');
        flowOutBottom.setAttribute('class', 'flow-anim flow-rev');

        // モーター内電流（上➔下）
        motorFlowArrow.setAttribute('d', 'M 525 88 L 525 142 M 520 134 L 525 144 L 530 134');
        motorFlowArrow.setAttribute('stroke', '#dc2626'); motorFlowArrow.setAttribute('fill', '#dc2626');
        motorFlowText.textContent = '電流：上➔下 (↓)'; motorFlowText.setAttribute('fill', '#dc2626');

        // スイッチ内部直線接続
        switchInternalPos.setAttribute('d', 'M 241 95 L 299 95');
        switchInternalNeg.setAttribute('d', 'M 241 145 L 299 145');

        bannerText.innerHTML = '回路の流体：<tspan font-weight="bold" fill="#dc2626">＋(赤)から出て上➔下へ通過しー(青)へ戻る</tspan> ➔ <tspan font-weight="bold" fill="#16a34a">【正回転】</tspan>';

      } else if (nextState === 1) {
        // 後退 (逆転): 下が＋、上がー
        lever.style.transform = 'rotate(25deg)';
        propeller.setAttribute('class', 'spin-ccw');
        rotLabel.textContent = '↺ 後退 (反時計回り)'; rotLabel.setAttribute('fill', '#2563eb');
        
        polTop.textContent = '－極'; polTop.setAttribute('fill', '#2563eb');
        polBottom.textContent = '＋極'; polBottom.setAttribute('fill', '#dc2626');
        
        statusBadge.textContent = '【 後退 (逆転) 】'; statusBadge.setAttribute('fill', '#2563eb');
        
        // 配線色：下が赤(+)、上が青(-)
        wireOutTop.setAttribute('class', 'wire wire-neg');
        wireOutBottom.setAttribute('class', 'wire wire-pos');

        // 電流アニメ：下は「右向き(モーターへ)」、上は「左向き(電池へ戻る)」
        flowOutTop.setAttribute('class', 'flow-anim flow-rev');
        flowOutBottom.setAttribute('class', 'flow-anim');

        // モーター内電流（下➔上）
        motorFlowArrow.setAttribute('d', 'M 525 142 L 525 88 M 520 96 L 525 86 L 530 96');
        motorFlowArrow.setAttribute('stroke', '#2563eb'); motorFlowArrow.setAttribute('fill', '#2563eb');
        motorFlowText.textContent = '電流：下➔上 (↑)'; motorFlowText.setAttribute('fill', '#2563eb');

        // スイッチ内部交差接続
        switchInternalPos.setAttribute('d', 'M 241 95 L 299 145');
        switchInternalNeg.setAttribute('d', 'M 241 145 L 299 95');

        bannerText.innerHTML = '回路の流体：<tspan font-weight="bold" fill="#2563eb">＋(赤)から出て下➔上へ逆流しー(青)へ戻る</tspan> ➔ <tspan font-weight="bold" fill="#2563eb">【逆回転】</tspan>';
      }
    }
    ]]>
  <\/script>

  <!-- 背景パネル -->
  <rect x="10" y="8" width="560" height="240" rx="10" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.5"/>
  <text x="290" y="26" class="label-title">🏎️ 電池の＋から出てーへ戻る「電流循環ループ」回路</text>

  <!-- 1. 乾電池 3.0V -->
  <g transform="translate(35, 95)">
    <rect x="0" y="0" width="28" height="46" rx="3" fill="#334155" stroke="#1e293b" stroke-width="1.5"/>
    <rect x="9" y="-4" width="10" height="4" rx="1" fill="#94a3b8"/>
    <text x="14" y="16" fill="#f8fafc" font-size="10" font-weight="bold" text-anchor="middle">+</text>
    <text x="14" y="38" fill="#94a3b8" font-size="10" font-weight="bold" text-anchor="middle">-</text>
    
    <rect x="32" y="0" width="28" height="46" rx="3" fill="#334155" stroke="#1e293b" stroke-width="1.5"/>
    <rect x="41" y="-4" width="10" height="4" rx="1" fill="#94a3b8"/>
    <text x="46" y="16" fill="#f8fafc" font-size="10" font-weight="bold" text-anchor="middle">+</text>
    <text x="46" y="38" fill="#94a3b8" font-size="10" font-weight="bold" text-anchor="middle">-</text>

    <text x="90" y="60" font-size="10" font-weight="bold" fill="#0f172a" text-anchor="middle">乾電池 3.0V</text>
  </g>

  <!-- 電池直列接続線 -->
  <path d="M 49 141 L 49 152 L 67 152 L 67 91 L 81 91 L 81 99" class="wire-series"/>

  <!-- 2. 保護抵抗器 -->
  <g transform="translate(130, 48)">
    <line x1="0" y1="8" x2="45" y2="8" stroke="#9ca3af" stroke-width="2"/>
    <rect x="8" y="1" width="28" height="14" rx="3" fill="#fef08a" stroke="#ca8a04" stroke-width="1"/>
    <line x1="13" y1="1" x2="13" y2="15" stroke="#ef4444" stroke-width="2"/>
    <line x1="18" y1="1" x2="18" y2="15" stroke="#3b82f6" stroke-width="2"/>
    <line x1="23" y1="1" x2="23" y2="15" stroke="#10b981" stroke-width="2"/>
    <text x="22" y="27" font-size="9" font-weight="bold" fill="#0f172a" text-anchor="middle">保護抵抗器</text>
  </g>

  <!-- 3. 4端子トグルスイッチユニット -->
  <g id="toggle-switch-unit" class="clickable" onclick="cycleSwitchState(event)">
    <text x="270" y="44" font-size="11" font-weight="bold" fill="#2563eb" text-anchor="middle">トグルスイッチ (極性切替) 👆</text>
    <text id="status-badge" x="270" y="58" font-size="10" font-weight="bold" fill="#16a34a" text-anchor="middle">【 前進 (正転) 】</text>

    <!-- スイッチ筐体 -->
    <rect class="switch-box smooth-transition" x="220" y="66" width="100" height="108" rx="8" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>

    <!-- スイッチ内部回路切替線 -->
    <path id="switch-internal-pos" d="M 241 95 L 299 95" stroke="#ef4444" stroke-width="2" stroke-dasharray="3,3" class="smooth-transition"/>
    <path id="switch-internal-neg" d="M 241 145 L 299 145" stroke="#3b82f6" stroke-width="2" stroke-dasharray="3,3" class="smooth-transition"/>

    <!-- モード文字 -->
    <text x="245" y="80" font-size="9" font-weight="bold" fill="#16a34a" text-anchor="middle">前進</text>
    <text x="295" y="80" font-size="9" font-weight="bold" fill="#2563eb" text-anchor="middle">後退</text>

    <!-- 端子①〜④ -->
    <circle cx="235" cy="95" r="5" fill="#fbbf24" stroke="#b45309" stroke-width="1.5"/>
    <circle cx="235" cy="145" r="5" fill="#fbbf24" stroke="#b45309" stroke-width="1.5"/>
    <circle cx="305" cy="95" r="5" fill="#fbbf24" stroke="#b45309" stroke-width="1.5"/>
    <circle cx="305" cy="145" r="5" fill="#fbbf24" stroke="#b45309" stroke-width="1.5"/>

    <!-- レバー -->
    <circle cx="270" cy="120" r="13" fill="#cbd5e1" stroke="#475569" stroke-width="1.5" opacity="0.9"/>
    <g id="toggle-lever" style="transform: rotate(-25deg);">
      <line x1="270" y1="120" x2="270" y2="82" stroke="#0f172a" stroke-width="6" stroke-linecap="round"/>
      <circle cx="270" cy="80" r="6" fill="#ef4444"/>
    </g>
    <circle cx="270" cy="120" r="4" fill="#475569"/>
    <circle cx="270" cy="120" r="1.5" fill="#ffffff"/>
  </g>

  <!-- 4. 駆動モーター -->
  <g id="motor-unit" transform="translate(450, 120)">
    <text x="0" y="-76" font-size="11" font-weight="bold" fill="#0f172a" text-anchor="middle">駆動モーター</text>
    
    <circle cx="0" cy="0" r="34" fill="#ffffff" stroke="#64748b" stroke-width="2.5"/>
    <circle cx="0" cy="0" r="28" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1"/>
    
    <!-- 端子極性表示 -->
    <rect x="-12" y="-44" width="24" height="10" rx="2" fill="#94a3b8"/>
    <text id="pol-top" x="-40" y="-35" font-size="12" font-weight="bold" fill="#dc2626" text-anchor="start" class="smooth-transition">＋極</text>

    <rect x="-12" y="34" width="24" height="10" rx="2" fill="#94a3b8"/>
    <text id="pol-bottom" x="-40" y="44" font-size="12" font-weight="bold" fill="#2563eb" text-anchor="start" class="smooth-transition">－極</text>

    <!-- プロペラ -->
    <g id="propeller" class="spin-cw">
      <path d="M 0 0 C -12 -22 -6 -30 0 -30 C 6 -30 12 -22 0 0 Z" fill="#3b82f6" opacity="0.85"/>
      <path d="M 0 0 C 22 -12 30 -6 30 0 C 30 6 22 12 0 0 Z" fill="#3b82f6" opacity="0.85"/>
      <path d="M 0 0 C 12 22 6 30 0 30 C -6 30 -12 22 0 0 Z" fill="#3b82f6" opacity="0.85"/>
      <path d="M 0 0 C -22 12 -30 6 -30 0 C -30 -6 -22 -12 0 0 Z" fill="#3b82f6" opacity="0.85"/>
      <circle cx="0" cy="0" r="6" fill="#0f172a"/>
      <circle cx="0" cy="0" r="2" fill="#ffffff"/>
    </g>
    
    <text id="rot-label" x="0" y="78" font-size="11" font-weight="bold" fill="#16a34a" text-anchor="middle" class="smooth-transition">↻ 前進 (時計回り)</text>
  </g>

  <!-- 電流方向インジケーター (モーター横) -->
  <g transform="translate(0, 0)">
    <path id="motor-flow-arrow" d="M 525 88 L 525 142 M 520 134 L 525 144 L 530 134" stroke="#dc2626" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="#dc2626" class="smooth-transition"/>
    <text id="motor-flow-text" x="525" y="165" font-size="9" font-weight="bold" fill="#dc2626" text-anchor="middle" class="smooth-transition">電流：上➔下 (↓)</text>
  </g>

  <!-- ================= 実回路配線 ＆ 一巡流動アニメーション ================= -->
  <!-- 入力側：電池(+) ➔ スイッチ [常に右行き ➔] -->
  <path d="M 49 91 L 49 56 L 130 56 M 175 56 L 200 56 L 200 95 L 235 95" class="wire wire-pos"/>
  <path class="flow-anim" d="M 49 91 L 49 56 L 130 56 M 175 56 L 200 56 L 200 95 L 235 95"/>
  <text x="110" y="48" font-size="8" font-weight="bold" fill="#ef4444">送り ⇨</text>

  <!-- 入力側：スイッチ ➔ 電池(-) [常に左行き ] -->
  <path d="M 235 145 L 200 145 L 200 178 L 81 178 L 81 141" class="wire wire-neg"/>
  <path class="flow-anim" d="M 235 145 L 200 145 L 200 178 L 81 178 L 81 141"/>
  <text x="140" y="190" font-size="8" font-weight="bold" fill="#2563eb">⇦ 戻り</text>

  <!-- 出力上側配線 (前進時は右行き➔ / 後退時は左行き) -->
  <path id="wire-out-top" d="M 305 95 L 340 95 L 340 56 L 450 56 L 450 76" class="wire wire-pos"/>
  <path id="flow-out-top" d="M 305 95 L 340 95 L 340 56 L 450 56 L 450 76" class="flow-anim"/>

  <!-- 出力下側配線 (前進時は左行き / 後退時は右行き➔) -->
  <path id="wire-out-bottom" d="M 305 145 L 340 145 L 340 178 L 450 178 L 450 154" class="wire wire-neg"/>
  <path id="flow-out-bottom" d="M 305 145 L 340 145 L 340 178 L 450 178 L 450 154" class="flow-anim flow-rev"/>

  <!-- 下部説明バナー -->
  <rect x="25" y="218" width="530" height="22" rx="4" fill="#ffffff" stroke="#cbd5e1"/>
  <text id="banner-text" x="290" y="233" font-size="10" fill="#334155" text-anchor="middle">
    回路の流体：<tspan font-weight="bold" fill="#dc2626">＋(赤)から出て上➔下へ通過しー(青)へ戻る</tspan> ➔ <tspan font-weight="bold" fill="#16a34a">【正回転】</tspan>
  </text>
    <!-- 拡大ボタン -->
  <g class="zoom-btn" transform="translate(515, 18)" title="拡大表示">
    <circle cx="12" cy="12" r="13" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
    <text x="12" y="16" font-size="11" text-anchor="middle">🔍️</text>
  </g>
</svg>
    </section>
    
    <!-- 3. フレミングの法則 -->
<section style="margin-bottom: 32px;">
  <h4 style="margin-bottom: 12px; color: #1e293b;">3. フレミングの法則</h4>

  <!-- SVG図解：左手・右手の法則 -->

    <svg viewBox="0 0 580 255" class="parts-img" style="width: 100%; height: auto; font-family: sans-serif; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px;">
    <style>
      .title { font-size: 13px; font-weight: bold; text-anchor: middle; }
      .finger-title { font-size: 11.5px; font-weight: bold; }
      .finger-sub { font-size: 9.5px; fill: #475569; }
      .role-tag { font-size: 10.5px; font-weight: bold; fill: #ffffff; text-anchor: middle; }
      .axis-line { stroke-width: 3; stroke-linecap: round; }
      .zoom-btn { cursor: pointer; }
      .zoom-btn:hover circle { fill: #f1f5f9; stroke: #94a3b8; }
    </style>

    <defs>
      <!-- 矢印の定義 -->
      <marker id="arrow-blue" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" fill="#2563eb"/>
      </marker>
      <marker id="arrow-red" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" fill="#dc2626"/>
      </marker>
      <marker id="arrow-green" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" fill="#16a34a"/>
      </marker>
    </defs>

    <!-- 中央の仕切り線 -->
    <line x1="290" y1="12" x2="290" y2="243" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="4 4"/>

    <!-- ================= 左手の法則（モーター） ================= -->
    <g transform="translate(0, 0)">
      <!-- タイトルヘッダー -->
      <rect x="15" y="10" width="260" height="26" rx="5" fill="#dbeafe"/>
      <text x="145" y="27" class="title" fill="#1e40af">左手の法則（電磁力 / モーター）</text>

      <!-- 手とベクトルのグループ -->
      <g transform="translate(145, 132) scale(0.85)">
        <!-- 手のグラフィック（左手） -->
        <g fill="#fed7aa" stroke="#ea580c" stroke-width="1.5" stroke-linejoin="round" opacity="0.85">
          <!-- 親指 (左方向) -->
          <path d="M 0 5 L -50 5 C -60 5 -60 -12 -50 -12 L -10 -5 Z"/>
          <!-- 人差し指 (上方向) -->
          <path d="M -5 0 L -5 -60 C -5 -70 12 -70 12 -60 L 5 0 Z"/>
          <!-- 中指 (手前右下方向) -->
          <path d="M 2 2 L 40 25 C 47 29 38 40 31 35 L 0 10 Z"/>
          <!-- 手の甲/手のひら -->
          <circle cx="2" cy="5" r="14" fill="#fed7aa"/>
        </g>

        <!-- 矢印ベクトル -->
        <!-- 磁界 B (人差し指: 上) -->
        <line x1="0" y1="0" x2="0" y2="-72" class="axis-line" stroke="#2563eb" marker-end="url(#arrow-blue)"/>
        <!-- 電流 I (中指: 右下) -->
        <line x1="0" y1="0" x2="48" y2="28" class="axis-line" stroke="#dc2626" marker-end="url(#arrow-red)"/>
        <!-- 力 F (親指: 左) -->
        <line x1="0" y1="0" x2="-65" y2="0" class="axis-line" stroke="#16a34a" marker-end="url(#arrow-green)"/>

        <!-- ラベルテキスト -->
        <!-- 親指 -->
        <text x="-68" y="-16" class="finger-title" fill="#16a34a" text-anchor="end">親指：力</text>
        <text x="-68" y="-3" class="finger-sub" text-anchor="end">（動く方向）</text>

        <!-- 人差し指 -->
        <text x="10" y="-68" class="finger-title" fill="#2563eb" text-anchor="start">人差し指：磁界</text>
        <text x="10" y="-55" class="finger-sub" text-anchor="start">（N極 → S極）</text>

        <!-- 中指 -->
        <text x="54" y="28" class="finger-title" fill="#dc2626" text-anchor="start">中指：電流</text>
        <text x="54" y="41" class="finger-sub" text-anchor="start">（＋ → －）</text>
      </g>

      <!-- 説明タグ -->
      <rect x="35" y="215" width="220" height="24" rx="12" fill="#2563eb"/>
      <text x="145" y="231" class="role-tag">電気を送ると ➔ 動く！（モーター）</text>
    </g>

    <!-- ================= 右手の法則（発電機） ================= -->
    <g transform="translate(290, 0)">
      <!-- タイトルヘッダー -->
      <rect x="15" y="10" width="260" height="26" rx="5" fill="#dcfce7"/>
      <text x="145" y="27" class="title" fill="#166534">右手の法則（電磁誘導 / 発電機）</text>

      <!-- 手とベクトルのグループ -->
      <g transform="translate(145, 132) scale(0.85)">
        <!-- 手のグラフィック（右手） -->
        <g fill="#fed7aa" stroke="#ea580c" stroke-width="1.5" stroke-linejoin="round" opacity="0.85">
          <!-- 親指 (右方向) -->
          <path d="M 0 5 L 50 5 C 60 5 60 -12 50 -12 L 10 -5 Z"/>
          <!-- 人差し指 (上方向) -->
          <path d="M 5 0 L 5 -60 C 5 -70 -12 -70 -12 -60 L -5 0 Z"/>
          <!-- 中指 (手前左下方向) -->
          <path d="M -2 2 L -40 25 C -47 29 -38 40 -31 35 L 0 10 Z"/>
          <!-- 手の甲/手のひら -->
          <circle cx="-2" cy="5" r="14" fill="#fed7aa"/>
        </g>

        <!-- 矢印ベクトル -->
        <!-- 磁界 B (人差し指: 上) -->
        <line x1="0" y1="0" x2="0" y2="-72" class="axis-line" stroke="#2563eb" marker-end="url(#arrow-blue)"/>
        <!-- 電流 I (中指: 左下) -->
        <line x1="0" y1="0" x2="-48" y2="28" class="axis-line" stroke="#dc2626" marker-end="url(#arrow-red)"/>
        <!-- 動かす方向 F (親指: 右) -->
        <line x1="0" y1="0" x2="62" y2="0" class="axis-line" stroke="#16a34a" marker-end="url(#arrow-green)"/>

        <!-- ラベルテキスト -->
        <!-- 親指 -->
        <text x="66" y="-16" class="finger-title" fill="#16a34a" text-anchor="start">親指：動かす方向</text>
        <text x="66" y="-3" class="finger-sub" text-anchor="start">（加える力）</text>

        <!-- 人差し指 -->
        <text x="-10" y="-68" class="finger-title" fill="#2563eb" text-anchor="end">人差し指：磁界</text>
        <text x="-10" y="-55" class="finger-sub" text-anchor="end">（N極 → S極）</text>

        <!-- 中指 -->
        <text x="-54" y="28" class="finger-title" fill="#dc2626" text-anchor="end">中指：流れる電流</text>
        <text x="-54" y="41" class="finger-sub" text-anchor="end">（発生する電気）</text>
      </g>

      <!-- 説明タグ -->
      <rect x="35" y="215" width="220" height="24" rx="12" fill="#16a34a"/>
      <text x="145" y="231" class="role-tag">手で動かすと ➔ 電気をつくる！（発電機）</text>
    </g>

    <!-- ★ 拡大ボタン -->
    <g class="zoom-btn" transform="translate(545, 10)" title="拡大表示">
      <circle cx="12" cy="12" r="11" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2"/>
      <text x="12" y="15.5" font-size="10" text-anchor="middle">🔍</text>
    </g>
</svg>


  <!-- 中学生向け解説文 -->
  <div style="margin-top: 16px; padding: 16px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; line-height: 1.7; font-size: 14px; color: #334155;">
    <p style="margin: 0 0 12px 0; font-weight: bold; color: #0f172a;">
      💡 指の覚え方はどっちも同じ！ <span style="color: #2563eb;">「電（中指）・磁（人差し指）・力（親指）」</span>
    </p>
    
    <div style="display: flex; gap: 16px; flex-wrap: wrap;">
      <!-- モーター解説 -->
      <div style="flex: 1; min-width: 260px; background-color: #f0f9ff; padding: 12px 14px; border-radius: 6px; border-left: 4px solid #2563eb;">
        <h5 style="margin: 0 0 6px 0; color: #1e40af; font-size: 15px;">① 左手の法則 ＝ モーターの仕組み</h5>
        <p style="margin: 0; font-size: 13px;">
          磁石がある場所（磁界）に<strong>電気を流すと、力が生まれて動き出す</strong>現象です。<br>
          扇風機、ミニ四駆、電車など「電気で動くもの」はすべてこの仕組みを使っています。
        </p>
      </div>

      <!-- 発電機解説 -->
      <div style="flex: 1; min-width: 260px; background-color: #f0fdf4; padding: 12px 14px; border-radius: 6px; border-left: 4px solid #16a34a;">
        <h5 style="margin: 0 0 6px 0; color: #166534; font-size: 15px;">② 右手の法則 ＝ 発電機の仕組み（電磁誘導）</h5>
        <p style="margin: 0; font-size: 13px;">
          磁石がある場所で<strong>コイルを無理やり動かすと、電気が生まれる</strong>現象（電磁誘導）です。<br>
          自転車のライトや火力・水力発電所など「動かして電気をつくるもの」に使われます。
        </p>
      </div>
    </div>
  </div>
</section>

</div>

        <!-- 7. フルカラーLEDの活用 -->
        <div id="panel-rgb" class="parts-panel hidden">
            <h3>フルカラーLEDの活用</h3>
          <!-- フルカラーLED回路SVG (クリックでRGBスイッチ操作・混色対応) -->
<svg viewBox="0 0 560 260" class="parts-img" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <!-- 発光グローエフェクト -->
    <filter id="rgb-glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur id="glow-blur" stdDeviation="6" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>

  <style>
    .label-title { font-size: 13px; font-weight: bold; fill: #1e293b; text-anchor: middle; }
    .wire { stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; fill: none; transition: stroke 0.3s; }
    .wire-off { stroke: #cbd5e1; }
    .wire-r-on { stroke: #ef4444; }
    .wire-g-on { stroke: #22c55e; }
    .wire-b-on { stroke: #3b82f6; }
    .wire-com { stroke: #64748b; }
    
    .clickable { cursor: pointer; }
    .sw-bg { transition: fill 0.3s; }
    .sw-knob { transition: transform 0.3s ease-in-out; }
    .led-dome { transition: fill 0.3s, filter 0.3s; }
    .smooth-text { transition: fill 0.3s; }
    .led-pin { stroke: #94a3b8; stroke-width: 2.5; stroke-linecap: square; }
  </style>

  <script>
    <!-- フルカラーLEDも修正 -->
<![CDATA[
    // ★ グローバル変数を廃止。SVG要素自体の属性で状態を管理する

    function toggleRgbSwitch(color, evt) {
      // ★ クリックされた要素から親のSVGを取得
      const svg = evt.currentTarget.closest('svg');
      if (!svg) return;

      // 現在の状態を取得（デフォルトは 'off'）
      const attrName = 'data-' + color; // data-r, data-g, data-b
      const currentState = svg.getAttribute(attrName) || 'off';
      const newState = currentState === 'off' ? 'on' : 'off';

      // ★ SVG自体に状態を書き込む
      svg.setAttribute(attrName, newState);

      // 表示を更新
      updateRgbDisplay(svg);
    }

    // ★ 引数として操作対象のSVGを受け取るように変更
    function updateRgbDisplay(svg) {
      if (!svg) return;

      // SVGの属性から現在のR, G, B状態を取得
      const r = svg.getAttribute('data-r') === 'on';
      const g = svg.getAttribute('data-g') === 'on';
      const b = svg.getAttribute('data-b') === 'on';

      // ★ document.getElementById ではなく svg.querySelector でそのSVG内の要素を探す

      // 1. スイッチのビジュアル更新
      const knobR = svg.querySelector('#knob-r');
      const bgR = svg.querySelector('#bg-r');
      if (knobR) knobR.setAttribute('transform', r ? 'translate(12, 0)' : 'translate(-12, 0)');
      if (bgR) bgR.setAttribute('fill', r ? '#ef4444' : '#cbd5e1');

      const knobG = svg.querySelector('#knob-g');
      const bgG = svg.querySelector('#bg-g');
      if (knobG) knobG.setAttribute('transform', g ? 'translate(12, 0)' : 'translate(-12, 0)');
      if (bgG) bgG.setAttribute('fill', g ? '#22c55e' : '#cbd5e1');

      const knobB = svg.querySelector('#knob-b');
      const bgB = svg.querySelector('#bg-b');
      if (knobB) knobB.setAttribute('transform', b ? 'translate(12, 0)' : 'translate(-12, 0)');
      if (bgB) bgB.setAttribute('fill', b ? '#3b82f6' : '#cbd5e1');

      // 2. 配線色更新
      const wireR = svg.querySelector('#wire-r');
      const wireG = svg.querySelector('#wire-g');
      const wireB = svg.querySelector('#wire-b');
      if (wireR) wireR.setAttribute('class', r ? 'wire wire-r-on' : 'wire wire-off');
      if (wireG) wireG.setAttribute('class', g ? 'wire wire-g-on' : 'wire wire-off');
      if (wireB) wireB.setAttribute('class', b ? 'wire wire-b-on' : 'wire wire-off');

      // 3. 発光色の判定
      const dome = svg.querySelector('#led-dome');
      const ledCore = svg.querySelector('#led-core');
      const colorLabel = svg.querySelector('#color-label');
      const bannerText = svg.querySelector('#banner-text');

      if (!dome || !ledCore || !colorLabel || !bannerText) return;

      let colorHex = '#475569';
      let colorName = '消灯 (OFF)';
      let description = 'スイッチを入れると、各色のLEDが点灯して光が混ざります';
      let hasGlow = true;

      // ビット演算風にコード化 (R=4, G=2, B=1)
      const code = (r ? 4 : 0) + (g ? 2 : 0) + (b ? 1 : 0);

      switch (code) {
        case 0: // OFF
          colorHex = '#334155';
          colorName = '消灯 (OFF)';
          description = 'すべてのスイッチがOFFのため点灯していません';
          hasGlow = false;
          break;
        case 4: // R
          colorHex = '#ef4444';
          colorName = '赤 (Red)';
          description = '赤色（単色）の光が点灯しています';
          break;
        case 2: // G
          colorHex = '#22c55e';
          colorName = '緑 (Green)';
          description = '緑色（単色）の光が点灯しています';
          break;
        case 1: // B
          colorHex = '#3b82f6';
          colorName = '青 (Blue)';
          description = '青色（単色）の光が点灯しています';
          break;
        case 6: // R + G
          colorHex = '#eab308';
          colorName = '黄 (Yellow)';
          description = '赤 ＋ 緑 ＝ 黄色の光に混色されます';
          break;
        case 3: // G + B
          colorHex = '#06b6d4';
          colorName = 'シアン (Cyan)';
          description = '緑 ＋ 青 ＝ シアン（水色）の光に混色されます';
          break;
        case 5: // R + B
          colorHex = '#d946ef';
          colorName = 'マゼンタ (Magenta)';
          description = '赤 ＋ 青 ＝ マゼンタ（赤紫）の光に混色されます';
          break;
        case 7: // R + G + B
          colorHex = '#ffffff';
          colorName = '白 (White)';
          description = '赤 ＋ 緑 ＋ 青 ＝ 白色（光の三原色）になります';
          break;
      }

      dome.setAttribute('fill', colorHex);
      // グロー効果のフィルター設定
      const glowFilter = svg.querySelector('filter#rgb-glow'); // フィルター自体がそのSVG内にあるか
      if (hasGlow && glowFilter) {
          dome.setAttribute('filter', 'url(#rgb-glow)');
      } else {
          dome.setAttribute('filter', 'none');
      }

      ledCore.setAttribute('fill', colorHex === '#ffffff' ? '#e2e8f0' : colorHex);
      colorLabel.textContent = '発光色: ' + colorName;
      
      // 文字色の調整（白色点灯時は見やすくするために黒っぽくする）
      if (colorHex === '#ffffff') {
          colorLabel.setAttribute('fill', '#0f172a');
      } else if (hasGlow) {
          colorLabel.setAttribute('fill', colorHex);
      } else {
          colorLabel.setAttribute('fill', '#64748b');
      }
      
      bannerText.textContent = description;
    }
    ]]>
  <\/script>

  <!-- 外枠パネル -->
  <rect x="10" y="8" width="540" height="244" rx="10" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.5"/>
  <text x="280" y="28" class="label-title">🌈 フルカラーLEDの合成回路（クリックで各色ON/OFF）</text>

  <!-- 電源 (乾電池 3.0V) -->
  <g transform="translate(35, 95)">
    <rect x="0" y="0" width="24" height="40" rx="3" fill="#334155" stroke="#1e293b" stroke-width="1.5"/>
    <rect x="7" y="-4" width="10" height="4" rx="1" fill="#94a3b8"/>
    <text x="12" y="15" fill="#f8fafc" font-size="9" font-weight="bold" text-anchor="middle">+</text>
    <text x="12" y="33" fill="#94a3b8" font-size="9" font-weight="bold" text-anchor="middle">-</text>

    <rect x="28" y="0" width="24" height="40" rx="3" fill="#334155" stroke="#1e293b" stroke-width="1.5"/>
    <rect x="35" y="-4" width="10" height="4" rx="1" fill="#94a3b8"/>
    <text x="40" y="15" fill="#f8fafc" font-size="9" font-weight="bold" text-anchor="middle">+</text>
    <text x="40" y="33" fill="#94a3b8" font-size="9" font-weight="bold" text-anchor="middle">-</text>

    <text x="-10" y="60" font-size="10" font-weight="bold" fill="#0f172a" text-anchor="start">電源 3.0V</text>
  </g>

  <!-- 電池直列接続線 -->
  <path d="M 47 135 L 47 143 L 61 143 L 61 91 L 75 91" stroke="#38bdf8" stroke-width="1.8" fill="none"/>

  <!-- VCC供給バス配線（赤） -->
  <path d="M 47 91 L 47 71 L 150 71 L 150 161" class="wire wire-off"/>
  <path d="M 150 71 L 180 71" class="wire wire-off"/>
  <path d="M 150 116 L 180 116" class="wire wire-off"/>
  <path d="M 150 161 L 180 161" class="wire wire-off"/>

  <!-- スイッチエリア -->
  <g transform="translate(195, 71)" class="clickable" onclick="toggleRgbSwitch('r', event)">
    <text x="-5" y="-12" font-size="10" font-weight="bold" fill="#ef4444" text-anchor="middle">赤 (R)</text>
    <rect id="bg-r" x="-15" y="-8" width="30" height="16" rx="8" fill="#cbd5e1" class="sw-bg"/>
    <circle id="knob-r" cx="0" cy="0" r="6" fill="#ffffff" stroke="#64748b" stroke-width="1.5" transform="translate(-12, 0)" class="sw-knob"/>
  </g>

  <!-- 緑 (G) スイッチ -->
  <g transform="translate(195, 116)" class="clickable" onclick="toggleRgbSwitch('g', event)">
    <text x="-5" y="-12" font-size="10" font-weight="bold" fill="#22c55e" text-anchor="middle">緑 (G)</text>
    <rect id="bg-g" x="-15" y="-8" width="30" height="16" rx="8" fill="#cbd5e1" class="sw-bg"/>
    <circle id="knob-g" cx="0" cy="0" r="6" fill="#ffffff" stroke="#64748b" stroke-width="1.5" transform="translate(-12, 0)" class="sw-knob"/>
  </g>

  <!-- 青 (B) スイッチ -->
  <g transform="translate(195, 161)" class="clickable" onclick="toggleRgbSwitch('b', event)">
    <text x="-5" y="-12" font-size="10" font-weight="bold" fill="#3b82f6" text-anchor="middle">青 (B)</text>
    <rect id="bg-b" x="-15" y="-8" width="30" height="16" rx="8" fill="#cbd5e1" class="sw-bg"/>
    <circle id="knob-b" cx="0" cy="0" r="6" fill="#ffffff" stroke="#64748b" stroke-width="1.5" transform="translate(-12, 0)" class="sw-knob"/>
  </g>

  <!-- スイッチと抵抗をつなぐ配線 -->
  <line x1="210" y1="71" x2="235" y2="71" stroke="#cbd5e1" stroke-width="2.5"/>
  <line x1="210" y1="116" x2="235" y2="116" stroke="#cbd5e1" stroke-width="2.5"/>
  <line x1="210" y1="161" x2="235" y2="161" stroke="#cbd5e1" stroke-width="2.5"/>

  <!-- 抵抗器パーツ -->
  <g transform="translate(235, 71)">
    <rect x="0" y="-7" width="30" height="14" rx="3" fill="#e2e8f0" stroke="#475569" stroke-width="1.5"/>
    <line x1="6" y1="-7" x2="6" y2="7" stroke="#ef4444" stroke-width="2"/>
    <line x1="11" y1="-7" x2="11" y2="7" stroke="#3b82f6" stroke-width="2"/>
    <line x1="16" y1="-7" x2="16" y2="7" stroke="#d97706" stroke-width="2"/>
    <line x1="23" y1="-7" x2="23" y2="7" stroke="#eab308" stroke-width="1.5"/>
    <text x="15" y="-10" font-size="8" font-weight="bold" fill="#64748b" text-anchor="middle">抵抗</text>
  </g>
  <g transform="translate(235, 116)">
    <rect x="0" y="-7" width="30" height="14" rx="3" fill="#e2e8f0" stroke="#475569" stroke-width="1.5"/>
    <line x1="6" y1="-7" x2="6" y2="7" stroke="#ef4444" stroke-width="2"/>
    <line x1="11" y1="-7" x2="11" y2="7" stroke="#3b82f6" stroke-width="2"/>
    <line x1="16" y1="-7" x2="16" y2="7" stroke="#d97706" stroke-width="2"/>
    <line x1="23" y1="-7" x2="23" y2="7" stroke="#eab308" stroke-width="1.5"/>
    <text x="15" y="-10" font-size="8" font-weight="bold" fill="#64748b" text-anchor="middle">抵抗</text>
  </g>
  <g transform="translate(235, 161)">
    <rect x="0" y="-7" width="30" height="14" rx="3" fill="#e2e8f0" stroke="#475569" stroke-width="1.5"/>
    <line x1="6" y1="-7" x2="6" y2="7" stroke="#ef4444" stroke-width="2"/>
    <line x1="11" y1="-7" x2="11" y2="7" stroke="#3b82f6" stroke-width="2"/>
    <line x1="16" y1="-7" x2="16" y2="7" stroke="#d97706" stroke-width="2"/>
    <line x1="23" y1="-7" x2="23" y2="7" stroke="#eab308" stroke-width="1.5"/>
    <text x="15" y="-10" font-size="8" font-weight="bold" fill="#64748b" text-anchor="middle">抵抗</text>
  </g>

  <!-- 抵抗器からの接続線（青:一番左, 緑:中央, 赤:一番右(LED側)で折り返し） -->
  <!-- R線: 抵抗(265,71) → 右(305,71) → 下(305,182) → 右(380,182) → 上(380,151) -->
  <path id="wire-r" d="M 265 71 L 305 71 L 305 182 L 380 182 L 380 151" class="wire wire-off"/>
  <!-- G線: 抵抗(265,116) → 右(290,116) → 下(290,189) → 右(395,189) → 上(395,151) -->
  <path id="wire-g" d="M 265 116 L 290 116 L 290 189 L 395 189 L 395 151" class="wire wire-off"/>
  <!-- B線: 抵抗(265,161) → 右(275,161) → 下(275,196) → 右(410,196) → 上(410,151) -->
  <path id="wire-b" d="M 265 161 L 275 161 L 275 196 L 410 196 L 410 151" class="wire wire-off"/>

  <!-- 共通GND線 (COMリード線(X:425)から最下部(Y:203)を通り電源マイナス側へ) -->
  <path d="M 425 151 L 425 203 L 75 203 L 75 135" class="wire wire-com"/>

  <!-- フルカラーLED本体ユニット -->
  <g transform="translate(402, 101)">
    <!-- 金属リード線（足） -->
    <line x1="-22" y1="15" x2="-22" y2="50" class="led-pin"/>
    <line x1="-7" y1="15" x2="-7" y2="50" class="led-pin"/>
    <line x1="8" y1="15" x2="8" y2="50" class="led-pin"/>
    <line x1="23" y1="15" x2="23" y2="50" class="led-pin"/>

    <!-- リード線ラベル -->
    <text x="-17" y="38" font-size="8.5" font-weight="bold" fill="#ef4444" text-anchor="middle">R</text>
    <text x="-2" y="38" font-size="8.5" font-weight="bold" fill="#22c55e" text-anchor="middle">G</text>
    <text x="13" y="38" font-size="8.5" font-weight="bold" fill="#3b82f6" text-anchor="middle">B</text>
    <text x="38" y="38" font-size="8.5" font-weight="bold" fill="#475569" text-anchor="middle">COM(−)</text>

    <!-- 内部リフレクター/素子基盤 -->
    <rect x="-35" y="-5" width="70" height="20" rx="3" fill="#cbd5e1" stroke="#94a3b8"/>
    <!-- 発光素子チップ (R, G, B) -->
    <rect x="-20" y="2" width="6" height="4" fill="#ef4444"/>
    <rect x="-3" y="2" width="6" height="4" fill="#22c55e"/>
    <rect x="14" y="2" width="6" height="4" fill="#3b82f6"/>

    <!-- LEDドーム（レンズ） -->
    <path id="led-dome" d="M -30 -5 C -30 -45 30 -45 30 -5 Z" fill="#334155" opacity="0.85" class="led-dome"/>
    <!-- レンズの光沢線 -->
    <path d="M -20 -15 C -15 -32 5 -35 15 -32" stroke="#ffffff" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.5"/>

    <!-- コア表示用小円 -->
    <circle id="led-core" cx="0" cy="-20" r="8" fill="#334155" opacity="0.9" class="led-dome"/>

    <!-- 現在の色名表示 -->
    <text id="color-label" x="0" y="-52" font-size="12" font-weight="bold" fill="#64748b" text-anchor="middle" class="smooth-text">発光色: 消灯 (OFF)</text>
  </g>

  <!-- 下部注釈バナー -->
  <rect x="30" y="224" width="500" height="22" rx="4" fill="#ffffff" stroke="#cbd5e1"/>
  <text id="banner-text" x="280" y="239" font-size="10.5" fill="#334155" text-anchor="middle">
    スイッチを入れると、各色のLEDが点灯して光が混ざります
  </text>
    <!-- ★ 拡大ボタン -->
    <g class="zoom-btn" transform="translate(515, 18)" title="拡大表示">
      <circle cx="12" cy="12" r="13" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
      <text x="12" y="16" font-size="11" text-anchor="middle">🔍️</text>
    </g>
</svg>


          <p class="parts-desc">
            フルカラーLEDは、1つの小さな粒の中に「赤・緑・青」の3色のライトが一緒に入っている部品です。<br><br>
光の三原色をまとめたもの: 絵の具を混ぜると色が変わるように、光の基本である赤・緑・青を組み合わせて様々な色を作ります。<br>
<br>
電気の調整で色を変える: 3つのライトに流す電気のON/OFFや強さを個別に変えることで、黄色・水色・紫・白色など、あらゆる色を自由自在に表現できます。<br>
<br>
<strong>身近な使われ方:</strong> スマホやテレビの画面、きれいなイルミネーションなど、色鮮やかに光る場所の多くでこの仕組みが使われています。
<br><br>
<strong>【色の組み合わせの例】</strong>
<br>
赤 ＋ 緑 ＝ 黄色<br>
緑 ＋ 青 ＝ シアン（水色）<br>
赤 ＋ 青 ＝ マゼンタ（赤紫色）<br>
赤 ＋ 緑 ＋ 青（全部） ＝ 白色
          </p>
        </div>

        <!-- 8. Cdsセルの活用 -->
        <div id="panel-cds" class="parts-panel hidden">
            <h3>CdSセル（光センサー）の活用</h3>
          <!-- CdSセル（光センサー）自動明暗制御回路SVG -->
<svg viewBox="0 0 580 330" class="parts-img" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: auto; font-family: sans-serif;">
  <defs>
    <!-- LED発光グローフィルター -->
    <filter id="cds-led-glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur id="cds-glow-blur" stdDeviation="5" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>

    <!-- 光線用グラデーション -->
    <linearGradient id="ray-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#facc15" stop-opacity="0.1"/>
    </linearGradient>
  </defs>

  <style>
    .label-title { font-size: 14px; font-weight: bold; text-anchor: middle; transition: fill 0.3s; }
    .wire { stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; fill: none; transition: stroke 0.3s; }
    .cds-body { fill: #fed7aa; stroke: #ea580c; stroke-width: 1.5; }
    .cds-pattern { fill: none; stroke: #c2410c; stroke-width: 2; stroke-linecap: round; }
    .led-dome-cds { transition: opacity 0.2s, fill 0.2s; }
    .led-pin { stroke: #94a3b8; stroke-width: 2.5; stroke-linecap: square; }
    .info-label { font-size: 10px; font-weight: bold; }
    .val-label { font-size: 11px; font-weight: bold; fill: #3b82f6; }
    .adaptive-main { transition: fill 0.3s; }
    .adaptive-sub { transition: fill 0.3s; }
    .panel-bg { transition: fill 0.3s, stroke 0.3s; }
    .zoom-btn { cursor: pointer; }
    .zoom-btn:hover circle { fill: #f1f5f9; stroke: #94a3b8; }
  </style>

  <script>
    <![CDATA[
    function updateCdsCircuit(target) {
      let val, svg;
      
      if (typeof target === 'object' && target !== null && target.closest) {
        val = target.value;
        svg = target.closest('svg');
      } else {
        val = target;
        svg = document.querySelector('svg');
      }

      if (!svg) return;

      const p = parseFloat(val); // 0 (暗い) 〜 100 (明るい)
      const ratio = p / 100;
      
      // 1. CdS抵抗値の計算
      const resVal = (100 - p * 0.995).toFixed(1);
      
      // 2. LEDの輝度計算
      const brightness = 0.05 + ratio * 0.95;
      const glowRadius = ratio * 10;

      // 3. カラー補間
      function mix(c1, c2, r) {
        return 'rgb(' + 
          Math.round(c1[0] + (c2[0] - c1[0]) * r) + ',' +
          Math.round(c1[1] + (c2[1] - c1[1]) * r) + ',' +
          Math.round(c1[2] + (c2[2] - c1[2]) * r) + ')';
      }

      const bgFill = mix([15, 23, 42], [248, 250, 252], ratio);
      const bgStroke = mix([51, 65, 85], [226, 232, 240], ratio);
      const textMain = mix([248, 250, 252], [30, 41, 59], ratio);
      const textSub = mix([203, 213, 225], [71, 85, 105], ratio);
      const opBg = mix([30, 41, 59], [255, 255, 255], ratio);
      const opStroke = mix([71, 85, 105], [203, 213, 225], ratio);
      const wireStroke = mix([148, 163, 184], [71, 85, 105], ratio);

      const bgPanel = svg.querySelector('#bg-panel');
      if (bgPanel) {
        bgPanel.setAttribute('fill', bgFill);
        bgPanel.setAttribute('stroke', bgStroke);
      }
      const opPanel = svg.querySelector('#op-panel');
      if (opPanel) {
        opPanel.setAttribute('fill', opBg);
        opPanel.setAttribute('stroke', opStroke);
      }
      const bannerPanel = svg.querySelector('#banner-panel');
      if (bannerPanel) {
        bannerPanel.setAttribute('fill', opBg);
        bannerPanel.setAttribute('stroke', opStroke);
      }

      const wires = svg.querySelectorAll('.wire');
      wires.forEach(w => w.style.stroke = wireStroke);

      const mainTexts = svg.querySelectorAll('.adaptive-main');
      mainTexts.forEach(t => t.style.fill = textMain);

      const subTexts = svg.querySelectorAll('.adaptive-sub');
      subTexts.forEach(t => t.style.fill = textSub);

      const dome = svg.querySelector('#cds-led-dome');
      const glow = svg.querySelector('#cds-glow-blur');
      const core = svg.querySelector('#cds-led-core');
      
      if (dome) dome.setAttribute('opacity', (0.2 + brightness * 0.8).toFixed(2));
      if (glow) glow.setAttribute('stdDeviation', glowRadius.toFixed(1));
      if (core) core.setAttribute('fill-opacity', brightness.toFixed(2));

      const rays = svg.querySelector('#cds-rays');
      if (rays) rays.setAttribute('opacity', ratio.toFixed(2));

      const txtLight = svg.querySelector('#txt-light');
      if (txtLight) txtLight.textContent = Math.round(p) + '%';
      
      const txtRes = svg.querySelector('#txt-res');
      if (txtRes) txtRes.textContent = resVal + ' kΩ';
      
      const txtCurrent = svg.querySelector('#txt-current');
      if (txtCurrent) {
        const current = (p * 0.12).toFixed(1);
        txtCurrent.textContent = current + ' mA';
      }

      const statusText = svg.querySelector('#cds-status-text');
      if (statusText) {
        if (p < 25) {
          statusText.textContent = '【暗い状態】周囲が暗くなるとCdSの抵抗が極めて大きく(約' + resVal + 'kΩ)なり、LEDは消灯します。';
        } else if (p < 75) {
          statusText.textContent = '【やや明るい状態】光を受けるとCdSの抵抗が下がり、電流が流れてLEDが薄く点灯します。';
        } else {
          statusText.textContent = '【明るい状態】CdSの抵抗が大幅に低下(約' + resVal + 'kΩ)し、十分な電流が流れてLEDが強く点灯します。';
        }
      }
    }

    window.addEventListener('DOMContentLoaded', () => {
      document.querySelectorAll('#cds-slider').forEach(input => updateCdsCircuit(input));
    });
    ]]>
  <\/script>

  <!-- 外枠パネル -->
  <rect id="bg-panel" x="10" y="10" width="560" height="310" rx="10" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.5" class="panel-bg"/>
  <text x="290" y="34" class="label-title adaptive-main" fill="#1e293b">☀️ CdS（光センサー）によるLED明暗制御回路</text>

  <!-- 回路配線 -->
  <path d="M 68 95 L 68 62 L 195 62" class="wire"/>
  <path d="M 235 62 L 315 62" class="wire"/>
  <!-- 抵抗器 -> LED手前で折返し -> アノード(+)下端へ接続 -->
  <path d="M 345 62 L 443 62 L 443 152 L 461 152 L 461 147" class="wire"/>
  <!-- カソード(-)下端 -> 乾電池(-) -->
  <path d="M 475 132 L 475 167 L 92 167 L 92 132" class="wire"/>

  <!-- 電源 (乾電池 3.0V) -->
  <g transform="translate(56, 99)">
    <rect x="0" y="0" width="24" height="38" rx="3" fill="#334155" stroke="#1e293b" stroke-width="1.5"/>
    <rect x="7" y="-4" width="10" height="4" rx="1" fill="#94a3b8"/>
    <text x="12" y="14" fill="#f8fafc" font-size="9" font-weight="bold" text-anchor="middle">+</text>
    <text x="12" y="31" fill="#94a3b8" font-size="9" font-weight="bold" text-anchor="middle">-</text>

    <rect x="24" y="0" width="24" height="38" rx="3" fill="#334155" stroke="#1e293b" stroke-width="1.5"/>
    <rect x="31" y="-4" width="10" height="4" rx="1" fill="#94a3b8"/>
    <text x="36" y="14" fill="#f8fafc" font-size="9" font-weight="bold" text-anchor="middle">+</text>
    <text x="36" y="31" fill="#94a3b8" font-size="9" font-weight="bold" text-anchor="middle">-</text>

    <text x="54" y="23" font-size="9" font-weight="bold" class="adaptive-main" fill="#0f172a" text-anchor="start">乾電池 3.0V</text>
  </g>

  <!-- 電池直列接続線 -->
  <path d="M 68 132 L 68 141 L 80 141 L 80 95 L 92 95" stroke="#38bdf8" stroke-width="1.5" fill="none"/>

  <!-- 光線エフェクト -->
  <g id="cds-rays" opacity="0.5" style="transition: opacity 0.2s;">
    <polygon points="190,30 205,30 220,50 205,50" fill="url(#ray-grad)"/>
    <polygon points="215,26 230,26 227,52 212,52" fill="url(#ray-grad)"/>
    <polygon points="235,32 247,32 233,53 221,53" fill="url(#ray-grad)"/>
  </g>

  <!-- CdSセル -->
  <g transform="translate(215, 62)">
    <line x1="-20" y1="0" x2="-12" y2="0" stroke="#94a3b8" stroke-width="2"/>
    <line x1="12" y1="0" x2="20" y2="0" stroke="#94a3b8" stroke-width="2"/>
    <circle cx="0" cy="0" r="14" class="cds-body"/>
    <path d="M -8 -6 C -4 -6, -4 -2, -8 -2 C -12 -2, -12 2, -8 2 C -4 2, -4 6, -8 6 M 8 -6 C 4 -6, 4 -2, 8 -2 C 12 -2, 12 2, 8 2 C 4 2, 4 6, 8 6" class="cds-pattern"/>
    <path d="M -7 -6 L 7 -6 M -7 -2 L 7 -2 M -7 2 L 7 2 M -7 6 L 7 6" stroke="#ea580c" stroke-width="1" opacity="0.4"/>
    <text x="0" y="25" font-size="9.5" font-weight="bold" fill="#ea580c" text-anchor="middle">CdSセル</text>
    <text x="0" y="35" font-size="8" class="adaptive-sub" fill="#64748b" text-anchor="middle">(光センサー)</text>
  </g>

  <!-- 保護抵抗器 -->
  <g transform="translate(330, 62)">
    <rect x="-15" y="-7" width="30" height="14" rx="3" fill="#e2e8f0" stroke="#475569" stroke-width="1.5"/>
    <line x1="-8" y1="-7" x2="-8" y2="7" stroke="#ef4444" stroke-width="2"/>
    <line x1="-3" y1="-7" x2="-3" y2="7" stroke="#ef4444" stroke-width="2"/>
    <line x1="2" y1="-7" x2="2" y2="7" stroke="brown" stroke-width="2"/>
    <line x1="9" y1="-7" x2="9" y2="7" stroke="#eab308" stroke-width="1.5"/>
    <text x="0" y="18" font-size="9" font-weight="bold" class="adaptive-sub" fill="#64748b" text-anchor="middle">保護抵抗</text>
  </g>

  <!-- 発光LED -->
  <g transform="translate(468, 72)">
    <!-- 発光ドーム & コア -->
    <path id="cds-led-dome" d="M -16 -10 C -16 -38 16 -38 16 -10 Z" fill="#eab308" opacity="0.6" filter="url(#cds-led-glow)" class="led-dome-cds"/>
    <rect x="-18" y="-10" width="36" height="6" rx="2" fill="#ca8a04"/>
    <circle id="cds-led-core" cx="0" cy="-22" r="6" fill="#fef08a" fill-opacity="0.5"/>

    <!-- 下向きリード線 -->
    <line x1="-7" y1="-4" x2="-7" y2="75" class="led-pin"/>
    <line x1="7" y1="-4" x2="7" y2="60" class="led-pin"/>

    <!-- 極性 & リード長表記 -->
    <text x="-28" y="45" font-size="9" font-weight="bold" fill="#ef4444" text-anchor="end">アノード (+)</text>
    <text x="-28" y="56" font-size="7.5" fill="#ef4444" text-anchor="end">（長足）</text>

    <text x="14" y="45" font-size="9" font-weight="bold" fill="#3b82f6" text-anchor="start">カソード (-)</text>
    <text x="14" y="56" font-size="7.5" fill="#3b82f6" text-anchor="start">（短足）</text>

    <text x="22" y="-10" font-size="10.5" font-weight="bold" class="adaptive-main" fill="#1e293b" text-anchor="start">LED</text>
  </g>

  <!-- インタラクティブ操作エリア -->
  <g transform="translate(30, 185)">
    <rect id="op-panel" x="0" y="0" width="520" height="80" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5" class="panel-bg"/>

    <!-- スライダータイトル -->
    <text x="18" y="24" font-size="11" font-weight="bold" class="adaptive-main" fill="#1e293b">☀️ 周囲の明るさ（光度）を調節:</text>

    <!-- Range スライダー -->
    <foreignObject x="18" y="32" width="230" height="35">
      <input type="range" id="cds-slider" min="0" max="100" value="0" oninput="updateCdsCircuit(this)" style="width: 95%; cursor: pointer; vertical-align: middle;"/>
    </foreignObject>

    <!-- アイコン表示 -->
    <text x="18" y="68" font-size="10" class="adaptive-sub" fill="#64748b">🌑 暗い (0%)</text>
    <text x="150" y="68" font-size="10" fill="#ea580c" font-weight="bold">☀️ 明るい (100%)</text>

    <!-- ステータスメーター -->
    <line x1="265" y1="10" x2="265" y2="70" stroke="#cbd5e1" stroke-width="1.5"/>

    <text x="290" y="26" class="info-label adaptive-sub" fill="#475569">周囲の光度:</text>
    <text id="txt-light" x="390" y="26" class="val-label">0%</text>

    <text x="290" y="45" class="info-label adaptive-sub" fill="#475569">CdSセルの抵抗値:</text>
    <text id="txt-res" x="390" y="45" class="val-label" fill="#ea580c">100.0 kΩ</text>

    <text x="290" y="64" class="info-label adaptive-sub" fill="#475569">回路を流れる電流:</text>
    <text id="txt-current" x="390" y="64" class="val-label" fill="#16a34a">0.0 mA</text>
  </g>

  <!-- 下部解説バナー -->
  <rect id="banner-panel" x="30" y="277" width="520" height="30" rx="5" fill="#f1f5f9" stroke="#cbd5e1" class="panel-bg"/>
  <text id="cds-status-text" x="290" y="296" font-size="10" font-weight="bold" class="adaptive-main" fill="#334155" text-anchor="middle">
    【暗い状態】周囲が暗くなるとCdSの抵抗が極めて大きく(約100.0kΩ)なり、LEDは消灯します。
  </text>

  <!-- ★ 拡大ボタン -->
  <g class="zoom-btn" transform="translate(535, 20)" title="拡大表示">
    <circle cx="12" cy="12" r="12" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2"/>
    <text x="12" y="16" font-size="11" text-anchor="middle">🔍</text>
  </g>
</svg>


          <p class="parts-desc">
            光の強さによって抵抗値が変化するセンサーです。明るい場所では抵抗が小さくなり、暗い場所では抵抗が大きくなります。トランジスタと併用することで夜間自動点灯ライトなどに使用されます。
          </p>
        </div>

        <!-- 9. トランジスタの活用 -->
<div id="panel-transistor" class="parts-panel hidden">
    <h3>トランジスタの活用</h3>
          <!-- 1. NPNとPNP -->
<section style="margin-bottom: 32px;">
    <h4 style="margin-bottom: 12px; color: #1e293b;">1. NPNとPNPトランジスタの比較</h4>
  
  <p class="parts-desc" style="margin-bottom: 16px;">
  トランジスタには <strong>NPN型</strong> と <strong>PNP型</strong> の2種類があります。この2つは、回路記号の矢印の向きだけでなく、<b>「電流が流れる向き」</b>や<b>「スイッチをONにするための合図（＋を流すか、0Vに落とすか）」</b>が正反対という違いがあります。
</p>

<!-- NPN vs PNP 比較 SVG 図解 -->
<svg viewBox="0 0 700 320" class="parts-img" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: auto; max-height: none; background: #ffffff;">
  <style>
    .pin-label { font-size: 12px; font-weight: bold; fill: #0f172a; }
    .wire-line { stroke: #334155; stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; }
    .arrow-pos { fill: #ef4444; stroke: #ef4444; stroke-width: 0.5; stroke-linejoin: round; }
    .box-npn { fill: #eff6ff; stroke: #3b82f6; stroke-width: 1.5; rx: 8; }
    .box-pnp { fill: #fef2f2; stroke: #ef4444; stroke-width: 1.5; rx: 8; }
    .badge-npn { fill: #2563eb; }
    .badge-pnp { fill: #dc2626; }
    .condition-box { fill: #ffffff; stroke: #cbd5e1; stroke-width: 1; rx: 6; }
    .desc-title { font-size: 12px; font-weight: bold; }
    .zoom-btn { cursor: pointer; }
    .zoom-btn:hover circle { fill: #f1f5f9; stroke: #94a3b8; }
  </style>

  <!-- 背景パネル -->
  <rect x="10" y="10" width="330" height="300" class="box-npn" />
  <rect x="360" y="10" width="330" height="300" class="box-pnp" />

  <!-- ================= NPN型エリア (左) ================= -->
  <g transform="translate(175, 35)">
    <rect x="-70" y="-12" width="140" height="24" rx="12" class="badge-npn" />
    <text x="0" y="4" fill="#ffffff" font-size="12" font-weight="bold" text-anchor="middle">NPN型 (ローサイド用)</text>
  </g>

  <!-- NPN 回路記号 -->
  <g transform="translate(175, 125)">
    <!-- 外枠円 -->
    <circle cx="0" cy="0" r="32" fill="#ffffff" stroke="#3b82f6" stroke-width="2" />
    <!-- ベース板 -->
    <line x1="-12" y1="-18" x2="-12" y2="18" stroke="#1e293b" stroke-width="3.5" stroke-linecap="round"/>
    <!-- ベース(B) 配線 -->
    <line x1="-40" y1="0" x2="-12" y2="0" class="wire-line" />
    <text x="-48" y="4" class="pin-label" text-anchor="end">B (ベース)</text>

    <!-- コレクタ(C) 配線 -->
    <line x1="-12" y1="-10" x2="16" y2="-22" stroke="#1e293b" stroke-width="2.5" />
    <line x1="16" y1="-22" x2="16" y2="-45" class="wire-line" />
    <text x="22" y="-35" class="pin-label">C (コレクタ)</text>

    <!-- エミッタ(E) 配線 + 矢印 (外向き ↘) -->
    <line x1="-12" y1="10" x2="16" y2="22" stroke="#1e293b" stroke-width="2.5" />
    <line x1="16" y1="22" x2="16" y2="45" class="wire-line" />
    <g transform="translate(16, 22) rotate(23.2)">
      <polygon points="0,0 -11,-5 -11,5" class="arrow-pos" />
    </g>
    <text x="22" y="42" class="pin-label">E (エミッタ)</text>
  </g>

  <!-- NPN 条件説明ボックス -->
  <g transform="translate(30, 200)">
    <rect x="0" y="0" width="290" height="95" class="condition-box" />
    <text x="15" y="22" class="desc-title" fill="#1d4ed8">⚡ ONになる条件 (制御電圧)</text>
    <text x="15" y="42" font-size="11" fill="#334155">・ベース(B)に <tspan font-weight="bold" fill="#dc2626">＋電圧 (Hレベル)</tspan> を加える</text>
    <text x="15" y="60" font-size="11" fill="#334155">・主電流の流れ: <tspan font-weight="bold" fill="#059669">C ➔ E</tspan> (コレクタからエミッタへ)</text>
    <text x="15" y="78" font-size="11" fill="#64748b">💡 負荷(モーター/LED)をVCC(電源)側に接続</text>
  </g>

  <!-- ================= PNP型エリア (右) ================= -->
  <g transform="translate(525, 35)">
    <rect x="-70" y="-12" width="140" height="24" rx="12" class="badge-pnp" />
    <text x="0" y="4" fill="#ffffff" font-size="12" font-weight="bold" text-anchor="middle">PNP型 (ハイサイド用)</text>
  </g>

  <!-- PNP 回路記号 -->
  <g transform="translate(525, 125)">
    <!-- 外枠円 -->
    <circle cx="0" cy="0" r="32" fill="#ffffff" stroke="#ef4444" stroke-width="2" />
    <!-- ベース板 -->
    <line x1="-12" y1="-18" x2="-12" y2="18" stroke="#1e293b" stroke-width="3.5" stroke-linecap="round"/>
    <!-- ベース(B) 配線 -->
    <line x1="-40" y1="0" x2="-12" y2="0" class="wire-line" />
    <text x="-48" y="4" class="pin-label" text-anchor="end">B (ベース)</text>

    <!-- コレクタ(C) 配線 (上側) -->
    <line x1="-12" y1="-10" x2="16" y2="-22" stroke="#1e293b" stroke-width="2.5" />
    <line x1="16" y1="-22" x2="16" y2="-45" class="wire-line" />
    <text x="22" y="-35" class="pin-label">C (コレクタ)</text>

    <!-- エミッタ(E) 配線 + 矢印 (下側・内向き ↖) -->
    <line x1="-12" y1="10" x2="16" y2="22" stroke="#1e293b" stroke-width="2.5" />
    <line x1="16" y1="22" x2="16" y2="45" class="wire-line" />
    <!-- ベース側(-12, 10)を指す内向き矢印 -->
    <g transform="translate(-12, 10) rotate(23.2)">
      <polygon points="0,0 11,-5 11,5" class="arrow-pos" />
    </g>
    <text x="22" y="42" class="pin-label">E (エミッタ)</text>
  </g>

  <!-- PNP 条件説明ボックス -->
  <g transform="translate(380, 200)">
    <rect x="0" y="0" width="290" height="95" class="condition-box" />
    <text x="15" y="22" class="desc-title" fill="#b91c1c">⚡ ONになる条件 (制御電圧)</text>
    <text x="15" y="42" font-size="11" fill="#334155">・ベース(B)を <tspan font-weight="bold" fill="#2563eb">0V / GND (Lレベル)</tspan> に下げる</text>
    <text x="15" y="60" font-size="11" fill="#334155">・主電流の流れ: <tspan font-weight="bold" fill="#059669">E ➔ C</tspan> (エミッタからコレクタへ)</text>
    <text x="15" y="78" font-size="11" fill="#64748b">💡 負荷(センサー/機器)をGND(接地)側に接続</text>
  </g>

  <!-- ★ 拡大ボタン -->
  <g class="zoom-btn" transform="translate(650, 18)" title="拡大表示">
    <circle cx="12" cy="12" r="14" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
    <text x="12" y="16" font-size="12" text-anchor="middle">🔍</text>
  </g>
</svg>


  <!-- 具体的な使用例（NPNとPNPの使い分け） -->
<div style="margin-top: 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px;">
  <h5 style="margin: 0 0 12px 0; color: #0f172a; font-size: 0.95rem; font-weight: bold; display: flex; align-items: center; gap: 6px;">
    💡 身近な生活での使われ方（NPNとPNPの使い分け）
  </h5>
  
  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px; font-size: 0.85rem; line-height: 1.6;">
    <!-- NPNの使用例 -->
    <div style="background: #ffffff; padding: 12px; border-radius: 6px; border-left: 4px solid #3b82f6; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
      <strong style="color: #1d4ed8; display: block; margin-bottom: 4px;">1. NPNトランジスタ（パーツを動かす基本スイッチ）</strong>
      <p style="margin: 0 0 6px 0; color: #475569;">
        <strong>【身近な例】</strong> <b>人感センサーライト・防犯ブザー・自動扇風機</b>
      </p>
      <p style="margin: 0; color: #334155;">
        <strong>【解説】</strong> センサーなどから「＋の電気信号」が届いた時だけ、大きな電流を流してライトやブザー、モーターを動かします。「合図が来たら動かす」一番基本のスイッチです。
      </p>
    </div>

    <!-- PNPの使用例 -->
    <div style="background: #ffffff; padding: 12px; border-radius: 6px; border-left: 4px solid #ef4444; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
      <strong style="color: #b91c1c; display: block; margin-bottom: 4px;">2. PNPトランジスタ（電源を切り替えるスイッチ）</strong>
      <p style="margin: 0 0 6px 0; color: #475569;">
        <strong>【身近な例】</strong> <b>停電時に自動で点く非常灯・スマホの省エネモード</b>
      </p>
      <p style="margin: 0; color: #334155;">
        <strong>【解説】</strong> 「普段の電気が切れた（0Vになった）時にバッテリーへ自動で切り替えてライトを点ける」など、電源そのものをON/OFFしたり節電したりする場面で使われます。
      </p>
    </div>
  </div>
  
  <!-- 補足解説 -->
  <div style="margin-top: 12px; padding-top: 10px; border-top: 1px stroke #e2e8f0; font-size: 0.8rem; color: #64748b;">
    ※ ラジコンカーなどでモーターを「前進・バック（右回転・左回転）」させる回路では、NPNとPNPをペアで組み合わせて電流の向きを切り替えています。
  </div>
</div>
</section>

    <!-- 2. トランジスタ自動点灯 常夜灯 -->
  <section style="margin-bottom: 32px;">
    <h4 style="margin-bottom: 12px; color: #1e293b;">2. トランジスタ自動点灯回路</h4>
  <!-- トランジスタ自動点灯回路SVG -->
  <svg viewBox="0 0 580 330" class="parts-img" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: auto; font-family: sans-serif;">
    <defs>
      <!-- LED発光グローフィルター -->
      <filter id="tr-led-glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur id="tr-glow-blur" stdDeviation="0" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>

      <!-- 光線用グラデーション -->
      <linearGradient id="tr-ray-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fef08a" stop-opacity="0.9"/>
        <stop offset="100%" stop-color="#facc15" stop-opacity="0.1"/>
      </linearGradient>
    </defs>

    <style>
      .label-title { font-size: 14px; font-weight: bold; text-anchor: middle; transition: fill 0.3s; }
      .wire { stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; fill: none; transition: stroke 0.3s; }
      .cds-body { fill: #fed7aa; stroke: #ea580c; stroke-width: 1.5; }
      .cds-pattern { fill: none; stroke: #c2410c; stroke-width: 2; stroke-linecap: round; }
      .led-dome-tr { transition: opacity 0.2s, fill 0.2s; }
      .led-pin { stroke: #94a3b8; stroke-width: 2.5; stroke-linecap: square; }
      .info-label { font-size: 10px; font-weight: bold; }
      .val-label { font-size: 11px; font-weight: bold; fill: #3b82f6; }
      .adaptive-main { transition: fill 0.3s; }
      .adaptive-sub { transition: fill 0.3s; }
      .panel-bg { transition: fill 0.3s, stroke 0.3s; }
      .pin-label-plus { font-size: 8.5px; font-weight: bold; fill: #ef4444; }
      .pin-label-minus { font-size: 8.5px; font-weight: bold; fill: #3b82f6; }
      .zoom-btn { cursor: pointer; }
      .zoom-btn:hover circle { fill: #f1f5f9; stroke: #94a3b8; }
    </style>

    <script>
      <![CDATA[
      function updateNightlightCircuit(target) {
        let val, svg;
        
        if (typeof target === 'object' && target !== null && target.closest) {
          val = target.value;
          svg = target.closest('svg');
        } else {
          val = target;
          svg = document.querySelector('svg');
        }

        if (!svg) return;

        const p = parseFloat(val); // 0 (暗い) 〜 100 (明るい)
        const ratio = p / 100;
        
        // 1. CdS抵抗値の計算 (暗い: 100kΩ 〜 明るい: 0.5kΩ)
        const cdsRes = (100 - p * 0.995).toFixed(1);
        
        // 2. 常夜灯回路の動作判定 (明るさ40%未満でON)
        const isDark = p < 40;
        const trStatus = isDark ? 'ON (導通)' : 'OFF (遮断)';
        const ledStatus = isDark ? '点灯 (ON)' : '消灯 (OFF)';
        
        // LED輝度 & グロー設定
        const darkRatio = Math.max(0, (40 - p) / 40);
        const brightness = isDark ? (0.3 + darkRatio * 0.7) : 0.05;
        const glowRadius = isDark ? (3 + darkRatio * 7) : 0;

        // 3. カラー補間処理
        function mix(c1, c2, r) {
          return 'rgb(' + 
            Math.round(c1[0] + (c2[0] - c1[0]) * r) + ',' +
            Math.round(c1[1] + (c2[1] - c1[1]) * r) + ',' +
            Math.round(c1[2] + (c2[2] - c1[2]) * r) + ')';
        }

        const bgFill = mix([15, 23, 42], [248, 250, 252], ratio);
        const bgStroke = mix([51, 65, 85], [226, 232, 240], ratio);
        const textMain = mix([248, 250, 252], [30, 41, 59], ratio);
        const textSub = mix([203, 213, 225], [71, 85, 105], ratio);
        const opBg = mix([30, 41, 59], [255, 255, 255], ratio);
        const opStroke = mix([71, 85, 105], [203, 213, 225], ratio);
        const wireStroke = mix([148, 163, 184], [71, 85, 105], ratio);

        const bgPanel = svg.querySelector('#tr-bg-panel');
        if (bgPanel) {
          bgPanel.setAttribute('fill', bgFill);
          bgPanel.setAttribute('stroke', bgStroke);
        }
        const opPanel = svg.querySelector('#tr-op-panel');
        if (opPanel) {
          opPanel.setAttribute('fill', opBg);
          opPanel.setAttribute('stroke', opStroke);
        }
        const bannerPanel = svg.querySelector('#tr-banner-panel');
        if (bannerPanel) {
          bannerPanel.setAttribute('fill', opBg);
          bannerPanel.setAttribute('stroke', opStroke);
        }

        const wires = svg.querySelectorAll('.wire-std');
        wires.forEach(w => w.style.stroke = wireStroke);

        const wireBase = svg.querySelector('#tr-wire-base');
        const wireColl = svg.querySelector('#tr-wire-coll');
        if (wireBase) wireBase.style.stroke = isDark ? '#f59e0b' : wireStroke;
        if (wireColl) wireColl.style.stroke = isDark ? '#ef4444' : wireStroke;

        const mainTexts = svg.querySelectorAll('.adaptive-main');
        mainTexts.forEach(t => t.style.fill = textMain);

        const subTexts = svg.querySelectorAll('.adaptive-sub');
        subTexts.forEach(t => t.style.fill = textSub);

        const dome = svg.querySelector('#tr-led-dome');
        const glow = svg.querySelector('#tr-glow-blur');
        const core = svg.querySelector('#tr-led-core');
        
        if (dome) {
          dome.setAttribute('opacity', isDark ? (0.4 + darkRatio * 0.6).toFixed(2) : '0.15');
          dome.setAttribute('fill', isDark ? '#ef4444' : '#64748b');
        }
        if (glow) glow.setAttribute('stdDeviation', glowRadius.toFixed(1));
        if (core) {
          core.setAttribute('fill-opacity', isDark ? brightness.toFixed(2) : '0');
        }

        const rays = svg.querySelector('#tr-rays');
        if (rays) rays.setAttribute('opacity', ratio.toFixed(2));

        const txtLight = svg.querySelector('#tr-txt-light');
        if (txtLight) txtLight.textContent = Math.round(p) + '%';
        
        const txtTr = svg.querySelector('#tr-txt-tr');
        if (txtTr) {
          txtTr.textContent = trStatus;
          txtTr.setAttribute('fill', isDark ? '#22c55e' : textSub);
        }
        
        const txtLed = svg.querySelector('#tr-txt-led');
        if (txtLed) {
          txtLed.textContent = ledStatus;
          txtLed.setAttribute('fill', isDark ? '#ef4444' : textSub);
        }

        const statusText = svg.querySelector('#tr-status-text');
        if (statusText) {
          if (p < 40) {
            statusText.textContent = '【暗い状態】CdSが高抵抗(' + cdsRes + 'kΩ)になり、ベース(B)に電流が流れトランジスタがON→LEDが自動点灯！';
          } else {
            statusText.textContent = '【明るい状態】CdSが低抵抗(' + cdsRes + 'kΩ)になり、ベース(B)の電圧が下がってトランジスタOFF→LED消灯。';
          }
        }
      }
      
      window.addEventListener('DOMContentLoaded', () => {
        document.querySelectorAll('#tr-slider').forEach(input => updateNightlightCircuit(input));
      });
      ]]>
    <\/script>

    <!-- 外枠パネル -->
    <rect id="tr-bg-panel" x="10" y="10" width="560" height="310" rx="10" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.5" class="panel-bg"/>
    <text x="290" y="34" class="label-title adaptive-main" fill="#1e293b">🌙 トランジスタによる自動点灯回路</text>

    <!-- ==================== 回路配線 ==================== -->
    <!-- 電源(+)ライン -->
    <path d="M 68 95 L 68 50 L 452 50" class="wire wire-std"/>
    <path d="M 195 50 L 195 72" class="wire wire-std"/> <!-- 5.6k抵抗(+)へ -->
    <path d="M 452 50 L 452 55" class="wire wire-std"/> <!-- 220Ω抵抗(+)へ -->

    <!-- 電源(-)GNDライン -->
    <path d="M 92 132 L 92 165 L 330 165" class="wire wire-std"/>
    <path d="M 195 148 L 195 165" class="wire wire-std"/> <!-- CdS(-)GNDへ -->
    <path d="M 330 148 L 330 165" class="wire wire-std"/> <!-- トランジスタE(エミッタ)GNDへ -->

    <!-- 分圧ノード → トランジスタB(ベース) -->
    <path d="M 195 98 L 195 118" class="wire wire-std"/> <!-- 抵抗とCdSの接続 -->
    <path id="tr-wire-base" d="M 195 108 L 300 108 L 300 133 L 305 133" class="wire" stroke="#94a3b8"/>

    <!-- 220Ω抵抗 → LEDアノード(+) -->
    <path d="M 452 81 L 452 95" class="wire wire-std"/>

    <!-- トランジスタC(コレクタ) → LEDの−極へ下から接続 -->
    <path id="tr-wire-coll" d="M 330 115 L 392 115 L 392 152 L 452 152 L 452 143" class="wire" stroke="#94a3b8"/>

    <!-- ==================== コンポーネント配置 ==================== -->
    <!-- 電源 (乾電池 3.0V) -->
    <g transform="translate(56, 99)">
      <rect x="0" y="0" width="24" height="38" rx="3" fill="#334155" stroke="#1e293b" stroke-width="1.5"/>
      <rect x="7" y="-4" width="10" height="4" rx="1" fill="#94a3b8"/>
      <text x="12" y="14" fill="#f8fafc" font-size="9" font-weight="bold" text-anchor="middle">+</text>
      <text x="12" y="31" fill="#94a3b8" font-size="9" font-weight="bold" text-anchor="middle">-</text>

      <rect x="24" y="0" width="24" height="38" rx="3" fill="#334155" stroke="#1e293b" stroke-width="1.5"/>
      <rect x="31" y="-4" width="10" height="4" rx="1" fill="#94a3b8"/>
      <text x="36" y="14" fill="#f8fafc" font-size="9" font-weight="bold" text-anchor="middle">+</text>
      <text x="36" y="31" fill="#94a3b8" font-size="9" font-weight="bold" text-anchor="middle">-</text>

      <text x="54" y="23" font-size="9" font-weight="bold" class="adaptive-main" fill="#0f172a" text-anchor="start">乾電池 3.0V</text>
    </g>

    <!-- 電池直列接続線 -->
    <path d="M 68 132 L 68 141 L 80 141 L 80 95 L 92 95" stroke="#38bdf8" stroke-width="1.5" fill="none"/>

    <!-- 光線エフェクト -->
    <g id="tr-rays" opacity="0.2" style="transition: opacity 0.2s;">
      <polygon points="170,80 185,80 200,120 185,120" fill="url(#tr-ray-grad)"/>
      <polygon points="195,76 210,76 207,122 192,122" fill="url(#tr-ray-grad)"/>
    </g>

    <!-- 5.6kΩ 抵抗器 (分圧用) -->
    <g transform="translate(195, 85)">
      <line x1="0" y1="-13" x2="0" y2="-18" stroke="#94a3b8" stroke-width="2"/>
      <line x1="0" y1="13" x2="0" y2="18" stroke="#94a3b8" stroke-width="2"/>
      <rect x="-12" y="-13" width="24" height="26" rx="3" fill="#e2e8f0" stroke="#475569" stroke-width="1.5"/>
      <line x1="-12" y1="-6" x2="12" y2="-6" stroke="#1e3a8a" stroke-width="2"/>
      <line x1="-12" y1="0" x2="12" y2="0" stroke="#008000" stroke-width="2"/>
      <line x1="-12" y1="6" x2="12" y2="6" stroke="#ef4444" stroke-width="2"/>
      <text x="-16" y="4" font-size="8.5" font-weight="bold" class="adaptive-sub" fill="#64748b" text-anchor="end">5.6kΩ</text>
    </g>

    <!-- CdSセル (センサー) -->
    <g transform="translate(195, 133)">
      <line x1="0" y1="-13" x2="0" y2="-15" stroke="#94a3b8" stroke-width="2"/>
      <line x1="0" y1="13" x2="0" y2="15" stroke="#94a3b8" stroke-width="2"/>
      <circle cx="0" cy="0" r="13" class="cds-body"/>
      <path d="M -7 -5 C -3 -5, -3 -1, -7 -1 C -11 -1, -11 3, -7 3 C -3 3, -3 7, -7 7 M 7 -5 C 3 -5, 3 -1, 7 -1 C 11 -1, 11 3, 7 3 C 3 3, 3 7, 7 7" class="cds-pattern"/>
      <text x="-16" y="4" font-size="8.5" font-weight="bold" fill="#ea580c" text-anchor="end">CdSセル</text>
    </g>

    <!-- NPNトランジスタ -->
    <g transform="translate(315, 133)">
      <path d="M -10 -15 L -10 15" stroke="#475569" stroke-width="3"/>
      <line x1="-20" y1="0" x2="-10" y2="0" stroke="#94a3b8" stroke-width="2"/> <!-- B -->
      <line x1="-10" y1="-8" x2="15" y2="-18" stroke="#94a3b8" stroke-width="2"/> <!-- C -->
      <line x1="-10" y1="8" x2="15" y2="18" stroke="#94a3b8" stroke-width="2"/>  <!-- E -->
      <polygon points="12,16 15,18 8,20" fill="#475569"/> <!-- エミッタ矢印 -->

      <text x="-23" y="-3" font-size="8" class="adaptive-main" font-weight="bold" fill="#1e293b" text-anchor="end">B</text>
      <text x="18" y="-20" font-size="8" class="adaptive-main" font-weight="bold" fill="#1e293b" text-anchor="start">C</text>
      <text x="18" y="21" font-size="8" class="adaptive-main" font-weight="bold" fill="#1e293b" text-anchor="start">E</text>
      <text x="2" y="-32" font-size="9" font-weight="bold" class="adaptive-sub" fill="#64748b" text-anchor="middle">NPNトランジスタ</text>
    </g>

    <!-- 220Ω 保護抵抗器 -->
    <g transform="translate(452, 68)">
      <line x1="0" y1="-13" x2="0" y2="-18" stroke="#94a3b8" stroke-width="2"/>
      <line x1="0" y1="13" x2="0" y2="18" stroke="#94a3b8" stroke-width="2"/>
      <rect x="-12" y="-13" width="24" height="26" rx="3" fill="#e2e8f0" stroke="#475569" stroke-width="1.5"/>
      <line x1="-12" y1="-6" x2="12" y2="-6" stroke="#ef4444" stroke-width="2"/>
      <line x1="-12" y1="0" x2="12" y2="0" stroke="#ef4444" stroke-width="2"/>
      <line x1="-12" y1="6" x2="12" y2="6" stroke="#d97706" stroke-width="2"/>
      <text x="16" y="4" font-size="8.5" font-weight="bold" class="adaptive-sub" fill="#64748b" text-anchor="start">220Ω</text>
    </g>

    <!-- 発光LED -->
    <g transform="translate(452, 120)">
      <line x1="0" y1="-25" x2="0" y2="-15" class="led-pin"/> <!-- 上側ピン：アノード(+) -->
      <line x1="0" y1="0" x2="0" y2="23" class="led-pin"/>      <!-- 下側ピン：カソード(-) -->
      
      <!-- 極性表記 -->
      <text x="-8" y="-18" class="pin-label-plus" text-anchor="end">+</text>
      <text x="-8" y="18" class="pin-label-minus" text-anchor="end">-</text>
      
      <path id="tr-led-dome" d="M -15 -10 C -15 -32 15 -32 15 -10 Z" fill="#ef4444" opacity="0.9" filter="url(#tr-led-glow)" class="led-dome-tr"/>
      <rect x="-17" y="-10" width="34" height="5" rx="1.5" fill="#94a3b8"/>
      <circle id="tr-led-core" cx="0" cy="-20" r="5" fill="#fef08a" fill-opacity="0.8"/>
      <text x="22" y="-5" font-size="9.5" font-weight="bold" fill="#ef4444" text-anchor="start">LED</text>
    </g>

    <!-- インタラクティブ操作エリア -->
    <g transform="translate(30, 185)">
      <rect id="tr-op-panel" x="0" y="0" width="520" height="80" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5" class="panel-bg"/>

      <text x="18" y="24" font-size="11" font-weight="bold" class="adaptive-main" fill="#1e293b">☀️ 周囲の明るさ（光度）を調節:</text>

      <!-- スライダー -->
      <foreignObject x="18" y="32" width="230" height="35">
        <input type="range" id="tr-slider" min="0" max="100" value="100" oninput="updateNightlightCircuit(this)" style="width: 95%; cursor: pointer; vertical-align: middle;"/>
      </foreignObject>

      <text x="18" y="68" font-size="10" class="adaptive-sub" fill="#64748b">🌑 暗い (0%)</text>
      <text x="150" y="68" font-size="10" fill="#ea580c" font-weight="bold">☀️ 明るい (100%)</text>

      <line x1="265" y1="10" x2="265" y2="70" stroke="#cbd5e1" stroke-width="1.5"/>

      <text x="290" y="26" class="info-label adaptive-sub" fill="#475569">周囲の光度:</text>
      <text id="tr-txt-light" x="390" y="26" class="val-label">100%</text>

      <text x="290" y="45" class="info-label adaptive-sub" fill="#475569">トランジスタ状態:</text>
      <text id="tr-txt-tr" x="390" y="45" class="val-label" fill="#64748b">OFF (遮断)</text>

      <text x="290" y="64" class="info-label adaptive-sub" fill="#475569">LED出力状態:</text>
      <text id="tr-txt-led" x="390" y="64" class="val-label" fill="#64748b">消灯 (OFF)</text>
    </g>

    <!-- 下部解説バナー -->
    <rect id="tr-banner-panel" x="30" y="277" width="520" height="30" rx="5" fill="#f1f5f9" stroke="#cbd5e1" class="panel-bg"/>
    <text id="tr-status-text" x="290" y="296" font-size="10" font-weight="bold" class="adaptive-main" fill="#334155" text-anchor="middle">
      【明るい状態】CdSが低抵抗(約0.5kΩ)になり、ベース(B)の電圧が下がってトランジスタOFF→LED消灯。
    </text>

    <!-- ★ 拡大ボタン -->
    <g class="zoom-btn" transform="translate(535, 20)" title="拡大表示">
      <circle cx="12" cy="12" r="12" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2"/>
      <text x="12" y="16" font-size="11" text-anchor="middle">🔍</text>
    </g>
</svg>

<p class="parts-desc">
            ベース（B）に微小な電流を流すことで、コレクタ（C）とエミッタ（E）間の大きな電流を制御（電子スイッチング）します。CdSセルと組み合わせて暗くなると自動でLEDを点灯させる回路などに利用できます。
          </p>
      </section>
     </div>


          <!-- 10.ブレッドボード解説パネル -->
<div id="panel-board" class="parts-panel hidden">
  <h3>ブレッドボード（試用・実験用基板）</h3>

  <p class="parts-desc" style="margin-bottom: 16px;">
    ブレッドボードは、<b>ハンダ付け（金属を溶かしてくっつける作業）をせずに電子回路を組める便利な板</b>です。穴の中に小さな金属バネが入っており、パーツの足を差し込むだけで電気をつなぐことができます。
  </p>

  <!-- ブレッドボード内部構造 SVG 図解 -->
  <svg viewBox="0 0 600 320" class="parts-img" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: auto; background: #ffffff;">
  <style>
    /* 全体スタイル・明るくはっきりした配色 */
    .bb-border { fill: #f1f5f9; stroke: #94a3b8; stroke-width: 2; rx: 12; }
    .bb-surface { fill: #ffffff; stroke: #cbd5e1; stroke-width: 1.5; rx: 8; }
    
    /* ピンホール（穴） */
    .pin-hole { fill: #64748b; stroke: #cbd5e1; stroke-width: 0.8; }
    
    /* 電源ライン */
    .power-pos-line { stroke: #ef4444; stroke-width: 2; stroke-linecap: round; }
    .power-neg-line { stroke: #3b82f6; stroke-width: 2; stroke-linecap: round; }
    .power-sign { font-size: 13px; font-weight: bold; font-family: sans-serif; text-anchor: middle; }

    /* アドレス文字（行列ラベル） */
    .grid-num { font-size: 10px; font-weight: bold; fill: #475569; text-anchor: middle; font-family: monospace; }
    .grid-alpha { font-size: 10px; font-weight: bold; fill: #475569; text-anchor: middle; font-family: monospace; }

    /* 内部接続の導通ハイライト */
    .highlight-vert { fill: #22c55e; fill-opacity: 0.15; stroke: #16a34a; stroke-width: 1.5; stroke-dasharray: 3,2; rx: 4; }
    .highlight-horiz { fill: #ef4444; fill-opacity: 0.12; stroke: #ef4444; stroke-width: 1.5; stroke-dasharray: 3,2; rx: 4; }

    /* 注釈説明カード */
    .card-power { fill: #ffffff; stroke: #ef4444; stroke-width: 1.5; rx: 6; }
    .card-term { fill: #ffffff; stroke: #16a34a; stroke-width: 1.5; rx: 6; }
    .card-groove { fill: #ffffff; stroke: #64748b; stroke-width: 1.5; rx: 6; }
    .card-title { font-size: 10.5px; font-weight: bold; }
    .card-text { font-size: 9px; fill: #334155; }
  </style>

  <!-- 1. ブレッドボード本体外郭 (白ベースの明るい板) -->
  <rect x="15" y="10" width="570" height="300" class="bb-border"/>
  <rect x="25" y="20" width="550" height="280" class="bb-surface"/>

  <!-- 2. 電源ライン (上下) -->
  <!-- 上側電源ライン -->
  <rect x="58" y="32" width="484" height="24" class="highlight-horiz"/>
  <line x1="65" y1="38" x2="535" y2="38" class="power-pos-line"/>
  <line x1="65" y1="50" x2="535" y2="50" class="power-neg-line"/>
  <text x="44" y="42" class="power-sign" fill="#dc2626">+</text>
  <text x="44" y="54" class="power-sign" fill="#2563eb">-</text>
  <text x="556" y="42" class="power-sign" fill="#dc2626">+</text>
  <text x="556" y="54" class="power-sign" fill="#2563eb">-</text>

  <!-- 下側電源ライン -->
  <line x1="65" y1="260" x2="535" y2="260" class="power-pos-line"/>
  <line x1="65" y1="272" x2="535" y2="272" class="power-neg-line"/>
  <text x="44" y="264" class="power-sign" fill="#dc2626">+</text>
  <text x="44" y="276" class="power-sign" fill="#2563eb">-</text>
  <text x="556" y="264" class="power-sign" fill="#dc2626">+</text>
  <text x="556" y="276" class="power-sign" fill="#2563eb">-</text>

  <!-- 3. 中央溝 (ICセパレーター) -->
  <rect x="38" y="151" width="524" height="8" fill="#e2e8f0" stroke="#cbd5e1" stroke-width="1" rx="2"/>

  <!-- 4. 内部導通ハイライト (10番列の縦5穴接続例) -->
  <rect x="200" y="78" width="16" height="66" class="highlight-vert"/>
  <line x1="208" y1="84" x2="208" y2="138" stroke="#15803d" stroke-width="2"/>

  <!-- 5. 上下列番号 (1, 5, 10, 15, 20, 25, 30) -->
  <g class="grid-num">
    <text x="68" y="71">1</text><text x="130" y="71">5</text><text x="208" y="71">10</text><text x="286" y="71">15</text><text x="364" y="71">20</text><text x="442" y="71">25</text><text x="520" y="71">30</text>
    <text x="68" y="250">1</text><text x="130" y="250">5</text><text x="208" y="250">10</text><text x="286" y="250">15</text><text x="364" y="250">20</text><text x="442" y="250">25</text><text x="520" y="250">30</text>
  </g>

  <!-- 6. 左右行アルファベット (a~e / f~j) -->
  <g class="grid-alpha">
    <!-- 左側 -->
    <text x="46" y="88">A</text><text x="46" y="101">B</text><text x="46" y="114">C</text><text x="46" y="127">D</text><text x="46" y="140">E</text>
    <text x="46" y="174">F</text><text x="46" y="187">G</text><text x="46" y="200">H</text><text x="46" y="213">I</text><text x="46" y="226">J</text>
    <!-- 右側 -->
    <text x="554" y="88">A</text><text x="554" y="101">B</text><text x="554" y="114">C</text><text x="554" y="127">D</text><text x="554" y="140">E</text>
    <text x="554" y="174">F</text><text x="554" y="187">G</text><text x="554" y="200">H</text><text x="554" y="213">I</text><text x="554" y="226">J</text>
  </g>

  <!-- 7. ピンホール（穴穴グリッド） -->
  <!-- 上電源穴 -->
  <g transform="translate(68, 38)">
    <circle cx="0" cy="0" r="2.2" class="pin-hole"/><circle cx="15.5" cy="0" r="2.2" class="pin-hole"/><circle cx="31" cy="0" r="2.2" class="pin-hole"/><circle cx="46.5" cy="0" r="2.2" class="pin-hole"/><circle cx="62" cy="0" r="2.2" class="pin-hole"/>
    <circle cx="140" cy="0" r="2.2" class="pin-hole"/><circle cx="218" cy="0" r="2.2" class="pin-hole"/><circle cx="296" cy="0" r="2.2" class="pin-hole"/><circle cx="374" cy="0" r="2.2" class="pin-hole"/><circle cx="452" cy="0" r="2.2" class="pin-hole"/>
  </g>
  <g transform="translate(68, 50)">
    <circle cx="0" cy="0" r="2.2" class="pin-hole"/><circle cx="15.5" cy="0" r="2.2" class="pin-hole"/><circle cx="31" cy="0" r="2.2" class="pin-hole"/><circle cx="46.5" cy="0" r="2.2" class="pin-hole"/><circle cx="62" cy="0" r="2.2" class="pin-hole"/>
    <circle cx="140" cy="0" r="2.2" class="pin-hole"/><circle cx="218" cy="0" r="2.2" class="pin-hole"/><circle cx="296" cy="0" r="2.2" class="pin-hole"/><circle cx="374" cy="0" r="2.2" class="pin-hole"/><circle cx="452" cy="0" r="2.2" class="pin-hole"/>
  </g>

  <!-- 中央部品穴（a~e） -->
  <g transform="translate(68, 85)">
    <g transform="translate(0,0)"><circle cx="0" cy="0" r="2.2" class="pin-hole"/><circle cx="0" cy="13" r="2.2" class="pin-hole"/><circle cx="0" cy="26" r="2.2" class="pin-hole"/><circle cx="0" cy="39" r="2.2" class="pin-hole"/><circle cx="0" cy="52" r="2.2" class="pin-hole"/></g>
    <g transform="translate(62,0)"><circle cx="0" cy="0" r="2.2" class="pin-hole"/><circle cx="0" cy="13" r="2.2" class="pin-hole"/><circle cx="0" cy="26" r="2.2" class="pin-hole"/><circle cx="0" cy="39" r="2.2" class="pin-hole"/><circle cx="0" cy="52" r="2.2" class="pin-hole"/></g>
    <g transform="translate(140,0)"><circle cx="0" cy="0" r="2.2" class="pin-hole"/><circle cx="0" cy="13" r="2.2" class="pin-hole"/><circle cx="0" cy="26" r="2.2" class="pin-hole"/><circle cx="0" cy="39" r="2.2" class="pin-hole"/><circle cx="0" cy="52" r="2.2" class="pin-hole"/></g>
    <g transform="translate(218,0)"><circle cx="0" cy="0" r="2.2" class="pin-hole"/><circle cx="0" cy="13" r="2.2" class="pin-hole"/><circle cx="0" cy="26" r="2.2" class="pin-hole"/><circle cx="0" cy="39" r="2.2" class="pin-hole"/><circle cx="0" cy="52" r="2.2" class="pin-hole"/></g>
    <g transform="translate(296,0)"><circle cx="0" cy="0" r="2.2" class="pin-hole"/><circle cx="0" cy="13" r="2.2" class="pin-hole"/><circle cx="0" cy="26" r="2.2" class="pin-hole"/><circle cx="0" cy="39" r="2.2" class="pin-hole"/><circle cx="0" cy="52" r="2.2" class="pin-hole"/></g>
    <g transform="translate(374,0)"><circle cx="0" cy="0" r="2.2" class="pin-hole"/><circle cx="0" cy="13" r="2.2" class="pin-hole"/><circle cx="0" cy="26" r="2.2" class="pin-hole"/><circle cx="0" cy="39" r="2.2" class="pin-hole"/><circle cx="0" cy="52" r="2.2" class="pin-hole"/></g>
    <g transform="translate(452,0)"><circle cx="0" cy="0" r="2.2" class="pin-hole"/><circle cx="0" cy="13" r="2.2" class="pin-hole"/><circle cx="0" cy="26" r="2.2" class="pin-hole"/><circle cx="0" cy="39" r="2.2" class="pin-hole"/><circle cx="0" cy="52" r="2.2" class="pin-hole"/></g>
  </g>

  <!-- 中央部品穴（f~j） -->
  <g transform="translate(68, 171)">
    <g transform="translate(0,0)"><circle cx="0" cy="0" r="2.2" class="pin-hole"/><circle cx="0" cy="13" r="2.2" class="pin-hole"/><circle cx="0" cy="26" r="2.2" class="pin-hole"/><circle cx="0" cy="39" r="2.2" class="pin-hole"/><circle cx="0" cy="52" r="2.2" class="pin-hole"/></g>
    <g transform="translate(62,0)"><circle cx="0" cy="0" r="2.2" class="pin-hole"/><circle cx="0" cy="13" r="2.2" class="pin-hole"/><circle cx="0" cy="26" r="2.2" class="pin-hole"/><circle cx="0" cy="39" r="2.2" class="pin-hole"/><circle cx="0" cy="52" r="2.2" class="pin-hole"/></g>
    <g transform="translate(140,0)"><circle cx="0" cy="0" r="2.2" class="pin-hole"/><circle cx="0" cy="13" r="2.2" class="pin-hole"/><circle cx="0" cy="26" r="2.2" class="pin-hole"/><circle cx="0" cy="39" r="2.2" class="pin-hole"/><circle cx="0" cy="52" r="2.2" class="pin-hole"/></g>
    <g transform="translate(218,0)"><circle cx="0" cy="0" r="2.2" class="pin-hole"/><circle cx="0" cy="13" r="2.2" class="pin-hole"/><circle cx="0" cy="26" r="2.2" class="pin-hole"/><circle cx="0" cy="39" r="2.2" class="pin-hole"/><circle cx="0" cy="52" r="2.2" class="pin-hole"/></g>
    <g transform="translate(296,0)"><circle cx="0" cy="0" r="2.2" class="pin-hole"/><circle cx="0" cy="13" r="2.2" class="pin-hole"/><circle cx="0" cy="26" r="2.2" class="pin-hole"/><circle cx="0" cy="39" r="2.2" class="pin-hole"/><circle cx="0" cy="52" r="2.2" class="pin-hole"/></g>
    <g transform="translate(374,0)"><circle cx="0" cy="0" r="2.2" class="pin-hole"/><circle cx="0" cy="13" r="2.2" class="pin-hole"/><circle cx="0" cy="26" r="2.2" class="pin-hole"/><circle cx="0" cy="39" r="2.2" class="pin-hole"/><circle cx="0" cy="52" r="2.2" class="pin-hole"/></g>
    <g transform="translate(452,0)"><circle cx="0" cy="0" r="2.2" class="pin-hole"/><circle cx="0" cy="13" r="2.2" class="pin-hole"/><circle cx="0" cy="26" r="2.2" class="pin-hole"/><circle cx="0" cy="39" r="2.2" class="pin-hole"/><circle cx="0" cy="52" r="2.2" class="pin-hole"/></g>
  </g>

  <!-- 下電源穴 -->
  <g transform="translate(68, 260)">
    <circle cx="0" cy="0" r="2.2" class="pin-hole"/><circle cx="15.5" cy="0" r="2.2" class="pin-hole"/><circle cx="31" cy="0" r="2.2" class="pin-hole"/><circle cx="46.5" cy="0" r="2.2" class="pin-hole"/><circle cx="62" cy="0" r="2.2" class="pin-hole"/>
    <circle cx="140" cy="0" r="2.2" class="pin-hole"/><circle cx="218" cy="0" r="2.2" class="pin-hole"/><circle cx="296" cy="0" r="2.2" class="pin-hole"/><circle cx="374" cy="0" r="2.2" class="pin-hole"/><circle cx="452" cy="0" r="2.2" class="pin-hole"/>
  </g>
  <g transform="translate(68, 272)">
    <circle cx="0" cy="0" r="2.2" class="pin-hole"/><circle cx="15.5" cy="0" r="2.2" class="pin-hole"/><circle cx="31" cy="0" r="2.2" class="pin-hole"/><circle cx="46.5" cy="0" r="2.2" class="pin-hole"/><circle cx="62" cy="0" r="2.2" class="pin-hole"/>
    <circle cx="140" cy="0" r="2.2" class="pin-hole"/><circle cx="218" cy="0" r="2.2" class="pin-hole"/><circle cx="296" cy="0" r="2.2" class="pin-hole"/><circle cx="374" cy="0" r="2.2" class="pin-hole"/><circle cx="452" cy="0" r="2.2" class="pin-hole"/>
  </g>

  <!-- 8. 強調説明カード（くっきり見やすい白背景カード） -->
  <!-- ① 電源ラインカード -->
  <g transform="translate(250, 16)">
    <path d="M -8 14 L -30 20" stroke="#ef4444" stroke-width="1.5" stroke-dasharray="3,2" fill="none"/>
    <rect x="-8" y="0" width="220" height="28" class="card-power"/>
    <text x="2" y="12" class="card-title" fill="#b91c1c">① 電源ライン (電源レール)</text>
    <text x="2" y="22" class="card-text">横一列(＋と－)がすべて裏でつながっています</text>
  </g>

  <!-- ② 部品エリアカード -->
  <g transform="translate(80, 96)">
    <path d="M 120 15 L 128 15" stroke="#16a34a" stroke-width="1.5" stroke-dasharray="3,2" fill="none"/>
    <rect x="0" y="0" width="120" height="30" class="card-term"/>
    <text x="8" y="12" class="card-title" fill="#15803d">② 部品エリア</text>
    <text x="8" y="22" class="card-text">縦5穴(A~E)が金具で接続</text>
  </g>

  <!-- ③ 中央の溝カード -->
  <g transform="translate(320, 140)">
    <rect x="0" y="0" width="180" height="28" class="card-groove"/>
    <text x="8" y="12" class="card-title" fill="#1e293b">③ 中央の溝（ICディバイダー）</text>
    <text x="8" y="22" class="card-text">上下(E行とF行)を電気的に分離します</text>
  </g>

  <!-- 拡大ボタン -->
  <g class="zoom-btn" transform="translate(545, 18)" title="拡大表示">
    <circle cx="12" cy="12" r="13" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
    <text x="12" y="16" font-size="11" text-anchor="middle">🔍️</text>
  </g>
</svg>

  <!-- 中学生向け仕組み解説テキスト -->
  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 14px; font-size: 0.85rem; line-height: 1.6;">
  <!-- 電源ライン -->
  <div style="background: #ffffff; padding: 12px; border-radius: 6px; border-left: 4px solid #ef4444; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
    <strong style="color: #dc2626; display: block; margin-bottom: 4px;">1. 電源ライン（上下の長い列）</strong>
    <p style="margin: 0; color: #334155;">
      赤色（＋）と青色（－）のラインは、<b>「横にずーっと」</b>電気が繋がっています。乾電池や電源からのコードを挿しておくと、どこからでも電源が取り出せて便利です。
    </p>
  </div>

  <!-- 部品エリア -->
  <div style="background: #ffffff; padding: 12px; border-radius: 6px; border-left: 4px solid #16a34a; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
    <strong style="color: #15803d; display: block; margin-bottom: 4px;">2. 部品挿入エリア（中央の溝）</strong>
    <p style="margin: 0; color: #334155;">
      左右のアルファベット（<b>A〜E</b> / <b>F〜J</b>）と上下の列番号（<b>1〜30</b>）で区切られており、<b>「縦に5つの穴」</b>が内部の金具で繋がっています。
    </p>
  </div>
</div>

<!-- 注意事項（ショート注意） -->
<div style="margin-top: 12px; padding: 10px 12px; background: #fef2f2; border: 1px solid #fecaca; border-radius: 6px; font-size: 0.82rem; color: #991b1b; line-height: 1.5;">
  <strong>⚠️ やってはいけないミス（ショートの防止）：</strong><br>
  抵抗器やLEDなどの「同じパーツの2本の足」を、<b>同じ番号の縦一列（例：10番列のAとCなど）に挿さないでください</b>。電気パーツを通らずにショートしてしまいます。必ず別の列の穴（例：10番列と15番列など）に跨ぐように挿しましょう！
</div>
  </div>
</div>
      </div>
    </div>
`;

// ==========================================================================
// モーダル内SVGのインタラクティブ動作関数（グローバル登録）
// ==========================================================================

// 1. スイッチの利用（ON/OFF切り替え）
window.toggleSwitch = function(evt) {
  const svg = evt ? evt.currentTarget.closest('svg') : document;
  const lever = svg.querySelector('#switch-lever');
  const switchText = svg.querySelector('#switch-text');
  const ledGlow = svg.querySelector('#led-glow');
  const ledRays = svg.querySelector('#led-rays');
  const ledBody = svg.querySelector('#led-body');
  const ledBase = svg.querySelector('#led-base');
  const currentFlow = svg.querySelector('#current-flow');
  const bannerText = svg.querySelector('#banner-text');

  if (!lever) return;
  const isOff = lever.getAttribute('y2') === '4';

  if (isOff) {
    lever.setAttribute('x2', '48');
    lever.setAttribute('y2', '18');
    lever.setAttribute('stroke', '#10b981');
    switchText.textContent = 'ON (通電)';
    switchText.setAttribute('fill', '#16a34a');
    ledBody.setAttribute('fill', '#ef4444');
    ledBase.setAttribute('fill', '#dc2626');
    ledGlow.style.opacity = '0.45';
    ledRays.style.opacity = '1';
    currentFlow.style.opacity = '1';
    bannerText.innerHTML = 'スイッチを閉じると<tspan font-weight="bold" fill="#16a34a">回路がつながり（ON）</tspan>電流が流れてLEDが点灯します';
  } else {
    lever.setAttribute('x2', '42');
    lever.setAttribute('y2', '4');
    lever.setAttribute('stroke', '#ef4444');
    switchText.textContent = 'OFF (遮断)';
    switchText.setAttribute('fill', '#dc2626');
    ledBody.setAttribute('fill', '#94a3b8');
    ledBase.setAttribute('fill', '#64748b');
    ledGlow.style.opacity = '0';
    ledRays.style.opacity = '0';
    currentFlow.style.opacity = '0.2';
    bannerText.innerHTML = 'スイッチを開くと<tspan font-weight="bold" fill="#dc2626">回路が遮断され（OFF）</tspan>電流が止まります（クリックで操作）';
  }
};

// 2. モーターの回転方向（極性反転）
window.toggleMotorPolarity = function(evt) {
  const svg = evt ? evt.currentTarget.closest('svg') : document;
  const propeller = svg.querySelector('#propeller');
  const rotLabel = svg.querySelector('#rot-label');
  const polTop = svg.querySelector('#pol-top');
  const polBottom = svg.querySelector('#pol-bottom');
  const bannerText = svg.querySelector('#banner-text');

  if (!propeller) return;
  const isReverse = propeller.classList.contains('spin-ccw');
  const nextIsReverse = !isReverse;

  if (nextIsReverse) {
    propeller.setAttribute('class', 'spin-ccw');
    if (rotLabel) { rotLabel.textContent = '↺ 反時計回り (逆回転)'; rotLabel.setAttribute('fill', '#2563eb'); }
    if (polTop) { polTop.textContent = '-'; polTop.setAttribute('fill', '#2563eb'); }
    if (polBottom) { polBottom.textContent = '+'; polBottom.setAttribute('fill', '#dc2626'); }
    if (bannerText) {
      bannerText.innerHTML = '電池の＋極にー端子をつなぐと<tspan font-weight="bold" fill="#2563eb">モーター内部の電流が逆向き</tspan>になり<tspan font-weight="bold" fill="#2563eb">反時計回りに逆回転</tspan>します';
    }
  } else {
    propeller.setAttribute('class', 'spin-cw');
    if (rotLabel) { rotLabel.textContent = '↻ 時計回り (正回転)'; rotLabel.setAttribute('fill', '#16a34a'); }
    if (polTop) { polTop.textContent = '+'; polTop.setAttribute('fill', '#dc2626'); }
    if (polBottom) { polBottom.textContent = '-'; polBottom.setAttribute('fill', '#2563eb'); }
    if (bannerText) {
      bannerText.innerHTML = 'モーターをクリックすると<tspan font-weight="bold" fill="#dc2626">端子の接続が反転</tspan>して回転方向が変わります';
    }
  }
};

// 3. ラジコンの前進と後退（トグルスイッチ切替）
window.cycleSwitchState = function(evt) {
  const svg = evt ? evt.currentTarget.closest('svg') : document;
  const lever = svg.querySelector('#toggle-lever');
  const propeller = svg.querySelector('#propeller');
  const rotLabel = svg.querySelector('#rot-label');
  const polTop = svg.querySelector('#pol-top');
  const polBottom = svg.querySelector('#pol-bottom');
  const bannerText = svg.querySelector('#banner-text');
  const statusBadge = svg.querySelector('#status-badge');
  const motorFlowArrow = svg.querySelector('#motor-flow-arrow');
  const motorFlowText = svg.querySelector('#motor-flow-text');
  const wireOutTop = svg.querySelector('#wire-out-top');
  const wireOutBottom = svg.querySelector('#wire-out-bottom');
  const flowOutTop = svg.querySelector('#flow-out-top');
  const flowOutBottom = svg.querySelector('#flow-out-bottom');
  const switchInternalPos = svg.querySelector('#switch-internal-pos');
  const switchInternalNeg = svg.querySelector('#switch-internal-neg');

  let currentState = parseInt(svg.getAttribute('data-state') || '0', 10);
  let nextState = (currentState + 1) % 2;
  svg.setAttribute('data-state', nextState);

  if (nextState === 0) {
    lever.style.transform = 'rotate(-25deg)';
    propeller.setAttribute('class', 'spin-cw');
    rotLabel.textContent = '↻ 前進 (時計回り)'; rotLabel.setAttribute('fill', '#16a34a');
    polTop.textContent = '＋極'; polTop.setAttribute('fill', '#dc2626');
    polBottom.textContent = '－極'; polBottom.setAttribute('fill', '#2563eb');
    statusBadge.textContent = '【 前進 (正転) 】'; statusBadge.setAttribute('fill', '#16a34a');
    wireOutTop.setAttribute('class', 'wire wire-pos');
    wireOutBottom.setAttribute('class', 'wire wire-neg');
    flowOutTop.setAttribute('class', 'flow-anim');
    flowOutBottom.setAttribute('class', 'flow-anim flow-rev');
    motorFlowArrow.setAttribute('d', 'M 525 88 L 525 142 M 520 134 L 525 144 L 530 134');
    motorFlowArrow.setAttribute('stroke', '#dc2626'); motorFlowArrow.setAttribute('fill', '#dc2626');
    motorFlowText.textContent = '電流：上➔下 (↓)'; motorFlowText.setAttribute('fill', '#dc2626');
    switchInternalPos.setAttribute('d', 'M 241 95 L 299 95');
    switchInternalNeg.setAttribute('d', 'M 241 145 L 299 145');
    bannerText.innerHTML = '回路の流体：<tspan font-weight="bold" fill="#dc2626">＋(赤)から出て上➔下へ通過しー(青)へ戻る</tspan> ➔ <tspan font-weight="bold" fill="#16a34a">【正回転】</tspan>';
  } else {
    lever.style.transform = 'rotate(25deg)';
    propeller.setAttribute('class', 'spin-ccw');
    rotLabel.textContent = '↺ 後退 (反時計回り)'; rotLabel.setAttribute('fill', '#2563eb');
    polTop.textContent = '－極'; polTop.setAttribute('fill', '#2563eb');
    polBottom.textContent = '＋極'; polBottom.setAttribute('fill', '#dc2626');
    statusBadge.textContent = '【 後退 (逆転) 】'; statusBadge.setAttribute('fill', '#2563eb');
    wireOutTop.setAttribute('class', 'wire wire-neg');
    wireOutBottom.setAttribute('class', 'wire wire-pos');
    flowOutTop.setAttribute('class', 'flow-anim flow-rev');
    flowOutBottom.setAttribute('class', 'flow-anim');
    motorFlowArrow.setAttribute('d', 'M 525 142 L 525 88 M 520 96 L 525 86 L 530 96');
    motorFlowArrow.setAttribute('stroke', '#2563eb'); motorFlowArrow.setAttribute('fill', '#2563eb');
    motorFlowText.textContent = '電流：下➔上 (↑)'; motorFlowText.setAttribute('fill', '#2563eb');
    switchInternalPos.setAttribute('d', 'M 241 95 L 299 145');
    switchInternalNeg.setAttribute('d', 'M 241 145 L 299 95');
    bannerText.innerHTML = '回路の流体：<tspan font-weight="bold" fill="#2563eb">＋(赤)から出て下➔上へ逆流しー(青)へ戻る</tspan> ➔ <tspan font-weight="bold" fill="#2563eb">【逆回転】</tspan>';
  }
};

// 4. フルカラーLED（RGBスイッチ切り替え）
window.toggleRgbSwitch = function(color, evt) {
  const svg = evt.currentTarget.closest('svg');
  if (!svg) return;
  const attrName = 'data-' + color;
  const currentState = svg.getAttribute(attrName) || 'off';
  svg.setAttribute(attrName, currentState === 'off' ? 'on' : 'off');
  window.updateRgbDisplay(svg);
};

window.updateRgbDisplay = function(svg) {
  if (!svg) return;
  const r = svg.getAttribute('data-r') === 'on';
  const g = svg.getAttribute('data-g') === 'on';
  const b = svg.getAttribute('data-b') === 'on';

  const knobR = svg.querySelector('#knob-r');
  const bgR = svg.querySelector('#bg-r');
  if (knobR) knobR.setAttribute('transform', r ? 'translate(12, 0)' : 'translate(-12, 0)');
  if (bgR) bgR.setAttribute('fill', r ? '#ef4444' : '#cbd5e1');

  const knobG = svg.querySelector('#knob-g');
  const bgG = svg.querySelector('#bg-g');
  if (knobG) knobG.setAttribute('transform', g ? 'translate(12, 0)' : 'translate(-12, 0)');
  if (bgG) bgG.setAttribute('fill', g ? '#22c55e' : '#cbd5e1');

  const knobB = svg.querySelector('#knob-b');
  const bgB = svg.querySelector('#bg-b');
  if (knobB) knobB.setAttribute('transform', b ? 'translate(12, 0)' : 'translate(-12, 0)');
  if (bgB) bgB.setAttribute('fill', b ? '#3b82f6' : '#cbd5e1');

  const wireR = svg.querySelector('#wire-r');
  const wireG = svg.querySelector('#wire-g');
  const wireB = svg.querySelector('#wire-b');
  if (wireR) wireR.setAttribute('class', r ? 'wire wire-r-on' : 'wire wire-off');
  if (wireG) wireG.setAttribute('class', g ? 'wire wire-g-on' : 'wire wire-off');
  if (wireB) wireB.setAttribute('class', b ? 'wire wire-b-on' : 'wire wire-off');

  const dome = svg.querySelector('#led-dome');
  const ledCore = svg.querySelector('#led-core');
  const colorLabel = svg.querySelector('#color-label');
  const bannerText = svg.querySelector('#banner-text');
  if (!dome || !ledCore || !colorLabel || !bannerText) return;

  let colorHex = '#334155';
  let colorName = '消灯 (OFF)';
  let description = 'すべてのスイッチがOFFのため点灯していません';
  let hasGlow = true;
  const code = (r ? 4 : 0) + (g ? 2 : 0) + (b ? 1 : 0);

  switch (code) {
    case 0: hasGlow = false; break;
    case 4: colorHex = '#ef4444'; colorName = '赤 (Red)'; description = '赤色（単色）の光が点灯しています'; break;
    case 2: colorHex = '#22c55e'; colorName = '緑 (Green)'; description = '緑色（単色）の光が点灯しています'; break;
    case 1: colorHex = '#3b82f6'; colorName = '青 (Blue)'; description = '青色（単色）の光が点灯しています'; break;
    case 6: colorHex = '#eab308'; colorName = '黄 (Yellow)'; description = '赤 ＋ 緑 ＝ 黄色の光に混色されます'; break;
    case 3: colorHex = '#06b6d4'; colorName = 'シアン (Cyan)'; description = '緑 ＋ 青 ＝ シアン（水色）の光に混色されます'; break;
    case 5: colorHex = '#d946ef'; colorName = 'マゼンタ (Magenta)'; description = '赤 ＋ 青 ＝ マゼンタ（赤紫）の光に混色されます'; break;
    case 7: colorHex = '#ffffff'; colorName = '白 (White)'; description = '赤 ＋ 緑 ＋ 青 ＝ 白色（光の三原色）になります'; break;
  }

  dome.setAttribute('fill', colorHex);
  const glowFilter = svg.querySelector('filter#rgb-glow');
  dome.setAttribute('filter', (hasGlow && glowFilter) ? 'url(#rgb-glow)' : 'none');
  ledCore.setAttribute('fill', colorHex === '#ffffff' ? '#e2e8f0' : colorHex);
  colorLabel.textContent = '発光色: ' + colorName;
  colorLabel.setAttribute('fill', colorHex === '#ffffff' ? '#0f172a' : (hasGlow ? colorHex : '#64748b'));
  bannerText.textContent = description;
};

// 5. CdSセル（光センサー）スライダー制御
window.updateCdsCircuit = function(target) {
  const val = (typeof target === 'object' && target !== null) ? target.value : target;
  const svg = (typeof target === 'object' && target !== null && target.closest) ? target.closest('svg') : document.querySelector('#panel-cds svg');
  if (!svg) return;

  const p = parseFloat(val);
  const ratio = p / 100;
  const resVal = (100 - p * 0.995).toFixed(1);
  const brightness = 0.05 + ratio * 0.95;
  const glowRadius = ratio * 10;

  const mix = (c1, c2, r) => 'rgb(' + Math.round(c1[0] + (c2[0] - c1[0]) * r) + ',' + Math.round(c1[1] + (c2[1] - c1[1]) * r) + ',' + Math.round(c1[2] + (c2[2] - c1[2]) * r) + ')';

  const bgPanel = svg.querySelector('#bg-panel');
  if (bgPanel) { bgPanel.setAttribute('fill', mix([15, 23, 42], [248, 250, 252], ratio)); bgPanel.setAttribute('stroke', mix([51, 65, 85], [226, 232, 240], ratio)); }
  const opPanel = svg.querySelector('#op-panel');
  if (opPanel) { opPanel.setAttribute('fill', mix([30, 41, 59], [255, 255, 255], ratio)); opPanel.setAttribute('stroke', mix([71, 85, 105], [203, 213, 225], ratio)); }
  const bannerPanel = svg.querySelector('#banner-panel');
  if (bannerPanel) { bannerPanel.setAttribute('fill', mix([30, 41, 59], [255, 255, 255], ratio)); bannerPanel.setAttribute('stroke', mix([71, 85, 105], [203, 213, 225], ratio)); }

  const wireStroke = mix([148, 163, 184], [71, 85, 105], ratio);
  svg.querySelectorAll('.wire').forEach(w => w.style.stroke = wireStroke);
  svg.querySelectorAll('.adaptive-main').forEach(t => t.style.fill = mix([248, 250, 252], [30, 41, 59], ratio));
  svg.querySelectorAll('.adaptive-sub').forEach(t => t.style.fill = mix([203, 213, 225], [71, 85, 105], ratio));

  const dome = svg.querySelector('#cds-led-dome');
  const glow = svg.querySelector('#cds-glow-blur');
  const core = svg.querySelector('#cds-led-core');
  if (dome) dome.setAttribute('opacity', (0.2 + brightness * 0.8).toFixed(2));
  if (glow) glow.setAttribute('stdDeviation', glowRadius.toFixed(1));
  if (core) core.setAttribute('fill-opacity', brightness.toFixed(2));

  const rays = svg.querySelector('#cds-rays');
  if (rays) rays.setAttribute('opacity', ratio.toFixed(2));

  const txtLight = svg.querySelector('#txt-light');
  if (txtLight) txtLight.textContent = Math.round(p) + '%';
  const txtRes = svg.querySelector('#txt-res');
  if (txtRes) txtRes.textContent = resVal + ' kΩ';
  const txtCurrent = svg.querySelector('#txt-current');
  if (txtCurrent) txtCurrent.textContent = (p * 0.12).toFixed(1) + ' mA';

  const statusText = svg.querySelector('#cds-status-text');
  if (statusText) {
    if (p < 25) statusText.textContent = '【暗い状態】周囲が暗くなるとCdSの抵抗が極めて大きく(約' + resVal + 'kΩ)なり、LEDは消灯します。';
    else if (p < 75) statusText.textContent = '【やや明るい状態】光を受けるとCdSの抵抗が下がり、電流が流れてLEDが薄く点灯します。';
    else statusText.textContent = '【明るい状態】CdSの抵抗が大幅に低下(約' + resVal + 'kΩ)し、十分な電流が流れてLEDが強く点灯します。';
  }
};

// 6. トランジスタ自動点灯回路 スライダー制御
window.updateNightlightCircuit = function(target) {
  const val = (typeof target === 'object' && target !== null) ? target.value : target;
  const svg = (typeof target === 'object' && target !== null && target.closest) ? target.closest('svg') : document.querySelector('#panel-transistor svg');
  if (!svg) return;

  const p = parseFloat(val);
  const ratio = p / 100;
  const cdsRes = (100 - p * 0.995).toFixed(1);
  const isDark = p < 40;
  const darkRatio = Math.max(0, (40 - p) / 40);
  const brightness = isDark ? (0.3 + darkRatio * 0.7) : 0.05;
  const glowRadius = isDark ? (3 + darkRatio * 7) : 0;

  const mix = (c1, c2, r) => 'rgb(' + Math.round(c1[0] + (c2[0] - c1[0]) * r) + ',' + Math.round(c1[1] + (c2[1] - c1[1]) * r) + ',' + Math.round(c1[2] + (c2[2] - c1[2]) * r) + ')';

  const bgPanel = svg.querySelector('#tr-bg-panel');
  if (bgPanel) { bgPanel.setAttribute('fill', mix([15, 23, 42], [248, 250, 252], ratio)); bgPanel.setAttribute('stroke', mix([51, 65, 85], [226, 232, 240], ratio)); }
  const opPanel = svg.querySelector('#tr-op-panel');
  if (opPanel) { opPanel.setAttribute('fill', mix([30, 41, 59], [255, 255, 255], ratio)); opPanel.setAttribute('stroke', mix([71, 85, 105], [203, 213, 225], ratio)); }
  const bannerPanel = svg.querySelector('#tr-banner-panel');
  if (bannerPanel) { bannerPanel.setAttribute('fill', mix([30, 41, 59], [255, 255, 255], ratio)); bannerPanel.setAttribute('stroke', mix([71, 85, 105], [203, 213, 225], ratio)); }

  const wireStroke = mix([148, 163, 184], [71, 85, 105], ratio);
  svg.querySelectorAll('.wire-std').forEach(w => w.style.stroke = wireStroke);

  const wireBase = svg.querySelector('#tr-wire-base');
  const wireColl = svg.querySelector('#tr-wire-coll');
  if (wireBase) wireBase.style.stroke = isDark ? '#f59e0b' : wireStroke;
  if (wireColl) wireColl.style.stroke = isDark ? '#ef4444' : wireStroke;

  const textSub = mix([203, 213, 225], [71, 85, 105], ratio);
  svg.querySelectorAll('.adaptive-main').forEach(t => t.style.fill = mix([248, 250, 252], [30, 41, 59], ratio));
  svg.querySelectorAll('.adaptive-sub').forEach(t => t.style.fill = textSub);

  const dome = svg.querySelector('#tr-led-dome');
  const glow = svg.querySelector('#tr-glow-blur');
  const core = svg.querySelector('#tr-led-core');
  if (dome) {
    dome.setAttribute('opacity', isDark ? (0.4 + darkRatio * 0.6).toFixed(2) : '0.15');
    dome.setAttribute('fill', isDark ? '#ef4444' : '#64748b');
  }
  if (glow) glow.setAttribute('stdDeviation', glowRadius.toFixed(1));
  if (core) core.setAttribute('fill-opacity', isDark ? brightness.toFixed(2) : '0');

  const rays = svg.querySelector('#tr-rays');
  if (rays) rays.setAttribute('opacity', ratio.toFixed(2));

  const txtLight = svg.querySelector('#tr-txt-light');
  if (txtLight) txtLight.textContent = Math.round(p) + '%';
  const txtTr = svg.querySelector('#tr-txt-tr');
  if (txtTr) { txtTr.textContent = isDark ? 'ON (導通)' : 'OFF (遮断)'; txtTr.setAttribute('fill', isDark ? '#22c55e' : textSub); }
  const txtLed = svg.querySelector('#tr-txt-led');
  if (txtLed) { txtLed.textContent = isDark ? '点灯 (ON)' : '消灯 (OFF)'; txtLed.setAttribute('fill', isDark ? '#ef4444' : textSub); }

  const statusText = svg.querySelector('#tr-status-text');
  if (statusText) {
    if (p < 40) statusText.textContent = '【暗い状態】CdSが高抵抗(' + cdsRes + 'kΩ)になり、ベース(B)に電流が流れトランジスタがON→LEDが自動点灯！';
    else statusText.textContent = '【明るい状態】CdSが低抵抗(' + cdsRes + 'kΩ)になり、ベース(B)の電圧が下がってトランジスタOFF→LED消灯。';
  }
};