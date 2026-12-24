/**
 * translate.js（改善版）
 * インタラクティブ・リーダー用 翻訳機能モジュール（日本語翻訳 ⇔ 英語変換）
 */

(function () {
  window.toggleTranslatePanel = function (e) {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    const importCard = document.getElementById('importCard');
    if (importCard && importCard.classList.contains('collapsed')) {
      importCard.classList.remove('collapsed');
    }

    const btn = document.getElementById('btnTranslateToggle');
    const translateContainer = document.getElementById('translateModeContainer');
    const isTranslateOpen =
      (typeof AppState !== 'undefined' && AppState.currentSidePanelMode === 'translate') ||
      (btn && btn.textContent.trim() === '翻訳終了') ||
      (translateContainer && translateContainer.style.display !== 'none' && translateContainer.style.display !== '');

    if (isTranslateOpen) {
      switchSidePanelMode('dict', true);
    } else {
      switchSidePanelMode('translate', true);
      syncRawTextToTranslateInput();
    }
  };

  window.syncRawTextToTranslateInput = function () {
    const rawTextEl = document.getElementById('rawText');
    const transInputEl = document.getElementById('translateInputText');
    if (rawTextEl && transInputEl) {
      transInputEl.value = rawTextEl.value.trim();
    }
  };

  // 単一チャンクを翻訳（まずMyMemory、ダメならGoogle翻訳の無料エンドポイントにフォールバック）
  async function translateChunk(text, sourceLang, targetLang) {
    const clean = text.trim();
    if (!clean) return '';

    // 1. Google翻訳の簡易エンドポイント（精度が高く、そのまま返りにくい）
    try {
      const gUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(clean)}`;
      const gRes = await fetch(gUrl);
      if (gRes.ok) {
        const gData = await gRes.json();
        if (gData && Array.isArray(gData[0])) {
          const joined = gData[0].map(item => item[0]).join('');
          if (joined && joined.trim() !== '') {
            return joined;
          }
        }
      }
    } catch (e) {
      // 失敗したら次のMyMemoryへ
    }

    // 2. フォールバック：MyMemory API
    try {
      const sl = sourceLang === 'en' ? 'en-US' : 'ja-JP';
      const tl = targetLang === 'ja' ? 'ja-JP' : 'en-US';
      const mUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(clean)}&langpair=${sl}|${tl}`;
      const mRes = await fetch(mUrl);
      if (mRes.ok) {
        const mData = await mRes.json();
        const translated = mData?.responseData?.translatedText;
        if (translated && translated.trim() !== '' && translated.trim() !== clean) {
          return translated;
        }
      }
    } catch (e) {
      // 両方失敗
    }

    return clean;
  }

  // 長文を改行・句点・ピリオドで安全に分割して翻訳
  async function executeTranslation(text, sourceLang, targetLang) {
    const trimmed = text.trim();
    if (!trimmed) {
      if (typeof showNotification === 'function') {
        showNotification('翻訳するテキストがありません。', 'error');
      }
      return '';
    }

    const lines = trimmed.split('\n');
    const translatedLines = [];

    for (let i = 0; i < lines.length; i++) {
      const rawLine = lines[i].trim();
      if (!rawLine) {
        translatedLines.push('');
        continue;
      }

      // リーダー用の記号（/ [ ] < > * など）を一時的に除外
      const cleanLine = rawLine.replace(/[\/\[\]<>*]/g, '').replace(/\s+/g, ' ').trim();
      if (!cleanLine) {
        translatedLines.push('');
        continue;
      }

      // 長すぎる行（300文字超）は文末記号で分割して順次翻訳
      if (cleanLine.length > 300) {
        const sentences = cleanLine.match(/[^.!?。！？]+[.!?。！？]*/g) || [cleanLine];
        const parts = [];
        for (const s of sentences) {
          if (s.trim()) {
            parts.push(await translateChunk(s.trim(), sourceLang, targetLang));
          }
        }
        translatedLines.push(parts.join(' '));
      } else {
        translatedLines.push(await translateChunk(cleanLine, sourceLang, targetLang));
      }
    }

    return translatedLines.join('\n');
  }

  // 日本語へ翻訳（英 → 日）
  window.translateEnToJa = async function () {
    const inputEl = document.getElementById('translateInputText');
    const outputEl = document.getElementById('translateOutputText');
    const statusEl = document.getElementById('translateStatus');

    if (!inputEl || !outputEl) return;
    if (!inputEl.value.trim()) syncRawTextToTranslateInput();

    const text = inputEl.value.trim();
    if (!text) {
      showNotification('英文データが空です。', 'error');
      return;
    }

    try {
      setTranslateLoading(true, statusEl, '日本語へ翻訳中...');
      const result = await executeTranslation(text, 'en', 'ja');
      outputEl.value = result;

      // 元の文と全く同じだった場合の警告表示
      if (result.replace(/\s+/g, '') === text.replace(/[\/\[\]<>*\s]+/g, '')) {
        setTranslateLoading(false, statusEl, '⚠️ 翻訳できませんでした（通信制限やオフラインの可能性があります）');
      } else {
        setTranslateLoading(false, statusEl, '✅ 日本語への翻訳が完了しました');
        if (typeof showNotification === 'function') {
          showNotification('日本語への翻訳が完了しました。', 'success');
        }
      }
    } catch (err) {
      setTranslateLoading(false, statusEl, '❌ 翻訳に失敗しました');
      if (typeof showNotification === 'function') {
        showNotification('翻訳エラー: ' + err.message, 'error');
      }
    }
  };

  // 英語へ変換（日 → 英）
  window.translateJaToEn = async function () {
    const inputEl = document.getElementById('translateInputText');
    const outputEl = document.getElementById('translateOutputText');
    const statusEl = document.getElementById('translateStatus');

    if (!inputEl || !outputEl) return;
    if (!inputEl.value.trim()) syncRawTextToTranslateInput();

    const text = inputEl.value.trim();
    if (!text) {
      showNotification('変換するテキストが空です。', 'error');
      return;
    }

    try {
      setTranslateLoading(true, statusEl, '英語へ変換中...');
      const result = await executeTranslation(text, 'ja', 'en');
      outputEl.value = result;
      setTranslateLoading(false, statusEl, '✅ 英語への変換が完了しました');
      if (typeof showNotification === 'function') {
        showNotification('英語への変換が完了しました。', 'success');
      }
    } catch (err) {
      setTranslateLoading(false, statusEl, '❌ 変換に失敗しました');
      if (typeof showNotification === 'function') {
        showNotification('翻訳エラー: ' + err.message, 'error');
      }
    }
  };

  // 翻訳結果を「1. 英文データ」に反映して読解エリアへ
  window.applyTranslationToRawText = function () {
    const outputEl = document.getElementById('translateOutputText');
    const rawTextEl = document.getElementById('rawText');
    if (!outputEl || !rawTextEl) return;

    const translated = outputEl.value.trim();
    if (!translated) {
      showNotification('反映する翻訳結果がありません。', 'info');
      return;
    }

    if (typeof backupRawText === 'function') backupRawText();
    rawTextEl.value = translated;
    if (typeof processText === 'function') {
      processText(true, true);
    }
    if (typeof showNotification === 'function') {
      showNotification('翻訳結果を「1. 英文データ」に反映しました。', 'success');
    }
  };

  function setTranslateLoading(isLoading, statusEl, message) {
    const btnEnToJa = document.getElementById('btnTranslateEnToJa');
    const btnJaToEn = document.getElementById('btnTranslateJaToEn');
    if (btnEnToJa) btnEnToJa.disabled = isLoading;
    if (btnJaToEn) btnJaToEn.disabled = isLoading;
    if (statusEl) statusEl.textContent = message;
  }

  const originalInit = function () {
    if (typeof window.switchSidePanelMode !== 'function') return;
    const origSwitch = window.switchSidePanelMode;

    window.switchSidePanelMode = function (mode, allowCloseSettings = false) {
      if (mode === 'translate') {
        if (window.AppState && AppState.currentSidePanelMode === 'settings' && !allowCloseSettings) return;
        AppState.currentSidePanelMode = 'translate';

        const titleEl = document.getElementById('sidePanelTitle');
        const dictContainer = document.getElementById('dictModeContainer');
        const editorContainer = document.getElementById('editorModeContainer');
        const settingsContainer = document.getElementById('settingsModeContainer');
        const outputContainer = document.getElementById('outputModeContainer');
        const confirmContainer = document.getElementById('confirmModeContainer');
        const translateContainer = document.getElementById('translateModeContainer');

        const editHeaderBtn = document.getElementById('btnToggleEditHeader');
        const settingsToggleBtn = document.getElementById('btnSettingsToggle');
        const outputToggleBtn = document.getElementById('btnOutputToggle');
        const confirmToggleBtn = document.getElementById('btnConfirmToggle');
        const translateToggleBtn = document.getElementById('btnTranslateToggle');

        if (dictContainer) dictContainer.style.display = 'none';
        if (editorContainer) editorContainer.style.display = 'none';
        if (settingsContainer) settingsContainer.style.display = 'none';
        if (outputContainer) outputContainer.style.display = 'none';
        if (confirmContainer) confirmContainer.style.display = 'none';
        if (translateContainer) translateContainer.style.display = 'flex';

        if (editHeaderBtn) { editHeaderBtn.textContent = '7. 編集ツール'; editHeaderBtn.classList.remove('active'); }
        if (settingsToggleBtn) { settingsToggleBtn.textContent = '6. 設定'; settingsToggleBtn.classList.remove('active'); }
        if (outputToggleBtn) { outputToggleBtn.textContent = '8. 保存'; outputToggleBtn.classList.remove('active'); }
        if (confirmToggleBtn) { confirmToggleBtn.textContent = '9. 確認'; confirmToggleBtn.classList.remove('active'); }

        if (titleEl) titleEl.textContent = '🌐 5. 翻訳';
        if (translateToggleBtn) {
          translateToggleBtn.textContent = '翻訳終了';
          translateToggleBtn.classList.add('active');
        }
      } else {
        const translateContainer = document.getElementById('translateModeContainer');
        const translateToggleBtn = document.getElementById('btnTranslateToggle');
        if (translateContainer) translateContainer.style.display = 'none';
        if (translateToggleBtn) {
          translateToggleBtn.textContent = '5. 翻訳';
          translateToggleBtn.classList.remove('active');
        }
        origSwitch(mode, allowCloseSettings);
      }
    };
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', originalInit);
  } else {
    originalInit();
  }
})();