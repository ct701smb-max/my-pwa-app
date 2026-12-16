// ==========================================
// --- 高校数学III ＋ 陰関数対応 グラフ描画＆増減表生成 ---
// ==========================================

const GraphApp = {
  xMin: -5,
  xMax: 5,
  yMin: -5,
  yMax: 5,
  isDragging: false,
  dragStartX: 0,
  dragStartY: 0,
  dragStartXMin: 0,
  dragStartXMax: 0,
  dragStartYMin: 0,
  dragStartYMax: 0,
  isPinching: false,
  pinchStartDist: 0,
  pinchStartXMin: 0,
  pinchStartXMax: 0,
  pinchStartYMin: 0,
  pinchStartYMax: 0,
  pinchCenterRatioX: 0.5,
  pinchCenterRatioY: 0.5,
  initialized: false
};
const graphSupToNormalMap = {
  '⁰':'0', '¹':'1', '²':'2', '³':'3', '⁴':'4',
  '⁵':'5', '⁶':'6', '⁷':'7', '⁸':'8', '⁹':'9',
  '⁺':'+', '⁻':'-', '⁽':'(', '⁾':')', 'ˣ':'x', 'ʸ':'y'
};
const graphNormalToSupMap = {
  '0':'⁰', '1':'¹', '2':'²', '3':'³', '4':'⁴',
  '5':'⁵', '6':'⁶', '7':'⁷', '8':'⁸', '9':'⁹',
  '+':'⁺', '-':'⁻', '(':'⁽', ')':'⁾', 'x':'ˣ', 'y':'ʸ'
};

// 表示用のリアルタイム上付き変換（例: x^2 -> x², e^(-x) -> e⁻ˣ）
function formatGraphSuperscripts(str) {
  if (!str) return '';
  return str
    .replace(/\^\(([0-9+\-xy]+)\)/g, (_, inner) =>
      inner.split('').map(ch => graphNormalToSupMap[ch] || ch).join('')
    )
    .replace(/\^([+-]?[0-9xy]+)/g, (_, exp) =>
      exp.split('').map(ch => graphNormalToSupMap[ch] || ch).join('')
    );
}

// 全角英数字・全角記号・上付き文字を内部計算用の半角表記に変換
function normalizeGraphInput(str) {
  if (!str) return '';
  let s = str
    .replace(/[！-～]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0))
    .replace(/ /g, ' ')
    .replace(/[ー―‐−]/g, '-')
    .replace(/＋/g, '+')
    .replace(/[＊×]/g, '*')
    .replace(/[／÷]/g, '/')
    .replace(/＾/g, '^')
    .replace(/（/g, '(')
    .replace(/）/g, ')')
    .replace(/．/g, '.')
    .replace(/｜/g, '|')
    .replace(/＝/g, '=');

  // 上付き文字を ^... に復元（関数内部の計算用）
  s = s.replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁽⁾ˣʸ]+)/g, (_, supSeq) => {
    const normal = supSeq.split('').map(ch => graphSupToNormalMap[ch] || ch).join('');
    return normal.length > 1 ? `^(${normal})` : `^${normal}`;
  });
  return s;
}

