// ==========================================
// --- 4. 面積計算 ---
// ==========================================
// ※ CanvasHelper は canvas-helper.js から読み込むためここでは定義しない

function toggleAreaInputs() {
  const type = document.getElementById('area-type').value;
  const g2 = document.getElementById('area-v2-group');
  const g3 = document.getElementById('area-v3-group');

  if (g3) g3.style.display = 'none';

  if (type === 'circle' || type === 'sphere-surface') {
    document.getElementById('area-label1').innerText = "半径 (m)";
    if (g2) g2.style.display = 'none';
  } else if (type === 'sector') {
    document.getElementById('area-label1').innerText = "半径 (m)";
    document.getElementById('area-label2').innerText = "中心角 (度)";
    if (g2) g2.style.display = 'block';
  } else if (type === 'trapezoid') {
    document.getElementById('area-label1').innerText = "上底 (m)";
    document.getElementById('area-label2').innerText = "下底 (m)";
    if (document.getElementById('area-label3')) {
      document.getElementById('area-label3').innerText = "高さ (m)";
    }
    if (g2) g2.style.display = 'block';
    if (g3) g3.style.display = 'block';
  } else if (type === 'triangle' || type === 'parallelogram') {
    document.getElementById('area-label1').innerText = "底辺 (m)";
    document.getElementById('area-label2').innerText = "高さ (m)";
    if (g2) g2.style.display = 'block';
  } else if (type === 'rhombus') {
    document.getElementById('area-label1').innerText = "対角線1 (m)";
    document.getElementById('area-label2').innerText = "対角線2 (m)";
    if (g2) g2.style.display = 'block';
  } else if (type === 'regular-polygon') {
    document.getElementById('area-label1').innerText = "1辺の長さ (m)";
    if (document.getElementById('area-label3')) {
      document.getElementById('area-label3').innerText = "頂点の数 (角形)";
    }
    if (g2) g2.style.display = 'none';
    if (g3) g3.style.display = 'block';
  } else {
    document.getElementById('area-label1').innerText = "幅 (m)";
    document.getElementById('area-label2').innerText = "高さ (m)";
    if (g2) g2.style.display = 'block';
  }
  calcArea();
}

function calcArea() {
  const type = document.getElementById('area-type').value;
  const v1Input = document.getElementById('area-v1');
  const v2Input = document.getElementById('area-v2');
  const v3Input = document.getElementById('area-v3');

  const v1 = parseFloat(v1Input ? v1Input.value : 0) || 0;
  const v2 = parseFloat(v2Input ? v2Input.value : 0) || 0;
  const v3 = parseFloat(v3Input ? v3Input.value : 0) || 0;

  let resDecimal = 0;
  let piCoefficient = 0;
  let hasPi = false;
  let formulaStr = "";

  // 正多角形用の追加情報変数
  let isRegularPolygon = false;
  let interiorSum = 0;
  let exteriorSum = 360;
  let exactFormulaResult = "";
  let polyN = 0;
    
  let isSector = false;
  let arcLengthDecimal = 0;
  let arcPiCoef = 0;
  let arcFormulaStr = "";

  if (type === 'rect') {
    resDecimal = v1 * v2;
    formulaStr = `${v1}m × ${v2}m`;
  } else if (type === 'circle') {
    hasPi = true;
    piCoefficient = v1 * v1;
    resDecimal = Math.PI * piCoefficient;
    formulaStr = `π × ${v1}m × ${v1}m`;
  } else if (type === 'sphere-surface') {
    hasPi = true;
    piCoefficient = 4 * v1 * v1;
    resDecimal = Math.PI * piCoefficient;
    formulaStr = `4 × π × ${v1}m × ${v1}m`;
  } else if (type === 'sector') {
    isSector = true;
    hasPi = true;

    // 面積の計算
    piCoefficient = v1 * v1 * (v2 / 360);
    resDecimal = Math.PI * piCoefficient;
    formulaStr = `π × ${v1}m × ${v1}m × (${v2}° ÷ 360)`;

    // 弧の長さの計算 (2 × π × 半径 × (中心角 ÷ 360))
    arcPiCoef = 2 * v1 * (v2 / 360);
    arcLengthDecimal = Math.PI * arcPiCoef;
    arcFormulaStr = `2 × π × ${v1}m × (${v2}° ÷ 360)`;
  } else if (type === 'trapezoid') {
    resDecimal = ((v1 + v2) * v3) / 2;
    formulaStr = `((${v1}m + ${v2}m) × ${v3}m) ÷ 2`;
  } else if (type === 'triangle') {
    resDecimal = (v1 * v2) / 2;
    formulaStr = `(${v1}m × ${v2}m) ÷ 2`;
  } else if (type === 'parallelogram') {
    resDecimal = v1 * v2;
    formulaStr = `${v1}m × ${v2}m`;
  } else if (type === 'rhombus') {
    resDecimal = (v1 * v2) / 2;
    formulaStr = `(${v1}m × ${v2}m) ÷ 2`;
  } else if (type === 'regular-polygon') {
    isRegularPolygon = true;
    const rawN = parseInt(v3Input ? v3Input.value : 0);
    const n = rawN >= 3 ? rawN : 3;
    polyN = n;

    const side = v1;
    const a2 = side * side;

    interiorSum = (n - 2) * 180;
    exteriorSum = 360;

    if (n === 3) {
      formulaStr = `(√3 ÷ 4) × ${side}²`;
      exactFormulaResult = (a2 % 4 === 0) ? `${(a2 / 4)}√3` : `(${a2}√3) / 4`;
      resDecimal = (Math.sqrt(3) / 4) * a2;
    } else if (n === 4) {
      formulaStr = `${side}m × ${side}m`;
      exactFormulaResult = `${a2}`;
      resDecimal = a2;
    } else if (n === 5) {
      formulaStr = `1/4 × √(5(5+2√5)) × ${side}²`;
      const factor = Math.sqrt(5 * (5 + 2 * Math.sqrt(5))) / 4;
      exactFormulaResult = `${a2}/4 × √(5(5+2√5))`;
      resDecimal = factor * a2;
    } else if (n === 6) {
      formulaStr = `(3√3 ÷ 2) × ${side}²`;
      const num = a2 * 3;
      exactFormulaResult = (num % 2 === 0) ? `${num / 2}√3` : `(${num}√3) / 2`;
      resDecimal = ((3 * Math.sqrt(3)) / 2) * a2;
    } else if (n === 8) {
      formulaStr = `2(1 + √2) × ${side}²`;
      exactFormulaResult = `${2 * a2}(1 + √2)`;
      resDecimal = 2 * (1 + Math.sqrt(2)) * a2;
    } else {
      const triHeight = ((side / 2) / Math.tan(Math.PI / n)).toFixed(2);
      formulaStr = `(${side} × ${triHeight} ÷ 2) × ${n}個`;
      exactFormulaResult = `${n}/4 × ${a2} × cot(180°/${n})`;
      resDecimal = (n * a2) / (4 * Math.tan(Math.PI / n));
    }
  }

  // --- 結果HTML出力処理 ---
  const formattedDecimal = Number(resDecimal.toFixed(2));
  const formattedPiCoef = Number(piCoefficient.toFixed(2));

  const resultEl = document.getElementById('area-result');
  if (resultEl) {
    const labelText = (type === 'sphere-surface') ? "表面積" : "面積";
    let resultHTML = "";

    if (isRegularPolygon) {
      resultHTML += `
        <div style="font-size: 13px; color: #4b5563; margin-bottom: 6px;">
          <div><strong>内角の和:</strong> ${interiorSum}° <span style="font-size: 12px; color: #64748b; margin-left: 4px;">(式: (${polyN} - 2) × 180°)</span></div>
          <div><strong>外角の和:</strong> ${exteriorSum}° <span style="font-size: 12px; color: #64748b; margin-left: 4px;">(常に360°)</span></div>
        </div>
        <div style="font-size: 13px; color: #4b5563; margin-bottom: 4px;">公式: ${formulaStr}</div>
      `;
      if (exactFormulaResult !== "―") {
        resultHTML += `<div>${labelText} (ルート表記): <strong>${exactFormulaResult}</strong> ㎡</div>`;
      }
      resultHTML += `<div style="margin-top: 2px;">${labelText} (概算): <strong>${formattedDecimal}</strong> ㎡</div>`;
    } else if (isSector) {
      const formattedArcDecimal = Number(arcLengthDecimal.toFixed(2));
      const formattedArcPiCoef = Number(arcPiCoef.toFixed(2));

      resultHTML += `
        <div style="margin-bottom: 8px; padding-bottom: 8px; border-bottom: 1px dashed #e5e7eb;">
          <div style="font-size: 13px; color: #4b5563; margin-bottom: 2px;"><strong>【弧の長さ】</strong> 式: ${arcFormulaStr}</div>
          <div>弧の長さ (π表記): <strong>${formattedArcPiCoef}π</strong> m</div>
          <div style="margin-top: 2px;">弧の長さ (概算): <strong>${formattedArcDecimal}</strong> m</div>
        </div>
        <div>
          <div style="font-size: 13px; color: #4b5563; margin-bottom: 2px;"><strong>【面積】</strong> 式: ${formulaStr}</div>
          <div>面積 (π表記): <strong>${formattedPiCoef}π</strong> ㎡</div>
          <div style="margin-top: 2px;">面積 (概算): <strong>${formattedDecimal}</strong> ㎡</div>
        </div>
      `;
    } else if (hasPi) {
      resultHTML += `
        <div style="font-size: 13px; color: #4b5563; margin-bottom: 4px;">式: ${formulaStr}</div>
        <div>${labelText} (π表記): <strong>${formattedPiCoef}π</strong> ㎡</div>
        <div style="margin-top: 2px;">${labelText} (概算): <strong>${formattedDecimal}</strong> ㎡</div>
      `;
    } else {
      resultHTML += `
        <div style="font-size: 13px; color: #4b5563; margin-bottom: 4px;">式: ${formulaStr}</div>
        <div>${labelText}: <strong>${formattedDecimal}</strong> ㎡</div>
      `;
    }
    resultEl.innerHTML = resultHTML;
  }

  // 図形の描画呼び出し
  drawAreaShape(type, v1, v2, v3);
}

