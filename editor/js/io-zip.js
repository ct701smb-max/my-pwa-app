// ==========================================
// 1. 単体ファイル保存
// ==========================================
function saveCurrentFile() {
  const content = files[activeFileName] || '';
  let blob;
  
  if ((isBinaryMediaFile(activeFileName) || content.startsWith('data:')) && content.startsWith('data:')) {
    try {
      const byteString = atob(content.split(',')[1]);
      const mimeString = content.split(',')[0].split(':')[1].split(';')[0];
      const ab = new ArrayBuffer(byteString.length);
      const ia = new Uint8Array(ab);
      for (let i = 0; i < byteString.length; i++) ia[i] = byteString.charCodeAt(i);
      blob = new Blob([ab], { type: mimeString });
    } catch (e) {
      blob = new Blob([content], { type: "text/plain" });
    }
  } else {
    blob = new Blob([content], { type: "text/plain" });
  }

  downloadBlob(blob, activeFileName);
}

function downloadBlob(blob, fileName) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(a.href);
}

// ==========================================
// 2. ZIP一括保存（保存情報入力モーダル含む）
// ==========================================
function zenkakuToHankaku(str) {
  return str.replace(/[０-９]/g, function(s) {
    return String.fromCharCode(s.charCodeAt(0) - 0xfee0);
  });
}