// 入力された数式から関数の種類を自動判別
function detectFunctionCategory(rawStr) {
  const s = normalizeGraphInput(rawStr)
    .replace(/\s+/g, '')
    .toLowerCase();

  // "=" を含み、左辺が単独の "y" ではない場合は陰関数を細かく判別
  const eqParts = s.split('=');
  if (eqParts.length === 2 && eqParts[0] !== 'y') {
    // ハート曲線（3√ や cbrt を含む場合）
    if (s.includes('3√') || s.includes('³√') || s.includes('cbrt')) {
      return 'heart';
    }
    // 円: (x-a)^2 + (y-b)^2 = r^2 または x^2 + y^2 = r^2
    if (/^(?:\(x[+-]\d+(?:\.\d+)?\)\^2|x\^2)\+(?:\(y[+-]\d+(?:\.\d+)?\)\^2|y\^2)=\d+(?:\.\d+)?$/.test(s)) {
      return 'circle';
    }
    // 楕円: x^2/a^2 + y^2/b^2 = 1（または分子に係数がつく楕円）
    if (/^x\^2\/\d+(?:\.\d+)?\+y\^2\/\d+(?:\.\d+)?=1$/.test(s) || /^\d*x\^2\+\d*y\^2=\d+(?:\.\d+)?$/.test(s)) {
      return 'ellipse';
    }
    return 'implicit';
  }

  const expr = s.replace(/^y=/, '');
  if (!expr || !expr.includes('x')) return 'const';

  const hasTrig = /(sin|cos|tan|asin|acos|atan)\(/.test(expr);
  const hasLog = /(log|ln)\(/.test(expr);
  const hasExp = /(e\^|exp\(|\d+\^\(?[+-]?\d*x)/.test(expr);
  const hasSqrt = /(3√|cbrt\(|√|sqrt\()/.test(expr);
  const hasFrac = /\/[^0-9.]*x|\/[^)]*\([^)]*x/.test(expr);

  const typeCount = [hasTrig, hasLog, hasExp, hasSqrt, hasFrac].filter(Boolean).length;
  if (typeCount >= 2) return 'mixed';

  if (hasTrig) return 'trig';
  if (hasLog) return 'log';
  if (hasExp) return 'exp';
  if (hasSqrt) return 'sqrt';
  if (hasFrac) return 'frac';

  if (/x\^3/.test(expr)) return 'cubic';
  if (/x\^2/.test(expr)) return 'quad';
  if (/x\^([4-9]|\d{2,})/.test(expr)) return 'poly';

  const parenCount = (expr.match(/\([^()]*x[^()]*\)/g) || []).length;
  if (parenCount === 2 && !expr.includes('^')) return 'quad';
  if (parenCount === 3 && !expr.includes('^')) return 'cubic';

  return 'linear';
}

// 判別結果に応じてチップボタンのアクティブ状態を更新
function updateActivePresetChip(rawStr) {
  const category = detectFunctionCategory(rawStr);
  document.querySelectorAll('.preset-chip').forEach(btn => {
    const btnType = btn.getAttribute('data-type');
    btn.classList.toggle('active', btnType === category);
  });
}

// 数式文字列の前処理（JavaScript評価可能な式へ変換）
function preprocessMathString(rawStr) {
  // 1. 先に3乗根の表記（3√, ３√, ³√）を cbrt に統一
  let pre = String(rawStr)
    .replace(/[3３³]\s*√\s*\(/g, 'cbrt(')
    .replace(/[3３³]\s*√\s*([a-zA-Z0-9_.]+)/g, 'cbrt($1)');

  let expr = normalizeGraphInput(pre)
    .replace(/\s+/g, '')
    .replace(/π/g, 'Math.PI')
    .replace(/(?<![a-zA-Z0-9_])e(?![a-zA-Z0-9_])/g, 'Math.E');

  // 2. 関数名を安全な一時トークン（__FN0__ など）に置き換えて保護
  const fnMap = [];
  const protectFn = (jsFunc) => {
    const token = `__FN${fnMap.length}__`;
    fnMap.push(jsFunc);
    return token + '(';
  };

  expr = expr
    .replace(/cbrt\(/gi, () => protectFn('Math.cbrt'))
    .replace(/√\(/g, () => protectFn('Math.sqrt'))
    .replace(/√(\d+(?:\.\d+)?|[xy])/g, (_, arg) => `${protectFn('Math.sqrt')}${arg})`)
    .replace(/sqrt\(/gi, () => protectFn('Math.sqrt'))
    .replace(/abs\(/gi, () => protectFn('Math.abs'))
    .replace(/\|([^|]+)\|/g, (_, inner) => `${protectFn('Math.abs')}${inner})`)
    .replace(/asin\(/gi, () => protectFn('Math.asin'))
    .replace(/acos\(/gi, () => protectFn('Math.acos'))
    .replace(/atan\(/gi, () => protectFn('Math.atan'))
    .replace(/sin\(/gi, () => protectFn('Math.sin'))
    .replace(/cos\(/gi, () => protectFn('Math.cos'))
    .replace(/tan\(/gi, () => protectFn('Math.tan'))
    .replace(/log10\(/gi, () => protectFn('Math.log10'))
    .replace(/ln\(/gi, () => protectFn('Math.log'))
    .replace(/log\(/gi, () => protectFn('Math.log'))
    .replace(/exp\(/gi, () => protectFn('Math.exp'));

  // 3. 負の数の累乗を保護 (-x^2 -> -(x**2))
  expr = expr.replace(/(^|[+\-*/(])\s*-([a-zA-Z0-9_.]+|\([^()]+\))\s*\^\s*([a-zA-Z0-9_.]+|\([^()]+\))/g, '$1-($2**$3)');
  expr = expr.replace(/\^/g, '**');

  // 4. 省略された掛け算の補完（保護トークン __FNn__ や Math.PI / Math.E にも対応）
  expr = expr
    .replace(/(\d)(?=[xy(]|__FN\d+__|Math\.)/g, '$1*')
    .replace(/(\))(?=[0-9xy(]|__FN\d+__|Math\.)/g, '$1*')
    .replace(/([xy]|Math\.PI|Math\.E)(?=\d|\(|__FN\d+__|Math\.|[xy])/g, '$1*');

  // 5. 保護トークンを元の Math.xxx に復元
  fnMap.forEach((jsFunc, idx) => {
    expr = expr.replace(new RegExp(`__FN${idx}__`, 'g'), jsFunc);
  });

  return expr;
}

// 式のモード判定（通常の陽関数 y=f(x) か、陰関数 F(x,y)=0 か）
function parseGraphEquation(rawStr) {
  if (!rawStr) return null;
  const normalized = normalizeGraphInput(rawStr).replace(/\s+/g, '');

  const eqParts = normalized.split('=');
  if (eqParts.length === 2 && !/^y$/i.test(eqParts[0])) {
    if (!eqParts[0] || !eqParts[1]) return null;
    const lhs = preprocessMathString(eqParts[0]);
    const rhs = preprocessMathString(eqParts[1]);
    try {
      const fnXY = new Function('x', 'y', `try { const v = (${lhs}) - (${rhs}); return (typeof v === 'number' && !Number.isNaN(v)) ? v : NaN; } catch(e) { return NaN; }`);
      fnXY(0.5, 0.5);
      return { mode: 'implicit', fnXY };
    } catch (e) {
      return null;
    }
  }

  const expr = preprocessMathString(normalized.replace(/^y=/i, ''));
  if (!expr) return null;
  try {
    const fnX = new Function('x', `try { const v = (${expr}); return (typeof v === 'number' && !Number.isNaN(v)) ? v : NaN; } catch(e) { return NaN; }`);
    fnX(1);
    return { mode: 'explicit', fnX };
  } catch (e) {
    return null;
  }
}

// 1変数関数コンパイラ（三角関数内部の解析用）
function compileMathExpr(rawStr) {
  const parsed = parseGraphEquation(rawStr);
  return parsed && parsed.mode === 'explicit' ? parsed.fnX : null;
}

// プリセット入力（プリセットを押したときも x² などの上付き表示にする）
function setGraphPreset(formula, xMin = -5, xMax = 5, yMin = -5, yMax = 5) {
  const input = document.getElementById('graph-formula');
  if (input) input.value = formatGraphSuperscripts(formula);
  GraphApp.xMin = xMin;
  GraphApp.xMax = xMax;
  GraphApp.yMin = yMin;
  GraphApp.yMax = yMax;
  drawGraphAndTable();
}

// 表示範囲のリセット・ズーム
function resetGraphView() {
  const input = document.getElementById('graph-formula');
  const category = detectFunctionCategory(input ? input.value : '');
  if (category === 'implicit') {
    GraphApp.xMin = -2.5;
    GraphApp.xMax = 2.5;
    GraphApp.yMin = -2.2;
    GraphApp.yMax = 2.5;
  } else {
    GraphApp.xMin = -5;
    GraphApp.xMax = 5;
    GraphApp.yMin = -5;
    GraphApp.yMax = 5;
  }
  drawGraphAndTable();
}

function zoomGraph(factor, centerRatioX = 0.5, centerRatioY = 0.5) {
  const spanX = GraphApp.xMax - GraphApp.xMin;
  const spanY = GraphApp.yMax - GraphApp.yMin;
  const targetX = GraphApp.xMin + spanX * centerRatioX;
  const targetY = GraphApp.yMax - spanY * centerRatioY;

  const newSpanX = spanX * factor;
  const newSpanY = spanY * factor;

  GraphApp.xMin = Number((targetX - newSpanX * centerRatioX).toFixed(4));
  GraphApp.xMax = Number((targetX + newSpanX * (1 - centerRatioX)).toFixed(4));
  GraphApp.yMax = Number((targetY + newSpanY * centerRatioY).toFixed(4));
  GraphApp.yMin = Number((targetY - newSpanY * (1 - centerRatioY)).toFixed(4));

  drawGraphAndTable();
}

// 数値微分 (1階・2階)
function numDeriv1(f, x, h = 1e-5) {
  const y1 = f(x + h);
  const y0 = f(x - h);
  if (!isFinite(y1) || !isFinite(y0)) return NaN;
  return (y1 - y0) / (2 * h);
}

function numDeriv2(f, x, h = 1e-4) {
  const yp = f(x + h);
  const y0 = f(x);
  const ym = f(x - h);
  if (!isFinite(yp) || !isFinite(y0) || !isFinite(ym)) return NaN;
  return (yp - 2 * y0 + ym) / (h * h);
}

// きれいな数値フォーマット
function formatMathNum(val) {
  if (!isFinite(val)) return 'なし';
  if (Math.abs(val) < 1e-6) return '0';

  const piRatio = val / Math.PI;
  const denoms = [1, 2, 3, 4, 6];
  for (const d of denoms) {
    const n = Math.round(piRatio * d);
    if (n !== 0 && Math.abs(piRatio * d - n) < 1e-3) {
      if (d === 1) return n === 1 ? 'π' : (n === -1 ? '-π' : `${n}π`);
      const sign = n < 0 ? '-' : '';
      const absN = Math.abs(n);
      return `${sign}${absN === 1 ? '' : absN}π/${d}`;
    }
  }

  if (Math.abs(val - Math.E) < 1e-3) return 'e';
  if (Math.abs(val - 1 / Math.E) < 1e-3) return '1/e';

  const rounded = Math.round(val * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/\.?0+$/, '');
}

// 二分法による零点探索
function bisectRoot(g, a, b, iter = 40) {
  let fa = g(a);
  let fb = g(b);
  if (!isFinite(fa) || !isFinite(fb)) return null;
  if (Math.abs(fa) < 1e-9) return a;
  if (Math.abs(fb) < 1e-9) return b;
  if (fa * fb > 0) return null;

  let lo = a, hi = b;
  for (let i = 0; i < iter; i++) {
    const mid = (lo + hi) / 2;
    const fm = g(mid);
    if (!isFinite(fm)) return null;
    if (Math.abs(fm) < 1e-10) return mid;
    if (fa * fm <= 0) {
      hi = mid;
      fb = fm;
    } else {
      lo = mid;
      fa = fm;
    }
  }
  return (lo + hi) / 2;
}

// 指定範囲内の x切片（f(x)=0 の実数解）を探索
function findXIntercepts(f, searchMin = -50, searchMax = 50) {
  const N = 1000;
  const step = (searchMax - searchMin) / N;
  const roots = [];

  for (let i = 0; i < N; i++) {
    const x1 = searchMin + i * step;
    const x2 = x1 + step;
    const y1 = f(x1);
    const y2 = f(x2);

    if (!isFinite(y1) || !isFinite(y2)) continue;
    if (Math.abs(y1) < 1e-7) {
      if (!roots.some(r => Math.abs(r - x1) < 1e-3)) roots.push(x1);
    } else if (y1 * y2 < 0 && Math.abs(y2 - y1) < 1e4) {
      const r = bisectRoot(f, x1, x2, 40);
      if (r !== null && Math.abs(f(r)) < 1e-4 && !roots.some(existing => Math.abs(existing - r) < 1e-3)) {
        roots.push(r);
      }
    }
  }
  return roots;
}

// ==========================================
// 関数の種類ごとの特徴項目（傾き・切片・頂点など）を自動生成
// ==========================================
function renderFunctionFeatures(f, rawStr, analysis) {
  const container = document.getElementById('graph-features-box');
  if (!container) return;

  const category = detectFunctionCategory(rawStr);
  const s = normalizeGraphInput(rawStr).replace(/\s+/g, '').replace(/^y=/i, '');
  const y0 = f(0);
  const yInterceptStr = isFinite(y0) && Math.abs(y0) < 1e6 ? `(0, ${formatMathNum(y0)})` : 'なし';

  let typeLabel = '関数';
  let items = [];

  if (category === 'const') {
    typeLabel = '定数関数 (y = c)';
    items = [
      { label: '定数値 (y)', val: isFinite(y0) ? formatMathNum(y0) : '未定義' },
      { label: '傾き', val: '0（x軸に平行）' }
    ];
  } else if (category === 'linear') {
    typeLabel = '1次関数 (y = ax + b)';
    const slope = numDeriv1(f, 0);
    const intercept = f(0);
    const xInt = Math.abs(slope) > 1e-9 ? -intercept / slope : NaN;
    items = [
      { label: '傾き (a)', val: formatMathNum(slope) },
      { label: 'y切片 (b)', val: formatMathNum(intercept) },
      { label: 'x切片 (y=0のx)', val: isFinite(xInt) ? formatMathNum(xInt) : 'なし' },
      { label: '増減の向き', val: slope > 0 ? '右上がり（単調増加）' : (slope < 0 ? '右下がり（単調減少）' : '一定') }
    ];
  } else if (category === 'quad') {
    typeLabel = '2次関数 (y = ax² + bx + c)';
    const c = f(0);
    const a = numDeriv2(f, 0) / 2;
    const b = numDeriv1(f, 0);
    const axisX = Math.abs(a) > 1e-9 ? -b / (2 * a) : 0;
    const vertexY = f(axisX);
    const roots = findXIntercepts(f, -100, 100);
    const xIntStr = roots.length > 0 ? roots.map(r => formatMathNum(r)).join(', ') : 'なし（虚数解）';

    items = [
      { label: '頂点の座標', val: `(${formatMathNum(axisX)}, ${formatMathNum(vertexY)})` },
      { label: '軸の方程式', val: `x = ${formatMathNum(axisX)}` },
      { label: '凸の向き (aの符号)', val: a > 0 ? `下に凸 (a = ${formatMathNum(a)})` : `上に凸 (a = ${formatMathNum(a)})` },
      { label: 'y切片 / x切片', val: `y: ${formatMathNum(c)} / x: ${xIntStr}` }
    ];
  } else if (category === 'cubic' || category === 'poly') {
    typeLabel = category === 'cubic' ? '3次関数' : '高次多項式関数';
    const extremaPts = analysis.pts.filter(p => p.type === 'extrema');
    const infPts = analysis.pts.filter(p => p.type === 'inflection');
    const extStr = extremaPts.length > 0
      ? extremaPts.map(p => `(${formatMathNum(p.x)}, ${formatMathNum(f(p.x))})`).join(', ')
      : 'なし（単調）';
    const infStr = infPts.length > 0
      ? infPts.map(p => `(${formatMathNum(p.x)}, ${formatMathNum(f(p.x))})`).join(', ')
      : 'なし';
    const roots = findXIntercepts(f, GraphApp.xMin - 10, GraphApp.xMax + 10);
    const xIntStr = roots.length > 0 ? roots.slice(0, 4).map(r => formatMathNum(r)).join(', ') : '範囲内になし';

    items = [
      { label: '極値の座標', val: extStr },
      { label: '変曲点', val: infStr },
      { label: 'y切片', val: yInterceptStr },
      { label: 'x切片 (実数解)', val: xIntStr }
    ];
  } else if (category === 'frac') {
    typeLabel = '分数関数（反比例）';
    const asymPts = analysis.pts.filter(p => p.type === 'asymptote');
    const vAsymStr = asymPts.length > 0
      ? asymPts.map(p => `x = ${formatMathNum(p.x)}`).join(', ')
      : '範囲内になし';

    const fPlus = f(10000);
    let hAsymStr = 'なし（発散）';
    if (isFinite(fPlus) && Math.abs(fPlus) < 1e3 && Math.abs(f(10000) - f(5000)) < 1e-2) {
      hAsymStr = `y = ${formatMathNum(fPlus)}`;
    } else {
      const mInf = (f(10000) - f(5000)) / 5000;
      const bInf = f(10000) - mInf * 10000;
      if (isFinite(mInf) && isFinite(bInf) && Math.abs(mInf) < 100 && Math.abs(bInf) < 100) {
        const mStr = Math.abs(mInf - 1) < 1e-3 ? 'x' : (Math.abs(mInf + 1) < 1e-3 ? '-x' : `${formatMathNum(mInf)}x`);
        const bVal = Math.abs(bInf) < 1e-3 ? '' : (bInf > 0 ? ` + ${formatMathNum(bInf)}` : ` - ${formatMathNum(Math.abs(bInf))}`);
        hAsymStr = `y = ${mStr}${bVal}`;
      }
    }

    const extPts = analysis.pts.filter(p => p.type === 'extrema');
    const extStr = extPts.length > 0 ? extPts.map(p => `(${formatMathNum(p.x)}, ${formatMathNum(f(p.x))})`).join(', ') : 'なし';

    items = [
      { label: '垂直漸近線 (分母=0)', val: vAsymStr },
      { label: '水平・斜め漸近線', val: hAsymStr },
      { label: '極値', val: extStr },
      { label: 'y切片', val: yInterceptStr }
    ];
  } else if (category === 'sqrt') {
    typeLabel = '無理関数';
    const asymPts = analysis.pts.filter(p => p.type === 'asymptote');
    let domainStr = '全実数';
    let startPtStr = 'なし';
    if (asymPts.length > 0) {
      const bx = asymPts[0].x;
      const rightValid = isFinite(f(bx + 0.05));
      const leftValid = isFinite(f(bx - 0.05));
      const by = rightValid ? f(bx + 1e-6) : f(bx - 1e-6);
      if (rightValid && !leftValid) {
        domainStr = `x ≧ ${formatMathNum(bx)}`;
        startPtStr = `(${formatMathNum(bx)}, ${formatMathNum(by)})`;
      } else if (leftValid && !rightValid) {
        domainStr = `x ≦ ${formatMathNum(bx)}`;
        startPtStr = `(${formatMathNum(bx)}, ${formatMathNum(by)})`;
      }
    }
    const roots = findXIntercepts(f, GraphApp.xMin - 10, GraphApp.xMax + 10);
    items = [
      { label: '定義域', val: domainStr },
      { label: '端点（スタート）', val: startPtStr },
      { label: 'y切片', val: yInterceptStr },
      { label: 'x切片', val: roots.length > 0 ? roots.map(r => formatMathNum(r)).join(', ') : 'なし' }
    ];
  } else if (category === 'trig') {
    typeLabel = '三角関数';
    const isTan = /tan\(/i.test(s);
    const innerMatch = s.match(/(?:sin|cos|tan)\(([^)]+)\)/i);
    let k = 1;
    if (innerMatch) {
      const inner = innerMatch[1].replace(/π/g, String(Math.PI));
      const innerFn = compileMathExpr(inner);
      if (innerFn) {
        const d = Math.abs(numDeriv1(innerFn, 0.1));
        if (isFinite(d) && d > 1e-4) k = d;
      }
    }
    const basePeriod = isTan ? Math.PI : 2 * Math.PI;
    const period = basePeriod / k;

    let ampStr = '∞（漸近線あり）';
    if (!isTan) {
      let maxV = -Infinity, minV = Infinity;
      for (let i = 0; i <= 200; i++) {
        const v = f(-period + (2 * period * i) / 200);
        if (isFinite(v)) {
          if (v > maxV) maxV = v;
          if (v < minV) minV = v;
        }
      }
      if (isFinite(maxV) && isFinite(minV)) {
        const amp = (maxV - minV) / 2;
        ampStr = `${formatMathNum(amp)} (最大 ${formatMathNum(maxV)} / 最小 ${formatMathNum(minV)})`;
      }
    }

    items = [
      { label: '基本周期', val: formatMathNum(period) },
      { label: '振幅・値域', val: ampStr },
      { label: 'y切片', val: yInterceptStr },
      { label: '表示範囲内の極値数', val: `${analysis.pts.filter(p => p.type === 'extrema').length} 個` }
    ];
  } else if (category === 'exp') {
    typeLabel = '指数関数';
    const fMinus = f(-50);
    const fPlus = f(50);
    let asymStr = 'なし';
    if (isFinite(fMinus) && Math.abs(fMinus) < 1e4 && Math.abs(f(-50) - f(-40)) < 1e-4) {
      asymStr = `y = ${formatMathNum(fMinus)} (x → -∞)`;
    } else if (isFinite(fPlus) && Math.abs(fPlus) < 1e4 && Math.abs(f(50) - f(40)) < 1e-4) {
      asymStr = `y = ${formatMathNum(fPlus)} (x → +∞)`;
    }
    const d1 = numDeriv1(f, 0);
    items = [
      { label: '漸近線', val: asymStr },
      { label: 'y切片', val: yInterceptStr },
      { label: '増減', val: d1 > 0 ? '単調増加' : (d1 < 0 ? '単調減少' : '-') },
      { label: 'x=1 のときの値', val: isFinite(f(1)) ? formatMathNum(f(1)) : '未定義' }
    ];
  } else if (category === 'log') {
    typeLabel = '対数関数';
    const asymPts = analysis.pts.filter(p => p.type === 'asymptote');
    const asymX = asymPts.length > 0 ? asymPts[0].x : 0;
    const rightValid = isFinite(f(asymX + 0.1));
    const domainStr = rightValid ? `x > ${formatMathNum(asymX)}` : `x < ${formatMathNum(asymX)}`;
    const roots = findXIntercepts(f, GraphApp.xMin - 10, GraphApp.xMax + 10);
    items = [
      { label: '真数条件（定義域）', val: domainStr },
      { label: '漸近線', val: `x = ${formatMathNum(asymX)}` },
      { label: 'x切片', val: roots.length > 0 ? roots.map(r => formatMathNum(r)).join(', ') : 'なし' },
      { label: 'y切片', val: yInterceptStr }
    ];
  } else {
    typeLabel = '合成・応用関数（数III）';
    const extPts = analysis.pts.filter(p => p.type === 'extrema');
    const infPts = analysis.pts.filter(p => p.type === 'inflection');
    const asymPts = analysis.pts.filter(p => p.type === 'asymptote');
    items = [
      { label: '極値の座標', val: extPts.length > 0 ? extPts.map(p => `(${formatMathNum(p.x)}, ${formatMathNum(f(p.x))})`).join(', ') : 'なし' },
      { label: '変曲点', val: infPts.length > 0 ? infPts.map(p => `(${formatMathNum(p.x)}, ${formatMathNum(f(p.x))})`).join(', ') : 'なし' },
      { label: '漸近線 / 境界', val: asymPts.length > 0 ? asymPts.map(p => `x = ${formatMathNum(p.x)}`).join(', ') : '範囲内になし' },
      { label: 'y切片', val: yInterceptStr }
    ];
  }

  const gridHtml = items.map(item => `
    <div class="feature-item">
      <span class="feature-label">${item.label}</span>
      <span class="feature-val">${item.val}</span>
    </div>
  `).join('');

  container.innerHTML = `
    <div class="features-header">
      <span class="features-title">📐 グラフの性質・特徴</span>
      <span class="features-type-badge">${typeLabel}</span>
    </div>
    <div class="features-grid">${gridHtml}</div>
  `;
}

// ==========================================
// 増減表データの自動解析（極値・変曲点・不連続点）
// ==========================================
function analyzeVariationTable(f, xMin, xMax) {
  const N = 600;
  const step = (xMax - xMin) / N;
  const criticalPoints = [];

  const addPoint = (x, type) => {
    if (x <= xMin + step * 0.5 || x >= xMax - step * 0.5) return;
    const existing = criticalPoints.find(p => Math.abs(p.x - x) < step * 1.8);
    if (existing) {
      if (type === 'asymptote') existing.type = 'asymptote';
      else if (type === 'extrema' && existing.type === 'inflection') existing.type = 'extrema';
      return;
    }
    criticalPoints.push({ x, type });
  };

  for (let i = 0; i < N; i++) {
    const x1 = xMin + i * step;
    const x2 = x1 + step;
    const y1 = f(x1);
    const y2 = f(x2);

    const valid1 = isFinite(y1) && Math.abs(y1) < 1e5;
    const valid2 = isFinite(y2) && Math.abs(y2) < 1e5;

    if (valid1 !== valid2) {
      const b = bisectRoot(t => (isFinite(f(t)) && Math.abs(f(t)) < 1e5) ? 1 : -1, x1, x2, 35);
      if (b !== null) addPoint(b, 'asymptote');
    } else if (valid1 && valid2 && Math.abs(y2 - y1) > (GraphApp.yMax - GraphApp.yMin) * 8 && y1 * y2 < 0) {
      const asym = bisectRoot(t => 1 / f(t), x1, x2, 35);
      if (asym !== null) addPoint(asym, 'asymptote');
    }
  }

  const d1 = (t) => numDeriv1(f, t);
  const d2 = (t) => numDeriv2(f, t);

  for (let i = 1; i < N - 1; i++) {
    const x1 = xMin + i * step;
    const x2 = x1 + step;
    const y1 = f(x1);
    const y2 = f(x2);
    if (!isFinite(y1) || !isFinite(y2) || Math.abs(y1) > 1e4 || Math.abs(y2) > 1e4) continue;

    const g1a = d1(x1);
    const g1b = d1(x2);
    if (isFinite(g1a) && isFinite(g1b) && Math.abs(g1a) < 1e4 && Math.abs(g1b) < 1e4) {
      if (g1a * g1b <= 0 && (Math.abs(g1a) > 1e-7 || Math.abs(g1b) > 1e-7)) {
        const root1 = bisectRoot(d1, x1, x2, 35);
        if (root1 !== null && isFinite(f(root1))) {
          addPoint(root1, 'extrema');
        }
      }
    }

    const g2a = d2(x1);
    const g2b = d2(x2);
    if (isFinite(g2a) && isFinite(g2b) && Math.abs(g2a) < 1e4 && Math.abs(g2b) < 1e4) {
      if (g2a * g2b <= 0 && (Math.abs(g2a) > 1e-5 || Math.abs(g2b) > 1e-5)) {
        const root2 = bisectRoot(d2, x1, x2, 35);
        if (root2 !== null && isFinite(f(root2))) {
          addPoint(root2, 'inflection');
        }
      }
    }
  }

  criticalPoints.sort((a, b) => a.x - b.x);
  const pts = criticalPoints.slice(0, 7);

  const nodes = [{ x: xMin, isBoundary: true }, ...pts, { x: xMax, isBoundary: true }];
  const columns = [];

  for (let i = 0; i < nodes.length; i++) {
    const curr = nodes[i];
    if (!curr.isBoundary) {
      const yVal = f(curr.x);
      const v1 = numDeriv1(f, curr.x);
      const v2 = numDeriv2(f, curr.x);
      const isUndef = curr.type === 'asymptote' || !isFinite(yVal) || Math.abs(yVal) > 1e4;

      columns.push({
        kind: 'point',
        x: curr.x,
        type: curr.type,
        labelX: formatMathNum(curr.x),
        sign1: isUndef ? '×' : (curr.type === 'extrema' || Math.abs(v1) < 1e-2 ? '0' : (v1 > 0 ? '+' : '-')),
        sign2: isUndef ? '×' : (curr.type === 'inflection' || Math.abs(v2) < 1e-2 ? '0' : (v2 > 0 ? '+' : '-')),
        valY: isUndef ? '×' : formatMathNum(yVal)
      });
    }

    if (i < nodes.length - 1) {
      const next = nodes[i + 1];
      const midX = (curr.x + next.x) / 2;
      const midY = f(midX);
      if (!isFinite(midY) || Math.abs(midY) > 1e5) {
        columns.push({ kind: 'interval', sign1: '', sign2: '', arrow: '定義外' });
      } else {
        const s1 = numDeriv1(f, midX);
        const s2 = numDeriv2(f, midX);
        const p1 = s1 > 1e-5 ? '+' : (s1 < -1e-5 ? '-' : '0');
        const p2 = s2 > 1e-4 ? '+' : (s2 < -1e-4 ? '-' : '0');

        let arrow = '→';
        if (p1 === '+' && p2 === '+') arrow = '↗ (下に凸)';
        else if (p1 === '+' && p2 === '-') arrow = '↗ (上に凸)';
        else if (p1 === '-' && p2 === '+') arrow = '↘ (下に凸)';
        else if (p1 === '-' && p2 === '-') arrow = '↘ (上に凸)';
        else if (p1 === '+') arrow = '↗';
        else if (p1 === '-') arrow = '↘';

        columns.push({
          kind: 'interval',
          sign1: p1,
          sign2: p2,
          arrow
        });
      }
    }
  }

  return { pts, columns };
}

// 増減表HTMLを描画
function renderVariationTable(analysis, formulaStr) {
  const container = document.getElementById('variation-table-box');
  if (!container) return;

  if (!analysis || analysis.columns.length === 0) {
    container.innerHTML = '<div style="font-size:12px; color:#64748b;">増減表を生成できませんでした。</div>';
    return;
  }

  const { pts, columns } = analysis;

  let rowX = '<th>x</th><td>…</td>';
  let rowF1 = "<th>f'(x)</th><td></td>";
  let rowF2 = "<th>f''(x)</th><td></td>";
  let rowY = '<th>f(x)</th><td></td>';

  columns.forEach(col => {
    if (col.kind === 'point') {
      const badge = col.type === 'extrema' ? ' style="background:#eff6ff; font-weight:bold; color:#1d4ed8;"'
                  : (col.type === 'inflection' ? ' style="background:#fefce8; font-weight:bold; color:#a16207;"'
                  : ' style="background:#fef2f2; color:#dc2626;"');
      rowX += `<td${badge}>${col.labelX}</td>`;
      rowF1 += `<td${badge}>${col.sign1}</td>`;
      rowF2 += `<td${badge}>${col.sign2}</td>`;
      rowY += `<td${badge}><strong>${col.valY}</strong></td>`;
    } else {
      rowX += '<td>…</td>';
      rowF1 += `<td>${col.sign1}</td>`;
      rowF2 += `<td>${col.sign2}</td>`;
      rowY += `<td class="arrow-cell">${col.arrow}</td>`;
    }
  });

  rowX += '<td>…</td>';
  rowF1 += '<td></td>';
  rowF2 += '<td></td>';
  rowY += '<td></td>';

  let summaryItems = [];
  pts.forEach(p => {
    const xStr = formatMathNum(p.x);
    const yVal = fSafeEval(formulaStr, p.x);
    const yStr = formatMathNum(yVal);
    if (p.type === 'extrema') {
      const d2Val = numDeriv2(x => fSafeEval(formulaStr, x), p.x);
      const kind = d2Val < 0 ? '極大値' : (d2Val > 0 ? '極小値' : '極値');
      summaryItems.push(`<span class="var-badge extrema">${kind}: ${yStr} (x = ${xStr})</span>`);
    } else if (p.type === 'inflection') {
      summaryItems.push(`<span class="var-badge inflection">変曲点: (${xStr}, ${yStr})</span>`);
    } else if (p.type === 'asymptote') {
      summaryItems.push(`<span class="var-badge asym">境界/漸近線: x = ${xStr}</span>`);
    }
  });

  container.innerHTML = `
    <div class="var-summary">${summaryItems.length > 0 ? summaryItems.join('') : '<span style="font-size:12px; color:#64748b;">表示範囲内に極値・変曲点はありません（単調関数）</span>'}</div>
    <div class="variation-scroll">
      <table class="variation-table">
        <tr>${rowX}</tr>
        <tr>${rowF1}</tr>
        <tr>${rowF2}</tr>
        <tr>${rowY}</tr>
      </table>
    </div>
    <div style="font-size:11px; color:#64748b; margin-top:6px;">
      ※ <span style="color:#1d4ed8;">■</span> 極値（f'=0） / <span style="color:#a16207;">■</span> 変曲点（f''=0） / <span style="color:#dc2626;">■</span> 不連続・定義域端
    </div>
  `;
}

function fSafeEval(formulaStr, x) {
  const fn = compileMathExpr(formulaStr);
  return fn ? fn(x) : NaN;
}

// ==========================================
// 陰関数 F(x, y) = 0 の等高線描画（ハート曲線・円・楕円など）
// ==========================================
function drawImplicitCurve(ctx, fnXY, w, h, xMin, xMax, yMin, yMax) {
  const cols = 180;
  const rows = 140;
  const dx = (xMax - xMin) / cols;
  const dy = (yMax - yMin) / rows;

  const toCanvasX = (x) => ((x - xMin) / (xMax - xMin)) * w;
  const toCanvasY = (y) => h - ((y - yMin) / (yMax - yMin)) * h;

  const grid = Array.from({ length: rows + 1 }, (_, j) => {
    const y = yMin + j * dy;
    return Array.from({ length: cols + 1 }, (_, i) => {
      const x = xMin + i * dx;
      return fnXY(x, y);
    });
  });

  ctx.strokeStyle = '#e11d48';
  ctx.lineWidth = 2.6;
  ctx.beginPath();

  const interp = (p1, p2, v1, v2) => {
    if (Math.abs(v2 - v1) < 1e-12) return (p1 + p2) / 2;
    return p1 + ((0 - v1) / (v2 - v1)) * (p2 - p1);
  };

  for (let j = 0; j < rows; j++) {
    const y0 = yMin + j * dy;
    const y1 = y0 + dy;
    for (let i = 0; i < cols; i++) {
      const x0 = xMin + i * dx;
      const x1 = x0 + dx;

      const v00 = grid[j][i];
      const v10 = grid[j][i + 1];
      const v11 = grid[j + 1][i + 1];
      const v01 = grid[j + 1][i];

      if (!isFinite(v00) || !isFinite(v10) || !isFinite(v11) || !isFinite(v01)) continue;

      const pts = [];
      if (v00 * v10 <= 0) pts.push({ x: interp(x0, x1, v00, v10), y: y0 });
      if (v10 * v11 <= 0) pts.push({ x: x1, y: interp(y0, y1, v10, v11) });
      if (v01 * v11 <= 0) pts.push({ x: interp(x0, x1, v01, v11), y: y1 });
      if (v00 * v01 <= 0) pts.push({ x: x0, y: interp(y0, y1, v00, v01) });

      if (pts.length === 2) {
        ctx.moveTo(toCanvasX(pts[0].x), toCanvasY(pts[0].y));
        ctx.lineTo(toCanvasX(pts[1].x), toCanvasY(pts[1].y));
      } else if (pts.length === 4) {
        ctx.moveTo(toCanvasX(pts[0].x), toCanvasY(pts[0].y));
        ctx.lineTo(toCanvasX(pts[1].x), toCanvasY(pts[1].y));
        ctx.moveTo(toCanvasX(pts[2].x), toCanvasY(pts[2].y));
        ctx.lineTo(toCanvasX(pts[3].x), toCanvasY(pts[3].y));
      }
    }
  }
  ctx.stroke();
}

// ==========================================
// グラフキャンバス描画メイン処理
// ==========================================
function drawGraphAndTable() {
  const canvas = document.getElementById('graph-canvas');
  const input = document.getElementById('graph-formula');
  const errorBox = document.getElementById('graph-error');
  if (!canvas || !input) return;

  const formulaStr = input.value.trim();

  // 入力式の関数タイプを自動判別してチップボタンを切り替え
  updateActivePresetChip(formulaStr);

  const parsed = parseGraphEquation(formulaStr);

  if (!parsed) {
    if (errorBox) {
      errorBox.style.display = 'block';
      errorBox.textContent = '数式の形式を確認してください（例: 2x-1, sin(x), x^2+(y-3√(x^2))^2=1）';
    }
    return;
  }
  if (errorBox) errorBox.style.display = 'none';

  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const { xMin, xMax, yMin, yMax } = GraphApp;

  const toCanvasX = (x) => ((x - xMin) / (xMax - xMin)) * w;
  const toCanvasY = (y) => h - ((y - yMin) / (yMax - yMin)) * h;

  ctx.clearRect(0, 0, w, h);

  // 背景
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);

  // グリッド線の間隔自動計算
  const calcStep = (range) => {
    const raw = range / 8;
    const pow10 = Math.pow(10, Math.floor(Math.log10(raw)));
    const norm = raw / pow10;
    if (norm < 1.5) return 1 * pow10;
    if (norm < 3.5) return 2 * pow10;
    if (norm < 7.5) return 5 * pow10;
    return 10 * pow10;
  };

  const stepX = calcStep(xMax - xMin);
  const stepY = calcStep(yMax - yMin);
  const subStepX = stepX / 2;
  const subStepY = stepY / 2;

  // 1. 補助罫線
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 0.8;
  for (let gx = Math.ceil(xMin / subStepX) * subStepX; gx <= xMax; gx += subStepX) {
    const px = toCanvasX(gx);
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, h);
    ctx.stroke();
  }
  for (let gy = Math.ceil(yMin / subStepY) * subStepY; gy <= yMax; gy += subStepY) {
    const py = toCanvasY(gy);
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.lineTo(w, py);
    ctx.stroke();
  }

  // 2. 主罫線 ＋ 目盛り数値
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.2;
  ctx.font = 'bold 10px sans-serif';
  ctx.fillStyle = '#475569';

  const startX = Math.ceil(xMin / stepX) * stepX;
  for (let gx = startX; gx <= xMax; gx += stepX) {
    const px = toCanvasX(gx);
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, h);
    ctx.stroke();

    if (Math.abs(gx) > 1e-9) {
      const axisY = Math.min(Math.max(toCanvasY(0) + 13, 13), h - 4);
      ctx.textAlign = 'center';
      ctx.fillText(Number(gx.toFixed(2)), px, axisY);
    }
  }

  const startY = Math.ceil(yMin / stepY) * stepY;
  for (let gy = startY; gy <= yMax; gy += stepY) {
    const py = toCanvasY(gy);
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.lineTo(w, py);
    ctx.stroke();

    if (Math.abs(gy) > 1e-9) {
      const axisX = Math.min(Math.max(toCanvasX(0) - 6, 24), w - 6);
      ctx.textAlign = 'right';
      ctx.fillText(Number(gy.toFixed(2)), axisX, py + 3);
    }
  }

  // 3. X軸・Y軸
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.8;
  if (yMin <= 0 && yMax >= 0) {
    const y0 = toCanvasY(0);
    ctx.beginPath();
    ctx.moveTo(0, y0);
    ctx.lineTo(w, y0);
    ctx.stroke();
  }
  if (xMin <= 0 && xMax >= 0) {
    const x0 = toCanvasX(0);
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    ctx.lineTo(x0, h);
    ctx.stroke();
  }

  if (xMin <= 0 && xMax >= 0 && yMin <= 0 && yMax >= 0) {
    ctx.fillStyle = '#334155';
    ctx.textAlign = 'right';
    ctx.fillText('O', toCanvasX(0) - 5, toCanvasY(0) + 13);
  }

  // 4A. 陰関数モード（円・楕円・ハート曲線など）
  if (parsed.mode === 'implicit') {
    drawImplicitCurve(ctx, parsed.fnXY, w, h, xMin, xMax, yMin, yMax);

    const featBox = document.getElementById('graph-features-box');
    if (featBox) {
      const normEq = normalizeGraphInput(formulaStr);
      // ★ cbrt( / 3√( を ³√( に変換した上で、累乗（^2 など）もすべて上付き文字に変換
      const displayEq = formatGraphSuperscripts(
        normEq.replace(/(?:cbrt|3√)\(/gi, '³√(')
      );
      const compactEq = normEq.replace(/\s+/g, '').toLowerCase();

      let badgeTitle = '陰関数曲線 F(x,y)=0';
      let items = [
        { label: '方程式', val: displayEq },
        { label: '描画方式', val: '2変数等高線プロット' }
      ];

      // ハート曲線の判定
      if (displayEq.includes('³√')) {
        badgeTitle = 'ハート曲線（陰関数）';
        items = [
          { label: '方程式', val: displayEq },
          { label: '対称性', val: 'y軸対称（偶関数型）' }
        ];
      }
      // 円の判定: (x-a)^2 + (y-b)^2 = r^2 または x^2 + y^2 = r^2
      else if (/^(?:\(x[+-]\d+(?:\.\d+)?\)\^2|x\^2)\+(?:\(y[+-]\d+(?:\.\d+)?\)\^2|y\^2)=\d+(?:\.\d+)?$/.test(compactEq)) {
        badgeTitle = '円（陰関数・２次曲線）';
        const rhsVal = parseFloat(compactEq.split('=')[1]);
        const r = Math.sqrt(rhsVal);
        const cxMatch = compactEq.match(/\(x([+-]\d+(?:\.\d+)?)\)\^2/);
        const cyMatch = compactEq.match(/\(y([+-]\d+(?:\.\d+)?)\)\^2/);
        const cx = cxMatch ? -parseFloat(cxMatch[1]) : 0;
        const cy = cyMatch ? -parseFloat(cyMatch[1]) : 0;
        items = [
          { label: '中心の座標', val: `(${formatMathNum(cx)}, ${formatMathNum(cy)})` },
          { label: '半径 (r)', val: formatMathNum(r) },
          { label: '方程式', val: displayEq },
          { label: '円周 / 面積', val: `${formatMathNum(2 * r)}π / ${formatMathNum(rhsVal)}π` }
        ];
      }
      // 楕円の判定: x^2/a^2 + y^2/b^2 = 1
      else if (/^x\^2\/\d+(?:\.\d+)?\+y\^2\/\d+(?:\.\d+)?=1$/.test(compactEq)) {
        badgeTitle = '楕円（陰関数・2次曲線）';
        const a2 = parseFloat(compactEq.match(/x\^2\/(\d+(?:\.\d+)?)/)[1]);
        const b2 = parseFloat(compactEq.match(/y\^2\/(\d+(?:\.\d+)?)/)[1]);
        const a = Math.sqrt(a2);
        const b = Math.sqrt(b2);
        const major = Math.max(a, b);
        const minor = Math.min(a, b);
        const c = Math.sqrt(Math.abs(a2 - b2));
        const fociStr = a >= b ? `(±${formatMathNum(c)}, 0)` : `(0, ±${formatMathNum(c)})`;
        items = [
          { label: '長軸 / 短軸の長さ', val: `${formatMathNum(2 * major)} / ${formatMathNum(2 * minor)}` },
          { label: '焦点の座標', val: fociStr },
          { label: 'x切片 / y切片', val: `±${formatMathNum(a)} / ±${formatMathNum(b)}` },
          { label: '方程式', val: displayEq }
        ];
      }

      const gridHtml = items.map(item => `
        <div class="feature-item">
          <span class="feature-label">${item.label}</span>
          <span class="feature-val">${item.val}</span>
        </div>
      `).join('');

      featBox.innerHTML = `
        <div class="features-header">
          <span class="features-title">📐 グラフの性質・特徴</span>
          <span class="features-type-badge" style="background:#ffe4e6; color:#be123c;">${badgeTitle}</span>
        </div>
        <div class="features-grid">${gridHtml}</div>
      `;
    }

    const varBox = document.getElementById('variation-table-box');
    if (varBox) {
      varBox.innerHTML = '<div style="font-size:12px; color:#64748b;">※ 陰関数（F(x,y)=0）は1つのxに複数のyが対応するため増減表の対象外です。</div>';
    }
    return;
  }

  // 4B. 通常の陽関数モード y = f(x)
  const f = parsed.fnX;
  const analysis = analyzeVariationTable(f, xMin, xMax);

  // 漸近線の破線描画
  ctx.save();
  ctx.strokeStyle = '#f87171';
  ctx.setLineDash([4, 4]);
  ctx.lineWidth = 1.3;
  analysis.pts.forEach(p => {
    if (p.type === 'asymptote') {
      const px = toCanvasX(p.x);
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, h);
      ctx.stroke();
    }
  });
  ctx.restore();

  // 関数曲線プロット
  ctx.strokeStyle = '#2563eb';
  ctx.lineWidth = 2.5;
  ctx.beginPath();

  const samples = w * 2;
  let penDown = false;
  let prevPy = null;

  for (let i = 0; i <= samples; i++) {
    const x = xMin + (i / samples) * (xMax - xMin);
    const y = f(x);

    if (!isFinite(y) || Math.abs(y) > 1e5) {
      penDown = false;
      prevPy = null;
      continue;
    }

    const px = toCanvasX(x);
    const py = toCanvasY(y);

    if (penDown && prevPy !== null && Math.abs(py - prevPy) > h * 0.85) {
      penDown = false;
    }

    if (!penDown) {
      ctx.moveTo(px, py);
      penDown = true;
    } else {
      ctx.lineTo(px, py);
    }
    prevPy = py;
  }
  ctx.stroke();

  // 極値・変曲点のマーカー描画
  analysis.pts.forEach(p => {
    if (p.type === 'asymptote') return;
    const y = f(p.x);
    if (!isFinite(y)) return;
    const px = toCanvasX(p.x);
    const py = toCanvasY(y);
    if (py < -10 || py > h + 10) return;

    ctx.beginPath();
    ctx.arc(px, py, 4.8, 0, Math.PI * 2);
    ctx.fillStyle = p.type === 'extrema' ? '#ef4444' : '#f59e0b';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });

  // 関数の特徴カード（傾き・切片・頂点・漸近線など）を描画
  renderFunctionFeatures(f, formulaStr, analysis);

  // 増減表を描画
  renderVariationTable(analysis, formulaStr);
}

// 2本指の距離と中心座標を計算
function getTouchPinchInfo(touches, rect) {
  const t1 = touches[0];
  const t2 = touches[1];
  const dx = t2.clientX - t1.clientX;
  const dy = t2.clientY - t1.clientY;
  const dist = Math.hypot(dx, dy);
  const centerX = (t1.clientX + t2.clientX) / 2;
  const centerY = (t1.clientY + t2.clientY) / 2;
  return {
    dist,
    ratioX: Math.min(Math.max((centerX - rect.left) / rect.width, 0), 1),
    ratioY: Math.min(Math.max((centerY - rect.top) / rect.height, 0), 1)
  };
}

// キャンバスのドラッグ移動・ピンチズーム・入力イベント初期化
function initGraphEvents() {
  if (GraphApp.initialized) return;
  const canvas = document.getElementById('graph-canvas');
  if (!canvas) return;
  GraphApp.initialized = true;

  canvas.addEventListener('mousedown', (e) => {
    GraphApp.isDragging = true;
    GraphApp.dragStartX = e.clientX;
    GraphApp.dragStartY = e.clientY;
    GraphApp.dragStartXMin = GraphApp.xMin;
    GraphApp.dragStartXMax = GraphApp.xMax;
    GraphApp.dragStartYMin = GraphApp.yMin;
    GraphApp.dragStartYMax = GraphApp.yMax;
  });

  window.addEventListener('mousemove', (e) => {
    if (!GraphApp.isDragging) return;
    const rect = canvas.getBoundingClientRect();
    const dx = ((e.clientX - GraphApp.dragStartX) / rect.width) * (GraphApp.dragStartXMax - GraphApp.dragStartXMin);
    const dy = ((e.clientY - GraphApp.dragStartY) / rect.height) * (GraphApp.dragStartYMax - GraphApp.dragStartYMin);
    GraphApp.xMin = GraphApp.dragStartXMin - dx;
    GraphApp.xMax = GraphApp.dragStartXMax - dx;
    GraphApp.yMin = GraphApp.dragStartYMin + dy;
    GraphApp.yMax = GraphApp.dragStartYMax + dy;
    drawGraphAndTable();
  });

  window.addEventListener('mouseup', () => {
    GraphApp.isDragging = false;
  });

  canvas.addEventListener('touchstart', (e) => {
    const rect = canvas.getBoundingClientRect();
    if (e.touches.length === 1) {
      GraphApp.isPinching = false;
      GraphApp.isDragging = true;
      GraphApp.dragStartX = e.touches[0].clientX;
      GraphApp.dragStartY = e.touches[0].clientY;
      GraphApp.dragStartXMin = GraphApp.xMin;
      GraphApp.dragStartXMax = GraphApp.xMax;
      GraphApp.dragStartYMin = GraphApp.yMin;
      GraphApp.dragStartYMax = GraphApp.yMax;
    } else if (e.touches.length === 2) {
      GraphApp.isDragging = false;
      GraphApp.isPinching = true;
      const info = getTouchPinchInfo(e.touches, rect);
      GraphApp.pinchStartDist = info.dist;
      GraphApp.pinchCenterRatioX = info.ratioX;
      GraphApp.pinchCenterRatioY = info.ratioY;
      GraphApp.pinchStartXMin = GraphApp.xMin;
      GraphApp.pinchStartXMax = GraphApp.xMax;
      GraphApp.pinchStartYMin = GraphApp.yMin;
      GraphApp.pinchStartYMax = GraphApp.yMax;
    }
  }, { passive: true });

  canvas.addEventListener('touchmove', (e) => {
    const rect = canvas.getBoundingClientRect();

    if (GraphApp.isPinching && e.touches.length === 2) {
      e.preventDefault();
      const info = getTouchPinchInfo(e.touches, rect);
      if (GraphApp.pinchStartDist > 10 && info.dist > 10) {
        const scale = GraphApp.pinchStartDist / info.dist;
        const startSpanX = GraphApp.pinchStartXMax - GraphApp.pinchStartXMin;
        const startSpanY = GraphApp.pinchStartYMax - GraphApp.pinchStartYMin;
        const targetX = GraphApp.pinchStartXMin + startSpanX * GraphApp.pinchCenterRatioX;
        const targetY = GraphApp.pinchStartYMax - startSpanY * GraphApp.pinchCenterRatioY;

        const newSpanX = Math.min(Math.max(startSpanX * scale, 0.2), 2000);
        const newSpanY = Math.min(Math.max(startSpanY * scale, 0.2), 2000);

        GraphApp.xMin = targetX - newSpanX * GraphApp.pinchCenterRatioX;
        GraphApp.xMax = targetX + newSpanX * (1 - GraphApp.pinchCenterRatioX);
        GraphApp.yMax = targetY + newSpanY * GraphApp.pinchCenterRatioY;
        GraphApp.yMin = targetY - newSpanY * (1 - GraphApp.pinchCenterRatioY);

        drawGraphAndTable();
      }
      return;
    }

    if (GraphApp.isDragging && e.touches.length === 1) {
      e.preventDefault();
      const dx = ((e.touches[0].clientX - GraphApp.dragStartX) / rect.width) * (GraphApp.dragStartXMax - GraphApp.dragStartXMin);
      const dy = ((e.touches[0].clientY - GraphApp.dragStartY) / rect.height) * (GraphApp.dragStartYMax - GraphApp.dragStartYMin);
      GraphApp.xMin = GraphApp.dragStartXMin - dx;
      GraphApp.xMax = GraphApp.dragStartXMax - dx;
      GraphApp.yMin = GraphApp.dragStartYMin + dy;
      GraphApp.yMax = GraphApp.dragStartYMax + dy;
      drawGraphAndTable();
    }
  }, { passive: false });

  canvas.addEventListener('touchend', (e) => {
    if (e.touches.length < 2) GraphApp.isPinching = false;
    if (e.touches.length === 0) GraphApp.isDragging = false;
  });

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const ratioX = (e.clientX - rect.left) / rect.width;
    const ratioY = (e.clientY - rect.top) / rect.height;
    zoomGraph(e.deltaY > 0 ? 1.15 : 0.85, ratioX, ratioY);
  }, { passive: false });

  // 入力欄のリアルタイム半角化・シフトなし記号入力・自動判別
  const input = document.getElementById('graph-formula');
  if (input) {
    // initGraphEvents() 内の handleNormalize を差し替え
    const handleNormalize = () => {
      if (input.dataset.composing === 'true') return;
      const start = input.selectionStart;
      const beforeLen = input.value.length;
      const formatted = formatGraphSuperscripts(normalizeGraphInput(input.value));
      if (input.value !== formatted) {
        input.value = formatted;
        if (start !== null) {
          const diff = beforeLen - formatted.length;
          const newPos = Math.max(0, start - diff);
          input.setSelectionRange(newPos, newPos);
        }
      }
      updateActivePresetChip(input.value);
    };

    input.addEventListener('compositionstart', () => {
      input.dataset.composing = 'true';
    });

    input.addEventListener('compositionend', () => {
      input.dataset.composing = 'false';
      handleNormalize();
    });

    input.addEventListener('input', handleNormalize);

    input.addEventListener('keydown', (e) => {
      if (e.isComposing) return;

      if (e.key === 'Enter') {
        e.preventDefault();
        handleNormalize();
        drawGraphAndTable();
        return;
      }

      if (!e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
        let insertSymbol = null;
        if (e.code === 'Semicolon' || e.key === ';') {
          insertSymbol = '+';
        } else if (e.code === 'Quote' || e.key === ':') {
          insertSymbol = '*';
        }

        if (insertSymbol) {
          e.preventDefault();
          const start = input.selectionStart ?? input.value.length;
          const end = input.selectionEnd ?? input.value.length;
          input.value = input.value.slice(0, start) + insertSymbol + input.value.slice(end);
          input.setSelectionRange(start + 1, start + 1);
          updateActivePresetChip(input.value);
        }
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initGraphEvents();
  drawGraphAndTable();
});