// ==========================================
// --- 1. 標準/関数電卓 ---
// ==========================================
let display = null;
let formulaDisplay = null;
const MAX_LENGTH = 50;

// 全角数字・全角記号を半角に変換する共通マップ
const keyReplaceMap = {
  '０':'0', '１':'1', '２':'2', '３':'3', '４':'4',
  '５':'5', '６':'6', '７':'7', '８':'8', '９':'9',
  '＋':'+', 'ー':'-', '―':'-', '＊':'*', '／':'/',
  '．':'.', '（':'(', '）':')', '，':','
};

// 上部の計算式表示を更新する関数
function updateFormula(text) {
  if (formulaDisplay) {
    formulaDisplay.value = text;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  display = document.getElementById('basic-display');
  formulaDisplay = document.getElementById('basic-formula');

  if (display) {
    // 入力欄をクリック（フォーカス）した時に全選択する
    display.addEventListener('focus', function() {
      this.select();
    });

    display.addEventListener('input', function() {
      this.value = this.value.replace(/[０-９＋ー―＊／．（），]/g, function(s) {
        return keyReplaceMap[s] || s;
      });

      if (this.value.length > MAX_LENGTH) {
        this.value = this.value.slice(0, MAX_LENGTH);
      }

      updateFormula(this.value);
    });
  }
});

// AC: 全消去
function clearBasic() {
  if (!display) return;
  display.value = '0';
  updateFormula('');
}

