// ============================================================================
// circuit-pdf.js : PDF出力モーダル制御・キャンバス画像キャプチャ・レポート生成
// ============================================================================

Object.assign(CircuitApp.prototype, {
  initPdfModalEvents() {
    const pdfModal = document.getElementById('pdf-modal');
    const pdfForm = document.getElementById('pdf-form');
    const cancelBtn = document.getElementById('btn-modal-cancel');
    const previewBtn = document.getElementById('btn-modal-preview');       // ★追加
    const closePreviewBtn = document.getElementById('btn-close-preview');  // ★追加
    const previewArea = document.getElementById('pdf-preview-area');       // ★追加
    const chkPowerOn = document.getElementById('chk-power-on');

    if (!pdfModal || !pdfForm) return;

    const closeAllModal = () => {
      pdfModal.classList.add('hidden');
      if (previewArea) previewArea.classList.add('hidden');
    };

    cancelBtn?.addEventListener('click', closeAllModal);

    pdfModal.addEventListener('click', (e) => {
      if (e.target === pdfModal) closeAllModal();
    });

    // ★追加：プレビュー閉じるボタン
    closePreviewBtn?.addEventListener('click', () => {
      previewArea?.classList.add('hidden');
    });

    // ★追加：プレビューボタン押下時（isPreview = true で実行）
    previewBtn?.addEventListener('click', (e) => {
      e.preventDefault();
      this.createPDFDocument(true);
    });

    // ダウンロード保存ボタン押下時（isPreview = false で実行）
    pdfForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.createPDFDocument(false);
    });

    chkPowerOn?.addEventListener('change', (e) => {
      this.powerOn = e.target.checked;
      this.evaluateCircuit();
      this.render();

      if (typeof this.updatePowerButtonUI === 'function') {
        this.updatePowerButtonUI();
      } else {
        const btnPower = document.getElementById('btn-power');
        if (btnPower) {
          btnPower.textContent = this.powerOn ? '⚡ 電源 ON' : '🔌 電源 OFF';
          btnPower.className = `btn ${this.powerOn ? 'btn-power-on' : 'btn-power-off'}`;
        }
      }
    });
  },

  openPdfModal() {
    const modal = document.getElementById('pdf-modal');
    const chkPowerOn = document.getElementById('chk-power-on');
    if (chkPowerOn) chkPowerOn.checked = this.powerOn;
    if (modal) modal.classList.remove('hidden');
  },

  async captureCanvasImageForMode(targetMode, targetPowerState = true) {
    // ※ 元の captureCanvasImageForMode の中身をそのまま配置
    const originalMode = this.mode;
    const originalPowerState = this.powerOn;
    const tempSelComps = new Set(this.selectedComponentIds);
    const tempSelWire = this.selectedWireId;

    this.powerOn = targetPowerState;
    this.evaluateCircuit();

    this.selectedComponentIds.clear();
    this.selectedWireId = null;
    this.mode = targetMode;
    this.render();

    const svgClone = this.svg.cloneNode(true);
    svgClone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

    const innerG = svgClone.querySelector('g');
    if (innerG) innerG.removeAttribute('transform');

    const wires = svgClone.querySelectorAll('.wire, .wire-temp');
    wires.forEach(w => {
      w.setAttribute('fill', 'none');
      const wireId = w.dataset.id || w.id;
      const wireData = this.wires ? this.wires.find(item => item.id === wireId) : null;
      const wireColor = wireData?.color || w.getAttribute('stroke') || '#2563eb';

      if (w.classList.contains('selected-wire')) {
        w.setAttribute('stroke', '#ef4444');
        w.setAttribute('stroke-width', '6');
      } else {
        w.setAttribute('stroke', wireColor);
        w.setAttribute('stroke-width', '4');
      }
      w.setAttribute('stroke-linecap', 'round');
      w.setAttribute('stroke-linejoin', 'round');
    });

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

    if (targetMode === 'breadboard') {
      // ブレッドボード本体（x:100..680, y:50..410）を基準範囲にする
      minX = 100;
      minY = 50;
      maxX = 680;
      maxY = 410;
    }

    // 対象モードに表示されるパーツのみ範囲計算に含める
    const targetComps = (this.components || []).filter(c => {
      if (!c) return false;
      return targetMode === 'breadboard' ? c.isBreadboard === true : !c.isBreadboard;
    });

    targetComps.forEach(c => {
      const p = this.getCompPos ? this.getCompPos(c) : { x: c.x, y: c.y };
      if (p && typeof p.x === 'number' && !isNaN(p.x) && !isNaN(p.y)) {
        minX = Math.min(minX, p.x - 85); maxX = Math.max(maxX, p.x + 85);
        minY = Math.min(minY, p.y - 70); maxY = Math.max(maxY, p.y + 70);
      }
    });

    // 対象モードの配線のみ範囲計算に含める
    const targetWires = (this.wires || []).filter(w => {
      if (!w) return false;
      const isWireBb = w.isBreadboard === true || w.mode === 'breadboard';
      return targetMode === 'breadboard' ? isWireBb : !isWireBb;
    });

    targetWires.forEach(w => {
      const p1 = w.fromCompId && this.getTerminalPos ? this.getTerminalPos(w.fromCompId, w.fromTermId) : w.fromPos;
      const p2 = w.toCompId && this.getTerminalPos ? this.getTerminalPos(w.toCompId, w.toTermId) : w.toPos;
      if (p1 && typeof p1.x === 'number' && !isNaN(p1.x)) {
        minX = Math.min(minX, p1.x); maxX = Math.max(maxX, p1.x);
        minY = Math.min(minY, p1.y); maxY = Math.max(maxY, p1.y);
      }
      if (p2 && typeof p2.x === 'number' && !isNaN(p2.x)) {
        minX = Math.min(minX, p2.x); maxX = Math.max(maxX, p2.x);
        minY = Math.min(minY, p2.y); maxY = Math.max(maxY, p2.y);
      }
    });

    if (!isFinite(minX) || !isFinite(maxX) || !isFinite(minY) || !isFinite(maxY)) {
      minX = 0; minY = 0; maxX = 800; maxY = 500;
    }

    let padLeft = 80, padRight = 80, padTop = 80, padBottom = 80;
    if (targetMode === 'breadboard') { padLeft = 30; padRight = 30; padTop = 30; padBottom = 30; }
    else if (targetMode === 'schematic') { padLeft = 110; padRight = 70; }

    const rawWidth = (maxX - minX) + padLeft + padRight;
    const rawHeight = (maxY - minY) + padTop + padBottom;
    let cropX = minX - padLeft, cropY = minY - padTop;
    let cropWidth = targetMode === 'breadboard' ? rawWidth : Math.max(rawWidth, 400);
    let cropHeight = targetMode === 'breadboard' ? rawHeight : Math.max(rawHeight, 250);

    if (cropWidth > rawWidth) cropX -= (cropWidth - rawWidth) / 2;
    if (cropHeight > rawHeight) cropY -= (cropHeight - rawHeight) / 2;

    svgClone.setAttribute('viewBox', `${cropX} ${cropY} ${cropWidth} ${cropHeight}`);
    svgClone.setAttribute('width', cropWidth);
    svgClone.setAttribute('height', cropHeight);

    const svgString = new XMLSerializer().serializeToString(svgClone);
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const URL = window.URL || window.webkitURL || window;
    const blobURL = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.src = blobURL;
    await new Promise((resolve) => { img.onload = resolve; img.onerror = resolve; });

    const canvas = document.createElement('canvas');
    const scale = 2;
    canvas.width = cropWidth * scale;
    canvas.height = cropHeight * scale;

    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cropWidth, cropHeight);

    if (targetMode !== 'breadboard') {
      ctx.fillStyle = '#e5e7eb';
      const gridSize = 20;
      const startX = Math.floor(cropX / gridSize) * gridSize;
      const startY = Math.floor(cropY / gridSize) * gridSize;
      for (let x = startX; x < cropX + cropWidth; x += gridSize) {
        for (let y = startY; y < cropY + cropHeight; y += gridSize) {
          const drawX = x - cropX, drawY = y - cropY;
          if (drawX >= 0 && drawX <= cropWidth && drawY >= 0 && drawY <= cropHeight) {
            ctx.beginPath(); ctx.arc(drawX, drawY, 1.5, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
    }

    ctx.drawImage(img, 0, 0, cropWidth, cropHeight);
    URL.revokeObjectURL(blobURL);

    this.mode = originalMode;
    this.selectedComponentIds = tempSelComps;
    this.selectedWireId = tempSelWire;
    this.powerOn = originalPowerState;
    this.evaluateCircuit();
    this.render();

    return canvas.toDataURL('image/png');
  },

  async createPDFDocument(isPreview = false) {
    const submitBtn = document.getElementById('btn-modal-download');
    const previewBtn = document.getElementById('btn-modal-preview');

    if (submitBtn) submitBtn.disabled = true;
    if (previewBtn) {
      previewBtn.disabled = true;
      if (isPreview) previewBtn.textContent = 'プレビュー生成中...';
    }
    if (!isPreview && submitBtn) {
      submitBtn.textContent = 'PDF生成中...';
    }

    const originalPowerState = this.powerOn;
    const chkPowerOn = document.getElementById('chk-power-on')?.checked ?? true;

    this.powerOn = chkPowerOn;
    if (typeof this.evaluateCircuit === 'function') this.evaluateCircuit();
    if (typeof this.render === 'function') this.render();

    try {
      const grade = document.getElementById('pdf-grade')?.value || '-';
      const className = document.getElementById('pdf-class-name')?.value || '-';
      const studentNo = document.getElementById('pdf-student-no')?.value || '-';
      const studentName = document.getElementById('pdf-student-name')?.value || '未入力';

      const chkPhysical = document.getElementById('chk-physical')?.checked ?? true;
      const chkBreadboard = document.getElementById('chk-breadboard')?.checked ?? false;
      const chkSchematic = document.getElementById('chk-schematic')?.checked ?? true;

      if (!chkPhysical && !chkBreadboard && !chkSchematic) {
        alert('出力する図を少なくとも1つ選択してください。');
        return;
      }

      const safeFormatResistance = (r) => {
        if (typeof formatResistance === 'function') return formatResistance(r);
        const num = parseFloat(r);
        if (isNaN(num) || num <= 0) return '100 Ω';
        if (num >= 1000000) return `${(num / 1000000).toFixed(1)} MΩ`;
        if (num >= 1000) return `${(num / 1000).toFixed(1)} kΩ`;
        return `${Math.round(num)} Ω`;
      };

      const getPos = (comp) => {
        if (!comp) return { x: 0, y: 0 };
        if (typeof this.getCompPos === 'function') {
          const p = this.getCompPos(comp);
          if (p && typeof p.x === 'number') return p;
        }
        return (comp.positions && comp.positions[this.mode]) || { x: comp.x || 0, y: comp.y || 0 };
      };

      const getColorCodeName = (val) => {
        if (!val || val <= 0) return '抵抗器';
        const colorNames = ['黒', '茶', '赤', '橙', '黄', '緑', '青', '紫', '灰', '白'];
        let log10 = Math.floor(Math.log10(val));
        let mult = log10 - 1;
        let sig = Math.round(val / Math.pow(10, mult));
        if (sig >= 100) { sig = Math.round(sig / 10); mult += 1; }
        let d1 = Math.floor(sig / 10), d2 = sig % 10;
        let c1 = colorNames[d1] || '黒', c2 = colorNames[d2] || '黒';
        let c3 = mult >= 0 && mult < 10 ? colorNames[mult] : (mult === -1 ? '金' : '黒');
        return `抵抗器（${c1}・${c2}・${c3}・金）`;
      };

      const typeOrder = ['battery', 'resistor', 'switch', 'led', 'rgb-led', 'motor', 'cds', 'transistor'];
      const names = {
        battery: '乾電池', resistor: '抵抗器', switch: 'スイッチ', led: 'LED',
        'rgb-led': 'フルカラーLED', motor: 'モーター', cds: '光導電セル', transistor: 'トランジスタ'
      };

      const getComponentName = (comp) => {
        if (comp.type === 'resistor') return getColorCodeName(comp.resistance);
        if (comp.type === 'switch') return comp.switchType === 'toggle' ? 'トグルスイッチ' : 'スイッチ';
        if (comp.type === 'transistor' || comp.type === 'npn' || comp.type === 'pnp') {
          const isPnp = comp.isPnp || comp.transistorType === 'pnp' || comp.type === 'pnp';
          return `トランジスタ（${isPnp ? 'PNP' : 'NPN'}型）`;
        }
        return names[comp.type] || 'パーツ';
      };

      const circuitLabels = (this.components || [])
        .filter(c => c && c.type === 'circuit-label')
        .sort((a, b) => {
          const numA = parseInt((a.text || '').replace(/[^0-9]/g, ''), 10) || 0;
          const numB = parseInt((b.text || '').replace(/[^0-9]/g, ''), 10) || 0;
          return numA !== numB ? numA - numB : getPos(a).y - getPos(b).y;
        });

      const circuitPartsGroup = {};
      if (circuitLabels.length > 0) {
        circuitLabels.forEach(l => { circuitPartsGroup[l.text || '回路'] = {}; });
      } else {
        circuitPartsGroup['全体'] = {};
      }

      const validComps = (this.components || []).filter(c => c && !c.isBreadboard && c.mode !== 'breadboard' && c.type !== 'circuit-label');
      const compMap = new Map(validComps.map(c => [c.id, c]));
      const adj = new Map();
      validComps.forEach(c => adj.set(c.id, []));

      (this.wires || []).forEach(w => {
        if (adj.has(w.fromCompId) && adj.has(w.toCompId)) {
          adj.get(w.fromCompId).push(w.toCompId);
          adj.get(w.toCompId).push(w.fromCompId);
        }
      });

      const visited = new Set();
      const subgraphs = [];
      validComps.forEach(c => {
        if (!visited.has(c.id)) {
          const group = [], queue = [c.id];
          visited.add(c.id);
          while (queue.length > 0) {
            const currId = queue.shift();
            const currComp = compMap.get(currId);
            if (currComp) group.push(currComp);
            (adj.get(currId) || []).forEach(neighborId => {
              if (!visited.has(neighborId)) { visited.add(neighborId); queue.push(neighborId); }
            });
          }
          let sumX = 0, sumY = 0;
          group.forEach(comp => { const p = getPos(comp); sumX += p.x; sumY += p.y; });
          group.avgX = sumX / group.length; group.avgY = sumY / group.length;
          subgraphs.push(group);
        }
      });

      subgraphs.forEach(subgraph => {
        let targetLabelName = '全体';
        if (circuitLabels.length > 0) {
          let minDist = Infinity;
          circuitLabels.forEach(l => {
            const lPos = getPos(l);
            const dist = Math.sqrt(Math.pow(subgraph.avgX - lPos.x, 2) + Math.pow(subgraph.avgY - lPos.y, 2) * 4);
            if (dist < minDist) { minDist = dist; targetLabelName = l.text || '回路'; }
          });
        }
        if (!circuitPartsGroup[targetLabelName]) circuitPartsGroup[targetLabelName] = {};

        subgraph.forEach(c => {
          let name = getComponentName(c), spec = '-', countAdd = 1;
          if (c.type === 'battery') { spec = '1.5V'; countAdd = Math.max(1, Math.round((Number(c.voltage) || 1.5) / 1.5)); }
          else if (c.type === 'resistor') spec = safeFormatResistance(c.resistance);
          else if (c.type === 'switch') spec = c.switchType === 'toggle' ? '3端子 (ON-OFF-ON)' : '2端子';
          else if (c.type === 'led') spec = '2V点灯';
          else if (c.type === 'rgb-led') spec = 'RGB 4端子';
          else if (c.type === 'motor') spec = '1.5V-3.0V DC(直流)';
          else if (c.type === 'cds') {
            const lightVal = c.light !== undefined ? c.light : 50;
            const resVal = typeof this.getCdsResistance === 'function' ? this.getCdsResistance(c) : 1000;
            spec = `光度:${lightVal}% (${safeFormatResistance(resVal)})`;
          } else if (c.type === 'transistor' || c.type === 'npn' || c.type === 'pnp') {
            const isPnp = c.isPnp || c.transistorType === 'pnp' || c.type === 'pnp';
            spec = `${isPnp ? 'PNP' : 'NPN'}型 3端子`;
          }
          const key = `${c.type}_${name}_${spec}`;
          if (!circuitPartsGroup[targetLabelName][key]) circuitPartsGroup[targetLabelName][key] = { type: c.type, name, spec, count: 0 };
          circuitPartsGroup[targetLabelName][key].count += countAdd;
        });
      });

      const sortedGroupNames = Object.keys(circuitPartsGroup).sort((a, b) => {
        const numA = parseInt((a || '').replace(/[^0-9]/g, ''), 10) || 0;
        const numB = parseInt((b || '').replace(/[^0-9]/g, ''), 10) || 0;
        return numA - numB;
      });

      const partsPageHtmlList = [''];
      let currentPageIdx = 0, currentPageRows = 0;

      sortedGroupNames.forEach(groupName => {
        const sortedParts = Object.values(circuitPartsGroup[groupName]).sort((a, b) => {
          const idxA = typeOrder.indexOf(a.type), idxB = typeOrder.indexOf(b.type);
          return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
        });
        const groupRowCount = Math.max(1, sortedParts.length) + 1.5;
        if (currentPageRows > 0 && (currentPageRows + groupRowCount > 28)) {
          currentPageIdx++; currentPageRows = 0; partsPageHtmlList[currentPageIdx] = '';
        }

        let partsRows = sortedParts.map(item => `<tr><td>${item.name}</td><td>${item.spec}</td><td>${item.count} 個</td></tr>`).join('');
        if (!partsRows) partsRows = '<tr><td colspan="3">使用パーツなし</td></tr>';

        const groupTitle = circuitLabels.length > 0 ? `■ 使用パーツ一覧（${groupName}）` : `■ 使用パーツ一覧`;
        partsPageHtmlList[currentPageIdx] += `
          <div style="width: 90%; margin: 6px auto 1px auto; font-size: 11px; font-weight: bold;">${groupTitle}</div>
          <table class="pdf-parts-table" style="margin-bottom: 4px;">
            <thead><tr><th>パーツ名</th><th>規格・仕様</th><th>数量</th></tr></thead>
            <tbody>${partsRows}</tbody>
          </table>`;
        currentPageRows += groupRowCount;
      });

      const statusBarEl = document.querySelector('.status-bar');
      const statusText = statusBarEl ? statusBarEl.innerText.replace(/\s+/g, ' ').trim() : '回路状態: 正常';

      const images = {};
      if (chkPhysical) images.physical = await this.captureCanvasImageForMode('physical', chkPowerOn);
      if (chkBreadboard) images.breadboard = await this.captureCanvasImageForMode('breadboard', chkPowerOn);
      if (chkSchematic) images.schematic = await this.captureCanvasImageForMode('schematic', chkPowerOn);

      const container = document.getElementById('pdf-render-container');
      if (!container) throw new Error('PDF描画用コンテナ(#pdf-render-container)が見つかりません。');

      let fullHtml = '';
      const hasStandardDiagrams = chkPhysical || chkSchematic;
      const totalPartsPages = partsPageHtmlList.length;

      // 実体配線図・回路図のいずれかが選択されている場合のみ、通常パーツ一覧ページを出力
      if (hasStandardDiagrams) {
        partsPageHtmlList.forEach((htmlContent, pIdx) => {
          const pageNum = pIdx + 1;
          fullHtml += `
            <div id="pdf-page-parts-${pageNum}" style="min-height: 900px; padding: 15px 0;">
              <div class="pdf-page-title">電子回路実験レポート${totalPartsPages > 1 ? ` (${pageNum}/${totalPartsPages})` : ''}</div>
              ${pIdx === 0 ? `<table class="pdf-info-table"><tr><td><strong>学年:</strong> ${grade}年</td><td><strong>クラス:</strong> ${className}組</td><td><strong>出席番号:</strong> ${studentNo}番</td><td><strong>氏名:</strong> ${studentName}</td></tr></table>` : ''}
              ${htmlContent}
            </div>`;
        });
      }

      const boxStyle = "width: 100%; height: 385px; overflow: hidden; border: 1px solid #cbd5e1; border-radius: 4px; background: #fff; display: flex; justify-content: center; align-items: center; padding: 8px; box-sizing: border-box;";
      const boxStyleSingle = "width: 100%; height: 720px; overflow: hidden; border: 1px solid #cbd5e1; border-radius: 4px; background: #fff; display: flex; justify-content: center; align-items: center; padding: 8px; box-sizing: border-box;";
      const imgStyle = "max-width: 100%; max-height: 100%; width: auto; height: auto; object-fit: contain; object-position: center; transform: scale(1.1);";

      let diagramHtml = '';
      if (chkPhysical && chkSchematic) {
        diagramHtml = `
          <div style="display: flex; flex-direction: column; gap: 10px; width: 96%; margin: 8px auto;">
            <div class="pdf-img-block" style="width: 100%;"><div class="pdf-img-title" style="font-size: 12px; font-weight: bold; margin-bottom: 2px;">■ 実体配線図</div><div style="${boxStyle}"><img src="${images.physical}" style="${imgStyle}" /></div></div>
            <div class="pdf-img-block" style="width: 100%;"><div class="pdf-img-title" style="font-size: 12px; font-weight: bold; margin-bottom: 2px;">■ 回路図</div><div style="${boxStyle}"><img src="${images.schematic}" style="${imgStyle}" /></div></div>
          </div>`;
      } else if (chkPhysical) {
        diagramHtml = `<div style="width: 96%; margin: 10px auto;"><div class="pdf-img-block" style="width: 100%;"><div class="pdf-img-title" style="font-size: 12px; font-weight: bold; margin-bottom: 4px;">■ 実体配線図</div><div style="${boxStyleSingle}"><img src="${images.physical}" style="${imgStyle}" /></div></div></div>`;
      } else if (chkSchematic) {
        diagramHtml = `<div style="width: 96%; margin: 10px auto;"><div class="pdf-img-block" style="width: 100%;"><div class="pdf-img-title" style="font-size: 12px; font-weight: bold; margin-bottom: 4px;">■ 回路図</div><div style="${boxStyleSingle}"><img src="${images.schematic}" style="${imgStyle}" /></div></div></div>`;
      }

      if (chkPhysical || chkSchematic) {
        fullHtml += `
          <div id="pdf-page-diagrams" style="min-height: 900px; padding: 20px 0;">
            <div class="pdf-page-title">電子回路実験レポート (回路図・配線図)</div>
            <div style="width: 92%; margin: 8px auto 10px auto; padding: 6px 12px; background-color: #f8fafc; border: 1px solid #cbd5e1; border-radius: 4px; font-size: 11px; color: #334155;"><strong>■ 回路動作ステータス:</strong> ${statusText}</div>
            ${diagramHtml}
          </div>`;
      }

      if (chkBreadboard) {
        const bbComps = (this.components || []).filter(c => c && (c.isBreadboard === true || c.mode === 'breadboard') && c.type !== 'circuit-label');
        const bbPartsGroup = {};
        bbComps.forEach(c => {
          let name = getComponentName(c), spec = '-', countAdd = 1;
          if (c.type === 'battery') { spec = '1.5V'; countAdd = Math.max(1, Math.round((Number(c.voltage) || 1.5) / 1.5)); }
          else if (c.type === 'resistor') spec = safeFormatResistance(c.resistance);
          else if (c.type === 'switch') spec = c.switchType === 'toggle' ? '3端子 (ON-OFF-ON)' : '2端子';
          else if (c.type === 'led') spec = '2V点灯';
          else if (c.type === 'rgb-led') spec = 'RGB 4端子';
          else if (c.type === 'motor') spec = '1.5V-3.0V DC(直流)';
          else if (c.type === 'cds') {
            const lightVal = c.light !== undefined ? c.light : 50;
            const resVal = typeof this.getCdsResistance === 'function' ? this.getCdsResistance(c) : 1000;
            spec = `光度:${lightVal}% (${safeFormatResistance(resVal)})`;
          } else if (c.type === 'transistor' || c.type === 'npn' || c.type === 'pnp') {
            const isPnp = c.isPnp || c.transistorType === 'pnp' || c.type === 'pnp';
            spec = `${isPnp ? 'PNP' : 'NPN'}型 3端子`;
          }
          const key = `${c.type}_${name}_${spec}`;
          if (!bbPartsGroup[key]) bbPartsGroup[key] = { type: c.type, name, spec, count: 0 };
          bbPartsGroup[key].count += countAdd;
        });

        const sortedBbParts = Object.values(bbPartsGroup).sort((a, b) => {
          const idxA = typeOrder.indexOf(a.type), idxB = typeOrder.indexOf(b.type);
          return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
        });
        const bbPartsRows = sortedBbParts.length > 0
          ? sortedBbParts.map(item => `<tr><td>${item.name}</td><td>${item.spec}</td><td>${item.count} 個</td></tr>`).join('')
          : '<tr><td colspan="3">使用パーツなし</td></tr>';

        const origMode = this.mode;
        this.mode = 'breadboard';
        const bbEval = typeof this.evaluateCircuit === 'function' ? this.evaluateCircuit() : {};
        this.mode = origMode;

        let bbStatusText = '回路未接続または動作確認中';
        if (bbEval.statusMessages && bbEval.statusMessages.length > 0) bbStatusText = bbEval.statusMessages.join(' | ');
        else if (bbComps.length === 0) bbStatusText = 'パーツ未配置';
        else if (bbEval.status === 'NO_BATTERY') bbStatusText = '電源（乾電池）が配置されていないか、回路が未接続です。';
        else if (bbEval.status === 'OFF') bbStatusText = '電源はOFFです。';

        // ブレッドボードのみ選択されている場合は、このページ先頭に氏名テーブルを表示する
        const studentInfoHtml = !hasStandardDiagrams
          ? `<table class="pdf-info-table" style="margin-bottom: 8px;"><tr><td><strong>学年:</strong> ${grade}年</td><td><strong>クラス:</strong> ${className}組</td><td><strong>出席番号:</strong> ${studentNo}番</td><td><strong>氏名:</strong> ${studentName}</td></tr></table>`
          : '';

        fullHtml += `
          <div id="pdf-page-bb" style="min-height: 900px; padding: 15px 0; box-sizing: border-box;">
            <div class="pdf-page-title">電子回路実験レポート (ブレッドボード図)</div>
            ${studentInfoHtml}
            <div style="width: 92%; margin: 8px auto 6px auto; padding: 6px 12px; background-color: #f8fafc; border: 1px solid #cbd5e1; border-radius: 4px; font-size: 11px; color: #334155; box-sizing: border-box;"><strong>■ ブレッドボード動作ステータス:</strong> ${bbStatusText}</div>
            <div style="width: 92%; margin: 6px auto 2px auto; font-size: 11px; font-weight: bold;">■ 使用パーツ一覧（ブレッドボード）</div>
            <table class="pdf-parts-table" style="width: 92%; margin: 0 auto 10px auto;"><thead><tr><th>パーツ名</th><th>規格・仕様</th><th>数量</th></tr></thead><tbody>${bbPartsRows}</tbody></table>
            <div style="width: 92%; margin: 8px auto 0 auto; box-sizing: border-box;">
              <div class="pdf-img-title" style="font-size: 12px; font-weight: bold; margin-bottom: 4px; text-align: left;">■ ブレッドボード図</div>
              <div style="width: 100%; height: 480px; border: 1px solid #cbd5e1; border-radius: 6px; background-color: #ffffff; display: flex; justify-content: center; align-items: center; padding: 8px; box-sizing: border-box; overflow: hidden;">
                <img src="${images.breadboard}" class="pdf-img-element-bb" style="max-width: 100%; max-height: 100%; width: auto; height: auto; object-fit: contain; margin: auto; display: block;" />
              </div>
            </div>
          </div>`;
      }

      container.innerHTML = fullHtml;

      const jsPDFLib = window.jspdf?.jsPDF || window.jsPDF;
      if (!jsPDFLib || !window.html2canvas) {
        throw new Error('jsPDF または html2canvas ライブラリが読み込まれていません。');
      }

      const targetPageIds = [];
      if (hasStandardDiagrams) {
        partsPageHtmlList.forEach((_, pIdx) => targetPageIds.push(`pdf-page-parts-${pIdx + 1}`));
        targetPageIds.push('pdf-page-diagrams');
      }
      if (chkBreadboard) targetPageIds.push('pdf-page-bb');

      const pdf = new jsPDFLib('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();

      for (let i = 0; i < targetPageIds.length; i++) {
        const pageEl = document.getElementById(targetPageIds[i]);
        if (!pageEl) continue;
        if (i > 0) pdf.addPage();
        const canvas = await html2canvas(pageEl, { scale: 2, useCORS: true });
        const imgData = canvas.toDataURL('image/png');
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, (canvas.height * pdfWidth) / canvas.width);
      }

      // ★ プレビュー表示とダウンロード保存の分岐
      if (isPreview) {
        const previewArea = document.getElementById('pdf-preview-area');
        const previewFrame = document.getElementById('pdf-preview-frame');

        if (previewArea && previewFrame) {
          const pdfBlob = pdf.output('blob');
          const blobUrl = URL.createObjectURL(pdfBlob);

          if (previewFrame.dataset.prevUrl) {
            URL.revokeObjectURL(previewFrame.dataset.prevUrl);
          }
          previewFrame.dataset.prevUrl = blobUrl;
          previewFrame.src = blobUrl;

          previewArea.classList.remove('hidden');
        }
      } else {
        const toHalf = (val) => (val || '').toString().replace(/[０-９]/g, s => String.fromCharCode(s.charCodeAt(0) - 0xfee0)).replace(/[^0-9]/g, '');
        const gNum = toHalf(grade), cNum = toHalf(className);
        let sNum = toHalf(studentNo);
        if (sNum && sNum.length === 1) sNum = sNum.padStart(2, '0');

        pdf.save((gNum || cNum || sNum) ? `circuit-${gNum}${cNum}${sNum}.pdf` : 'circuit_report.pdf');
        document.getElementById('pdf-modal')?.classList.add('hidden');
        document.getElementById('pdf-preview-area')?.classList.add('hidden');
      }
    } catch (err) {
      console.error('PDF生成処理エラー:', err);
      alert(`PDFの処理中にエラーが発生しました。\n【エラー理由】\n${err.message || err}`);
    } finally {
      this.powerOn = originalPowerState;
      if (typeof this.evaluateCircuit === 'function') this.evaluateCircuit();
      if (typeof this.render === 'function') this.render();

      const previewBtn = document.getElementById('btn-modal-preview');
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'PDFダウンロード保存';
      }
      if (previewBtn) {
        previewBtn.disabled = false;
        previewBtn.textContent = '👁️ プレビュー';
      }
    }
  }
});