// Canvasへの描画関数 (CanvasHelperモジュールを使用)
function drawAreaShape(type, v1, v2, v3) {
  const env = CanvasHelper.init('area-canvas');
  if (!env || v1 <= 0) return;
  const { ctx, w, h, cx, cy } = env;

  if (type === 'rect') {
    if (v2 <= 0) return;
    const scale = CanvasHelper.getScale(w, h, v1, v2);
    const drawW = v1 * scale;
    const drawH = v2 * scale;
    const x = (w - drawW) / 2;
    const y = (h - drawH) / 2;

    ctx.fillStyle = CanvasHelper.theme.fill;
    ctx.strokeStyle = CanvasHelper.theme.stroke;
    ctx.beginPath();
    ctx.rect(x, y, drawW, drawH);
    ctx.fill();
    ctx.stroke();

    CanvasHelper.drawText(ctx, `${v1} m`, x + drawW / 2, y - 8);
    CanvasHelper.drawText(ctx, `${v2} m`, x - 8, y + drawH / 2 + 4, { align: 'right' });

  } else if (type === 'circle' || type === 'sphere-surface') {
    const radius = Math.min(w, h) / 2 - 30;

    ctx.fillStyle = CanvasHelper.theme.fill;
    ctx.strokeStyle = CanvasHelper.theme.stroke;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 半径線
    CanvasHelper.drawLine(ctx, { x: cx, y: cy }, { x: cx + radius, y: cy }, { color: CanvasHelper.theme.accent });

    // 球面（点線楕円）
    if (type === 'sphere-surface') {
      ctx.beginPath();
      ctx.setLineDash([4, 4]);
      ctx.ellipse(cx, cy, radius, radius * 0.3, 0, 0, Math.PI * 2);
      ctx.strokeStyle = CanvasHelper.theme.subStroke;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    CanvasHelper.drawText(ctx, `r = ${v1} m`, cx + radius / 2, cy - 8, { color: CanvasHelper.theme.accent });

  } else if (type === 'sector') {
    const radius = Math.min(w, h) / 2 - 35;
    const angleRad = (v2 * Math.PI) / 180;
    const startAngle = -Math.PI / 2;
    const endAngle = startAngle + angleRad;

    ctx.fillStyle = CanvasHelper.theme.fill;
    ctx.strokeStyle = CanvasHelper.theme.stroke;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, startAngle, endAngle);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (v2 > 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, 25, startAngle, endAngle);
      ctx.strokeStyle = '#10b981';
      ctx.stroke();

      const midAngle = startAngle + angleRad / 2;
      CanvasHelper.drawText(ctx, `${v2}°`, cx + 38 * Math.cos(midAngle), cy + 38 * Math.sin(midAngle) + 4, { color: '#10b981' });
    }

    CanvasHelper.drawText(ctx, `r = ${v1} m`, cx - 8, cy - radius / 2, { color: CanvasHelper.theme.accent, align: 'right', baseline: 'middle' });

  } else if (type === 'trapezoid') {
    if (v2 <= 0 || v3 <= 0) return;
    const scale = CanvasHelper.getScale(w, h, Math.max(v1, v2), v3);

    const topW = v1 * scale;
    const botW = v2 * scale;
    const drawH = v3 * scale;

    const topX1 = (w - topW) / 2;
    const topX2 = topX1 + topW;
    const botX1 = (w - botW) / 2;
    const botX2 = botX1 + botW;
    const y1 = (h - drawH) / 2;
    const y2 = y1 + drawH;

    ctx.fillStyle = CanvasHelper.theme.fill;
    ctx.strokeStyle = CanvasHelper.theme.stroke;
    ctx.beginPath();
    ctx.moveTo(topX1, y1);
    ctx.lineTo(topX2, y1);
    ctx.lineTo(botX2, y2);
    ctx.lineTo(botX1, y2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    CanvasHelper.drawLine(ctx, { x: topX1, y: y1 }, { x: topX1, y: y2 }, { color: CanvasHelper.theme.accent, dash: [3, 3] });

    CanvasHelper.drawText(ctx, `上底: ${v1} m`, w / 2, y1 - 8);
    CanvasHelper.drawText(ctx, `下底: ${v2} m`, w / 2, y2 + 18);
    CanvasHelper.drawText(ctx, `h = ${v3} m`, topX1 + 6, y1 + drawH / 2 + 4, { color: CanvasHelper.theme.accent, align: 'left' });

  } else if (type === 'triangle') {
    if (v2 <= 0) return;
    const scale = CanvasHelper.getScale(w, h, Math.max(v1, 1), v2);

    const drawW = v1 * scale;
    const drawH = v2 * scale;

    const xBaseLeft = (w - drawW) / 2;
    const xBaseRight = xBaseLeft + drawW;
    const xTop = w / 2;

    const yTop = (h - drawH) / 2;
    const yBottom = yTop + drawH;

    ctx.fillStyle = CanvasHelper.theme.fill;
    ctx.strokeStyle = CanvasHelper.theme.stroke;
    ctx.beginPath();
    ctx.moveTo(xTop, yTop);
    ctx.lineTo(xBaseRight, yBottom);
    ctx.lineTo(xBaseLeft, yBottom);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    CanvasHelper.drawLine(ctx, { x: xTop, y: yTop }, { x: xTop, y: yBottom }, { color: CanvasHelper.theme.accent, dash: [3, 3] });

    CanvasHelper.drawText(ctx, `底辺: ${v1} m`, w / 2, yBottom + 18);
    CanvasHelper.drawText(ctx, `h = ${v2} m`, xTop + 6, yTop + drawH / 2 + 4, { color: CanvasHelper.theme.accent, align: 'left' });

  } else if (type === 'parallelogram') {
    if (v2 <= 0) return;

    const offset = 30;
    const drawW = Math.min(w - 80 - offset, v1 * 10); 
    const drawH = Math.min(h - 80, v2 * 10);

    const x1 = (w - drawW - offset) / 2;
    const y1 = (h - drawH) / 2;
    const y2 = y1 + drawH;

    ctx.fillStyle = CanvasHelper.theme.fill;
    ctx.strokeStyle = CanvasHelper.theme.stroke;
    ctx.beginPath();
    ctx.moveTo(x1 + offset, y1);
    ctx.lineTo(x1 + offset + drawW, y1);
    ctx.lineTo(x1 + drawW, y2);
    ctx.lineTo(x1, y2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    CanvasHelper.drawLine(ctx, { x: x1 + offset, y: y1 }, { x: x1 + offset, y: y2 }, { color: CanvasHelper.theme.accent, dash: [3, 3] });

    CanvasHelper.drawText(ctx, `底辺: ${v1} m`, x1 + offset + drawW / 2, y2 + 18);
    CanvasHelper.drawText(ctx, `h = ${v2} m`, x1 + offset + 6, y1 + drawH / 2 + 4, { color: CanvasHelper.theme.accent, align: 'left' });

  } else if (type === 'rhombus') { // ひし形
    if (v2 <= 0) return;

    // 左右・上下の文字スペース（マージン）をあらかじめしっかり確保
    const padX = 80; // 左右の余白（文字が外に出るため少し広めに）
    const padY = 50; // 上下の余白
    const scale = Math.min((w - padX) / Math.max(v1, 1), (h - padY) / Math.max(v2, 1));

    const drawW = v1 * scale;
    const drawH = v2 * scale;

    const pTop = { x: cx, y: cy - drawH / 2 };
    const pRight = { x: cx + drawW / 2, y: cy };
    const pBottom = { x: cx, y: cy + drawH / 2 };
    const pLeft = { x: cx - drawW / 2, y: cy };

    ctx.fillStyle = CanvasHelper.theme.fill;
    ctx.strokeStyle = CanvasHelper.theme.stroke;
    ctx.beginPath();
    ctx.moveTo(pTop.x, pTop.y);
    ctx.lineTo(pRight.x, pRight.y);
    ctx.lineTo(pBottom.x, pBottom.y);
    ctx.lineTo(pLeft.x, pLeft.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 対角線の描画（破線）
    CanvasHelper.drawLine(ctx, pLeft, pRight, { color: CanvasHelper.theme.accent, dash: [3, 3] });
    CanvasHelper.drawLine(ctx, pTop, pBottom, { color: CanvasHelper.theme.accent, dash: [3, 3] });

    // --- テキスト配置の調整 ---
    // 対角線1（横）：下側に表示
    CanvasHelper.drawText(ctx, `対角線1: ${v1} m`, cx, pBottom.y + 16, { color: CanvasHelper.theme.accent, align: 'center' });

    // 対角線2（縦）：右端 (pRight.x) から画面右端までの余裕を計算
    const rightMargin = w - pRight.x;

    // 文字列の概算幅（約90px）に対して画面右端の余裕が足りない場合は、縦対角線のすぐ右（内側）に配置
    if (rightMargin < 95) {
      CanvasHelper.drawText(ctx, `対角線2: ${v2} m`, cx + 8, cy - drawH / 4, { color: CanvasHelper.theme.accent, align: 'left' });
    } else {
      // 余裕がある場合は右頂点の外側に配置
      CanvasHelper.drawText(ctx, `対角線2: ${v2} m`, pRight.x + 8, cy, { color: CanvasHelper.theme.accent, align: 'left' });
    }

  } else if (type === 'regular-polygon') {
    const n = Math.max(3, parseInt(v3) || 5);
    const radius = Math.min(w, h) / 2 - 35;

    ctx.fillStyle = CanvasHelper.theme.fill;
    ctx.strokeStyle = CanvasHelper.theme.stroke;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const angle = (i * 2 * Math.PI) / n - Math.PI / 2;
      const x = cx + radius * Math.cos(angle);
      const y = cy + radius * Math.sin(angle);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    CanvasHelper.drawText(ctx, `正${n}角形 (1辺: ${v1} m)`, cx, cy + radius + 20);
  }
}

// 面積計算用 イベントリスナー設定
document.addEventListener('DOMContentLoaded', function() {
  const areaInputs = ['area-v1', 'area-v2', 'area-v3'];
  const zenToHanMap = {
    '０':'0', '１':'1', '２':'2', '３':'3', '４':'4',
    '５':'5', '６':'6', '７':'7', '８':'8', '９':'9',
    '．':'.'
  };

  function convertZenkaku(inputEl) {
    inputEl.value = inputEl.value.replace(/[０-９．]/g, function(s) {
      return zenToHanMap[s] || s;
    });
  }

  areaInputs.forEach(id => {
    const inputEl = document.getElementById(id);
    if (inputEl) {
      let isComposing = false;

      inputEl.addEventListener('compositionstart', function() {
        isComposing = true;
      });

      inputEl.addEventListener('compositionend', function() {
        isComposing = false;
        convertZenkaku(this);
        calcArea();
      });

      inputEl.addEventListener('focus', function() {
        this.select();
      });

      inputEl.addEventListener('input', function() {
        if (!isComposing) {
          convertZenkaku(this);
          calcArea();
        }
      });

      inputEl.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          calcArea();
          this.blur();
        }
      });
    }
  });

  // 初期計算
  calcArea();
});

// ==========================================
// --- 5. 体積計算 ---
// ==========================================