// CE: 直前の入力要素（または末尾の数値・関数）を消去
function clearEntryBasic() {
  if (!display) return;
  if (display.value === 'エラー' || display.value.length <= 1) {
    display.value = '0';
  } else {
    display.value = display.value.replace(/([0-9.]+|d\/dx\(|∫\(|[+\-*\/^,()xπ])$/, '');
    if (display.value === '') display.value = '0';
  }
  updateFormula(display.value);
}

// 一文字消去 (BS)
function deleteLastBasic() {
  if (!display) return;
  if (display.value === 'エラー' || display.value.length <= 1) {
    display.value = '0';
  } else {
    display.value = display.value.slice(0, -1);
  }
  updateFormula(display.value);
}

// 値（数字や記号）を追加する処理
function appendBasic(val) {
  if (!display) return;
  if (display.value === 'エラー') {
    display.value = '';
  }

  if (display.value.length >= MAX_LENGTH) return;

  if (display.value === '0') {
    if (['+', '*', '/', '^', ','].includes(val) || val === '.') {
      display.value = '0' + val;
    } else {
      display.value = val;
    }
  } else {
    display.value += val;
  }
  
  updateFormula(display.value);
}

function insertMath(func) {
  if (!display) return;
  if (display.value === '0' || display.value === 'エラー') display.value = '';
  if ((display.value + func).length > MAX_LENGTH) return;

  display.value += func;
  updateFormula(display.value);
}

function insertConstant(c) {
  if (!display) return;
  if (display.value === '0' || display.value === 'エラー') display.value = '';
  if ((display.value + c).length > MAX_LENGTH) return;

  display.value += c;
  updateFormula(display.value);
}

// 画面全体のキーボードイベント
document.addEventListener('keydown', function(e) {
  if (!display) return;
  if (document.activeElement && document.activeElement !== display && document.activeElement.tagName === 'INPUT') {
    return;
  }

  const basicPanel = document.getElementById('basic');
  if (!basicPanel || !basicPanel.classList.contains('active')) return;

  if (e.key === 'Enter') {
    e.preventDefault();
    calculateBasic();
    return;
  }

  if (e.key === 'Escape') {
    e.preventDefault();
    clearBasic();
    return;
  }

  if (e.key === 'Backspace') {
    e.preventDefault();
    deleteLastBasic();
    return;
  }

  let inputChar = e.key;

  if (e.code === 'Semicolon') {
    inputChar = '+';
  } else if (e.code === 'Quote' || e.code === 'IntlRo') {
    if (e.key === ':' || e.key === '*') inputChar = '*';
  }

  inputChar = keyReplaceMap[inputChar] || inputChar;

  const validKeys = ['0','1','2','3','4','5','6','7','8','9','+','-','*','/','.','(',')','x',',','^'];

  if (validKeys.includes(inputChar)) {
    e.preventDefault();
    appendBasic(inputChar);
  }
});


// --- 微分・積分を数値計算する処理 ---
function funcStrReplacer(str) {
  if (!str) return '';
  return str
    .replace(/\s+/g, '')                       // 余計な空白を削除
    .replace(/π/g, 'Math.PI')                   // π を Math.PI に変換
    .replace(/√\(/g, 'Math.sqrt(')              // √( を Math.sqrt( に変換
    .replace(/√(\d+(\.\d+)?|x)/g, 'Math.sqrt($1)') // √9 や √x などの単体ルートに対応
    .replace(/\^/g, '**')                       // ^ を **（べき乗）に変換
    // --- 省略された掛け算(*)の補完 ---
    .replace(/(\d)\s*([a-zA-Z\(])/g, '$1*$2')   // 5x -> 5*x, 5(x) -> 5*(x)
    .replace(/\)\s*(\d|[a-zA-Z])/g, ')*$1')     // (x)5 -> (x)*5, (x)x -> (x)*x
    .replace(/([a-zA-Z])\s*(\d)/g, '$1*$2');    // x2 -> x*2
}

function evalCalculus(expr) {
  // 微分: d/dx(関数, xの値)
  expr = expr.replace(/d\/dx\(((?:[^()]+|\([^()]*\))+),([^)]+)\)/g, (match, funcStr, xValStr) => {
    try {
      const parsedFunc = funcStrReplacer(funcStr);
      const xVal = parseFloat(eval(funcStrReplacer(xValStr)));
      const h = 0.00001;
      const f = (val) => eval(parsedFunc.replace(/\bx\b/g, `(${val})`));
      const df = (f(xVal + h) - f(xVal - h)) / (2 * h);
      const res = Math.abs(df) < 1e-9 ? 0 : Number(df.toFixed(4));
      return isNaN(res) ? match : res;
    } catch (e) {
      return match;
    }
  });

  // 積分: ∫(関数, a, b)
  expr = expr.replace(/∫\(((?:[^()]+|\([^()]*\))+),([^,]+),([^)]+)\)/g, (match, funcStr, aStr, bStr) => {
    try {
      const parsedFunc = funcStrReplacer(funcStr);
      const a = parseFloat(eval(funcStrReplacer(aStr)));
      const b = parseFloat(eval(funcStrReplacer(bStr)));
      const n = 1000;
      const h = (b - a) / n;
      const f = (val) => eval(parsedFunc.replace(/\bx\b/g, `(${val})`));
      let sum = f(a) + f(b);
      for (let i = 1; i < n; i++) {
        let x = a + i * h;
        sum += (i % 2 === 0 ? 2 : 4) * f(x);
      }
      const result = (h / 3) * sum;
      const res = Math.abs(result) < 1e-9 ? 0 : Number(result.toFixed(4));
      return isNaN(res) ? match : res;
    } catch (e) {
      return match;
    }
  });

  return expr;
}

// --- 共通ヘルパー関数: 係数 A(x^3), B(x^2), C(x), D(定数) から数式文字列を生成 ---
function buildPolyResult(A, B, C, D) {
  let result = '';

  if (A !== 0) {
    if (A === 1) result += 'x^3';
    else if (A === -1) result += '-x^3';
    else result += `${A}x^3`;
  }
  if (B !== 0) {
    if (B > 0 && result !== '') result += '+';
    if (B === 1) result += 'x^2';
    else if (B === -1) result += '-x^2';
    else result += `${B}x^2`;
  }
  if (C !== 0) {
    if (C > 0 && result !== '') result += '+';
    if (C === 1) result += 'x';
    else if (C === -1) result += '-x';
    else result += `${C}x`;
  }
  if (D !== 0 || result === '') {
    if (D > 0 && result !== '') result += '+';
    result += D;
  }
  return result;
}

function gcd(a, b) {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}

// --- 同類項の整理ロジック (3次式まで対応) ---
function simplifyPolynomial(expr) {
    expr = expr.replace(/\s+/g, '')
             .replace(/Ｘ/g, 'x')
             .replace(/ｘ/g, 'x')
             .replace(/(\d)\*x/g, '$1x');

  if (expr.includes('(') || expr.includes(')')) return null;


  let formattedExpr = expr;
  if (!formattedExpr.startsWith('+') && !formattedExpr.startsWith('-')) {
    formattedExpr = '+' + formattedExpr;
  }

  const terms = formattedExpr.match(/[+-](?:[0-9.]*x(?:\^[0-9]+)?|[0-9.]+|x(?:\^[0-9]+)?)/g);
  if (!terms) return null;

  let coefX3 = 0, coefX2 = 0, coefX = 0, constVal = 0;

  for (let term of terms) {
    if (term.includes('x^3')) {
      const cStr = term.replace('x^3', '');
      if (cStr === '+') coefX3 += 1;
      else if (cStr === '-') coefX3 -= 1;
      else coefX3 += parseFloat(cStr);
    } else if (term.includes('x^2')) {
      const cStr = term.replace('x^2', '');
      if (cStr === '+') coefX2 += 1;
      else if (cStr === '-') coefX2 -= 1;
      else coefX2 += parseFloat(cStr);
    } else if (term.includes('x')) {
      const cStr = term.replace('x', '');
      if (cStr === '+') coefX += 1;
      else if (cStr === '-') coefX -= 1;
      else coefX += parseFloat(cStr);
    } else {
      constVal += parseFloat(term);
    }
  }

  return buildPolyResult(coefX3, coefX2, coefX, constVal);
}

// --- 多項式展開ロジック (3次まで対応) ---
function expandPolynomial(expr) {
    expr = expr.replace(/\s+/g, '')
             .replace(/Ｘ/g, 'x')
             .replace(/ｘ/g, 'x')
             .replace(/(\d)\*x/g, '$1x');

  expr = expr.replace(/\(([^)]+)\)\^2/g, '($1)($1)');


  if (!expr.includes('(')) return null;

  function parseLinear(str) {
    let a = 0, b = 0;
    let formatted = str;
    if (!formatted.startsWith('+') && !formatted.startsWith('-')) formatted = '+' + formatted;
    const terms = formatted.match(/[+-][^+-]+/g) || [];
    terms.forEach(term => {
      if (term.includes('x')) {
        const coefStr = term.replace('x', '');
        if (coefStr === '+') a += 1;
        else if (coefStr === '-') a -= 1;
        else a += parseFloat(coefStr);
      } else {
        b += parseFloat(term);
      }
    });
    return { a, b };
  }

  function parseMonomial(str) {
    if (!str || str === '') return { coef: 1, deg: 0 };
    let coef = 1, deg = 0;

    if (str.includes('x^3')) {
      deg = 3;
      const c = str.replace('x^3', '');
      if (c === '+') coef = 1; else if (c === '-') coef = -1; else if (c !== '') coef = parseFloat(c);
    } else if (str.includes('x^2')) {
      deg = 2;
      const c = str.replace('x^2', '');
      if (c === '+') coef = 1; else if (c === '-') coef = -1; else if (c !== '') coef = parseFloat(c);
    } else if (str.includes('x')) {
      deg = 1;
      const c = str.replace('x', '');
      if (c === '+') coef = 1; else if (c === '-') coef = -1; else if (c !== '') coef = parseFloat(c);
    } else {
      deg = 0;
      if (str === '+') coef = 1; else if (str === '-') coef = -1; else coef = parseFloat(str);
    }
    return { coef, deg };
  }

  const tripleMatch = expr.match(/^([+-]?\d*(?:\.\d+)?(?:x(?:\^\d+)?)?)\*?\(([^)]+)\)\*?\(([^)]+)\)$/);
  if (tripleMatch) {
    const mono = parseMonomial(tripleMatch[1]);
    const p1 = parseLinear(tripleMatch[2]);
    const p2 = parseLinear(tripleMatch[3]);

    const A = p1.a * p2.a;
    const B = p1.a * p2.b + p1.b * p2.a;
    const C = p1.b * p2.b;

    let coefX3 = 0, coefX2 = 0, coefX = 0, constVal = 0;

    const addTerm = (coef, deg) => {
      if (deg === 3) coefX3 += coef;
      else if (deg === 2) coefX2 += coef;
      else if (deg === 1) coefX += coef;
      else if (deg === 0) constVal += coef;
    };

    addTerm(mono.coef * A, mono.deg + 2);
    addTerm(mono.coef * B, mono.deg + 1);
    addTerm(mono.coef * C, mono.deg + 0);

    return buildPolyResult(coefX3, coefX2, coefX, constVal);
  }

  const singleMatch = expr.match(/^([+-]?\d*(?:\.\d+)?(?:x(?:\^\d+)?)?)\*?\(([^)]+)\)$/);
    const backSingleMatch = !singleMatch ? expr.match(/^\(([^)]+)\)\*?([+-]?\d+(?:\.\d+)?(?:x(?:\^\d+)?)?|[+-]?x(?:\^\d+)?)$/) : null;

  if (singleMatch || backSingleMatch) {
    const mono = parseMonomial(singleMatch ? singleMatch[1] : backSingleMatch[2]);
    const innerStr = singleMatch ? singleMatch[2] : backSingleMatch[1];

    let formattedInner = innerStr;
    if (!formattedInner.startsWith('+') && !formattedInner.startsWith('-')) {
      formattedInner = '+' + formattedInner;
    }
    const innerTerms = formattedInner.match(/[+-][^+-]+/g) || [];

    let coefX3 = 0, coefX2 = 0, coefX = 0, constVal = 0;

    innerTerms.forEach(term => {
      let coef = 0, deg = 0;
      if (term.includes('x^3')) {
        deg = 3;
        const cStr = term.replace('x^3', '');
        coef = (cStr === '+' || cStr === '') ? 1 : (cStr === '-' ? -1 : parseFloat(cStr));
      } else if (term.includes('x^2')) {
        deg = 2;
        const cStr = term.replace('x^2', '');
        coef = (cStr === '+' || cStr === '') ? 1 : (cStr === '-' ? -1 : parseFloat(cStr));
      } else if (term.includes('x')) {
        deg = 1;
        const cStr = term.replace('x', '');
        coef = (cStr === '+' || cStr === '') ? 1 : (cStr === '-' ? -1 : parseFloat(cStr));
      } else {
        deg = 0;
        coef = parseFloat(term);
      }

      const resCoef = mono.coef * coef;
      const resDeg = mono.deg + deg;

      if (resDeg === 3) coefX3 += resCoef;
      else if (resDeg === 2) coefX2 += resCoef;
      else if (resDeg === 1) coefX += resCoef;
      else if (resDeg === 0) constVal += resCoef;
    });

    return buildPolyResult(coefX3, coefX2, coefX, constVal);
  }
  if (singleMatch) {
    const mono = parseMonomial(singleMatch[1]);
    const innerStr = singleMatch[2];

    let formattedInner = innerStr;
    if (!formattedInner.startsWith('+') && !formattedInner.startsWith('-')) {
      formattedInner = '+' + formattedInner;
    }
    const innerTerms = formattedInner.match(/[+-][^+-]+/g) || [];

    let coefX3 = 0, coefX2 = 0, coefX = 0, constVal = 0;

    innerTerms.forEach(term => {
      let coef = 0, deg = 0;
      if (term.includes('x^3')) {
        deg = 3;
        const cStr = term.replace('x^3', '');
        coef = (cStr === '+' || cStr === '') ? 1 : (cStr === '-' ? -1 : parseFloat(cStr));
      } else if (term.includes('x^2')) {
        deg = 2;
        const cStr = term.replace('x^2', '');
        coef = (cStr === '+' || cStr === '') ? 1 : (cStr === '-' ? -1 : parseFloat(cStr));
      } else if (term.includes('x')) {
        deg = 1;
        const cStr = term.replace('x', '');
        coef = (cStr === '+' || cStr === '') ? 1 : (cStr === '-' ? -1 : parseFloat(cStr));
      } else {
        deg = 0;
        coef = parseFloat(term);
      }

      const resCoef = mono.coef * coef;
      const resDeg = mono.deg + deg;

      if (resDeg === 3) coefX3 += resCoef;
      else if (resDeg === 2) coefX2 += resCoef;
      else if (resDeg === 1) coefX += resCoef;
      else if (resDeg === 0) constVal += resCoef;
    });

    return buildPolyResult(coefX3, coefX2, coefX, constVal);
  }

  const match = expr.match(/^\(([^)]+)\)\*?\(([^)]+)\)$/);
  if (match) {
    const p1 = parseLinear(match[1]);
    const p2 = parseLinear(match[2]);

    const B = p1.a * p2.a;
    const C = p1.a * p2.b + p1.b * p2.a;
    const D = p1.b * p2.b;

    return buildPolyResult(0, B, C, D);
  }

  return null;
}

