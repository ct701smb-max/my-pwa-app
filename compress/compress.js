'use strict';

// PDF.js ワーカー設定
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// PythonバックエンドURL（デフォルトは同一ホストまたはローカル、localStorageで上書き可能）
const DEFAULT_API_BASE = window.location.protocol.startsWith('http') && window.location.hostname !== ''
  ? `${window.location.protocol}//${window.location.hostname}:8000`
  : 'http://localhost:8000';

// DOM要素の取得
const elements = {
  dropZone: document.getElementById('dropZone'),
  fileInput: document.getElementById('fileInput'),
  folderInput: document.getElementById('folderInput'),
  selectFilesBtn: document.getElementById('selectFilesBtn'),
  selectFolderBtn: document.getElementById('selectFolderBtn'),
  actionArea: document.getElementById('actionArea'),
  tableContainer: document.getElementById('tableContainer'),
  fileListTable: document.getElementById('fileListTable'),
  fileCount: document.getElementById('fileCount'),
  totalSavedBadge: document.getElementById('totalSavedBadge'),
  startBtn: document.getElementById('startBtn'),
  downloadAllBtn: document.getElementById('downloadAllBtn'),
  clearBtn: document.getElementById('clearBtn'),
  progressContainer: document.getElementById('progressContainer'),
  progressBar: document.getElementById('progressBar'),
  statusText: document.getElementById('statusText'),
  qualitySlider: document.getElementById('qualitySlider'),
  qualityValue: document.getElementById('qualityValue'),
  maxDimensionSelect: document.getElementById('maxDimensionSelect'),
  presetButtons: document.querySelectorAll('.preset-btn'),
  // HTML側にあれば自動連携するオプション要素
  useAiCheckbox: document.getElementById('useAiCheckbox'),
  serverUrlInput: document.getElementById('serverUrlInput')
};

// アプリケーション状態
let filesList = [];
let processedResults = [];
let dragCounter = 0;

// 圧縮プリセット定義
const PRESETS = {
  highQuality: { quality: 88, maxDimension: '3840' },
  balanced: { quality: 78, maxDimension: '2560' },
  maxCompress: { quality: 62, maxDimension: '1920' }
};

// ==========================================
// 0. サーバーURL初期化（Android / Chromebook からのLAN・クラウド接続用）
// ==========================================
function getApiEndpoint() {
  const savedUrl = localStorage.getItem('compress_python_server_url');
  const inputVal = elements.serverUrlInput ? elements.serverUrlInput.value.trim() : '';
  const baseUrl = (inputVal || savedUrl || DEFAULT_API_BASE).replace(/\/+$/, '');
  return `${baseUrl}/api/compress`;
}

if (elements.serverUrlInput) {
  elements.serverUrlInput.value = localStorage.getItem('compress_python_server_url') || DEFAULT_API_BASE;
  elements.serverUrlInput.addEventListener('change', (e) => {
    localStorage.setItem('compress_python_server_url', e.target.value.trim());
  });
}

// ==========================================
// 1. 圧縮設定 UI イベント
// ==========================================
elements.qualitySlider.addEventListener('input', (e) => {
  elements.qualityValue.textContent = `${e.target.value}%`;
  clearActivePreset();
});

elements.maxDimensionSelect.addEventListener('change', () => {
  clearActivePreset();
});

elements.presetButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const presetKey = btn.dataset.preset;
    const preset = PRESETS[presetKey];
    if (!preset) return;

    elements.qualitySlider.value = preset.quality;
    elements.qualityValue.textContent = `${preset.quality}%`;
    elements.maxDimensionSelect.value = preset.maxDimension;

    elements.presetButtons.forEach((b) => {
      b.classList.remove('active', 'border-indigo-600', 'bg-indigo-600', 'text-white', 'font-semibold');
      b.classList.add('border-slate-300', 'bg-white', 'text-slate-600');
    });
    btn.classList.add('active', 'border-indigo-600', 'bg-indigo-600', 'text-white', 'font-semibold');
    btn.classList.remove('border-slate-300', 'bg-white', 'text-slate-600');
  });
});

function clearActivePreset() {
  elements.presetButtons.forEach((b) => {
    b.classList.remove('active', 'border-indigo-600', 'bg-indigo-600', 'text-white', 'font-semibold');
    b.classList.add('border-slate-300', 'bg-white', 'text-slate-600');
  });
}

// ==========================================
// 2. ファイル選択 & ドラッグ＆ドロップ制御
// ==========================================