function showStudentInfoModal() {
  return new Promise((resolve) => {
    const oldModal = document.getElementById('student-info-modal');
    if (oldModal) oldModal.remove();

    const modal = document.createElement('div');
    modal.id = 'student-info-modal';
    modal.className = 'student-modal-overlay';

    modal.innerHTML = `
      <div class="student-modal-content">
        <h3>保存情報の入力</h3>
        <div class="student-form-group">
          <label for="grade-input">学年</label>
          <div><input type="text" id="grade-input" placeholder="8" maxlength="2"> 年</div>
        </div>
        <div class="student-form-group">
          <label for="class-input">組</label>
          <div><input type="text" id="class-input" placeholder="1" maxlength="2"> 組</div>
        </div>
        <div class="student-form-group">
          <label for="num-input">出席番号</label>
          <div><input type="text" id="num-input" placeholder="1" maxlength="2"> 番</div>
        </div>
        <div class="student-modal-buttons">
          <button class="student-btn student-btn-cancel" id="modal-cancel-btn">キャンセル</button>
          <button class="student-btn student-btn-draft" id="modal-draft-btn">作業中</button>
          <button class="student-btn student-btn-save" id="modal-save-btn">完成</button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    const gradeInput = document.getElementById('grade-input');
    const classInput = document.getElementById('class-input');
    const numInput = document.getElementById('num-input');
    gradeInput.focus();

    const closeModal = (value = null) => {
      modal.remove();
      resolve(value);
    };

    const forceSyncEditor = () => {
      if (document.activeElement) document.activeElement.blur();
      if (activeFileName && !isBinaryMediaFile(activeFileName) && typeof editor !== 'undefined' && editor) {
        files[activeFileName] = editor.getValue();
      }
    };

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal(null);
    });

    const executeStudentSave = () => {
      const g = zenkakuToHankaku(gradeInput.value.trim());
      const c = zenkakuToHankaku(classInput.value.trim());
      const n = zenkakuToHankaku(numInput.value.trim());

      if (!/^\d+$/.test(g) || !/^\d+$/.test(c) || !/^\d+$/.test(n)) {
        alert("学年・組・番号は数字で入力してください。");
        return;
      }

      forceSyncEditor();
      const paddedNum = n.padStart(2, '0');
      const now = new Date();
      const timeStr = String(now.getHours()).padStart(2, '0') +
                      String(now.getMinutes()).padStart(2, '0') +
                      String(now.getSeconds()).padStart(2, '0');

      closeModal(`${g}${c}${paddedNum}_${timeStr}.zip`);
    };

    gradeInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); classInput.focus(); } });
    classInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); numInput.focus(); } });
    numInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); numInput.blur(); } });

    document.getElementById('modal-cancel-btn').onclick = () => closeModal(null);

    document.getElementById('modal-draft-btn').onclick = () => {
      forceSyncEditor();
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');

      closeModal(`web-${year}${month}${day}-${hours}${minutes}${seconds}.zip`);
    };

    document.getElementById('modal-save-btn').onclick = executeStudentSave;
  });
}

async function saveAllAsZip() {
  if (typeof JSZip === 'undefined') {
    alert("JSZipライブラリが読み込まれていません。<head> タグ内を確認してください。");
    return;
  }

  if (activeFileName && !isBinaryMediaFile(activeFileName) && typeof editor !== 'undefined' && editor) {
    files[activeFileName] = editor.getValue();
  }

  const zipFileName = await showStudentInfoModal();
  if (!zipFileName) return;

  if (activeFileName && !isBinaryMediaFile(activeFileName) && typeof editor !== 'undefined' && editor) {
    files[activeFileName] = editor.getValue();
  }

  const zip = new JSZip();

  Object.keys(files).forEach(fileName => {
    if (!fileName || fileName === '/') return;

    let data = files[fileName];
    if (fileName === activeFileName && typeof editor !== 'undefined' && editor && !isBinaryMediaFile(fileName)) {
      data = editor.getValue();
    }

    const isFolderKey = fileName.endsWith('/') || (typeof data === 'object' && data !== null && data.isFolder);
    if (isFolderKey) {
      const folderPath = fileName.endsWith('/') ? fileName : `${fileName}/`;
      zip.folder(folderPath);
      return;
    }

    if (typeof data === 'string' && data.startsWith('data:')) {
      const parts = data.split(',');
      if (parts.length > 1) {
        zip.file(fileName, parts[1], { base64: true });
        return;
      }
    }

    if (typeof data === 'string') {
      zip.file(fileName, data);
    }
  });

  try {
    const content = await zip.generateAsync({ type: "blob" });
    downloadBlob(content, zipFileName);
    showToast(`${zipFileName} で保存しました`);
  } catch (err) {
    console.error(err);
    alert("ZIPファイルの作成に失敗しました。");
  }
}

// ==========================================
// 3. ファイル＆ZIP読み込み処理
// ==========================================
function triggerLoadFile() {
  document.getElementById('file-input').click();
}

async function loadFile(event) {
  const file = event.target.files[0];
  if (!file) return;

  const fileName = file.name;
  const isPdf = fileName.toLowerCase().endsWith('.pdf');

  if (fileName.endsWith('.zip')) {
    if (typeof JSZip === 'undefined') {
      alert("JSZipライブラリが読み込まれていません。");
      return;
    }

    try {
      const zip = new JSZip();
      const zipContent = await zip.loadAsync(file);
      let loadedCount = 0;
      const newFiles = {};

      for (const relativePath in zipContent.files) {
        const zipEntry = zipContent.files[relativePath];

        if (
          zipEntry.dir || 
          relativePath.startsWith('__MACOSX/') || 
          relativePath.startsWith('.') || 
          relativePath.includes('/.') ||
          relativePath.endsWith('.DS_Store')
        ) {
          continue;
        }

        const cleanPath = relativePath.replace(/^\/+/, '');
        if (!cleanPath) continue;

        try {
          const isZipPdf = cleanPath.toLowerCase().endsWith('.pdf');

          if (isBinaryMediaFile(cleanPath) || isZipPdf) {
            const base64 = await zipEntry.async("base64");
            const mimeType = isZipPdf ? 'application/pdf' : getMimeType(cleanPath);
            newFiles[cleanPath] = `data:${mimeType};base64,${base64}`;
          } else {
            try {
              newFiles[cleanPath] = await zipEntry.async("string");
            } catch (e) {
              const base64 = await zipEntry.async("base64");
              newFiles[cleanPath] = `data:application/octet-stream;base64,${base64}`;
            }
          }
          loadedCount++;
        } catch (singleFileErr) {
          console.warn("ファイル読み込みスキップ:", cleanPath, singleFileErr);
        }
      }

      if (loadedCount > 0) {
        files = newFiles;
        await saveToLocalStorage();
        renderFileList();

        const firstHtml = getDefaultHtmlFile();
        if (firstHtml) switchFile(firstHtml);
        showToast(`ZIPから ${loadedCount} 件のファイルを読み込みました`);
      } else {
        alert("ZIPファイルの展開に失敗しました。（有効なファイルが見つかりません）");
      }
    } catch (zipParseErr) {
      console.error("ZIP処理エラー:", zipParseErr);
      alert("ZIPファイルの展開に失敗しました。（ファイルが破損している可能性があります）");
    }
  } else {
    const reader = new FileReader();
    const handleSingleFileLoad = async (e) => {
      files[fileName] = e.target.result;
      switchFile(fileName);
      setTimeout(() => { if (typeof editor !== 'undefined' && editor.refresh) editor.refresh(); }, 50);

      await saveToLocalStorage();
      showToast(`"${fileName}" を読み込みました`);
    };

    if (isBinaryMediaFile(fileName) || isPdf) {
      reader.onload = handleSingleFileLoad;
      reader.readAsDataURL(file); 
    } else {
      reader.onload = handleSingleFileLoad;
      reader.readAsText(file);
    }
  }

  event.target.value = "";
}