function toggleVolInputs() {
  const type = document.getElementById('vol-type').value;
  const g2 = document.getElementById('vol-v2-group');
  const g3 = document.getElementById('vol-v3-group');

  if (type === 'box') { // 直方体／立方体
    document.getElementById('vol-label1').innerText = "縦 (m)";
    document.getElementById('vol-label2').innerText = "横 (m)";
    document.getElementById('vol-label3').innerText = "高さ (m)";
    if (g2) g2.style.display = 'block';
    if (g3) g3.style.display = 'block';
  } else if (type === 'tri-prism') { // 三角柱
    document.getElementById('vol-label1').innerText = "底面の底辺 (m)";
    document.getElementById('vol-label2').innerText = "底面の高さ (m)";
    document.getElementById('vol-label3').innerText = "柱の高さ (m)";
    if (g2) g2.style.display = 'block';
    if (g3) g3.style.display = 'block';
  } else if (type === 'cylinder') { // 円柱
    document.getElementById('vol-label1').innerText = "底面の半径 (m)";
    document.getElementById('vol-label3').innerText = "高さ (m)";
    if (g2) g2.style.display = 'none';
    if (g3) g3.style.display = 'block';
  } else if (type === 'cone') { // 円錐
    document.getElementById('vol-label1').innerText = "底面の半径 (m)";
    document.getElementById('vol-label3').innerText = "高さ (m)";
    if (g2) g2.style.display = 'none';
    if (g3) g3.style.display = 'block';
  } else if (type === 'tri-pyramid') { // 三角錐
    document.getElementById('vol-label1').innerText = "底辺 (m)";
    document.getElementById('vol-label2').innerText = "底面の高さ (m)";
    document.getElementById('vol-label3').innerText = "立体の高さ (m)";
    if (g2) g2.style.display = 'block';
    if (g3) g3.style.display = 'block';
  } else if (type === 'pyramid') { // 四角錐
    document.getElementById('vol-label1').innerText = "底面の縦 (m)";
    document.getElementById('vol-label2').innerText = "底面の横 (m)";
    document.getElementById('vol-label3').innerText = "高さ (m)";
    if (g2) g2.style.display = 'block';
    if (g3) g3.style.display = 'block';
  } else if (type === 'sphere') { // 球
    document.getElementById('vol-label1').innerText = "半径 (m)";
    if (g2) g2.style.display = 'none';
    if (g3) g3.style.display = 'none';
  }
  calcVolume();
}

//見取図・展開図の切り替え
function handleViewChange(radio) {
  // すべての toggle-btn から active を外す
  document.querySelectorAll('.toggle-container .toggle-btn').forEach(btn => {
    btn.classList.remove('active');
  });

  // 選択されたラジオボタンの親 label に active を付与
  radio.parentElement.classList.add('active');

  // 既存の計算・再描画処理を実行
  if (typeof calcVolume === 'function') {
    calcVolume();
  }
}    
    
function calcVolume() {
  const type = document.getElementById('vol-type').value;
  const v1Input = document.getElementById('vol-v1');
  const v2Input = document.getElementById('vol-v2');
  const v3Input = document.getElementById('vol-v3');

  const v1 = parseFloat(v1Input ? v1Input.value : 0) || 0;
  const v2 = parseFloat(v2Input ? v2Input.value : 0) || 0;
  const v3 = parseFloat(v3Input ? v3Input.value : 0) || 0;

  let resDecimal = 0;
  let piCoefficient = 0;
  let hasPi = false;
  let formulaStr = "";

  if (type === 'box') {
    resDecimal = v1 * v2 * v3;
    formulaStr = `${v1}m × ${v2}m × ${v3}m`;
  } else if (type === 'tri-prism') {
    resDecimal = (v1 * v2 / 2) * v3;
    formulaStr = `(${v1}m × ${v2}m ÷ 2) × ${v3}m`;
  } else if (type === 'cylinder') {
    hasPi = true;
    piCoefficient = v1 * v1 * v3;
    resDecimal = Math.PI * piCoefficient;
    formulaStr = `π × ${v1}m × ${v1}m × ${v3}m`;
  } else if (type === 'cone') {
    hasPi = true;
    piCoefficient = (v1 * v1 * v3) / 3;
    resDecimal = Math.PI * piCoefficient;
    formulaStr = `(π × ${v1}m × ${v1}m × ${v3}m) ÷ 3`;
  } else if (type === 'tri-pyramid') {
    resDecimal = (v1 * v2 / 2) * v3 / 3;
    formulaStr = `(${v1}m × ${v2}m ÷ 2) × ${v3}m ÷ 3`;
  } else if (type === 'pyramid') {
    resDecimal = (v1 * v2 * v3) / 3;
    formulaStr = `(${v1}m × ${v2}m × ${v3}m) ÷ 3`;
  } else if (type === 'sphere') {
    hasPi = true;
    piCoefficient = (4 / 3) * Math.pow(v1, 3);
    resDecimal = Math.PI * piCoefficient;
    formulaStr = `(4 ÷ 3) × π × ${v1}m³`;
  }

  const formattedDecimal = Number(resDecimal.toFixed(2));
  const formattedPiCoef = Number(piCoefficient.toFixed(2));

  // 結果テキストの更新
  const resultEl = document.getElementById('vol-result');
  if (resultEl) {
    let resultHTML = `<div style="font-size: 13px; color: #4b5563; margin-bottom: 4px;">式: ${formulaStr}</div>`;

    if (hasPi) {
      resultHTML += `
        <div>体積 (π表記): <strong>${formattedPiCoef}π</strong> ㎥</div>
        <div style="margin-top: 2px;">体積 (概算): <strong>${formattedDecimal}</strong> ㎥</div>
      `;
    } else {
      resultHTML += `
        <div>体積: <strong>${formattedDecimal}</strong> ㎥</div>
      `;
    }
    resultEl.innerHTML = resultHTML;
  }

  // 表示モード（見取図 vs 展開図）の取得＆描画分岐
  const mode = document.querySelector('input[name="vol-view-mode"]:checked')?.value || '3d';

  if (mode === 'net') {
    drawNetShape(type, v1, v2, v3);
  } else {
    drawVolShape(type, v1, v2, v3);
  }

  // 表面積・計算式エリアの更新処理を呼び出す
  if (typeof updateSurfaceArea === 'function') {
    updateSurfaceArea(type, v1, v2, v3);
  }
}