function formatFactor(p, q) {
  let pStr = '';
  if (p === 1) pStr = 'x';
  else if (p === -1) pStr = '-x';
  else pStr = `${p}x`;

  let qStr = '';
  if (q > 0) qStr = `+${q}`;
  else if (q < 0) qStr = `${q}`;

  return `(${pStr}${qStr})`;
}

// --- 因数分解ロジック (2次式・3次式対応) ---
function factorPolynomial(expr) {
    expr = expr.replace(/\s+/g, '')
             .replace(/Ｘ/g, 'x')
             .replace(/ｘ/g, 'x')
             .replace(/(\d)\*x/g, '$1x');

  const poly3Pattern = /^([+-]?\d*)x\^3([+-]?\d*x\^2)?([+-]?\d*x)?$/;
  const match3 = expr.match(poly3Pattern);

  if (match3) {
    let a = match3[1] === '-' ? -1 : (match3[1] && match3[1] !== '+' ? parseFloat(match3[1]) : 1);

    let bStr = match3[2] ? match3[2].replace('x^2', '') : '';
    let b = bStr === '+' ? 1 : (bStr === '-' ? -1 : (bStr !== '' ? parseFloat(bStr) : 0));

    let cStr = match3[3] ? match3[3].replace('x', '') : '';
    let c = cStr === '+' ? 1 : (cStr === '-' ? -1 : (cStr !== '' ? parseFloat(cStr) : 0));

    if (!Number.isInteger(a) || !Number.isInteger(b) || !Number.isInteger(c)) return null;

    if (c === 0) {
      if (b === 0) return null;

      let g = gcd(a, b);
      if (a < 0) g = -g;

      let a2 = a / g;
      let b2 = b / g;

      let outerStr = (g === 1) ? 'x^2' : ((g === -1) ? '-x^2' : `${g}x^2`);
      let innerStr = formatFactor(a2, b2).replace(/^\(/, '').replace(/\)$/, '');

      return `${outerStr}(${innerStr})`;
    }

    let g = gcd(a, gcd(b, c));
    if (a < 0) g = -g;

    let a2 = a / g;
    let b2 = b / g;
    let c2 = c / g;

    let foundP = null, foundQ = null, foundR = null, foundS = null;

    for (let p = 1; p <= Math.abs(a2); p++) {
      if (a2 % p !== 0) continue;
      let r = a2 / p;

      for (let q = -Math.abs(c2); q <= Math.abs(c2); q++) {
        if (q === 0 || c2 % q !== 0) continue;
        let s = c2 / q;

        if (p * s + q * r === b2) {
          foundP = p; foundQ = q;
          foundR = r; foundS = s;
          break;
        }
      }
      if (foundP !== null) break;
    }

    if (foundP === null) return null;

    let outerStr = (g === 1) ? 'x' : ((g === -1) ? '-x' : `${g}x`);
    return `${outerStr}${formatFactor(foundP, foundQ)}${formatFactor(foundR, foundS)}`;
  }

  const poly2Pattern = /^([+-]?\d*)x\^2([+-]?\d*x)?([+-]?\d+)?$/;
  const match2 = expr.match(poly2Pattern);

  if (!match2) return null;

  let a = match2[1] === '-' ? -1 : (match2[1] && match2[1] !== '+' ? parseFloat(match2[1]) : 1);

  let bStr = match2[2] ? match2[2].replace('x', '') : '';
  let b = bStr === '+' ? 1 : (bStr === '-' ? -1 : (bStr !== '' ? parseFloat(bStr) : 0));

  let c = match2[3] ? parseFloat(match2[3]) : 0;

  if (!Number.isInteger(a) || !Number.isInteger(b) || !Number.isInteger(c)) return null;

  let g = gcd(a, gcd(b, c));
  if (a < 0) g = -g;

  let a2 = a / g;
  let b2 = b / g;
  let c2 = c / g;

  let foundP = null, foundQ = null, foundR = null, foundS = null;

  for (let p = 1; p <= Math.abs(a2); p++) {
    if (a2 % p !== 0) continue;
    let r = a2 / p;

    if (c2 === 0) {
      foundP = p; foundQ = 0;
      foundR = r; foundS = b2;
      break;
    }

    for (let q = -Math.abs(c2); q <= Math.abs(c2); q++) {
      if (q === 0 || c2 % q !== 0) continue;
      let s = c2 / q;

      if (p * s + q * r === b2) {
        foundP = p; foundQ = q;
        foundR = r; foundS = s;
        break;
      }
    }
    if (foundP !== null) break;
  }

  let outerStr = (g === 1) ? '' : ((g === -1) ? '-' : `${g}`);

  if (foundP === null) {
    if (g !== 1) {
      const innerPoly = buildPolyResult(0, a2, b2, c2);
      return `${outerStr}(${innerPoly})`;
    }
    return null;
  }

  if (c2 === 0) {
    let pFactor = (foundP === 1) ? 'x' : `${foundP}x`;
    let innerStr = formatFactor(foundR, foundS).replace(/^\(/, '').replace(/\)$/, '');
    return `${outerStr}${pFactor}(${innerStr})`;
  }

  return `${outerStr}${formatFactor(foundP, foundQ)}${formatFactor(foundR, foundS)}`;
}

