// ==========================================
// 1. タグ一覧パネル開閉＆タブ切替＆コード挿入
// ==========================================
function toggleFooter() {
  const footer = document.getElementById('editor-footer');
  const footerIcon = document.getElementById('footer-toggle-icon');
  if (!footer) return;

  const isNowCollapsed = footer.classList.toggle('collapsed');
  const isOpening = !isNowCollapsed;

  if (isOpening && typeof closeSidebar === 'function') {
    closeSidebar();
  }

  if (footerIcon) {
    if (isNowCollapsed) {
      footerIcon.classList.remove('fa-chevron-down');
      footerIcon.classList.add('fa-chevron-up');
    } else {
      footerIcon.classList.remove('fa-chevron-up');
      footerIcon.classList.add('fa-chevron-down');
    }
  }

  if (typeof editor !== 'undefined' && editor && editor.refresh) {
    setTimeout(() => editor.refresh(), 100);
  }
}

function insertTag(snippet) {
  if (isBinaryMediaFile(activeFileName)) {
    showToast("テキストファイル編集時のみ挿入できます");
    return;
  }
  if (typeof editor === 'undefined' || !editor) return;

  const doc = editor.getDoc();
  const cursor = doc.getCursor();
  const selection = doc.getSelection();

  let formattedSnippet = snippet;
  let cursorOffset = -1;

  if (selection) {
    formattedSnippet = snippet.replace('$0', selection);
  } else {
    cursorOffset = snippet.indexOf('$0');
    formattedSnippet = snippet.replace('$0', '');
  }

  doc.replaceSelection(formattedSnippet);

  if (!selection && cursorOffset !== -1) {
    const lines = snippet.substring(0, cursorOffset).split('\n');
    const lineOffset = lines.length - 1;
    const chOffset = lineOffset === 0 ? cursor.ch + lines[0].length : lines[lineOffset].length;

    doc.setCursor({
      line: cursor.line + lineOffset,
      ch: chOffset
    });
  }

  editor.focus();
}

function switchFooterTab(type) {
  const footer = document.getElementById('editor-footer');
  const icon = document.getElementById('footer-toggle-icon');

  const targetBtn = Array.from(document.querySelectorAll('.footer-tab-btn')).find(btn => {
    const onclickAttr = btn.getAttribute('onclick') || '';
    return onclickAttr.includes(`'${type}'`) || onclickAttr.includes(`"${type}"`);
  });

  // すでにアクティブなタブが押された場合は閉じる
  if (footer && !footer.classList.contains('collapsed') && targetBtn && targetBtn.classList.contains('active')) {
    footer.classList.add('collapsed');
    if (icon) {
      icon.classList.remove('fa-chevron-down');
      icon.classList.add('fa-chevron-up');
    }
    return;
  }

  // 閉じている状態なら開く
  if (footer && footer.classList.contains('collapsed')) {
    footer.classList.remove('collapsed');
    if (icon) {
      icon.classList.remove('fa-chevron-up');
      icon.classList.add('fa-chevron-down');
    }
    if (typeof editor !== 'undefined' && editor) editor.refresh();
  }

  const buttons = document.querySelectorAll('.footer-tab-btn');
  const panes = document.querySelectorAll('.footer-pane');

  buttons.forEach(btn => btn.classList.remove('active'));
  panes.forEach(pane => pane.classList.remove('active'));

  const pane = document.getElementById(`footer-pane-${type}`);
  if (pane) pane.classList.add('active');
  if (targetBtn) targetBtn.classList.add('active');
}

// ==========================================
// 2. カラーピッカー (iRO.js)
// ==========================================
let iroPicker = null;
let currentSelectedHex = '#FF0000';
let colorHistory = [];