window.addEventListener('dragover', (e) => e.preventDefault());
window.addEventListener('drop', (e) => e.preventDefault());

elements.selectFilesBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  elements.fileInput.click();
});

// Android / Chromebook 互換のフォルダ選択処理
elements.selectFolderBtn.addEventListener('click', async (e) => {
  e.stopPropagation();
  const isAndroid = /Android/i.test(navigator.userAgent);

  // Androidでは showDirectoryPicker が未実装または制限されるため input[webkitdirectory] を優先
  if (!isAndroid && 'showDirectoryPicker' in window) {
    try {
      const dirHandle = await window.showDirectoryPicker();
      const files = [];
      await readDirectoryHandle(dirHandle, files);
      addFilesToList(files);
      return;
    } catch (err) {
      if (err.name === 'AbortError') return;
    }
  }
  elements.folderInput.click();
});

elements.dropZone.addEventListener('click', (e) => {
  if (!e.target.closest('button')) {
    elements.fileInput.click();
  }
});

elements.dropZone.addEventListener('dragenter', (e) => {
  e.preventDefault();
  e.stopPropagation();
  dragCounter++;
  elements.dropZone.classList.add('is-dragover');
});

elements.dropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  e.stopPropagation();
  if (e.dataTransfer) {
    e.dataTransfer.dropEffect = 'copy';
  }
});

elements.dropZone.addEventListener('dragleave', (e) => {
  e.preventDefault();
  e.stopPropagation();
  dragCounter--;
  if (dragCounter <= 0) {
    dragCounter = 0;
    elements.dropZone.classList.remove('is-dragover');
  }
});

elements.dropZone.addEventListener('drop', async (e) => {
  e.preventDefault();
  e.stopPropagation();
  dragCounter = 0;
  elements.dropZone.classList.remove('is-dragover');

  const dt = e.dataTransfer;
  if (!dt) return;

  try {
    if (dt.items && dt.items.length > 0) {
      const files = await getAllFilesFromDataTransfer(dt.items);
      addFilesToList(files);
    } else if (dt.files && dt.files.length > 0) {
      addFilesToList(Array.from(dt.files));
    }
  } catch (err) {
    console.error('ドロップ読み込みエラー:', err);
    if (dt.files && dt.files.length > 0) {
      addFilesToList(Array.from(dt.files));
    }
  }
});

elements.fileInput.addEventListener('change', (e) => {
  addFilesToList(Array.from(e.target.files));
  e.target.value = '';
});

elements.folderInput.addEventListener('change', (e) => {
  addFilesToList(Array.from(e.target.files));
  e.target.value = '';
});

elements.clearBtn.addEventListener('click', resetAll);

async function readDirectoryHandle(dirHandle, fileArray) {
  for await (const entry of dirHandle.values()) {
    if (entry.kind === 'file') {
      const file = await entry.getFile();
      fileArray.push(file);
    } else if (entry.kind === 'directory') {
      await readDirectoryHandle(entry, fileArray);
    }
  }
}

async function getAllFilesFromDataTransfer(items) {
  const entries = [];
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (item.kind === 'file') {
      const entry = item.webkitGetAsEntry ? item.webkitGetAsEntry() : null;
      if (entry) {
        entries.push(entry);
      } else {
        const file = item.getAsFile();
        if (file) entries.push(file);
      }
    }
  }

  const collectedFiles = [];
  for (const entry of entries) {
    if (entry instanceof File) {
      collectedFiles.push(entry);
    } else {
      await traverseFileTree(entry, collectedFiles);
    }
  }
  return collectedFiles;
}

function traverseFileTree(entry, collectedFiles) {
  return new Promise((resolve) => {
    if (entry.isFile) {
      entry.file(
        (file) => {
          collectedFiles.push(file);
          resolve();
        },
        () => resolve()
      );
    } else if (entry.isDirectory) {
      const dirReader = entry.createReader();
      const readAllEntries = () => {
        dirReader.readEntries(
          async (results) => {
            if (!results.length) {
              resolve();
            } else {
              for (const subEntry of results) {
                await traverseFileTree(subEntry, collectedFiles);
              }
              readAllEntries();
            }
          },
          () => resolve()
        );
      };
      readAllEntries();
    } else {
      resolve();
    }
  });
}