// --------------------------------------------------
// 1. 見取図 (3D) 描画関数
// --------------------------------------------------
function drawVolShape(type, v1, v2, v3) {
  const env = CanvasHelper.init('vol-canvas');
  if (!env || v1 <= 0) return;
  const { ctx, w, h, cx, cy } = env;

  // -------------------------------------------------------------
  // 表示モードによる寸法一覧の切替
  // -------------------------------------------------------------
  const mode = document.querySelector('input[name="vol-view-mode"]:checked')?.value || '3d';
  const dimBox = document.getElementById('net-dim-box');

  if (mode === 'net') {
    // 展開図モードの場合：寸法一覧を表示・更新する
    if (typeof updateNetDimensionBox === 'function') {
      updateNetDimensionBox(type, v1, v2, v3);
    }
  } else {
    // 見取図(3D)モードの場合：展開図の寸法一覧を非表示にする
    if (dimBox) {
      dimBox.style.display = 'none';
    }
  }
  if (type === 'box') {
    if (v2 <= 0 || v3 <= 0) return;
    const maxDim = Math.max(v1, v2, v3);
    const scale = Math.min((w - 100) / maxDim, (h - 80) / maxDim);

    const dx = (v1 * scale) * 0.7;
    const dy = (v1 * scale) * 0.4;
    const drawW = v2 * scale;
    const drawH = v3 * scale;

    const totalH = drawH + dy;
    const startX = cx - (drawW + dx) / 2;
    const startY = cy + totalH / 2;

    ctx.fillStyle = CanvasHelper.theme.fill;
    ctx.strokeStyle = CanvasHelper.theme.stroke;

    // 前面
    ctx.beginPath();
    ctx.rect(startX, startY - drawH, drawW, drawH);
    ctx.fill(); ctx.stroke();

    // 上面
    ctx.beginPath();
    ctx.moveTo(startX, startY - drawH);
    ctx.lineTo(startX + dx, startY - drawH - dy);
    ctx.lineTo(startX + drawW + dx, startY - drawH - dy);
    ctx.lineTo(startX + drawW, startY - drawH);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // 側面
    ctx.beginPath();
    ctx.moveTo(startX + drawW, startY - drawH);
    ctx.lineTo(startX + drawW + dx, startY - drawH - dy);
    ctx.lineTo(startX + drawW + dx, startY - dy);
    ctx.lineTo(startX + drawW, startY);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // 高さを表す中心線
    const centerBaseX = startX + drawW / 2 + dx / 2;
    const centerBaseY = startY - dy / 2;
    CanvasHelper.drawLine(ctx, { x: centerBaseX, y: centerBaseY }, { x: centerBaseX, y: centerBaseY - drawH }, { color: CanvasHelper.theme.accent, dash: [3, 3] });

    // ラベル描画
    CanvasHelper.drawText(ctx, `横: ${v2}m`, startX + drawW / 2, startY + 16);
    CanvasHelper.drawText(ctx, `縦: ${v1}m`, startX + drawW + dx / 2 + 4, startY - dy / 2 + 10, { align: 'left' });

    const labelX = Math.max(10, centerBaseX - 6);
    CanvasHelper.drawText(ctx, `h = ${v3}m`, labelX, centerBaseY - drawH / 2, { color: CanvasHelper.theme.accent, align: 'right' });

  } else if (type === 'tri-prism') { // 三角柱
    if (v2 <= 0 || v3 <= 0) return;
    
    const effectiveH = v3 + v2 * 0.35;
    const scale = Math.min((w - 60) / v1, (h - 60) / effectiveH);

    const s1 = v1 * scale;
    const s2 = v2 * scale * 0.4;
    const s3 = v3 * scale;

    const baseY = cy + (s3 + s2) / 2;
    const baseX = cx;

    const bot1 = { x: baseX - s1 / 2, y: baseY };
    const bot2 = { x: baseX + s1 / 2, y: baseY };
    const botBack = { x: baseX, y: baseY - s2 };

    const top1 = { x: bot1.x, y: bot1.y - s3 };
    const top2 = { x: bot2.x, y: bot2.y - s3 };
    const topBack = { x: botBack.x, y: botBack.y - s3 };

    ctx.fillStyle = CanvasHelper.theme.fill;
    ctx.beginPath();
    ctx.moveTo(top1.x, top1.y); ctx.lineTo(top2.x, top2.y); ctx.lineTo(bot2.x, bot2.y); ctx.lineTo(bot1.x, bot1.y);
    ctx.closePath(); ctx.fill();

    ctx.beginPath();
    ctx.moveTo(top1.x, top1.y); ctx.lineTo(top2.x, top2.y); ctx.lineTo(topBack.x, topBack.y);
    ctx.closePath(); ctx.fill();

    ctx.strokeStyle = CanvasHelper.theme.stroke;
    ctx.lineWidth = 1;

    ctx.beginPath();
    ctx.moveTo(top1.x, top1.y); ctx.lineTo(top2.x, top2.y); ctx.lineTo(topBack.x, topBack.y);
    ctx.closePath(); ctx.stroke();

    CanvasHelper.drawLine(ctx, top1, bot1);
    CanvasHelper.drawLine(ctx, top2, bot2);
    CanvasHelper.drawLine(ctx, bot1, bot2);

    CanvasHelper.drawLine(ctx, topBack, botBack, { color: CanvasHelper.theme.subStroke, dash: [4, 4], width: 1 });
    CanvasHelper.drawLine(ctx, bot1, botBack, { color: CanvasHelper.theme.subStroke, dash: [4, 4], width: 1 });
    CanvasHelper.drawLine(ctx, botBack, bot2, { color: CanvasHelper.theme.subStroke, dash: [4, 4], width: 1 });

    const botMid = { x: (bot1.x + bot2.x) / 2, y: baseY };
    CanvasHelper.drawLine(ctx, botMid, botBack, { color: CanvasHelper.theme.accent, dash: [3, 3] });
    CanvasHelper.drawText(ctx, `底面の高さ: ${v2}m`, botMid.x + 8, baseY - s2 / 2, { color: CanvasHelper.theme.accent, align: 'left' });

    const labelX = CanvasHelper.getSafeLabelX(bot1.x);
    CanvasHelper.drawText(ctx, `h = ${v3}m`, labelX, bot1.y - s3 / 2, { color: CanvasHelper.theme.accent, align: 'right' });
    CanvasHelper.drawText(ctx, `底辺: ${v1}m`, botMid.x, baseY + 16);

  } else if (type === 'cylinder') {
    if (v3 <= 0) return;
    const scale = Math.min((w - 90) / (v1 * 2), (h - 90) / v3);
    const rx = v1 * scale;
    const ry = Math.min(rx * 0.35, 22);
    const drawH = v3 * scale;

    const topY = cy - drawH / 2 + ry;
    const botY = topY + drawH;

    ctx.fillStyle = CanvasHelper.theme.fill;
    ctx.strokeStyle = CanvasHelper.theme.stroke;

    ctx.beginPath(); ctx.rect(cx - rx, topY, rx * 2, drawH); ctx.fill();
    CanvasHelper.drawLine(ctx, { x: cx - rx, y: topY }, { x: cx - rx, y: botY });
    CanvasHelper.drawLine(ctx, { x: cx + rx, y: topY }, { x: cx + rx, y: botY });

    ctx.beginPath(); ctx.ellipse(cx, topY, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, botY, rx, ry, 0, 0, Math.PI); ctx.stroke();

    ctx.beginPath();
    ctx.setLineDash([4, 4]);
    ctx.ellipse(cx, botY, rx, ry, 0, Math.PI, Math.PI * 2);
    ctx.strokeStyle = CanvasHelper.theme.subStroke;
    ctx.stroke();

    CanvasHelper.drawLine(ctx, { x: cx, y: topY }, { x: cx, y: botY }, { color: CanvasHelper.theme.accent, dash: [3, 3] });
    CanvasHelper.drawLine(ctx, { x: cx, y: botY }, { x: cx + rx, y: botY }, { color: CanvasHelper.theme.accent });

    CanvasHelper.drawText(ctx, `r = ${v1}m`, cx + rx / 2, botY + 16, { color: CanvasHelper.theme.accent });
    const labelX = Math.max(10, cx - 6);
    CanvasHelper.drawText(ctx, `h = ${v3}m`, labelX, topY + drawH / 2, { color: CanvasHelper.theme.accent, align: 'right' });

  } else if (type === 'cone') {
    if (v3 <= 0) return;
    const scale = Math.min((w - 90) / (v1 * 2), (h - 90) / v3);
    const rx = v1 * scale;
    const ry = Math.min(rx * 0.35, 22);
    const drawH = v3 * scale;

    const topY = cy - drawH / 2;
    const botY = topY + drawH;

    ctx.fillStyle = CanvasHelper.theme.fill;
    ctx.strokeStyle = CanvasHelper.theme.stroke;

    ctx.beginPath();
    ctx.moveTo(cx, topY); ctx.lineTo(cx - rx, botY); ctx.lineTo(cx + rx, botY);
    ctx.closePath(); ctx.fill();

    CanvasHelper.drawLine(ctx, { x: cx, y: topY }, { x: cx - rx, y: botY });
    CanvasHelper.drawLine(ctx, { x: cx, y: topY }, { x: cx + rx, y: botY });

    ctx.beginPath(); ctx.ellipse(cx, botY, rx, ry, 0, 0, Math.PI); ctx.stroke();
    ctx.beginPath();
    ctx.setLineDash([4, 4]);
    ctx.ellipse(cx, botY, rx, ry, 0, Math.PI, Math.PI * 2);
    ctx.strokeStyle = CanvasHelper.theme.subStroke;
    ctx.stroke();

    CanvasHelper.drawLine(ctx, { x: cx, y: topY }, { x: cx, y: botY }, { color: CanvasHelper.theme.accent, dash: [3, 3] });
    CanvasHelper.drawLine(ctx, { x: cx, y: botY }, { x: cx + rx, y: botY }, { color: CanvasHelper.theme.accent });

    CanvasHelper.drawText(ctx, `r = ${v1}m`, cx + rx / 2, botY + 16, { color: CanvasHelper.theme.accent });
    const labelX = Math.max(10, cx - 6);
    CanvasHelper.drawText(ctx, `h = ${v3}m`, labelX, topY + drawH / 2, { color: CanvasHelper.theme.accent, align: 'right' });

  } else if (type === 'tri-pyramid') { // 三角錐
    if (v2 <= 0 || v3 <= 0) return;

    const effectiveH = v3 + v2 * 0.3;
    const scale = Math.min((w - 60) / v1, (h - 60) / effectiveH);

    const s1 = v1 * scale;
    const s2 = v2 * scale * 0.4;
    const s3 = v3 * scale;

    const baseY = cy + s3 / 2;
    const baseX = cx;

    const p1 = { x: baseX - s1 / 2, y: baseY };
    const p2 = { x: baseX + s1 / 2, y: baseY };
    const pBack = { x: baseX, y: baseY - s2 };

    const botCenter = { x: (p1.x + p2.x + pBack.x) / 3, y: (p1.y + p2.y + pBack.y) / 3 };
    const topPt = { x: botCenter.x, y: botCenter.y - s3 };

    ctx.fillStyle = CanvasHelper.theme.fill;
    ctx.beginPath();
    ctx.moveTo(topPt.x, topPt.y); ctx.lineTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y);
    ctx.closePath(); ctx.fill();

    ctx.strokeStyle = CanvasHelper.theme.stroke;
    ctx.lineWidth = 2;

    CanvasHelper.drawLine(ctx, topPt, p1);
    CanvasHelper.drawLine(ctx, topPt, p2);
    CanvasHelper.drawLine(ctx, p1, p2);

    CanvasHelper.drawLine(ctx, topPt, pBack, { color: CanvasHelper.theme.subStroke, dash: [4, 4], width: 1 });
    CanvasHelper.drawLine(ctx, p1, pBack, { color: CanvasHelper.theme.subStroke, dash: [4, 4], width: 1 });
    CanvasHelper.drawLine(ctx, pBack, p2, { color: CanvasHelper.theme.subStroke, dash: [4, 4], width: 1 });

    CanvasHelper.drawLine(ctx, botCenter, topPt, { color: CanvasHelper.theme.accent, dash: [3, 3] });
    const botMid = { x: (p1.x + p2.x) / 2, y: baseY };
    CanvasHelper.drawLine(ctx, botMid, pBack, { color: CanvasHelper.theme.accent, dash: [3, 3] });

    CanvasHelper.drawText(ctx, `底面の高さ: ${v2}m`, botMid.x + 8, baseY - s2 / 2, { color: CanvasHelper.theme.accent, align: 'left' });
    const labelX = CanvasHelper.getSafeLabelX(botCenter.x);
    CanvasHelper.drawText(ctx, `h = ${v3}m`, labelX, (botCenter.y + topPt.y) / 2, { color: CanvasHelper.theme.accent, align: 'right' });
    CanvasHelper.drawText(ctx, `底辺: ${v1}m`, botMid.x, baseY + 16);

  } else if (type === 'pyramid') {
    if (v2 <= 0 || v3 <= 0) return;

    const maxDim = Math.max(v1, v2, v3);
    const scale = Math.min((w - 100) / maxDim, (h - 80) / maxDim);

    const drawW = v2 * scale;
    const dx = (v1 * scale) * 0.6;
    const dy = (v1 * scale) * 0.35;
    const drawH = v3 * scale;

    const baseY = cy + drawH / 2;
    const startX = cx - (drawW + dx) / 2;

    const pFrontLeft  = { x: startX, y: baseY };
    const pFrontRight = { x: startX + drawW, y: baseY };
    const pBackRight  = { x: startX + drawW + dx, y: baseY - dy };
    const pBackLeft   = { x: startX + dx, y: baseY - dy };

    const botCenter = { x: startX + (drawW + dx) / 2, y: baseY - dy / 2 };
    const topPt = { x: botCenter.x, y: botCenter.y - drawH };

    ctx.fillStyle = CanvasHelper.theme.fill;
    ctx.beginPath();
    ctx.moveTo(topPt.x, topPt.y); ctx.lineTo(pFrontLeft.x, pFrontLeft.y); ctx.lineTo(pFrontRight.x, pFrontRight.y);
    ctx.closePath(); ctx.fill();

    ctx.beginPath();
    ctx.moveTo(topPt.x, topPt.y); ctx.lineTo(pFrontRight.x, pFrontRight.y); ctx.lineTo(pBackRight.x, pBackRight.y);
    ctx.closePath(); ctx.fill();

    CanvasHelper.drawLine(ctx, topPt, pFrontLeft);
    CanvasHelper.drawLine(ctx, topPt, pFrontRight);
    CanvasHelper.drawLine(ctx, topPt, pBackRight);
    CanvasHelper.drawLine(ctx, pFrontLeft, pFrontRight);
    CanvasHelper.drawLine(ctx, pFrontRight, pBackRight);

    CanvasHelper.drawLine(ctx, topPt, pBackLeft, { color: CanvasHelper.theme.subStroke, dash: [4, 4], width: 1 });
    CanvasHelper.drawLine(ctx, pFrontLeft, pBackLeft, { color: CanvasHelper.theme.subStroke, dash: [4, 4], width: 1 });
    CanvasHelper.drawLine(ctx, pBackLeft, pBackRight, { color: CanvasHelper.theme.subStroke, dash: [4, 4], width: 1 });

    CanvasHelper.drawLine(ctx, botCenter, topPt, { color: CanvasHelper.theme.accent, dash: [3, 3] });

    CanvasHelper.drawText(ctx, `横: ${v2}m`, startX + drawW / 2, baseY + 16);
    CanvasHelper.drawText(ctx, `縦: ${v1}m`, startX + drawW + dx / 2 + 4, baseY - dy / 2 + 10, { align: 'left' });

    const labelX = Math.max(10, botCenter.x - 6);
    CanvasHelper.drawText(ctx, `h = ${v3}m`, labelX, (botCenter.y + topPt.y) / 2, { color: CanvasHelper.theme.accent, align: 'right' });

  } else if (type === 'sphere') {
    const radius = Math.min(w, h) / 2 - 30;

    ctx.fillStyle = CanvasHelper.theme.fill;
    ctx.strokeStyle = CanvasHelper.theme.stroke;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    ctx.beginPath();
    ctx.setLineDash([4, 4]);
    ctx.ellipse(cx, cy, radius, radius * 0.3, 0, 0, Math.PI * 2);
    ctx.strokeStyle = CanvasHelper.theme.subStroke;
    ctx.stroke();

    CanvasHelper.drawLine(ctx, { x: cx, y: cy }, { x: cx + radius, y: cy }, { color: CanvasHelper.theme.accent });
    CanvasHelper.drawText(ctx, `r = ${v1}m`, cx + radius / 2, cy - 8, { color: CanvasHelper.theme.accent });
  }
}

