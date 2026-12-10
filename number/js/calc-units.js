// ==========================================
// --- 7 ~ 10. 単位換算設定データ ---
// ==========================================

// 換算レート（基準：lengthは[m]、weightは[g]、sizeは[㎡]、capacityは[L]）
const unitRates = {
  length: {
    // メートル法
    km: 1000,
    m: 1,
    cm: 0.01,
    mm: 0.001,
    um: 0.000001,
    nm: 0.000000001,
    // ヤード・ポンド法
    mile: 1609.344,
    yd: 0.9144,
    ft: 0.3048,
    inch: 0.0254,
    // 尺貫法
    ri: (10 / 33) * 12960,
    cho: (10 / 33) * 360,
    ken: (10 / 33) * 6,
    shaku: 10 / 33,
    sun: (10 / 33) / 10
  },
  weight: {
    // 国際単位系（SI） / メートル法
    mg: 0.001,
    g: 1,
    kg: 1000,
    t: 1000000,
    // ヤード・ポンド法
    gr: 0.06479891,    // 1グレーン
    oz: 28.349523125,  // 1オンス
    lb: 453.59237,     // 1ポンド
    st: 6350.29318,    // 1ストーン (14ポンド)
    // 尺貫法
    momme: 3.75,       // 1匁
    kin: 600,          // 1斤
    kan: 3750,         // 1貫 (1000匁)
    // その他の単位
    ct: 0.2            // 1カラット
  },
  size: {
    // メートル法・公制単位
    mm2: 0.000001,
    cm2: 0.0001,
    m2: 1,
    a: 100,
    ha: 10000,
    km2: 1000000,
    // 尺貫法・日本独自
    jo: 1.62,            // 1畳(中京間) = 1.62㎡
    tsubo: 400 / 121,    // 1坪 ≒ 3.305785㎡
    se: 4000 / 121,      // 1畝 = 30坪
    tan: 40000 / 121,    // 1反 = 300坪
    cho_size: 400000 / 121, // 1町 = 3000坪
    // ヤード・ポンド法
    sqin: 0.00064516,
    sqft: 0.09290304,
    sqyd: 0.83612736,
    acre: 4046.8564224
  },
  capacity: {
    // メートル法（容積・液体）
    ml: 0.001,
    cm3: 0.001,      // 立方センチメートル (1cm³ = 1mL = 0.001L)
    dl: 0.1,
    l: 1,
    kl: 1000,
    m3: 1000,
    // ヤード・ポンド法（米）
    floz: 0.0295735,
    pnt: 0.473176,
    qt: 0.946353,
    gal: 3.78541,
    // 尺貫法
    go: 0.18039,
    sho: 1.8039,
    to: 18.039,
    koku: 180.39
  }
};

// 単位のグループ分け・ラベル設定
const unitGroups = {
  length: [
    {
      groupName: 'メートル法（SI単位系）',
      units: {
        km: { name: 'キロメートル', symbol: 'km' },
        m: { name: 'メートル', symbol: 'm' },
        cm: { name: 'センチメートル', symbol: 'cm' },
        mm: { name: 'ミリメートル', symbol: 'mm' },
        um: { name: 'マイクロメートル', symbol: 'μm' },
        nm: { name: 'ナノメートル', symbol: 'nm' }
      }
    },
    {
      groupName: 'ヤード・ポンド法',
      units: {
        mile: { name: 'マイル', symbol: 'mile' },
        yd: { name: 'ヤード', symbol: 'yd' },
        ft: { name: 'フィート', symbol: 'ft' },
        inch: { name: 'インチ', symbol: 'in' }
      }
    },
    {
      groupName: '尺貫法',
      units: {
        ri: { name: '里', symbol: 'り' },
        cho: { name: '町', symbol: 'ちょう' },
        ken: { name: '間', symbol: 'けん' },
        shaku: { name: '尺', symbol: 'しゃく' },
        sun: { name: '寸', symbol: 'すん' }
      }
    }
  ],
  weight: [
    {
      groupName: '国際単位系（SI） / メートル法',
      units: {
        mg: { name: 'ミリグラム', symbol: 'mg' },
        g: { name: 'グラム', symbol: 'g' },
        kg: { name: 'キログラム', symbol: 'kg' },
        t: { name: 'トン', symbol: 't' }
      }
    },
    {
      groupName: 'ヤード・ポンド法',
      units: {
        gr: { name: 'グレーン', symbol: 'gr' },
        oz: { name: 'オンス', symbol: 'oz' },
        lb: { name: 'ポンド', symbol: 'lb' },
        st: { name: 'ストーン', symbol: 'st' }
      }
    },
    {
      groupName: '尺貫法',
      units: {
        momme: { name: '匁', symbol: 'もんめ' },
        kin: { name: '斤', symbol: 'きん' },
        kan: { name: '貫', symbol: 'かん' }
      }
    },
    {
      groupName: 'その他の単位',
      units: {
        ct: { name: 'カラット', symbol: 'ct' }
      }
    }
  ],
  size: [
    {
      groupName: 'メートル法・公制単位',
      units: {
        cm2: { name: '平方センチメートル', symbol: '㎠' },
        m2: { name: '平方メートル（平米）', symbol: '㎡' },
        a: { name: 'アール', symbol: 'a' },
        ha: { name: 'ヘクタール', symbol: 'ha' },
        km2: { name: '平方キロメートル', symbol: '㎢' }
      }
    },
    {
      groupName: 'ヤード・ポンド法',
      units: {
        sqin: { name: '平方インチ', symbol: 'sq in' },
        sqft: { name: '平方フィート', symbol: 'sq ft' },
        sqyd: { name: '平方ヤード', symbol: 'sq yd' },
        acre: { name: 'エーカー', symbol: 'acre' }
      }
    },
    {
      groupName: '日本独自・尺貫法',
      units: {
        jo: { name: '畳（中京間）', symbol: '畳' },
        tsubo: { name: '坪', symbol: 'つぼ' },
        se: { name: '畝', symbol: 'せ' },
        tan: { name: '反', symbol: 'たん' },
        cho_size: { name: '町', symbol: 'ちょう' }
      }
    }
  ],
  capacity: [
    {
      groupName: 'メートル法（容積・液体）',
      units: {
        ml: { name: 'ミリリットル (cc)', symbol: 'mL' },
        dl: { name: 'デシリットル', symbol: 'dL' },
        l: { name: 'リットル', symbol: 'L' },
        kl: { name: 'キロリットル', symbol: 'kL' },
        cm3: { name: '立方センチメートル', symbol: 'cm³' },
        m3: { name: '立方メートル', symbol: 'm³' }
      }
    },
    {
      groupName: 'ヤード・ポンド法（米国）',
      units: {
        floz: { name: '液量オンス', symbol: 'fl oz' },
        pnt: { name: 'パイント', symbol: 'pt' },
        qt: { name: 'クォート', symbol: 'qt' },
        gal: { name: 'ガロン', symbol: 'gal' }
      }
    },
    {
      groupName: '尺貫法',
      units: {
        go: { name: '合', symbol: 'ごう' },
        sho: { name: '升', symbol: 'しょう' },
        to: { name: '斗', symbol: 'と' },
        koku: { name: '石', symbol: 'こく' }
      }
    }
  ]
};

