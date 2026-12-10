// ==========================================
// --- 3. 割合・ローン返済計算 ---
// ==========================================
    
// 1. 割合計算
function calcPercent() {
  const numInput = document.getElementById('pct-num');
  const rateInput = document.getElementById('pct-rate');
  const resultBox = document.getElementById('pct-result');

  if (!numInput || !rateInput || !resultBox) return;

  const num = parseFloat(numInput.value);
  const rate = parseFloat(rateInput.value);

  if (isNaN(num) || isNaN(rate)) {
    resultBox.innerHTML = '数値と割合を入力してください。';
    return;
  }

  const val = num * (rate / 100);
  const added = num + val;
  const subbed = num - val;

  resultBox.innerHTML = `
    ${num.toLocaleString()} の ${rate}% は <b>${val.toLocaleString()}</b><br>
    <small>加算 (+${rate}%): ${added.toLocaleString()} | 減算 (-${rate}%): ${subbed.toLocaleString()}</small>
  `;
}

// 2. ローン返済計算
function calcLoan() {
  const amountEl = document.getElementById('loan-amount');
  const rateEl = document.getElementById('loan-rate');
  const yearsEl = document.getElementById('loan-years');   // 追加：年の要素を取得
  const monthsEl = document.getElementById('loan-months');
  const rateTypeEl = document.getElementById('loan-rate-type');
  const loanTypeEl = document.getElementById('loan-type');
  const resultBox = document.getElementById('loan-result');

  if (!amountEl || !rateEl || !monthsEl || !resultBox) return;

  const amount = parseFloat(amountEl.value);
  const annualRate = parseFloat(rateEl.value);
  
  // 年とヶ月を数値化（未入力の場合は 0 として処理）
  const years = yearsEl ? (parseFloat(yearsEl.value) || 0) : 0;
  const months = parseFloat(monthsEl.value) || 0;
  
  // 合計返済月数を算出
  const totalMonths = (years * 12) + months;
    
  const rateType = rateTypeEl ? rateTypeEl.value : 'compound';
  const loanType = loanTypeEl ? loanTypeEl.value : 'equal-payment';

  if (isNaN(amount) || isNaN(annualRate) || isNaN(totalMonths) || totalMonths <= 0 || amount <= 0) {
    resultBox.innerHTML = 'すべての項目を正しく入力してください。';
    return;
  }


  const rateDecimal = annualRate / 100;

  // A. 単利（アドオン方式）
  if (rateType === 'simple') {
    const totalInterest = amount * rateDecimal * (totalMonths / 12);
    const totalPaid = amount + totalInterest;
    const monthlyPayment = totalPaid / totalMonths;

    resultBox.innerHTML = `
      <strong>毎月の返済額 (単利・アドオン):</strong> <b style="font-size: 16px; color: #2563eb;">${Math.round(monthlyPayment).toLocaleString()} 円</b><br>
      <div style="margin-top: 6px; padding-top: 6px; border-top: 1px dashed #cbd5e1;">
        <strong>返済総額 (${totalMonths}ヶ月):</strong> ${Math.round(totalPaid).toLocaleString()} 円<br>
        <strong>利息総額:</strong> <b style="color: #dc2626;">${Math.round(totalInterest).toLocaleString()} 円</b>
      </div>
    `;
    return;
  }

  // B. 複利（通常のローン：年利 ÷ 12）
  // 外部からの計算干渉・変数混同を防ぐため局所変数名を「calcMonthlyRate」に変更
  const calcMonthlyRate = (annualRate / 100) / 12;

  if (loanType === 'equal-payment') {
    // 【元利均等返済】
    let rawMonthlyPayment = 0;
    
    if (calcMonthlyRate === 0) {
      rawMonthlyPayment = amount / totalMonths;
    } else {
      const compoundFactor = Math.pow(1 + calcMonthlyRate, totalMonths);
      rawMonthlyPayment = (amount * calcMonthlyRate * compoundFactor) / (compoundFactor - 1);
    }
    
    // 1. 毎月の返済額（169,106円）
    const monthlyPayment = Math.round(rawMonthlyPayment);

    // 2. 実際に払う返済総額（169,106 × 6 = 1,014,636円）
    const totalPaid = monthlyPayment * totalMonths;

    // 3. 総額から元金を引いた利息総額（14,636円）
    const totalInterest = totalPaid - amount;

    resultBox.innerHTML = `
      <strong>毎月の返済額 (元利均等):</strong> <b style="font-size: 16px; color: #2563eb;">${monthlyPayment.toLocaleString()} 円</b><br>
      <div style="margin-top: 6px; padding-top: 6px; border-top: 1px dashed #cbd5e1;">
        <strong>返済総額 (${totalMonths}ヶ月):</strong> ${totalPaid.toLocaleString()} 円<br>
        <strong>利息総額:</strong> <b style="color: #dc2626;">${totalInterest.toLocaleString()} 円</b>
      </div>
    `;

  } else {
    // 【元金均等返済】
    const principalPerMonth = amount / totalMonths;
    const firstMonthInterest = amount * calcMonthlyRate;
    const firstMonthTotal = principalPerMonth + firstMonthInterest;
    
    let totalInterest = 0;
    for (let i = 0; i < totalMonths; i++) {
      totalInterest += (amount - (principalPerMonth * i)) * calcMonthlyRate;
    }
    const totalPaid = amount + totalInterest;

    resultBox.innerHTML = `
      <strong>初回の返済額 (元金均等):</strong> <b style="font-size: 16px; color: #2563eb;">約 ${Math.round(firstMonthTotal).toLocaleString()} 円</b> <small style="color:#64748b;">(毎月減少)</small><br>
      <div style="margin-top: 6px; padding-top: 6px; border-top: 1px dashed #cbd5e1;">
        <strong>返済総額 (${totalMonths}ヶ月):</strong> ${Math.round(totalPaid).toLocaleString()} 円<br>
        <strong>利息総額:</strong> <b style="color: #dc2626;">${Math.round(totalInterest).toLocaleString()} 円</b>
      </div>
    `;
  }
}

