// ==========================================
// --- 6. 時間計算 ---
// ==========================================
function calcTime(mode = 'add') {
  // 各入力欄から値を取得（空文字や未入力は0として扱う）
  const h1 = parseInt(document.getElementById('t1-h').value) || 0;
  const m1 = parseInt(document.getElementById('t1-m').value) || 0;
  const s1 = parseInt(document.getElementById('t1-s').value) || 0;

  const h2 = parseInt(document.getElementById('t2-h').value) || 0;
  const m2 = parseInt(document.getElementById('t2-m').value) || 0;
  const s2 = parseInt(document.getElementById('t2-s').value) || 0;

  // すべて「秒」単位に換算して計算
  const total1Seconds = h1 * 3600 + m1 * 60 + s1;
  const total2Seconds = h2 * 3600 + m2 * 60 + s2;
  
  let diffSeconds = mode === 'add' ? total1Seconds + total2Seconds : total1Seconds - total2Seconds;

  const isNegative = diffSeconds < 0;
  const absSeconds = Math.abs(diffSeconds);

  // 時間・分・秒への逆算
  const resH = Math.floor(absSeconds / 3600);
  const resM = Math.floor((absSeconds % 3600) / 60);
  const resS = absSeconds % 60;

  // 分表示用の計算
  const totalMinutes = (absSeconds / 60).toFixed(2).replace(/\.00$/, '');

  const sign = isNegative ? '-' : '';

  // 結果表示の出力
  const resultEl = document.getElementById('time-result');
  if (resultEl) {
    resultEl.innerHTML = `
      <b>${sign}${resH} 時間 ${resM} 分 ${resS} 秒</b><br>
      <small>（合計 ${sign}${totalMinutes.toLocaleString()} 分 / ${sign}${absSeconds.toLocaleString()} 秒）</small>
    `;
  }
}

// 時間計算の入力欄に対する自動イベント設定
document.addEventListener('DOMContentLoaded', function() {
  const timeInputs = [
    document.getElementById('t1-h'),
    document.getElementById('t1-m'),
    document.getElementById('t1-s'),
    document.getElementById('t2-h'),
    document.getElementById('t2-m'),
    document.getElementById('t2-s')
  ];

  // 全角→半角変換用マップ
  const zenToHanMap = {
    '０':'0', '１':'1', '２':'2', '３':'3', '４':'4',
    '５':'5', '６':'6', '７':'7', '８':'8', '９':'9'
  };

  function convertZenkaku(inputEl) {
    inputEl.value = inputEl.value.replace(/[０-９]/g, function(s) {
      return zenToHanMap[s] || s;
    });
  }

  timeInputs.forEach(input => {
    if (!input) return;

    let isComposing = false;

    // 日本語入力（IME）の状態管理
    input.addEventListener('compositionstart', function() {
      isComposing = true;
    });

    input.addEventListener('compositionend', function() {
      isComposing = false;
      convertZenkaku(this);
    });

    // 1. フォーカス時に全選択
    input.addEventListener('focus', function() {
      this.select();
    });

    // 2. Enterキー押下で計算（加算）を実行
    input.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' && !isComposing && !e.isComposing) {
        e.preventDefault();
        calcTime('add');
      }
    });

    // 3. 入力時のリアルタイム半角自動変換
    input.addEventListener('input', function() {
      if (!isComposing) {
        convertZenkaku(this);
      }
    });
  });
});
//================
//子ども用時計
//================
// 時計の初期化
document.addEventListener('DOMContentLoaded', () => {
  initClockTicksKids();
  updateClockUI(); // 初期描画
});

// 時計盤の目盛り（60本の分の線 ＋ 5分ごとの太線）を生成
function initClockTicksKids() {
  const ticksGroup = document.getElementById('clock-ticks');
  if (!ticksGroup) return;

  for (let i = 0; i < 60; i++) {
    const angle = i * 6 * (Math.PI / 180);
    const isFiveMin = i % 5 === 0;

    // 5分刻みは長めの線、1分刻みは短い線
    const r1 = isFiveMin ? 84 : 88;
    const r2 = 92;

    const x1 = 110 + r1 * Math.sin(angle);
    const y1 = 110 - r1 * Math.cos(angle);
    const x2 = 110 + r2 * Math.sin(angle);
    const y2 = 110 - r2 * Math.cos(angle);

    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', x1);
    line.setAttribute('y1', y1);
    line.setAttribute('x2', x2);
    line.setAttribute('y2', y2);
    line.setAttribute('stroke', isFiveMin ? '#ffa502' : '#ced6e0');
    line.setAttribute('stroke-width', isFiveMin ? '3' : '1');

    ticksGroup.appendChild(line);
  }
}

// 時間の取得
function getClockTime() {
  const hInput = document.getElementById('clock-h');
  const mInput = document.getElementById('clock-m');

  let h = parseInt(hInput.value, 10) || 0;
  let m = parseInt(mInput.value, 10) || 0;

  return { h, m };
}

// ＋・−ボタンを押した時の処理（分・時の自動繰り上がり/繰り下がり）
function adjustClockMinute(delta) {
  let { h, m } = getClockTime();

  m += delta;

  // 分の計算（60分を超えたら時を増やす、0分未満になったら時を減らす）
  if (m >= 60) {
    h += Math.floor(m / 60);
    m = (m % 60 + 60) % 60;
  } else if (m < 0) {
    const subHours = Math.ceil(Math.abs(m) / 60);
    h -= subHours;
    m = (m % 60 + 60) % 60;
  }

  // 24時間表示のループ処理
  h = (h % 24 + 24) % 24;

  document.getElementById('clock-h').value = h;
  document.getElementById('clock-m').value = m;

  updateClockUI();
}

// デジタル数値の直接入力時
// 数字が入力・変更されたときにすぐに呼ばれる関数
function onClockInputChange() {
  const hInput = document.getElementById('clock-h');
  const mInput = document.getElementById('clock-m');

  // 空欄の場合は一時的に 0 として計算（入力中のエラー防止）
  let h = parseInt(hInput.value, 10);
  let m = parseInt(mInput.value, 10);

  if (isNaN(h)) h = 0;
  if (isNaN(m)) m = 0;

  // 59分や23時を超えた場合の範囲補正（フォーカスが外れた時や確定時に丸める）
  if (m >= 60) m = 59;
  if (h >= 24) h = 23;

  // 時計の針を即時更新
  updateClockUIWithValues(h, m);
}

// 針の回転位置を更新する専用処理
function updateClockUIWithValues(h, m) {
  // 長針（青）: 1分 = 6度
  const minuteAngle = m * 6;

  // 短針（赤）: 1時間 = 30度 ＋ 分の進み具合（0.5度 / 1分）
  const hourAngle = ((h % 12) * 30) + (m * 0.5);

  const hourHand = document.getElementById('hour-hand');
  const minuteHand = document.getElementById('minute-hand');

  if (hourHand && minuteHand) {
    hourHand.setAttribute('transform', `rotate(${hourAngle}, 110, 110)`);
    minuteHand.setAttribute('transform', `rotate(${minuteAngle}, 110, 110)`);
  }
}
// 0時0分にリセットする関数
function resetClock() {
  const hInput = document.getElementById('clock-h');
  const mInput = document.getElementById('clock-m');

  // 値を 0 に設定
  hInput.value = 0;
  mInput.value = 0;

  // 時計の針を12時ちょうどの位置に戻す
  updateClockUIWithValues(0, 0);
}
// updateClockUI も新しい共通処理を使うように変更
function updateClockUI() {
  const { h, m } = getClockTime();
  updateClockUIWithValues(h, m);
}