// 共通の単位換算計算処理
function convertUnit(type) {
  const valEl = document.getElementById(`${type}-val`);
  const fromEl = document.getElementById(`${type}-from`);
  const resultEl = document.getElementById(`${type}-result`);

  if (!valEl || !fromEl || !resultEl) return;

  const val = parseFloat(valEl.value);

  if (isNaN(val)) {
    resultEl.innerHTML = '<div style="color: #9ca3af;">数値を入力してください</div>';
    return;
  }

  const from = fromEl.value;
  const rates = unitRates[type];
  const groups = unitGroups[type];

  if (!rates || !groups || !rates[from]) return;

  // 基準値に一次換算
  const baseValue = val * rates[from];

  let html = '<div style="display: flex; flex-direction: column; gap: 12px;">';

  // カテゴリごとにループ処理して結果描画
  groups.forEach(group => {
    html += `<div>`;
    html += `<div style="font-weight: bold; font-size: 13px; color: #3b82f6; margin-bottom: 6px; padding-bottom: 2px; border-bottom: 1px solid #e5e7eb;">${group.groupName}</div>`;
    html += `<div style="display: flex; flex-direction: column; gap: 6px;">`;

    for (const [unitKey, labelInfo] of Object.entries(group.units)) {
      const convertedVal = baseValue / rates[unitKey];

      // 指数表記(1e-7など)を読みやすい表記へ整形し、有効数字8桁で丸める
      let formattedVal = Number(convertedVal.toPrecision(8)).toString();

      const isSelected = (unitKey === from);
      const bgStyle = isSelected 
        ? 'background-color: #eff6ff; border-color: #bfdbfe;' 
        : 'background-color: #f8fafc; border-color: #e2e8f0;';

      html += `
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 6px 12px; border: 1px solid; border-radius: 6px; ${bgStyle}">
          <span style="font-size: 13px; color: #475569;">${labelInfo.name} (${labelInfo.symbol})</span>
          <span style="font-weight: bold; color: #1e293b; font-size: 14px;">${formattedVal} <small style="font-size: 11px; color: #64748b;">${labelInfo.symbol}</small></span>
        </div>
      `;
    }

    html += `</div></div>`;
  });

  html += '</div>';
  resultEl.innerHTML = html;
}

// 初期化・イベントリスナー設定
document.addEventListener('DOMContentLoaded', function() {
  const types = ['length', 'weight', 'size', 'capacity'];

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

  types.forEach(type => {
    const valInput = document.getElementById(`${type}-val`);
    const fromSelect = document.getElementById(`${type}-from`);

    if (valInput) {
      let isComposing = false;

      valInput.addEventListener('compositionstart', function() {
        isComposing = true;
      });

      valInput.addEventListener('compositionend', function() {
        isComposing = false;
        convertUnit(type);
      });

      valInput.addEventListener('focus', function() {
        this.select();
      });

      valInput.addEventListener('input', function() {
        if (!isComposing) {
          convertUnit(type);
        }
      });

      valInput.addEventListener('blur', function() {
        convertZenkaku(this);
        convertUnit(type);
      });
    }

    if (fromSelect) {
      fromSelect.addEventListener('change', function() {
        convertUnit(type);
      });
    }

    // 初回読み込み時に計算実行
    convertUnit(type);
  });
});