// 3. 年間支払額の計算
function calcAnnualPayment() {
  const monthlyPayEl = document.getElementById('annual-monthly-pay');
  const bonusPayEl = document.getElementById('annual-bonus-pay');
  const resultBox = document.getElementById('annual-payment-result');

  if (!monthlyPayEl || !resultBox) return;

  const monthlyPay = parseFloat(monthlyPayEl.value) || 0;
  const bonusPay = bonusPayEl ? (parseFloat(bonusPayEl.value) || 0) : 0;

  if (monthlyPay <= 0 && bonusPay <= 0) {
    resultBox.innerHTML = '毎月の支払額を入力してください。';
    return;
  }

  const annualTotal = bonusPay > 0 
    ? (monthlyPay * 10) + (bonusPay * 2)
    : (monthlyPay * 12);

  resultBox.innerHTML = `
    <strong>年間支払額:</strong> <b>${annualTotal.toLocaleString()}</b> 円<br>
    <small>（通常月: ${(monthlyPay * (bonusPay > 0 ? 10 : 12)).toLocaleString()}円 ＋ ボーナス月計: ${(bonusPay * 2).toLocaleString()}円）</small>
  `;
}

// 4. 残債推移・期間から「期間内の元金/利息」と「平均金利」を計算
function calcReverseRate() {
  const prevBalanceEl = document.getElementById('prev-balance');
  const currBalanceEl = document.getElementById('curr-balance');
  const yearsEl = document.getElementById('calc-years');
  const monthlyPayEl = document.getElementById('annual-monthly-pay');
  const bonusPayEl = document.getElementById('annual-bonus-pay');
  const resultBox = document.getElementById('reverse-rate-result');

  if (!prevBalanceEl || !currBalanceEl || !resultBox) return;

  const prevBalance = parseFloat(prevBalanceEl.value);
  const currBalance = parseFloat(currBalanceEl.value);
  const years = yearsEl ? (parseFloat(yearsEl.value) || 1) : 1;
  const monthlyPay = monthlyPayEl ? (parseFloat(monthlyPayEl.value) || 0) : 0;
  const bonusPay = bonusPayEl ? (parseFloat(bonusPayEl.value) || 0) : 0;

  const annualTotal = bonusPay > 0 
    ? (monthlyPay * 10) + (bonusPay * 2)
    : (monthlyPay * 12);

  const periodTotal = annualTotal * years;

  if (isNaN(prevBalance) || isNaN(currBalance) || annualTotal <= 0 || years <= 0) {
    resultBox.innerHTML = '残債・期間・支払額を正しく入力してください。';
    return;
  }

  if (currBalance >= prevBalance) {
    resultBox.innerHTML = '返済後の残債は返済前の残債より少ない金額を入力してください。';
    return;
  }

  const principalPaid = prevBalance - currBalance;
  const interestPaid = periodTotal - principalPaid;

  if (interestPaid < 0) {
    resultBox.innerHTML = '総支払額より元金の減少額が大きくなっています。入力値をご確認ください。';
    return;
  }

  let averageRate = 0;
  if (years === 1) {
    averageRate = (interestPaid / prevBalance) * 100;
  } else {
    const avgBalance = (prevBalance + currBalance) / 2;
    const annualInterest = interestPaid / years;
    averageRate = (annualInterest / avgBalance) * 100;
  }

  const labelPeriod = years === 1 ? '年間' : `${years}年間`;
  const labelTotalPay = years === 1 ? '年間総支払額' : `${years}年間の総支払額`;
  const labelRate = years === 1 ? '年間実質金利' : 'その間の平均金利';

  resultBox.innerHTML = `
    <strong>${labelTotalPay}:</strong> ${periodTotal.toLocaleString()} 円<br>
    <div style="margin-top: 6px; padding-top: 6px; border-top: 1px dashed #cbd5e1;">
      <strong>${labelPeriod}の元金充当額:</strong> ${principalPaid.toLocaleString()} 円<br>
      <strong>${labelPeriod}の利息額:</strong> <b style="color: #dc2626;">${interestPaid.toLocaleString()} 円</b><br>
      <strong>${labelRate}:</strong> <b style="font-size: 16px; color: #2563eb;">約 ${averageRate.toFixed(3)} %</b>
    </div>
  `;
}

// --- 入力欄に対するイベント設定 ---
document.addEventListener('DOMContentLoaded', function() {
  function setupInputEvents(inputs, calcFunction) {
    inputs.forEach(input => {
      if (!input) return;
      input.addEventListener('focus', function() { this.select(); });
      input.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          calcFunction();
        }
      });
    });
  }

  // 1. 割合計算
  setupInputEvents([
    document.getElementById('pct-num'),
    document.getElementById('pct-rate')
  ], calcPercent);

  // 2. ローン計算（単利/複利・元金/元利の変更も即座に反映）
  setupInputEvents([
    document.getElementById('loan-amount'),
    document.getElementById('loan-rate'),
    document.getElementById('loan-months'),
    document.getElementById('loan-rate-type'),
    document.getElementById('loan-type')
  ], calcLoan);

  // 3. 年間支払額計算
  setupInputEvents([
    document.getElementById('annual-monthly-pay'),
    document.getElementById('annual-bonus-pay')
  ], calcAnnualPayment);

  // 4. 金利計算
  setupInputEvents([
    document.getElementById('prev-balance'),
    document.getElementById('curr-balance'),
    document.getElementById('calc-years')
  ], function() {
    calcAnnualPayment();
    calcReverseRate();
  });
});