// --- 計算実行関数 ---
function calculateBasic() {
  try {
    let rawFormula = display.value;

    rawFormula = rawFormula.replace(/ｘ/g, 'x').replace(/Ｘ/g, 'x');
    let expr = rawFormula;

    // 閉じカッコの補完
    const openBrackets = (expr.match(/\(/g) || []).length;
    const closeBrackets = (expr.match(/\)/g) || []).length;
    let completedBrackets = '';
    if (openBrackets > closeBrackets) {
      completedBrackets = ')'.repeat(openBrackets - closeBrackets);
      expr += completedBrackets;
    }

    // 【修正箇所】★ 1. まず先に微分・積分の計算を優先して数数値化する ★
    if (typeof evalCalculus === 'function') {
      expr = evalCalculus(expr);
    }

    // --- 微分・積分が解決された後でも文字 'x' が残っている場合の多項式処理 ---
    if (expr.includes('x')) {
      // パターン1: 展開 (例: -2x(x+1) ➔ -2x^2-2x)
      const expanded = expandPolynomial(expr);
      if (expanded !== null) {
        updateFormula(rawFormula + completedBrackets + ' =');
        display.value = expanded;
        return;
      }

      // パターン2: 因数分解 (例: -9x^2-3x ➔ -3x(3x+1))
      const factored = factorPolynomial(expr);
      if (factored !== null) {
        updateFormula(rawFormula + ' =');
        display.value = factored;
        return;
      }

      // パターン3: 同類項整理 (例: -5x ➔ -5x, -3x+2x ➔ -x)
      const simplified = simplifyPolynomial(expr);
      if (simplified !== null && simplified !== '') {
        updateFormula(rawFormula + ' =');
        display.value = simplified;
        return;
      }
    }

    // --- 通常の数値計算 ---
    // 省略された掛け算（例: 9√9 -> 9*√9, 9(3) -> 9*(3) など）を補完
    // 負の数の累乗を -(3**2) の形に保護
    expr = expr.replace(/(^|[+\-*/(])\s*-(\d+(?:\.\d+)?|Math\.PI|\([^)]+\))\s*\^\s*(\d+(?:\.\d+)?|\([^)]+\))/g, '$1-($2**$3)');

    // 省略された掛け算の補完
    expr = expr.replace(/(\d|Math\.PI|x|\))\s*(?=√)/g, '$1*');
    expr = expr.replace(/(√(?:\([^)]+\)|\d+(?:\.\d+)?|π))\s*(?=\d|\(|x|Math\.PI)/g, '$1*');

    // √ や π、^ を JavaScript の関数・演算子に置換（√π にも対応）
    expr = expr.replace(/√π/g, 'Math.sqrt(Math.PI)')
               .replace(/π/g, 'Math.PI')
               .replace(/√\(/g, 'Math.sqrt(')
               .replace(/√(\d+(\.\d+)?)/g, 'Math.sqrt($1)')
               .replace(/\^/g, '**');
      
    // その他のカッコや変数間の省略された掛け算を補完
    expr = expr.replace(/\)\s*\(/g, ')*(');
    expr = expr.replace(/(\d|Math\.PI|x|\))\s*\(/g, '$1*(');
    expr = expr.replace(/\)\s*(\d|Math\.PI|x)/g, ')*$1');
    expr = expr.replace(/(\d)\s*(x|Math\.PI)/g, '$1*$2');
    expr = expr.replace(/(x)\s*(\d|Math\.PI)/g, '$1*$2');
      
    let result = eval(expr);

    if (!isFinite(result)) {
      display.value = 'エラー';
    } else {
      updateFormula(rawFormula + completedBrackets + ' =');
      let resStr = Number(result.toPrecision(15)).toString();
      if (typeof MAX_LENGTH !== 'undefined' && resStr.length > MAX_LENGTH) {
        resStr = resStr.slice(0, MAX_LENGTH);
      }
      display.value = resStr;
    }
  } catch (e) {
    display.value = 'エラー';
  }
}