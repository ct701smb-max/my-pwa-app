// ==========================================
// --- 2. 進数変換 ---
// ==========================================
// 進数変換関数
function convertBase(source) {
  const decInput = document.getElementById('dec-input');
  const binInput = document.getElementById('bin-input');
  const hexInput = document.getElementById('hex-input');

  let decValue = 0;

  if (source === 'dec') {
    const val = decInput.value.trim();
    if (val === '') { clearAllBaseInputs(); return; }
    decValue = parseInt(val, 10);
  } else if (source === 'bin') {
    const val = binInput.value.trim().replace(/[^01]/g, '');
    if (val === '') { clearAllBaseInputs(); return; }
    decValue = parseInt(val, 2);
  } else if (source === 'hex') {
    const val = hexInput.value.trim();
    if (val === '') { clearAllBaseInputs(); return; }
    decValue = parseInt(val, 16);
  }

  if (isNaN(decValue) || decValue < 0) {
    return;
  }

  // 入力欄の同期
  if (source !== 'dec') decInput.value = decValue;
  if (source !== 'bin') binInput.value = decValue.toString(2);
  if (source !== 'hex') hexInput.value = decValue.toString(16).toUpperCase();

  // ビジュアル表示更新
  updateBitVisualizer(decValue);
}

// クリア処理
function clearAllBaseInputs() {
  document.getElementById('dec-input').value = '';
  document.getElementById('bin-input').value = '';
  document.getElementById('hex-input').value = '';
  document.getElementById('bit-bulbs').innerHTML = '';
  document.getElementById('binary-calc-detail').innerHTML = '0';
}

// ＋/－ ボタン処理
function stepValue(delta) {
  const decInput = document.getElementById('dec-input');
  let currentVal = parseInt(decInput.value, 10);
  if (isNaN(currentVal)) currentVal = 0;

  let newVal = currentVal + delta;
  if (newVal < 0) newVal = 0;

  decInput.value = newVal;
  convertBase('dec');
}

// 電球描画 & 累乗計算更新関数
function updateBitVisualizer(decVal) {
  const bulbsContainer = document.getElementById('bit-bulbs');
  const calcContainer = document.getElementById('binary-calc-detail');

  if (isNaN(decVal) || decVal < 0) {
    bulbsContainer.innerHTML = '';
    calcContainer.innerHTML = '0';
    return;
  }

  const binStr = decVal.toString(2);
  
  // 常に最小8ビット（1バイト）、8を超える場合は8の倍数に拡張
  const bitCount = Math.max(8, Math.ceil(binStr.length / 8) * 8);

  let bulbsHtml = '';
  let termsPower = [];
  let termsValue = [];

  // 右端（2^0）から順に生成
  for (let power = 0; power < bitCount; power++) {
    const binStrIndex = binStr.length - 1 - power;
    const bit = binStrIndex >= 0 ? binStr[binStrIndex] : '0';
    
    const placeValue = Math.pow(2, power); // 2の累乗の値 (1, 2, 4, 8...)
    const isOn = bit === '1';
    const icon = isOn ? '💡' : '⚪';

    // 先頭に追加することで、2^0 が右端に来る
    bulbsHtml = `
      <div class="bulb-item" onclick="toggleBit(${power})" title="2^${power} (${placeValue}) を切替">
        <span class="bulb-icon">${icon}</span>
        <span class="bulb-power">2<sup>${power}</sup></span>
        <span class="bulb-bit-val">${bit}</span>
        <!-- 電球枠の下部に「2の累乗の値」を配置 -->
        <span class="bulb-place-val">${placeValue}</span>
      </div>
    ` + bulbsHtml;

    if (power < binStr.length) {
      termsPower.push(`${bit}×2<sup>${power}</sup>`);
      termsValue.push(isOn ? placeValue : 0);
    }
  }

  bulbsContainer.innerHTML = bulbsHtml;

 // 累乗計算テキストの組み立て
  if (decVal === 0) {
    calcContainer.innerHTML = '0 = 0';
  } else {
    // 画面の見た目（左側が上位桁・大きい値）に合わせて配列を逆転させる
    const sumValExpr = [...termsValue].reverse().join(' + ');
    const sumPowerExpr = [...termsPower].reverse().join(' + ');

    calcContainer.innerHTML = `
      <div><strong>値の和:</strong> ${sumValExpr} = <strong>${decVal}</strong></div>
      <div style="margin-top: 4px; color: #666; font-size: 13px;">
        <strong>展開式:</strong> (${sumPowerExpr}) = ${decVal}
      </div>
    `;
  }
}

// ビットの反転（トグル）処理
function toggleBit(power) {
  const decInput = document.getElementById('dec-input');
  let currentVal = parseInt(decInput.value, 10);
  if (isNaN(currentVal)) currentVal = 0;

  const newVal = currentVal ^ (1 << power);
  decInput.value = newVal;
  convertBase('dec');
}