function updateModalBackground(hex) {
  const modalContent = document.querySelector('.color-modal-content');
  if (!modalContent) return;

  modalContent.style.backgroundColor = hex;
  const rgb = hexToRgb(hex);
  if (!rgb) return;

  const yiq = (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000;
  const targetTextColor = (yiq < 128) ? "#ffffff" : "#333333";

  const titleEl = modalContent.querySelector("h3");
  const historyLabelEl = modalContent.querySelector(".history-label");
  if (titleEl) titleEl.style.color = targetTextColor;
  if (historyLabelEl) historyLabelEl.style.color = targetTextColor;
}

function hexToRgb(hex) {
  let cleanHex = hex.replace('#', '');
  if (cleanHex.length === 3) {
    cleanHex = cleanHex.split('').map(c => c + c).join('');
  }
  const num = parseInt(cleanHex, 16);
  return isNaN(num) ? null : {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: 255 & num
  };
}

document.addEventListener('DOMContentLoaded', function() {
  if (typeof iro === 'undefined') return;
  iroPicker = new iro.ColorPicker("#iro-picker-container", {
    width: 240,
    color: currentSelectedHex,
    borderWidth: 2,
    borderColor: "#fff",
    layout: [
      { component: iro.ui.Wheel, options: {} },
      { component: iro.ui.Slider, options: { sliderType: 'value' } }
    ]
  });

  iroPicker.on('color:change', function(color) {
    const activeEl = document.activeElement;
    const isEditingInput = activeEl && activeEl.tagName === 'INPUT';
    updateColorUI(color.hexString, color.rgb, !isEditingInput);
  });
});

function updateColorUI(hex, rgb, updateInputs = true) {
  currentSelectedHex = hex.toUpperCase();
  updateModalBackground(currentSelectedHex);

  const previewInner = document.getElementById('color-preview-inner');
  const hexDisplay = document.getElementById('current-hex-display');
  if (previewInner) previewInner.style.backgroundColor = currentSelectedHex;
  if (hexDisplay) hexDisplay.textContent = currentSelectedHex;

  if (updateInputs) {
    const modalHex = document.getElementById('modal-hex-input');
    const modalR = document.getElementById('modal-r-input');
    const modalG = document.getElementById('modal-g-input');
    const modalB = document.getElementById('modal-b-input');

    if (modalHex) modalHex.value = currentSelectedHex.replace('#', '');
    if (rgb) {
      if (modalR) modalR.value = rgb.r;
      if (modalG) modalG.value = rgb.g;
      if (modalB) modalB.value = rgb.b;
    }
  }
}

function handleModalGlobalEnter(e) {
  if (e.key === 'Enter' && !e.isComposing) {
    e.preventDefault();
    const activeEl = document.activeElement;
    if (activeEl && activeEl.id === 'modal-hex-input') {
      handleHexInput(activeEl.value);
    } else if (activeEl && ['modal-r-input', 'modal-g-input', 'modal-b-input'].includes(activeEl.id)) {
      handleRgbInputs();
    }
    applyAndCopyColor();
  }
}

function openCircularColorPicker() {
  const modal = document.getElementById('custom-color-modal');
  if (modal) {
    modal.classList.add('active');
    if (iroPicker) {
      iroPicker.resize(240);
      updateColorUI(currentSelectedHex, iroPicker.color.rgb, true);
    }
    window.removeEventListener('keydown', handleModalGlobalEnter);
    window.addEventListener('keydown', handleModalGlobalEnter);
  }
}

function closeCircularColorPicker() {
  const modal = document.getElementById('custom-color-modal');
  if (modal) modal.classList.remove('active');
  window.removeEventListener('keydown', handleModalGlobalEnter);
}

function closeColorPickerOnOverlay(event) {
  if (event.target.id === 'custom-color-modal') closeCircularColorPicker();
}

function handleHexInput(val) {
  val = val.replace(/[^0-9A-Fa-f]/g, '');
  if ((val.length === 3 || val.length === 6) && iroPicker) {
    iroPicker.color.hexString = '#' + val;
    updateColorUI(iroPicker.color.hexString, iroPicker.color.rgb, false);
  }
}

function handleRgbInputs() {
  const rInput = document.getElementById('modal-r-input');
  const gInput = document.getElementById('modal-g-input');
  const bInput = document.getElementById('modal-b-input');

  if (rInput && gInput && bInput && iroPicker) {
    const r = Math.min(255, Math.max(0, parseInt(rInput.value) || 0));
    const g = Math.min(255, Math.max(0, parseInt(gInput.value) || 0));
    const b = Math.min(255, Math.max(0, parseInt(bInput.value) || 0));
    iroPicker.color.rgb = { r, g, b };
    updateColorUI(iroPicker.color.hexString, { r, g, b }, false);
  }
}

function applyAndCopyColor() {
  addToHistory(currentSelectedHex);
  copyCurrentColor();
  closeCircularColorPicker();
}

function addToHistory(hex) {
  colorHistory = colorHistory.filter(c => c !== hex);
  colorHistory.unshift(hex);
  if (colorHistory.length > 6) colorHistory.pop();
  renderHistory();
}

function renderHistory() {
  const container = document.getElementById('color-history-container');
  if (!container) return;

  container.innerHTML = '';
  colorHistory.forEach(hex => {
    const chip = document.createElement('div');
    chip.className = 'history-chip';
    chip.style.backgroundColor = hex;
    chip.title = `${hex} を選択`;
    chip.onclick = function() {
      if (iroPicker) {
        iroPicker.color.hexString = hex;
        updateColorUI(hex, iroPicker.color.rgb, true);
      }
    };
    container.appendChild(chip);
  });
}

async function activateEyeDropper() {
  if ('EyeDropper' in window) {
    try {
      const eyeDropper = new EyeDropper();
      const result = await eyeDropper.open();
      if (iroPicker && result.sRGBHex) {
        iroPicker.color.hexString = result.sRGBHex;
        updateColorUI(result.sRGBHex, iroPicker.color.rgb, true);
      }
    } catch (e) {}
  } else {
    alert('お使いのブラウザはスポイト機能に対応していません。');
  }
}

function copyCurrentColor() {
  navigator.clipboard.writeText(currentSelectedHex).then(() => {
    showToast(`カラーコード ${currentSelectedHex} をコピーしました！`);
  }).catch(err => console.error('コピー失敗:', err));
}

// ==========================================
// 3. トースト通知
// ==========================================
function showToast(message) {
  const existingToast = document.getElementById('toast');
  if (existingToast) {
    existingToast.textContent = message;
    existingToast.classList.add('show');
    setTimeout(() => existingToast.classList.remove('show'), 2000);
    return;
  }

  let toast = document.getElementById('toast-notification');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast-notification';
    toast.style.cssText = `
      position: fixed; bottom: 20px; right: 20px;
      background: #323232; color: #fff; padding: 10px 16px;
      border-radius: 6px; font-size: 0.9rem; z-index: 10000;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3); transition: opacity 0.3s;
    `;
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.style.opacity = '1';
  toast.style.display = 'block';

  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => { toast.style.display = 'none'; }, 300);
  }, 2000);
}