// ==========================================
// 3. リスト管理 & UI描画
// ==========================================
function addFilesToList(newFiles) {
  const validFiles = newFiles.filter(
    (f) => f && f.name !== '.DS_Store' && !f.name.startsWith('._') && f.name !== 'Thumbs.db'
  );
  if (validFiles.length === 0) return;

  filesList = [...filesList, ...validFiles];

  elements.startBtn.classList.remove('hidden', 'opacity-50', 'cursor-not-allowed');
  elements.startBtn.disabled = false;
  elements.downloadAllBtn.classList.add('hidden');
  elements.totalSavedBadge.classList.add('hidden');

  updateUI();
}

function updateUI() {
  if (filesList.length > 0) {
    elements.actionArea.classList.remove('hidden');
    elements.tableContainer.classList.remove('hidden');
  }
  elements.fileCount.textContent = filesList.length;

  elements.fileListTable.innerHTML = '';
  filesList.forEach((file, index) => {
    const fileCategory = getFileCategory(file);
    const tr = document.createElement('tr');
    tr.className = 'hover:bg-slate-50/80 transition-colors';
    tr.innerHTML = `
      <td class="py-2.5 px-3 font-medium text-slate-800 truncate max-w-[140px] sm:max-w-xs whitespace-nowrap" title="${escapeHtml(file.name)}">${escapeHtml(file.name)}</td>
      <td class="py-2.5 px-3 text-[11px] sm:text-xs font-semibold whitespace-nowrap">
        <span class="${fileCategory.badgeClass}">${fileCategory.label}</span>
      </td>
      <td class="py-2.5 px-3 text-slate-500 whitespace-nowrap text-xs sm:text-sm">${formatBytes(file.size)}</td>
      <td class="py-2.5 px-3 text-slate-500 whitespace-nowrap text-xs sm:text-sm" id="new-size-${index}">-</td>
      <td class="py-2.5 px-3 font-semibold text-slate-600 whitespace-nowrap text-xs sm:text-sm" id="ratio-${index}">-</td>
      <td class="py-2.5 px-3 text-center whitespace-nowrap" id="action-cell-${index}">
        <span class="inline-block px-2 py-0.5 text-[11px] sm:text-xs rounded-full bg-slate-100 text-slate-600">未処理</span>
      </td>
    `;
    elements.fileListTable.appendChild(tr);
  });
}

function getFileCategory(file) {
  const name = file.name.toLowerCase();
  if (file.type.startsWith('image/') || /\.(jpe?g|png|webp|bmp|heic|heif)$/i.test(name)) {
    return { type: 'image', label: '画像', badgeClass: 'px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200' };
  } else if (file.type.startsWith('video/') || /\.(mp4|mov|avi|mkv|webm|3gp)$/i.test(name)) {
    return { type: 'video', label: '動画', badgeClass: 'px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200' };
  } else if (file.type === 'application/pdf' || name.endsWith('.pdf')) {
    return { type: 'pdf', label: 'PDF', badgeClass: 'px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200' };
  } else {
    return { type: 'other', label: '対象外 (非圧縮)', badgeClass: 'px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200' };
  }
}