// --------------------------------------------------
// 展開図 (Net) 描画関数
// --------------------------------------------------
function drawNetShape(type, v1, v2, v3) {
  const env = CanvasHelper.init('vol-canvas');
  if (!env || v1 <= 0) return;
  const { ctx, w, h, cx, cy } = env;

  // 展開図の寸法一覧テキストを更新・表示する
  if (typeof updateNetDimensionBox === 'function') {
    updateNetDimensionBox(type, v1, v2, v3);
  }

  // 上部タイトル
  CanvasHelper.drawText(ctx, "展開図", cx, 15, { font: 'bold 14px sans-serif' });

  // 基本スタイルの初期化（塗り・線のリセット）
  ctx.fillStyle = CanvasHelper.theme.fill;
  ctx.strokeStyle = CanvasHelper.theme.stroke;
  ctx.lineWidth = 2;

  let infoLines = [];
  // 描画可能領域（タイトル下の領域）
  const availW = w - 20;
  const availH = h - 35;
  const drawCy = cy + 8;

  if (type === 'box') { // 直方体
    if (v2 <= 0 || v3 <= 0) return;

    // 展開図全体の幅と高さ
    // 全幅 = 左側面(v1) + 中央面(v2) + 右側面(v1) = v2 + v1 * 2
    // 全高 = 上面(v1) + 前面(v3) + 底面(v1) + 背面(v3) = v1 * 2 + v3 * 2
    const totalW = v2 + v1 * 2;
    const totalH = v1 * 2 + v3 * 2;
    const scale = Math.min(availW / totalW, availH / totalH);

    const dw1 = v1 * scale; // 縦
    const dw2 = v2 * scale; // 横
    const dh  = v3 * scale; // 高さ

    // 全体の描画開始位置（キャンバス中央に配置）
    const startX = cx - totalW * scale / 2;
    const startY = drawCy - totalH * scale / 2;

    // 1. 上面（蓋） [幅: dw2, 高: dw1]
    ctx.strokeRect(startX + dw1, startY, dw2, dw1);
    ctx.fillRect(startX + dw1, startY, dw2, dw1);

    // 2. 前面（中央） [幅: dw2, 高: dh]
    ctx.strokeRect(startX + dw1, startY + dw1, dw2, dh);
    ctx.fillRect(startX + dw1, startY + dw1, dw2, dh);

    // 3. 底面 [幅: dw2, 高: dw1]
    ctx.strokeRect(startX + dw1, startY + dw1 + dh, dw2, dw1);
    ctx.fillRect(startX + dw1, startY + dw1 + dh, dw2, dw1);

    // 4. 背面 [幅: dw2, 高: dh]
    ctx.strokeRect(startX + dw1, startY + dw1 * 2 + dh, dw2, dh);
    ctx.fillRect(startX + dw1, startY + dw1 * 2 + dh, dw2, dh);

    // 5. 左側面（前面の左） [幅: dw1, 高: dh]
    ctx.strokeRect(startX, startY + dw1, dw1, dh);
    ctx.fillRect(startX, startY + dw1, dw1, dh);

    // 6. 右側面（前面の右） [幅: dw1, 高: dh]
    ctx.strokeRect(startX + dw1 + dw2, startY + dw1, dw1, dh);
    ctx.fillRect(startX + dw1 + dw2, startY + dw1, dw1, dh);

    infoLines = [`縦: <strong>${v1}m</strong>`, `横: <strong>${v2}m</strong>`, `高さ: <strong>${v3}m</strong>`];

  } else if (type === 'tri-prism') { // 三角柱
    if (v2 <= 0 || v3 <= 0) return;
    const scale = Math.min(availW / (v1 * 3), availH / (v3 + v2 * 2));

    const s1 = v1 * scale;
    const s2 = v2 * scale;
    const s3 = v3 * scale;

    const startX = cx - (s1 * 1.5);
    const startY = drawCy - s3 / 2;

    for (let i = 0; i < 3; i++) {
      ctx.strokeRect(startX + i * s1, startY, s1, s3);
      ctx.fillRect(startX + i * s1, startY, s1, s3);
    }

    ctx.beginPath();
    ctx.moveTo(startX + s1, startY); ctx.lineTo(startX + s1 * 2, startY); ctx.lineTo(startX + s1 * 1.5, startY - s2);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(startX + s1, startY + s3); ctx.lineTo(startX + s1 * 2, startY + s3); ctx.lineTo(startX + s1 * 1.5, startY + s3 + s2);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    infoLines = [`底辺: <strong>${v1}m</strong>`, `底面の高さ: <strong>${v2}m</strong>`, `柱の高さ: <strong>${v3}m</strong>`];

  } else if (type === 'cylinder') { // 円柱
    if (v3 <= 0) return;
    const scale = Math.min(availW / (v1 * 2 * Math.PI), availH / (v3 + v1 * 4));

    const r = v1 * scale;
    const rectW = r * 2 * Math.PI;
    const rectH = v3 * scale;

    const startX = cx - rectW / 2;
    const startY = drawCy - rectH / 2;

    ctx.strokeRect(startX, startY, rectW, rectH);
    ctx.fillRect(startX, startY, rectW, rectH);

    ctx.beginPath(); ctx.arc(cx, startY - r, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, startY + rectH + r, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    CanvasHelper.drawLine(ctx, { x: cx, y: startY - r }, { x: cx + r, y: startY - r }, { color: CanvasHelper.theme.accent });
    CanvasHelper.drawText(ctx, `r = ${v1}m`, cx + r / 2, startY - r - 6, { color: CanvasHelper.theme.accent });

    //  π 表記で統一
    infoLines = [
      `底面半径 r: <strong>${v1}m</strong>`, 
      `高さ h: <strong>${v3}m</strong>`, 
      `底周長: <strong>${2 * v1}π m</strong>`
    ];

  } else if (type === 'cone') { // 円錐
    if (v3 <= 0) return;

    const lSq = v1 * v1 + v3 * v3; // 二乗の値
    const L_real = Math.sqrt(lSq);
    const LStr = simplifySquareRoot(lSq); // √表記に変換

    const thetaRad = Math.min(Math.PI * 1.95, (v1 / L_real) * Math.PI * 2);
    const thetaDeg = ((v1 / L_real) * 360).toFixed(1);

    const totalBoundingHeight = L_real + v1 * 2;
    const scale = Math.min(availW / (L_real * 2), availH / totalBoundingHeight) * 0.9; 

    const r = v1 * scale;
    const L = L_real * scale;

    const startAngle = Math.PI / 2 - thetaRad / 2;
    const endAngle = Math.PI / 2 + thetaRad / 2;

    const apexY = (drawCy - (L + r * 2) / 2) + 10;

    // 1. おうぎ形（面描画）
    ctx.fillStyle = CanvasHelper.theme.fill;
    ctx.strokeStyle = CanvasHelper.theme.stroke;
    ctx.beginPath();
    ctx.moveTo(cx, apexY);
    ctx.arc(cx, apexY, L, startAngle, endAngle);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 2. 中心角弧（赤線）
    const arcR = Math.min(25, L * 0.3);
    ctx.beginPath();
    ctx.arc(cx, apexY, arcR, startAngle, endAngle);
    ctx.strokeStyle = CanvasHelper.theme.accent;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    CanvasHelper.drawText(ctx, `θ = ${thetaDeg}°`, cx, apexY + arcR + 10, { color: CanvasHelper.theme.accent });

    // 3. 底面円
    ctx.fillStyle = CanvasHelper.theme.fill;
    ctx.strokeStyle = CanvasHelper.theme.stroke;
    ctx.lineWidth = 2;

    const circleCenterY = apexY + L + r;
    ctx.beginPath();
    ctx.arc(cx, circleCenterY, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 4. 底面半径 (r)
    CanvasHelper.drawLine(ctx, { x: cx, y: circleCenterY }, { x: cx + r, y: circleCenterY }, { color: CanvasHelper.theme.accent });
    CanvasHelper.drawText(ctx, `r = ${v1}m`, cx + r / 2, circleCenterY - 6, { color: CanvasHelper.theme.accent });

    // 母線を √ 表記（概算なし）
    infoLines = [
      `底面半径 r: <strong>${v1}m</strong>`,
      `高さ h: <strong>${v3}m</strong>`,
      `母線 L: <strong>${LStr}m</strong>`,
      `中心角 θ: <strong>${thetaDeg}°</strong>`
    ];

  } else if (type === 'pyramid') { // 四角錐
    if (v2 <= 0 || v3 <= 0) return;
    
    // 斜高 L の厳密計算（ルート表記）
    // 上下用の側面高さ maxH (底辺 v2 に対する高さ)
    // 左右用の側面高さ maxW (底辺 v1 に対する高さ)
    const maxH = Math.sqrt(Math.pow(v1 / 2, 2) + v3 * v3); // 上下三角形の高さ
    const maxW = Math.sqrt(Math.pow(v2 / 2, 2) + v3 * v3); // 左右三角形の高さ

    const lSq4 = v1 * v1 + 4 * v3 * v3; 
    let LStr = "";
    const lSqStr = simplifySquareRoot(lSq4);
    if (lSqStr.includes('√')) {
      const match = lSqStr.match(/^(\d*)√(\d+)$/);
      if (match) {
        const outer = match[1] ? parseInt(match[1], 10) : 1;
        const inner = match[2];
        LStr = outer % 2 === 0 ? `${outer / 2}√${inner}` : `(${outer}√${inner})/2`;
      } else {
        LStr = `√(${lSq4}/4)`;
      }
    } else {
      LStr = `${Number(lSqStr) / 2}`;
    }

    const scale = Math.min(availW / (v2 + maxW * 2), availH / (v1 + maxH * 2)) * 0.9;

    const sw = v2 * scale;      // 底面の横幅
    const sh = v1 * scale;      // 底面の縦幅
    const triH_v = maxH * scale; // 上下三角形の高さ
    const triH_h = maxW * scale; // 左右三角形の高さ

    const startX = cx - sw / 2;
    const startY = drawCy - sh / 2;

    ctx.fillStyle = CanvasHelper.theme.fill;
    ctx.strokeStyle = CanvasHelper.theme.stroke;

    // 1. 中央の底面（長方形）
    ctx.fillRect(startX, startY, sw, sh);
    ctx.strokeRect(startX, startY, sw, sh);

    // 2. 上の側面（三角形）
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(startX + sw, startY);
    ctx.lineTo(cx, startY - triH_v);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 3. 下の側面（三角形）
    ctx.beginPath();
    ctx.moveTo(startX, startY + sh);
    ctx.lineTo(startX + sw, startY + sh);
    ctx.lineTo(cx, startY + sh + triH_v);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 4. 左の側面（三角形）
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(startX, startY + sh);
    ctx.lineTo(startX - triH_h, drawCy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 5. 右の側面（三角形）
    ctx.beginPath();
    ctx.moveTo(startX + sw, startY);
    ctx.lineTo(startX + sw, startY + sh);
    ctx.lineTo(startX + sw + triH_h, drawCy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 寸法一覧（概算なし、√表記）
    infoLines = [
      `底面: <strong>縦 ${v1}m × 横 ${v2}m</strong>`, 
      `高さ h: <strong>${v3}m</strong>`, 
      `斜高 L: <strong>${LStr}m</strong>`
    ];

  } else if (type === 'tri-pyramid') { // 三角錐
    if (v2 <= 0 || v3 <= 0) return;

    // 斜高 L の厳密計算 L^2 = (9*h_pyr^2 + h_base^2) / 9
    const numSq = 9 * v3 * v3 + v2 * v2;
    const numSqrtStr = simplifySquareRoot(numSq);
    let LStr = "";
    if (numSqrtStr.includes('√')) {
      const match = numSqrtStr.match(/^(\d*)√(\d+)$/);
      if (match) {
        const outer = match[1] ? parseInt(match[1], 10) : 1;
        const inner = match[2];
        LStr = outer % 3 === 0 ? `${outer / 3}√${inner}` : `(${outer}√${inner})/3`;
      } else {
        LStr = `√(${numSq}/9)`;
      }
    } else {
      LStr = `${Math.round((Number(numSqrtStr) / 3) * 100) / 100}`;
    }

    const scale = Math.min(availW / (v1 * 1.5 + v3 * 0.7), availH / (v2 + v3 * 1.2));

    const baseW = v1 * scale;
    const baseH = v2 * scale;
    const pyrH  = v3 * scale * 0.7;

    const shiftedCy = drawCy - pyrH * 0.25;

    const pTop = { x: cx, y: shiftedCy - baseH / 2 };
    const pLeft = { x: cx - baseW / 2, y: shiftedCy + baseH / 2 };
    const pRight = { x: cx + baseW / 2, y: shiftedCy + baseH / 2 };

    // 中央底面
    ctx.beginPath();
    ctx.moveTo(pTop.x, pTop.y); ctx.lineTo(pLeft.x, pLeft.y); ctx.lineTo(pRight.x, pRight.y);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // 側面
    ctx.beginPath(); ctx.moveTo(pTop.x, pTop.y); ctx.lineTo(pLeft.x, pLeft.y); ctx.lineTo(cx - baseW / 2 - pyrH * 0.5, shiftedCy - pyrH * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(pTop.x, pTop.y); ctx.lineTo(pRight.x, pRight.y); ctx.lineTo(cx + baseW / 2 + pyrH * 0.5, shiftedCy - pyrH * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(pLeft.x, pLeft.y); ctx.lineTo(pRight.x, pRight.y); ctx.lineTo(cx, shiftedCy + baseH / 2 + pyrH); ctx.closePath(); ctx.fill(); ctx.stroke();

    // 【修正】斜高 L（√表記）を追加（概算なし）
    infoLines = [
      `底辺: <strong>${v1}m</strong>`, 
      `底面の高さ: <strong>${v2}m</strong>`, 
      `立体の高さ: <strong>${v3}m</strong>`,
      `斜高 L: <strong>${LStr}m</strong>`
    ];

  } else if (type === 'sphere') { // 球
  // 1. 上部注意書き
  CanvasHelper.drawText(ctx, "※球は完全な平面に展開できないため、", cx, cy - 63, { color: CanvasHelper.theme.accent, fontSize: 11 });
  CanvasHelper.drawText(ctx, "連結した舟形近似図です", cx, cy - 49, { color: CanvasHelper.theme.accent, fontSize: 11 });

  const numSlices = 6;     // 舟の枚数
  const sliceWidth = 28;   // 舟1枚の幅
  const sliceHeight = 65;  // 舟の長さ
  const startX = cx - (numSlices * sliceWidth) / 2;

  ctx.strokeStyle = CanvasHelper.theme.primary || '#4285f4';
  ctx.fillStyle = 'rgba(66, 133, 244, 0.1)';
  ctx.lineWidth = 1.5;

  ctx.beginPath();
  
  // 隣り合うパーツの端をぴったり揃えて描画
  for (let i = 0; i < numSlices; i++) {
    const leftX = startX + i * sliceWidth;
    const rightX = leftX + sliceWidth;
    const midX = leftX + sliceWidth / 2;
    const topY = cy - sliceHeight / 2 - 8;    // 位置調整
    const bottomY = cy + sliceHeight / 2 - 8; // 位置調整

    // 各パーツの輪郭
    ctx.moveTo(leftX, cy - 8);
    ctx.quadraticCurveTo(leftX, topY + 8, midX, topY);
    ctx.quadraticCurveTo(rightX, topY + 8, rightX, cy - 8);
    ctx.quadraticCurveTo(rightX, bottomY - 8, midX, bottomY);
    ctx.quadraticCurveTo(leftX, bottomY - 8, leftX, cy - 8);
  }
  
  ctx.fill();
  ctx.stroke();

  // 中央の連結ライン（赤道線）を描画
  ctx.beginPath();
  ctx.strokeStyle = 'rgba(66, 133, 244, 0.5)';
  ctx.setLineDash([3, 3]); // 破線
  ctx.moveTo(startX, cy - 8);
  ctx.lineTo(startX + numSlices * sliceWidth, cy - 8);
  ctx.stroke();
  ctx.setLineDash([]); // 破線を解除

  // 2. 展開図の下の補足テキスト（2行に改行）
  CanvasHelper.drawText(
    ctx, 
    "※中央（赤道）で繋げた舟形展開図です。", 
    cx, 
    cy + 45, 
    { color: '#666666', fontSize: 10 }
  );
  CanvasHelper.drawText(
    ctx, 
    "組み立てると球に近づきます。", 
    cx, 
    cy + 58, 
    { color: '#666666', fontSize: 10 }
  );

  infoLines = [
    `半径 r: <strong>${v1}m</strong>`
  ];
}

  // --- 【寸法枠外表示および表面積の更新処理】 ---
  const dimBox = document.getElementById('net-dim-box');
  const surfaceBox = document.getElementById('surface-area-box');

  // 現在の表示モード（'net' か '3d' か）を確認
  const mode = document.querySelector('input[name="vol-view-mode"]:checked')?.value || '3d';

  if (mode === 'net') {
    // 【展開図モードのとき】表示する
    if (dimBox) {
      if (infoLines.length > 0) {
        dimBox.innerHTML = `<strong>【寸法一覧】</strong><br>` + infoLines.join(' &nbsp;|&nbsp; ');
        dimBox.style.display = 'block';
      } else {
        dimBox.style.display = 'none';
      }
    }
    if (surfaceBox) {
      surfaceBox.style.display = 'block';
    }
  } else {
    // 【見取図(3D)モードのとき】両方とも非表示にする
    if (dimBox) {
      dimBox.style.display = 'none';
    }
    if (surfaceBox) {
      surfaceBox.style.display = 'none';
    }
  }
}

// √n を「a√b」または「a」の文字列に変換する関数 (n は整数)
function simplifySquareRoot(n) {
  if (n <= 0) return '0';
  
  // 整数にぴったりなる場合（例: √25 => 5）
  const sqrtN = Math.sqrt(n);
  if (Number.isInteger(sqrtN)) {
    return `${sqrtN}`;
  }

  let outer = 1; // 外に出る数 a
  let inner = n; // ルートの中に残る数 b

  for (let i = Math.floor(Math.sqrt(n)); i >= 2; i--) {
    if (n % (i * i) === 0) {
      outer = i;
      inner = n / (i * i);
      break;
    }
  }

  // 例: √20 -> 2√5
  return outer === 1 ? `√${inner}` : `${outer}√${inner}`;
}
    
// 表面積と計算式を更新する関数
function updateSurfaceArea(type, v1, v2, v3) {
  const box = document.getElementById('surface-area-box');
  if (!box) return;

  const mode = document.querySelector('input[name="vol-view-mode"]:checked')?.value || '3d';
  if (mode !== 'net') {
    box.style.display = 'none';
    return;
  }

  // 展開図（net）のときだけ表示する
  box.style.display = 'block';

  // 1. ルート簡素化のヘルパー関数
  function simplifySqrt(n) {
    if (n <= 0) return '0';
    const sqrtN = Math.sqrt(n);
    if (Number.isInteger(sqrtN)) return `${sqrtN}`;

    if (Number.isInteger(n)) {
      let outer = 1;
      let inner = n;
      for (let i = Math.floor(Math.sqrt(n)); i >= 2; i--) {
        if (n % (i * i) === 0) {
          outer = i;
          inner = n / (i * i);
          break;
        }
      }
      return outer === 1 ? `√${inner}` : `${outer}√${inner}`;
    }

    return `${Math.round(sqrtN * 100) / 100}`;
  }

  let html = `<div class="title">📐 表面積の計算</div>`;

  if (type === 'box') { // 直方体・立方体
    const area = 2 * (v1 * v2 + v2 * v3 + v3 * v1);
    html += `
      <div><strong>【計算式】</strong></div>
      <div class="formula-step">① <strong>向かい合う面のペア（3種類）の面積</strong>:</div>
      <div class="formula-step">&nbsp;&nbsp;&nbsp;&nbsp;縦 × 横 ＝ ${v1} × ${v2} ＝ ${v1 * v2}</div>
      <div class="formula-step">&nbsp;&nbsp;&nbsp;&nbsp;横 × 高さ ＝ ${v2} × ${v3} ＝ ${v2 * v3}</div>
      <div class="formula-step">&nbsp;&nbsp;&nbsp;&nbsp;高さ × 縦 ＝ ${v3} × ${v1} ＝ ${v3 * v1}</div>
      <div class="formula-step">② <strong>それぞれのペアを2つずつ足す</strong>:</div>
      <div class="formula-step">&nbsp;&nbsp;&nbsp;&nbsp;2 × (${v1 * v2} ＋ ${v2 * v3} ＋ ${v3 * v1}) ＝ 2 × ${v1 * v2 + v2 * v3 + v3 * v1}</div>
      <div class="final-result">表面積 ＝ ${area} m²</div>
    `;

  } else if (type === 'cylinder') { // 円柱
    const r = v1;
    const h = v3;
    const baseAreaOnePi = r * r;
    const baseAreaTwoPi = baseAreaOnePi * 2;
    const sideAreaPi = 2 * r * h;
    const totalAreaPi = baseAreaTwoPi + sideAreaPi;

    // 数値計算（概算用：π ≒ Math.PI）
    const baseAreaTwoVal = baseAreaTwoPi * Math.PI;
    const baseAreaTwoRounded = Math.round(baseAreaTwoVal * 100) / 100;

    const sideAreaVal = sideAreaPi * Math.PI;
    const sideAreaRounded = Math.round(sideAreaVal * 100) / 100;

    const totalAreaVal = totalAreaPi * Math.PI;
    const totalAreaRounded = Math.round(totalAreaVal * 100) / 100;

    html += `
      <div><strong>【計算式】</strong>（円周率は π）</div>
      <div class="formula-step">① <strong>底面積（円2つ分）</strong>:</div>
      <div class="formula-step">&nbsp;&nbsp;&nbsp;&nbsp;(π × ${r}²) × 2 ＝ ${baseAreaOnePi}π × 2 ＝ <strong>${baseAreaTwoPi}π m²</strong>（≒ ${baseAreaTwoRounded} m²）</div>
      <div class="formula-step">② <strong>側面積（長方形）</strong>:</div>
      <div class="formula-step">&nbsp;&nbsp;&nbsp;&nbsp;底面のまわりの長さ × 高さ ＝ (2 × π × ${r}) × ${h} ＝ <strong>${sideAreaPi}π m²</strong>（≒ ${sideAreaRounded} m²）</div>
      <div class="final-result">表面積 ＝ ${baseAreaTwoPi}π ＋ ${sideAreaPi}π ＝ <strong>${totalAreaPi}π m²</strong>（≒ ${totalAreaRounded} m²）</div>
    `;

 } else if (type === 'cone') { // 円錐
    const r = v1;
    const h = v3;
    
    const lSq = r * r + h * h;
    const LVal = Math.sqrt(lSq);
    const LStr = simplifySqrt(lSq);
    const LRounded = Math.round(LVal * 100) / 100;

    const angle = (r / LVal) * 360;
    const angleRounded = Math.round(angle * 10) / 10;
    const baseAreaPi = r * r;

    // 数値計算（概算用：π ≒ Math.PI）
    const totalAreaVal = (baseAreaPi + r * LVal) * Math.PI;
    const totalAreaRounded = Math.round(totalAreaVal * 100) / 100;
    
    const sideAreaVal = r * LVal * Math.PI;
    const sideAreaRounded = Math.round(sideAreaVal * 100) / 100;

    // 母線 L の表示形式
    const lDisplay = LStr.includes('√') ? `${LStr} m（≒ ${LRounded} m）` : `${LStr} m`;

    // 側面積の π 表記処理
    let sideAreaPiStr = "";
    if (LStr.includes('√')) {
      // 例: r=5, L="5√2" の場合 -> "25√2π" や "5·5√2π" を整える
      const match = LStr.match(/^(\d*)√(\d+)$/);
      if (match) {
        const outerCoef = match[1] ? parseInt(match[1], 10) : 1;
        const innerSqrt = match[2];
        const coef = r * outerCoef;
        sideAreaPiStr = `${coef}√${innerSqrt}π`;
      } else {
        sideAreaPiStr = `${r}·${LStr}π`;
      }
    } else {
      const numL = Number(LStr);
      sideAreaPiStr = `${r * numL}π`;
    }

    // 表面積の π 表記処理
    let totalAreaPiStr = "";
    if (LStr.includes('√')) {
      totalAreaPiStr = `${baseAreaPi}π ＋ ${sideAreaPiStr}`;
    } else {
      const numL = Number(LStr);
      totalAreaPiStr = `${baseAreaPi + r * numL}π`;
    }

    // 表示用組み立て
    const sideAreaHTML = LStr.includes('√')
      ? `&nbsp;&nbsp;&nbsp;&nbsp;側面積（扇形） ＝ π × 半径 × 母線 ＝ π × ${r} × ${LStr} ＝ <strong>${sideAreaPiStr} m²</strong>（≒ ${sideAreaRounded} m²）`
      : `&nbsp;&nbsp;&nbsp;&nbsp;側面積（扇形） ＝ π × 半径 × 母线 ＝ π × ${r} × ${LStr} ＝ <strong>${sideAreaPiStr} m²</strong>`;

    const finalResultHTML = LStr.includes('√')
      ? `表面積 ＝ <strong>${totalAreaPiStr} m²</strong>（≒ ${totalAreaRounded} m²）`
      : `表面積 ＝ <strong>${totalAreaPiStr} m²</strong>（≒ ${totalAreaRounded} m²）`;

    html += `
      <div><strong>【計算式】</strong>（円周率は π）</div>
      <div class="formula-step">① <strong>母線の長さ（斜めの長さ）</strong>:</div>
      <div class="formula-step">&nbsp;&nbsp;&nbsp;&nbsp;√(半径² ＋ 高さ²) ＝ √(${r}² ＋ ${h}²) ＝ √${lSq} ＝ <strong>${lDisplay}</strong></div>
      <div class="formula-step">② <strong>展開図（扇形）の中心角</strong>:</div>
      <div class="formula-step">&nbsp;&nbsp;&nbsp;&nbsp;(半径 ÷ 母線) × 360° ＝ (${r} ÷ ${LStr}) × 360° ≒ <strong>${angleRounded}°</strong></div>
      <div class="formula-step">③ <strong>各面の面積</strong>:</div>
      <div class="formula-step">&nbsp;&nbsp;&nbsp;&nbsp;底面積（円） ＝ π × ${r}² ＝ <strong>${baseAreaPi}π m²</strong></div>
      <div class="formula-step">${sideAreaHTML}</div>
      <div class="final-result">${finalResultHTML}</div>
    `;

  } else if (type === 'tri-prism') { // 三角柱
    const a = v1, h_base = v2, h_prism = v3;
    const baseArea = (a * h_base) / 2;
    const totalBaseArea = baseArea * 2;
    const sideAreaOne = a * h_prism;
    const totalSideArea = sideAreaOne * 3;
    const totalArea = totalBaseArea + totalSideArea;

    html += `
      <div><strong>【計算式】</strong></div>
      <div class="formula-step">① <strong>底面積（上下2つ分）</strong>:</div>
      <div class="formula-step">&nbsp;&nbsp;&nbsp;&nbsp;(${a} × ${h_base} ÷ 2) × 2 ＝ <strong>${totalBaseArea}</strong></div>
      <div class="formula-step">② <strong>側面積（長方形3つ分）</strong>:</div>
      <div class="formula-step">&nbsp;&nbsp;&nbsp;&nbsp;(${a} × ${h_prism}) × 3 ＝ <strong>${totalSideArea}</strong></div>
      <div class="final-result">表面積 ＝ ${totalBaseArea} ＋ ${totalSideArea} ＝ ${totalArea} m²</div>
    `;

 } else if (type === 'tri-pyramid') { // 正三角錐
    const a = v1, h_base = v2, h_pyramid = v3;

    // ① 底面積
    const baseArea = (a * h_base) / 2;
    const baseAreaRounded = Math.round(baseArea * 100) / 100;

    // ② 斜高 L の計算（分数のまま正確に二乗を計算）
    // r = h_base / 3 より、 r^2 = h_base^2 / 9
    // L^2 = h_pyramid^2 + (h_base^2 / 9) = (9 * h_pyramid^2 + h_base^2) / 9
    const numSq = 9 * h_pyramid * h_pyramid + h_base * h_base; // 分子の値
    const denSq = 9; // 分母の値 (3^2)

    // 斜高の実数値（近似値計算用）
    const LVal = Math.sqrt(numSq / denSq);
    const LRounded = Math.round(LVal * 100) / 100;

    // 数値での側面積と表面積（概算用）
    const totalSideAreaVal = (a * LVal / 2) * 3; // = (3 * a * LVal) / 2
    const totalAreaVal = baseArea + totalSideAreaVal;
    const totalSideAreaRounded = Math.round(totalSideAreaVal * 100) / 100;
    const totalAreaRounded = Math.round(totalAreaVal * 100) / 100;

    // --- ルートの厳密計算 (3面分の側面積) ---
    // 側面積(3面) = 3 × (a × L / 2) = (3 * a / 2) * (√numSq / 3) = (a / 2) * √numSq
    // したがって、分子の √numSq を simplifySqrt で整数×√K に分解する
    const numSqrtStr = simplifySqrt(numSq); // 例: 325 -> "5√13" または "15" など

    let sideExpress = ""; // ルート表記の側面積文字列
    let LStr = "";        // ルート表記の斜高文字列

    // 斜高 L の表示形式（分母 3 で割る）
    if (numSqrtStr.includes('√')) {
      const match = numSqrtStr.match(/^(\d*)√(\d+)$/);
      if (match) {
        const outerCoef = match[1] ? parseInt(match[1], 10) : 1;
        const innerSqrt = match[2];

        // L = (outerCoef / 3) √innerSqrt
        if (outerCoef % 3 === 0) {
          LStr = `${outerCoef / 3}√${innerSqrt}`;
        } else {
          LStr = `(${outerCoef}√${innerSqrt})/3`;
        }

        // 側面積(3面) ＝ (a / 2) × outerCoef × √innerSqrt
        const sideCoefNum = a * outerCoef;
        if (sideCoefNum % 2 === 0) {
          sideExpress = `${sideCoefNum / 2}√${innerSqrt}`;
        } else {
          sideExpress = `${sideCoefNum}/2√${innerSqrt}`;
        }
      } else {
        LStr = `√( ${numSq}/9 )`;
        sideExpress = `${Math.round(totalSideAreaVal * 100) / 100}`;
      }
    } else {
      // √numSq が綺麗に整数になる場合
      const numInt = Number(numSqrtStr);
      const LNum = numInt / 3;
      LStr = `${Math.round(LNum * 100) / 100}`;
      const sideVal = (a * numInt) / 2;
      sideExpress = `${sideVal}`;
    }

    const lDisplay = LStr.includes('√') || LStr.includes('/') ? `${LStr} m（≒ ${LRounded} m）` : `${LStr} m`;
    const rRounded = Math.round((h_base / 3) * 100) / 100;

    let sideAreaHTML = "";
    let finalResultHTML = "";

    if (sideExpress.includes('√')) {
      sideAreaHTML = `&nbsp;&nbsp;&nbsp;&nbsp;(${a} × ${LStr} ÷ 2) × 3 ＝ <strong>${sideExpress} m²</strong>（≒ ${totalSideAreaRounded} m²）`;
      finalResultHTML = `表面積 ＝ <strong>${baseAreaRounded} ＋ ${sideExpress} m²</strong>（≒ ${totalAreaRounded} m²）`;
    } else {
      sideAreaHTML = `&nbsp;&nbsp;&nbsp;&nbsp;(${a} × ${LStr} ÷ 2) × 3 ＝ <strong>${sideExpress} m²</strong>`;
      finalResultHTML = `表面積 ＝ ${baseAreaRounded} ＋ ${sideExpress} ＝ <strong>${totalAreaVal} m²</strong>`;
    }

    html += `
      <div><strong>【計算式】</strong>（※正三角錐として計算）</div>
      <div class="formula-step">① <strong>底面積（1つ）</strong>:</div>
      <div class="formula-step">&nbsp;&nbsp;&nbsp;&nbsp;${a} × ${h_base} ÷ 2 ＝ <strong>${baseAreaRounded} m²</strong></div>
      
      <div class="formula-step">② <strong>側面の三角形の高さ（斜高）</strong>:</div>
      <div class="formula-step">&nbsp;&nbsp;&nbsp;&nbsp;底面中心からの距離 r ＝ ${h_base} ÷ 3 ≒ ${rRounded} m</div>
      <div class="formula-step">&nbsp;&nbsp;&nbsp;&nbsp;斜高 L ＝ √(${h_pyramid}² ＋ (${h_base}/3)²) ＝ <strong>${lDisplay}</strong></div>
      
      <div class="formula-step">③ <strong>側面積（3つ分）</strong>:</div>
      <div class="formula-step">${sideAreaHTML}</div>
      
      <div class="final-result">${finalResultHTML}</div>
    `;

  } else if (type === 'pyramid') { // 四角錐
    const w = v1, l = v2, h_pyramid = v3;
    
    // 底面積
    const baseArea = w * l;
    
    // 横の辺(l)側の側面高さ L1 の二乗: h^2 + (w/2)^2
    const l1Sq = h_pyramid * h_pyramid + (w / 2) * (w / 2);
    const L1Val = Math.sqrt(l1Sq);
    const L1Str = simplifySqrt(l1Sq);
    const L1Rounded = Math.round(L1Val * 100) / 100;
    
    // 縦の辺(w)側の側面高さ L2 の二乗: h^2 + (l/2)^2
    const l2Sq = h_pyramid * h_pyramid + (l / 2) * (l / 2);
    const L2Val = Math.sqrt(l2Sq);
    const L2Str = simplifySqrt(l2Sq);
    const L2Rounded = Math.round(L2Val * 100) / 100;

    // 数値での側面積と表面積
    const sideAreaOneVal = (l * L1Val) / 2;
    const sideAreaTwoVal = (w * L2Val) / 2;
    const totalSideAreaVal = (sideAreaOneVal * 2) + (sideAreaTwoVal * 2);
    const totalAreaVal = baseArea + totalSideAreaVal;

    const totalSideAreaRounded = Math.round(totalSideAreaVal * 100) / 100;
    const totalAreaRounded = Math.round(totalAreaVal * 100) / 100;

    // ルート表記から「係数」と「ルートの中身」を取り出すヘルパー関数
    function parseSqrtStr(str, baseEdge) {
      if (!str.includes('√')) {
        return { isSqrt: false, val: baseEdge * Number(str), str: `${baseEdge * Number(str)}` };
      }
      const match = str.match(/^(\d*)√(\d+)$/);
      if (match) {
        const outerCoef = match[1] ? parseInt(match[1], 10) : 1;
        const innerSqrt = parseInt(match[2], 10);
        // 面2つ分の面積 = (baseEdge * outerCoef * √innerSqrt / 2) * 2 = (baseEdge * outerCoef) * √innerSqrt
        const totalCoef = baseEdge * outerCoef;
        return { isSqrt: true, coef: totalCoef, inner: innerSqrt, str: `${totalCoef}√${innerSqrt}` };
      }
      return { isSqrt: false, val: baseEdge * Math.sqrt(eval(str)), str: `${baseEdge}×${str}` };
    }

    // それぞれのペア（2面分ずつ）の側面積をルート形式で取得
    const side1 = parseSqrtStr(L1Str, l); // 横辺側の2面
    const side2 = parseSqrtStr(L2Str, w); // 縦辺側の2面

    let heightStepHTML = "";
    let sideAreaHTML = "";
    let finalResultHTML = "";

    if (w === l) { // 正四角錐（正方形）
      const l1Display = L1Str.includes('√') ? `${L1Str} m（≒ ${L1Rounded} m）` : `${L1Str} m`;
      heightStepHTML = `&nbsp;&nbsp;&nbsp;&nbsp;√(${h_pyramid}² ＋ (${w}/2)²) ＝ √${l1Sq} ＝ <strong>${l1Display}</strong>`;

      if (L1Str.includes('√')) {
        sideAreaHTML = `&nbsp;&nbsp;&nbsp;&nbsp;(${l} × ${L1Str} ÷ 2) × 4 ＝ <strong>${side1.str} m²</strong>（≒ ${totalSideAreaRounded} m²）`;
        finalResultHTML = `表面積 ＝ <strong>${baseArea} ＋ ${side1.str} m²</strong>（≒ ${totalAreaRounded} m²）`;
      } else {
        sideAreaHTML = `&nbsp;&nbsp;&nbsp;&nbsp;(${l} × ${L1Str} ÷ 2) × 4 ＝ <strong>${totalSideAreaVal} m²</strong>`;
        finalResultHTML = `表面積 ＝ ${baseArea} ＋ ${totalSideAreaVal} ＝ <strong>${totalAreaVal} m²</strong>`;
      }

    } else { // 長方形
      const l1Display = L1Str.includes('√') ? `${L1Str} m（≒ ${L1Rounded} m）` : `${L1Str} m`;
      const l2Display = L2Str.includes('√') ? `${L2Str} m（≒ ${L2Rounded} m）` : `${L2Str} m`;

      heightStepHTML = `
        &nbsp;&nbsp;&nbsp;&nbsp;横辺側: √(${h_pyramid}² ＋ (${w}/2)²) ＝ √${l1Sq} ＝ <strong>${l1Display}</strong><br>
        &nbsp;&nbsp;&nbsp;&nbsp;縦辺側: √(${h_pyramid}² ＋ (${l}/2)²) ＝ √${l2Sq} ＝ <strong>${l2Display}</strong>
      `;

      // 側面積の合成表記処理
      let sideExpress = "";
      if (side1.isSqrt && side2.isSqrt) {
        if (side1.inner === side2.inner) { // ルートの中身が同じならまとめられる（例: 24√2 + 10√2 = 34√2）
          sideExpress = `${side1.coef + side2.coef}√${side1.inner}`;
        } else { // ルートの中身が違う場合（例: 24√2 + 10√3）
          sideExpress = `${side1.str} ＋ ${side2.str}`;
        }
      } else if (!side1.isSqrt && !side2.isSqrt) { // どちらも整数
        sideExpress = `${side1.val + side2.val}`;
      } else { // 片方が整数、片方がルート（例: 20 + 10√2）
        const numPart = side1.isSqrt ? side2.val : side1.val;
        const sqrtPart = side1.isSqrt ? side1.str : side2.str;
        sideExpress = `${numPart} ＋ ${sqrtPart}`;
      }

      // ルートが含まれるかどうかで表記を分ける
      if (side1.isSqrt || side2.isSqrt) {
        sideAreaHTML = `&nbsp;&nbsp;&nbsp;&nbsp;(${l} × ${L1Str} ÷ 2) × 2 ＋ (${w} × ${L2Str} ÷ 2) × 2 ＝ <strong>${sideExpress} m²</strong>（≒ ${totalSideAreaRounded} m²）`;
        finalResultHTML = `表面積 ＝ <strong>${baseArea} ＋ ${sideExpress} m²</strong>（≒ ${totalAreaRounded} m²）`;
      } else {
        sideAreaHTML = `&nbsp;&nbsp;&nbsp;&nbsp;(${l} × ${L1Str} ÷ 2) × 2 ＋ (${w} × ${L2Str} ÷ 2) × 2 ＝ <strong>${totalSideAreaVal} m²</strong>`;
        finalResultHTML = `表面積 ＝ ${baseArea} ＋ ${totalSideAreaVal} ＝ <strong>${totalAreaVal} m²</strong>`;
      }
    }

    html += `
      <div><strong>【計算式】</strong></div>
      <div class="formula-step">① <strong>底面積（底面の四角形）</strong>:</div>
      <div class="formula-step">&nbsp;&nbsp;&nbsp;&nbsp;${w} × ${l} ＝ <strong>${baseArea} m²</strong></div>
      <div class="formula-step">② <strong>側面の三角形の高さ（斜めの高さ）</strong>:</div>
      <div class="formula-step">${heightStepHTML}</div>
      <div class="formula-step">③ <strong>側面積（三角形4つ分）</strong>:</div>
      <div class="formula-step">${sideAreaHTML}</div>
      <div class="final-result">${finalResultHTML}</div>
    `;

  } else if (type === 'sphere') { // 球
    const r = v1;
    const areaPi = 4 * r * r;

    // 数値計算（概算用：π ≒ Math.PI）
    const totalAreaVal = areaPi * Math.PI;
    const totalAreaRounded = Math.round(totalAreaVal * 100) / 100;

    html += `
      <div><strong>【計算式】</strong>（円周率は π）</div>
      <div class="formula-step">① <strong>球の表面積の公式</strong>:</div>
      <div class="formula-step">&nbsp;&nbsp;&nbsp;&nbsp;4 × π × 半径² ＝ 4 × π × ${r}²</div>
      <div class="formula-step">&nbsp;&nbsp;&nbsp;&nbsp;＝ 4 × π × ${r * r}</div>
      <div class="final-result">表面積 ＝ <strong>${areaPi}π m²</strong>（≒ ${totalAreaRounded} m²）</div>
    `;
  }

  box.innerHTML = html;
}

// イベントリスナー設定
document.addEventListener('DOMContentLoaded', function() {
  const volInputs = ['vol-v1', 'vol-v2', 'vol-v3'];
  const zenToHanMap = {
    '０':'0', '１':'1', '２':'2', '３':'3', '４':'4',
    '５':'5', '６':'6', '７':'7', '８':'8', '９':'9',
    '．':'.'
  };

  function convertZenkaku(inputEl) {
    inputEl.value = inputEl.value.replace(/[０-９．]/g, function(s) {
      return zenToHanMap[s] || s;
    });
  }

  volInputs.forEach(id => {
    const inputEl = document.getElementById(id);
    if (inputEl) {
      let isComposing = false;

      inputEl.addEventListener('compositionstart', function() { isComposing = true; });
      inputEl.addEventListener('compositionend', function() {
        isComposing = false;
        convertZenkaku(this);
        calcVolume();
      });

      inputEl.addEventListener('focus', function() { this.select(); });
      inputEl.addEventListener('input', function() {
        if (!isComposing) {
          convertZenkaku(this);
          calcVolume();
        }
      });

      inputEl.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          calcVolume();
          this.blur();
        }
      });
    }
  });

  // 初期計算
  calcVolume();
});