// ==========================================
// 4. 圧縮処理ロジック（Python AI + 端末内フォールバック両対応）
// ==========================================
elements.startBtn.addEventListener('click', async () => {
  elements.startBtn.disabled = true;
  elements.startBtn.classList.add('opacity-50', 'cursor-not-allowed');
  elements.progressContainer.classList.remove('hidden');
  processedResults = [];

  const qualityPercent = parseInt(elements.qualitySlider.value, 10);
  const quality = qualityPercent / 100;
  const maxDimension = parseInt(elements.maxDimensionSelect.value, 10);
  const useAi = elements.useAiCheckbox ? elements.useAiCheckbox.checked : true;

  let totalOriginalSize = 0;
  let totalCompressedSize = 0;

  for (let i = 0; i < filesList.length; i++) {
    const file = filesList[i];
    const actionCell = document.getElementById(`action-cell-${i}`);
    const newSizeEl = document.getElementById(`new-size-${i}`);
    const ratioEl = document.getElementById(`ratio-${i}`);

    actionCell.innerHTML = `<span class="inline-block px-2 py-0.5 text-[11px] sm:text-xs rounded-full bg-amber-100 text-amber-700 animate-pulse">処理中...</span>`;

    const category = getFileCategory(file);
    let resultBlob = file;
    let finalName = file.name;
    let isCompressible = category.type !== 'other';
    let modeNote = '';

    try {
      if (isCompressible) {
        let handledByServer = false;

        // 1) Python + Gemini AI サーバーへの送信を試行（動画 or AIモード有効時）
        if (useAi || category.type === 'video') {
          try {
            const aiRes = await compressViaPythonAI(file, qualityPercent, maxDimension, useAi);
            resultBlob = aiRes.blob;
            finalName = aiRes.newFilename;
            modeNote = aiRes.aiReason ? `AI: ${aiRes.aiReason}` : 'サーバー最適化';
            handledByServer = true;
          } catch (serverErr) {
            console.warn('Pythonサーバー未接続のため端末内処理に切り替えます:', serverErr.message);
          }
        }

        // 2) サーバー未接続時（Android / Chromebook 単体動作時）の端末内処理
        if (!handledByServer) {
          if (category.type === 'image') {
            resultBlob = await compressImage(file, quality, maxDimension);
            modeNote = '端末圧縮';
          } else if (category.type === 'pdf') {
            resultBlob = await compressPDF(file, quality, maxDimension);
            modeNote = '端末圧縮';
          } else if (category.type === 'video') {
            statusTextUpdate(`動画を端末内でエンコード中... (${file.name})`);
            const localVideo = await compressVideoInBrowser(file, quality, maxDimension);
            resultBlob = localVideo.blob;
            finalName = localVideo.newFilename;
            modeNote = '端末エンコード';
          }
        }
      }

      // 圧縮後に元のサイズ以上になった場合は元ファイルを維持
      if (resultBlob.size >= file.size) {
        resultBlob = file;
        finalName = file.name;
      }

      totalOriginalSize += file.size;
      totalCompressedSize += resultBlob.size;

      processedResults.push({ name: finalName, blob: resultBlob });
      newSizeEl.textContent = formatBytes(resultBlob.size);

      if (isCompressible) {
        const savedRatio = Math.round((1 - resultBlob.size / file.size) * 100);
        if (savedRatio > 0) {
          ratioEl.innerHTML = `-${savedRatio}%` + (modeNote ? `<span class="block text-[10px] font-normal text-indigo-600">${escapeHtml(modeNote)}</span>` : '');
          ratioEl.className = 'py-2.5 px-3 font-semibold text-emerald-600 whitespace-nowrap text-xs sm:text-sm';
        } else {
          ratioEl.textContent = '0% (最適化済)';
          ratioEl.className = 'py-2.5 px-3 font-semibold text-slate-500 whitespace-nowrap text-xs sm:text-sm';
        }
      } else {
        ratioEl.textContent = '対象外';
        ratioEl.className = 'py-2.5 px-3 font-normal text-slate-400 whitespace-nowrap text-xs sm:text-sm';
      }

      actionCell.innerHTML = `
        <button onclick="downloadSingleFile(${i})" class="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-[11px] sm:text-xs font-semibold transition">
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
          保存
        </button>
      `;
    } catch (error) {
      console.error('処理エラー:', error);
      totalOriginalSize += file.size;
      totalCompressedSize += file.size;
      processedResults.push({ name: file.name, blob: file });
      newSizeEl.textContent = formatBytes(file.size);
      ratioEl.textContent = 'エラー';

      actionCell.innerHTML = `
        <button onclick="downloadSingleFile(${i})" title="${escapeHtml(error.message)}" class="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-[11px] sm:text-xs font-semibold transition">
          元ファイルを保存
        </button>
      `;
    }

    const progress = Math.round(((i + 1) / filesList.length) * 100);
    elements.progressBar.style.width = `${progress}%`;
    statusTextUpdate(`${i + 1} / ${filesList.length} 完了 (${progress}%)`);
  }

  if (totalOriginalSize > 0) {
    const totalSavedBytes = totalOriginalSize - totalCompressedSize;
    const totalRatio = Math.round((totalSavedBytes / totalOriginalSize) * 100);
    if (totalSavedBytes > 0) {
      elements.totalSavedBadge.textContent = `合計 -${formatBytes(totalSavedBytes)} (-${totalRatio}%) 削減`;
      elements.totalSavedBadge.classList.remove('hidden');
    }
  }

  elements.startBtn.classList.add('hidden');
  elements.downloadAllBtn.classList.remove('hidden');
});

function statusTextUpdate(text) {
  if (elements.statusText) {
    elements.statusText.textContent = text;
  }
}

// ==========================================
// 5. Python + Gemini API 連携処理
// ==========================================
async function compressViaPythonAI(file, qualityPercent, maxDimension, useAi) {
  const controller = new AbortController();
  // サーバー未起動時に長時間待たせないよう接続タイムアウトを設定（動画は長めに待機）
  const isVideo = file.type.startsWith('video/') || /\.(mp4|mov|avi|mkv|webm|3gp)$/i.test(file.name);
  const timeoutMs = isVideo ? 180000 : 15000;
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const formData = new FormData();
  formData.append('file', file);
  formData.append('quality', qualityPercent);
  formData.append('max_dimension', maxDimension);
  formData.append('use_ai', useAi);

  try {
    const response = await fetch(getApiEndpoint(), {
      method: 'POST',
      body: formData,
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const aiReason = decodeURIComponent(response.headers.get('X-AI-Reason') || '');
    const newFilename = decodeURIComponent(response.headers.get('X-New-Filename') || file.name);
    const blob = await response.blob();

    return { blob, aiReason, newFilename };
  } finally {
    clearTimeout(timeoutId);
  }
}

// ==========================================
// 6. 端末内圧縮処理（Android / Chromebook オフライン・単体動作対応）
// ==========================================

// 端末内 画像圧縮
async function compressImage(file, quality, maxDimension) {
  const options = {
    maxSizeMB: 50,
    useWebWorker: true,
    initialQuality: quality,
    alwaysKeepResolution: maxDimension === 0
  };

  if (maxDimension > 0) {
    options.maxWidthOrHeight = maxDimension;
  }

  return await imageCompression(file, options);
}

// 端末内 PDF圧縮
async function compressPDF(file, quality, maxDimension) {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdfDoc = await loadingTask.promise;

  const outPdf = await PDFLib.PDFDocument.create();
  const baseScale = quality >= 0.85 ? 2.0 : quality >= 0.7 ? 1.5 : 1.25;
  const pdfJpegQuality = Math.max(0.35, quality * 0.9);

  for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
    const page = await pdfDoc.getPage(pageNum);
    const origViewport = page.getViewport({ scale: 1.0 });

    let scale = baseScale;
    if (maxDimension > 0) {
      const maxSide = Math.max(origViewport.width, origViewport.height) * scale;
      if (maxSide > maxDimension) {
        scale = maxDimension / Math.max(origViewport.width, origViewport.height);
      }
    }

    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);

    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvasContext: context, viewport }).promise;

    const jpgDataUrl = canvas.toDataURL('image/jpeg', pdfJpegQuality);
    const jpgImageBytes = await fetch(jpgDataUrl).then((res) => res.arrayBuffer());
    const jpgImage = await outPdf.embedJpg(jpgImageBytes);

    const pdfPage = outPdf.addPage([origViewport.width, origViewport.height]);
    pdfPage.drawImage(jpgImage, {
      x: 0,
      y: 0,
      width: origViewport.width,
      height: origViewport.height
    });
  }

  const pdfBytes = await outPdf.save({ useObjectStreams: true });
  return new Blob([pdfBytes], { type: 'application/pdf' });
}

// 端末内 動画圧縮（Android Chrome / Chromebook 対応のハードウェアアクセラレーション活用）
// 端末内 動画圧縮（Chromebook / Android でハングしない安定版）
async function compressVideoInBrowser(file, quality, maxDimension) {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.preload = 'auto';
    video.muted = true; // Chromebook / Android で自動再生ブロックを回避するため必須
    video.playsInline = true;
    const objectUrl = URL.createObjectURL(file);
    video.src = objectUrl;

    let drawTimer = null;

    const cleanup = () => {
      if (drawTimer) clearInterval(drawTimer);
      URL.revokeObjectURL(objectUrl);
    };

    video.onloadedmetadata = async () => {
      try {
        let targetWidth = video.videoWidth;
        let targetHeight = video.videoHeight;

        // ChromebookのCPU負荷を抑えるため最大1280px〜1920pxに調整
        const limitDim = maxDimension > 0 ? Math.min(maxDimension, 1920) : 1280;
        if (Math.max(targetWidth, targetHeight) > limitDim) {
          const ratio = limitDim / Math.max(targetWidth, targetHeight);
          targetWidth = Math.round((targetWidth * ratio) / 2) * 2;
          targetHeight = Math.round((targetHeight * ratio) / 2) * 2;
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');

        // ビットレート計算（1Mbps 〜 4Mbps）
        const targetBitrate = Math.round((800000 + quality * 3200000) * ((targetWidth * targetHeight) / (1280 * 720)));
        const clampedBitrate = Math.max(600000, Math.min(targetBitrate, 4500000));

        // 映像ストリーム（30fps）
        const stream = canvas.captureStream(30);

        // 音声トラックの安全な結合（Chromebook対応）
        try {
          const videoStream = video.captureStream ? video.captureStream() : (video.mozCaptureStream ? video.mozCaptureStream() : null);
          if (videoStream) {
            videoStream.getAudioTracks().forEach((track) => stream.addTrack(track));
          }
        } catch (audioErr) {
          console.warn('音声トラック結合をスキップしました:', audioErr);
        }

        // Chromebookで最も安定するコーデックを選択
        const mimeCandidates = [
          'video/webm;codecs=vp8,opus',
          'video/webm;codecs=vp9,opus',
          'video/webm',
          'video/mp4'
        ];
        const selectedMime = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
        if (!selectedMime) {
          throw new Error('このブラウザは動画エンコードに非対応です');
        }

        const recorder = new MediaRecorder(stream, {
          mimeType: selectedMime,
          videoBitsPerSecond: clampedBitrate
        });

        const chunks = [];
        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) chunks.push(e.data);
        };

        recorder.onstop = () => {
          cleanup();
          const outExt = selectedMime.includes('mp4') ? '.mp4' : '.webm';
          const baseName = file.name.replace(/\.[^/.]+$/, '');
          const blob = new Blob(chunks, { type: selectedMime });
          resolve({ blob, newFilename: `${baseName}${outExt}` });
        };

        recorder.onerror = (err) => {
          cleanup();
          reject(err);
        };

        // 再生開始
        await video.play();
        recorder.start(500);

        // requestAnimationFrameではなくsetIntervalを使うことで、別タブを開いても止まらないようにする
        drawTimer = setInterval(() => {
          if (video.ended || video.paused) {
            clearInterval(drawTimer);
            if (recorder.state === 'recording') {
              recorder.stop();
            }
            return;
          }
          ctx.drawImage(video, 0, 0, targetWidth, targetHeight);

          // 進捗パーセントをステータス欄にリアルタイム表示
          if (video.duration > 0) {
            const pct = Math.min(99, Math.round((video.currentTime / video.duration) * 100));
            statusTextUpdate(`動画をエンコード中... ${pct}% (${file.name})`);
          }
        }, 1000 / 30);

      } catch (err) {
        cleanup();
        reject(err);
      }
    };

    video.onerror = () => {
      cleanup();
      reject(new Error('動画のデコードに失敗しました（非対応の形式の可能性があります）'));
    };
  });
}

// ==========================================
// 7. ダウンロード & ユーティリティ
// ==========================================
window.downloadSingleFile = function (index) {
  const item = processedResults[index];
  if (!item) return;

  const link = document.createElement('a');
  link.href = URL.createObjectURL(item.blob);
  link.download = item.name;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(link.href), 2000);
};

elements.downloadAllBtn.addEventListener('click', async () => {
  const zip = new JSZip();
  const usedNames = new Set();

  processedResults.forEach((item) => {
    let fileName = item.name;
    if (usedNames.has(fileName)) {
      const dotIndex = fileName.lastIndexOf('.');
      const base = dotIndex !== -1 ? fileName.substring(0, dotIndex) : fileName;
      const ext = dotIndex !== -1 ? fileName.substring(dotIndex) : '';
      let count = 1;
      while (usedNames.has(`${base}_${count}${ext}`)) count++;
      fileName = `${base}_${count}${ext}`;
    }
    usedNames.add(fileName);
    zip.file(fileName, item.blob);
  });

  statusTextUpdate('ZIPファイルを作成中...');
  const content = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 }
  });

  const link = document.createElement('a');
  link.href = URL.createObjectURL(content);
  link.download = `compressed_files_${new Date().toISOString().slice(0, 10)}.zip`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(link.href), 2000);

  statusTextUpdate('一括ダウンロードが完了しました！');
});

function resetAll() {
  filesList = [];
  processedResults = [];
  elements.fileInput.value = '';
  elements.folderInput.value = '';
  elements.actionArea.classList.add('hidden');
  elements.tableContainer.classList.add('hidden');
  elements.totalSavedBadge.classList.add('hidden');
  elements.startBtn.classList.remove('hidden', 'opacity-50', 'cursor-not-allowed');
  elements.startBtn.disabled = false;
  elements.downloadAllBtn.classList.add('hidden');
  elements.progressContainer.classList.add('hidden');
  elements.progressBar.style.width = '0%';
  statusTextUpdate('');
}

function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}