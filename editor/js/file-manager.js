// ==========================================
// 1. サイドバー（モバイル）操作
// ==========================================
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  const footer = document.getElementById('editor-footer');
  const footerIcon = document.getElementById('footer-toggle-icon');

  if (!sidebar) return;

  const isOpening = !sidebar.classList.contains('open');
  sidebar.classList.toggle('open');
  if (overlay) overlay.classList.toggle('open', isOpening);

  // サイドバーを開くとき、タグ一覧を自動的に閉じる
  if (isOpening && footer && !footer.classList.contains('collapsed')) {
    footer.classList.add('collapsed');
    if (footerIcon) {
      footerIcon.classList.remove('fa-chevron-down');
      footerIcon.classList.add('fa-chevron-up');
    }
    if (typeof editor !== 'undefined' && editor && editor.refresh) {
      editor.refresh();
    }
  }
}

function closeSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  if (sidebar) sidebar.classList.remove('open');
  if (overlay) overlay.classList.remove('open');
}

// ==========================================
// 2. カテゴリー＆フォルダ開閉管理
// ==========================================
const openFolderIds = new Set();

function toggleCategory(groupId) {
  const groupEl = document.getElementById(groupId);
  if (!groupEl) return;

  const isCollapsed = groupEl.classList.toggle('collapsed');
  if (isCollapsed) {
    const categoryType = groupId.replace('group-', '');
    const prefix = `${categoryType}_folder_`;

    Array.from(openFolderIds).forEach(id => {
      if (id.startsWith(prefix)) openFolderIds.delete(id);
    });

    groupEl.querySelectorAll('.folder-group').forEach(el => {
      el.classList.add('collapsed');
    });
  }
}

document.addEventListener('click', function(e) {
  if (e.target.closest('.delete-btn')) return;
  const folderHeader = e.target.closest('.folder-header');
  if (!folderHeader) return;

  const folderGroup = folderHeader.closest('.folder-group');
  if (folderGroup) {
    const folderId = folderGroup.id;
    const isCollapsed = folderGroup.classList.toggle('collapsed');
    if (folderId) {
      if (isCollapsed) openFolderIds.delete(folderId);
      else openFolderIds.add(folderId);
    }
  }
});

function toggleFolder(event, folderId) {
  if (event) {
    const target = event.target;
    if (target.classList.contains('delete-btn') || target.closest('.delete-btn')) return;
    event.stopPropagation();
  }

  const folderEl = document.getElementById(folderId);
  if (!folderEl) return;

  if (folderEl.classList.contains('collapsed')) {
    folderEl.classList.remove('collapsed');
    openFolderIds.add(folderId);
  } else {
    folderEl.classList.add('collapsed');
    openFolderIds.delete(folderId);
  }
}

// ==========================================
// 3. ツリー構築＆レンダリング＆ファイル切替
// ==========================================
function buildFileTree(fileKeys) {
  const root = { files: [], folders: {} };

  fileKeys.forEach(fileName => {
    const isFolderKey = fileName.endsWith('/');
    const cleanPath = isFolderKey ? fileName.slice(0, -1) : fileName;
    const parts = cleanPath.split('/');
    let current = root;

    if (isFolderKey) {
      for (let i = 0; i < parts.length; i++) {
        const folderName = parts[i];
        if (!folderName) continue;
        if (!current.folders[folderName]) {
          current.folders[folderName] = { files: [], folders: {} };
        }
        current = current.folders[folderName];
      }
    } else {
      for (let i = 0; i < parts.length - 1; i++) {
        const folderName = parts[i];
        if (!current.folders[folderName]) {
          current.folders[folderName] = { files: [], folders: {} };
        }
        current = current.folders[folderName];
      }
      current.files.push(fileName);
    }
  });

  return root;
}

function renderTreeNodes(node, basePath = '', treeType = 'web') {
  let html = '';

  // 拡張子ごとの表示優先順位（HTML: 1, CSS: 2, JS: 3, その他: 4）
  const getExtPriority = (fileName) => {
    const lower = fileName.toLowerCase();
    if (lower.endsWith('.html')) return 1;
    if (lower.endsWith('.css')) return 2;
    if (lower.endsWith('.js')) return 3;
    return 4;
  };

  // 1. ファイルのレンダリング（優先順位順 → 同じ拡張子同士はファイル名順）
  node.files.sort((a, b) => {
    const priorityDiff = getExtPriority(a) - getExtPriority(b);
    if (priorityDiff !== 0) return priorityDiff;
    return a.localeCompare(b, 'ja');
  }).forEach(fileName => {
    const isActive = fileName === activeFileName ? 'active' : '';
    const displayName = fileName.split('/').pop();

    let icon = 'fa-file-code';
    if (fileName.endsWith('.html')) icon = 'fa-html5';
    else if (fileName.endsWith('.css')) icon = 'fa-css3-alt';
    else if (fileName.endsWith('.js')) icon = 'fa-js';
    else if (isImageFile(fileName)) icon = 'fa-image';
    else if (isAudioFile(fileName)) icon = 'fa-file-audio';
    else if (isVideoFile(fileName)) icon = 'fa-file-video';
    else if (isPdfFile(fileName)) icon = 'fa-file-pdf';
    
    const isBrand = icon.includes('html5') || icon.includes('css3') || icon.includes('js');
    const iconClass = isBrand ? `fa-brands ${icon}` : `fa-solid ${icon}`;

    html += `
      <li class="file-item ${isActive}" 
          data-file-name="${fileName}"
          onclick="switchFile('${fileName}'); if(window.innerWidth<=768 && typeof closeSidebar === 'function') closeSidebar();" 
          ondblclick="handleFileDblClick(event, '${fileName}')"
          oncontextmenu="handleFileContextMenu(event, '${fileName}')"
          onmousedown="handleFileTouchStart(event, '${fileName}')"
          onmouseup="handleFileTouchEnd(event)"
          onmouseleave="handleFileTouchEnd(event)"
          ontouchstart="handleFileTouchStart(event, '${fileName}')"
          ontouchmove="handleFileTouchMove(event)"
          ontouchend="handleFileTouchEnd(event)"
          ontouchcancel="handleFileTouchCancel(event)"
          style="-webkit-touch-callout: none; user-select: none;">
        <span class="file-label" title="右クリック、ダブルクリック、または長押しでファイル名を変更">
          <i class="${iconClass}"></i> ${displayName}
        </span>
        <i class="fa-solid fa-xmark delete-btn" onclick="event.stopPropagation(); deleteFile('${fileName}');"></i>
      </li>
    `;
  });

  Object.keys(node.folders).sort().forEach(folderName => {
    const subNode = node.folders[folderName];
    const fullFolderPath = basePath ? `${basePath}/${folderName}` : folderName;
    const folderId = `${treeType}_folder_${fullFolderPath.replace(/[^a-zA-Z0-9]/g, '_')}`;

    if (activeFileName && activeFileName.startsWith(fullFolderPath + '/')) {
      openFolderIds.add(folderId);
    }

    const isOpen = openFolderIds.has(folderId);
    const folderClass = isOpen ? 'folder-group' : 'folder-group collapsed';

    html += `
      <li class="${folderClass}" id="${folderId}">
        <div class="folder-header" 
             onclick="toggleFolder(event, '${folderId}')"
             oncontextmenu="handleFolderContextMenu(event, '${fullFolderPath}')"
             onmousedown="handleFolderTouchStart(event, '${fullFolderPath}')"
             onmouseup="handleFolderTouchEnd(event)"
             onmouseleave="handleFolderTouchEnd(event)"
             ontouchstart="handleFolderTouchStart(event, '${fullFolderPath}')"
             ontouchmove="handleFolderTouchMove(event)"
             ontouchend="handleFolderTouchEnd(event)"
             ontouchcancel="handleFolderTouchCancel(event)"
             style="-webkit-touch-callout: none; user-select: none;">
          <div class="folder-title-left" title="右クリックまたは長押しでフォルダ名を変更">
            <i class="fa-solid fa-folder"></i>
            <span>${folderName}</span>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <i class="fa-solid fa-xmark delete-btn" 
               title="フォルダを削除" 
               onclick="event.stopPropagation(); openDeleteFolderModal('${fullFolderPath}');"></i>
            <i class="fa-solid fa-chevron-down chevron"></i>
          </div>
        </div>
        <ul class="folder-content" style="list-style: none; padding: 0; margin: 0;">
          ${renderTreeNodes(subNode, fullFolderPath, treeType)}
        </ul>
      </li>
    `;
  });

  return html;
}
      
function renderFileList() {
  const webListEl = document.getElementById('file-list-web');
  const mediaListEl = document.getElementById('file-list-media');
  if (!webListEl || !mediaListEl) return;

  webListEl.innerHTML = '';
  mediaListEl.innerHTML = '';

  const webFiles = [];
  const mediaFiles = [];

  Object.keys(files).forEach(fileName => {
    if (fileName.endsWith('/')) {
      const fileData = files[fileName];
      const isMediaFolder = (typeof fileData === 'object' && fileData !== null && fileData.category === 'media');
      if (isMediaFolder) mediaFiles.push(fileName);
      else webFiles.push(fileName);
      return;
    }

    if (isBinaryMediaFile(fileName)) mediaFiles.push(fileName);
    else webFiles.push(fileName);
  });

  webListEl.innerHTML = renderTreeNodes(buildFileTree(webFiles), '', 'web');
  mediaListEl.innerHTML = renderTreeNodes(buildFileTree(mediaFiles), '', 'media');
}

function switchFile(fileName) {
  activeFileName = fileName;
  clearSearch();
  
  const searchInput = document.getElementById('search-input');
  if (searchInput) searchInput.value = ""; 
  
  const editorWrapper = document.getElementById('editor-wrapper');
  const mediaView = document.getElementById('media-view');
  const mediaContent = document.getElementById('media-content');
  const searchBar = document.getElementById('search-bar');

  if (isBinaryMediaFile(fileName)) {
    if (editorWrapper) editorWrapper.style.display = 'none';
    if (searchBar) searchBar.style.display = 'none';
    if (mediaView) mediaView.style.display = 'flex';
    if (mediaContent) mediaContent.innerHTML = '';

    const dataUrl = files[fileName] || '';
    if (isImageFile(fileName)) {
      mediaContent.innerHTML = `<img src="${dataUrl}" alt="preview">`;
    } else if (isAudioFile(fileName)) {
      mediaContent.innerHTML = `<audio controls src="${dataUrl}"></audio>`;
    } else if (isVideoFile(fileName)) {
      mediaContent.innerHTML = `<video controls src="${dataUrl}"></video>`;
    } else if (isPdfFile(fileName)) {
      mediaContent.innerHTML = `<embed src="${dataUrl}" width="100%" height="100%">`;
    }

    const mediaInfo = document.getElementById('media-info');
    if (mediaInfo) {
      mediaInfo.innerHTML = `
        <span>${fileName}</span>
        <i class="fa-regular fa-copy" style="font-size: 0.8rem; opacity: 0.8;"></i>
      `;
    }
  } else {
    if (editorWrapper) editorWrapper.style.display = 'block';
    if (searchBar) searchBar.style.display = 'flex';
    if (mediaView) mediaView.style.display = 'none';

    if (typeof editor !== 'undefined' && editor) {
      const mode = fileName.endsWith('.html') ? 'htmlmixed' : 
                   fileName.endsWith('.css') ? 'css' : 
                   fileName.endsWith('.js') ? 'javascript' : 'text/plain';
      
      editor.setOption("mode", mode);
      editor.setValue(files[fileName] !== undefined ? files[fileName] : '');
      editor.clearHistory();
      
      editor.refresh();
      setTimeout(() => { if (editor) editor.refresh(); }, 50);
    }
  }

  renderFileList();
}

function copyCurrentFileName() {
  if (!activeFileName) return;
  navigator.clipboard.writeText(activeFileName).then(() => {
    showToast(`"${activeFileName}" をコピーしました`);
  }).catch(err => console.error('Copy failed', err));
}

// ==========================================
// 4. ファイル＆フォルダ作成・削除・リネーム
// ==========================================
let targetOldFileName = '';
let targetFolderPath = '';
let fileToDelete = null;

// --- 新規ファイル作成 ---
function addNewFile() {
  const modal = document.getElementById('new-file-modal');
  const input = document.getElementById('new-filename-input');
  if (modal) {
    modal.style.display = 'flex';
    if (input) {
      input.value = '';
      setTimeout(() => input.focus(), 50);
    }
  }
}

function closeNewFileModal() {
  const modal = document.getElementById('new-file-modal');
  if (modal) modal.style.display = 'none';
}

function confirmAddNewFile() {
  const input = document.getElementById('new-filename-input');
  const select = document.getElementById('new-file-ext-select');
  if (!input || !select) return;

  let rawName = input.value.trim();
  if (!rawName) {
    alert('ファイル名を入力してください。');
    return;
  }

  const selectedExt = select.value;
  let fullName = rawName;
  if (!fullName.endsWith(selectedExt) && !fullName.includes('.')) {
    fullName += selectedExt;
  }

  if (files[fullName] !== undefined) {
    alert(`ファイル "${fullName}" は既に存在します。`);
    return;
  }

  files[fullName] = "";
  closeNewFileModal();

  saveToLocalStorage();
  renderFileList();
  switchFile(fullName);
}

// --- ファイル削除 ---
function deleteFile(fileName) {
  if (Object.keys(files).length <= 1) {
    alert('これ以上ファイルを削除できません。');
    return;
  }

  fileToDelete = fileName;
  const msgEl = document.getElementById('delete-file-message');
  if (msgEl) {
    msgEl.innerHTML = `ファイル <strong>"${fileName}"</strong> を削除しますか？<br><span style="font-size:0.78rem; color:#888;">※削除実行後は復元できません。</span>`;
  }

  const modal = document.getElementById('delete-file-modal');
  if (modal) {
    modal.style.display = 'flex';
    modal.focus();
  }
}

function confirmDeleteFile() {
  if (!fileToDelete) return;
  delete files[fileToDelete];

  if (activeFileName === fileToDelete) {
    activeFileName = getDefaultHtmlFile() || Object.keys(files)[0];
  }

  const fileToSwitch = activeFileName;
  fileToDelete = null;
  closeDeleteFileModal();

  switchFile(fileToSwitch);
  saveToLocalStorage();
}

function closeDeleteFileModal() {
  fileToDelete = null;
  const modal = document.getElementById('delete-file-modal');
  if (modal) modal.style.display = 'none';
}

// --- ファイルリネーム＆移動 ---
function renameFile(oldFileName) {
  if (!oldFileName) return;
  targetOldFileName = oldFileName;

  const lastSlashIndex = oldFileName.lastIndexOf('/');
  let currentFolder = '/';
  let fullFileName = oldFileName;

  if (lastSlashIndex !== -1) {
    currentFolder = oldFileName.substring(0, lastSlashIndex);
    fullFileName = oldFileName.substring(lastSlashIndex + 1);
  }

  const lastDotIndex = fullFileName.lastIndexOf('.');
  let baseName = fullFileName;
  let ext = '';

  if (lastDotIndex > 0) {
    baseName = fullFileName.substring(0, lastDotIndex);
    ext = fullFileName.substring(lastDotIndex);
  }

  const folderSelect = document.getElementById('rename-folder-select');
  if (folderSelect) {
    folderSelect.innerHTML = '';
    const folderSet = new Set(['/']);
    Object.keys(files || {}).forEach(key => {
      if (key.includes('/')) {
        const parts = key.split('/');
        let pathAcc = '';
        for (let i = 0; i < parts.length - 1; i++) {
          pathAcc = pathAcc ? `${pathAcc}/${parts[i]}` : parts[i];
          folderSet.add(pathAcc);
        }
      }
    });

    Array.from(folderSet).forEach(folder => {
      const option = document.createElement('option');
      option.value = folder;
      option.textContent = (folder === '/' || folder === '') ? '/ (ルート直下)' : folder;
      if (folder === currentFolder) option.selected = true;
      folderSelect.appendChild(option);
    });
  }

  const fileInput = document.getElementById('rename-file-input');
  const extSpan = document.getElementById('rename-ext-span');
  if (fileInput) fileInput.value = baseName;
  if (extSpan) extSpan.textContent = ext;

  const modal = document.getElementById('rename-modal');
  if (modal) {
    modal.classList.add('active');
    modal.style.display = 'flex';
    setTimeout(() => {
      if (fileInput) {
        fileInput.focus();
        fileInput.select();
      }
    }, 50);
  }
}

function closeRenameModal() {
  const modal = document.getElementById('rename-modal');
  if (modal) {
    modal.classList.remove('active');
    modal.style.display = 'none';
  }
  targetOldFileName = '';
}

function applyRenameAndMove() {
  if (!targetOldFileName) return;

  const folderSelect = document.getElementById('rename-folder-select');
  const fileInput = document.getElementById('rename-file-input');
  const extSpan = document.getElementById('rename-ext-span');
  if (!folderSelect || !fileInput) return;

  const selectedFolder = folderSelect.value;
  const newBaseName = fileInput.value.trim().replace(/[\/\\:*?"<>|]/g, '');
  const ext = extSpan ? extSpan.textContent : '';

  if (!newBaseName) {
    alert('ファイル名を入力してください。');
    return;
  }

  const newFileName = (selectedFolder === '/' || selectedFolder === '')
    ? newBaseName + ext
    : `${selectedFolder}/${newBaseName}${ext}`;

  if (newFileName !== targetOldFileName && files[newFileName] !== undefined) {
    alert(`"${newFileName}" は既に存在します。別の場所またはファイル名を指定してください。`);
    return;
  }

  if (newFileName === targetOldFileName) {
    closeRenameModal();
    return;
  }

  const newFiles = {};
  Object.keys(files).forEach(key => {
    if (key === targetOldFileName) newFiles[newFileName] = files[targetOldFileName];
    else newFiles[key] = files[key];
  });
  files = newFiles;

  if (activeFileName === targetOldFileName) {
    activeFileName = newFileName;
  }

  closeRenameModal();
  saveToLocalStorage();
  renderFileList();
  switchFile(activeFileName);
}

// --- 新規フォルダ作成 ---
function addNewFolder() {
  const modal = document.getElementById('new-folder-modal');
  const input = document.getElementById('new-foldername-input');
  if (modal) {
    modal.style.display = 'flex';
    if (input) {
      input.value = '';
      setTimeout(() => input.focus(), 50);
    }
  }
}

function closeNewFolderModal() {
  const modal = document.getElementById('new-folder-modal');
  if (modal) modal.style.display = 'none';
}

function confirmAddNewFolder() {
  const categorySelect = document.getElementById('new-folder-category-select');
  const input = document.getElementById('new-foldername-input');
  if (!input) return;

  const rawName = input.value.trim();
  if (!rawName) {
    alert('フォルダ名を入力してください。');
    return;
  }

  const sanitizedFolderName = rawName.replace(/^\/+|\/+$/g, '');
  const category = categorySelect ? categorySelect.value : 'web';
  const folderPath = `${sanitizedFolderName}/`;

  if (files[folderPath] !== undefined) {
    alert(`フォルダ "${sanitizedFolderName}" は既に存在します。`);
    return;
  }

  files[folderPath] = { category: category };
  closeNewFolderModal();

  saveToLocalStorage();
  renderFileList();
}

// --- フォルダ名前変更・移動 ---
function openRenameFolderModal(folderPath) {
  targetFolderPath = folderPath;
  const modal = document.getElementById('rename-folder-modal');
  const parentSelect = document.getElementById('rename-parent-folder-select');
  const input = document.getElementById('rename-foldername-input');

  if (modal && input) {
    const cleanPath = folderPath.replace(/\/+$/, '');
    const pathParts = cleanPath.split('/');
    const currentFolderName = pathParts.pop();
    const currentParentPath = pathParts.join('/');

    if (parentSelect) {
      parentSelect.innerHTML = '';
      const rootOption = document.createElement('option');
      rootOption.value = '';
      rootOption.textContent = '/ (ルート直下)';
      if (currentParentPath === '') rootOption.selected = true;
      parentSelect.appendChild(rootOption);

      const folderSet = new Set();
      Object.keys(files).forEach(k => {
        const dir = k.substring(0, k.lastIndexOf('/'));
        if (dir) folderSet.add(dir);
      });

      Array.from(folderSet).sort().forEach(fp => {
        if (fp === cleanPath || fp.startsWith(cleanPath + '/')) return;
        const opt = document.createElement('option');
        opt.value = fp;
        opt.textContent = fp + '/';
        if (fp === currentParentPath) opt.selected = true;
        parentSelect.appendChild(opt);
      });
    }

    input.value = currentFolderName;
    modal.style.display = 'flex';
    setTimeout(() => input.focus(), 50);
  }
}

function closeRenameFolderModal() {
  const modal = document.getElementById('rename-folder-modal');
  if (modal) modal.style.display = 'none';
}

function confirmRenameFolder() {
  const parentSelect = document.getElementById('rename-parent-folder-select');
  const input = document.getElementById('rename-foldername-input');
  if (!input || !targetFolderPath) return;

  const newName = input.value.trim().replace(/[\/\\:*?"<>|]/g, '');
  if (!newName) {
    alert('フォルダ名を入力してください。');
    return;
  }

  const newParentPath = parentSelect ? parentSelect.value : '';
  const newFolderPath = newParentPath ? `${newParentPath}/${newName}` : newName;

  if (targetFolderPath === newFolderPath) {
    closeRenameFolderModal();
    return;
  }

  const oldPrefix = targetFolderPath.endsWith('/') ? targetFolderPath : targetFolderPath + '/';
  const newPrefix = newFolderPath.endsWith('/') ? newFolderPath : newFolderPath + '/';

  if (files[newPrefix] || files[newFolderPath]) {
    alert('指定した場所には同名のフォルダが既に存在します。');
    return;
  }

  const newFiles = {};
  Object.keys(files).forEach(key => {
    if (key === oldPrefix || key === targetFolderPath) {
      newFiles[newPrefix] = files[key];
    } else if (key.startsWith(oldPrefix)) {
      newFiles[newPrefix + key.slice(oldPrefix.length)] = files[key];
    } else {
      newFiles[key] = files[key];
    }
  });

  files = newFiles;
  if (activeFileName.startsWith(oldPrefix)) {
    activeFileName = newPrefix + activeFileName.slice(oldPrefix.length);
  }

  closeRenameFolderModal();
  saveToLocalStorage();
  renderFileList();
}

// --- フォルダ削除 ---
function openDeleteFolderModal(folderPath) {
  targetFolderPath = folderPath;
  const modal = document.getElementById('delete-folder-modal');
  const msg = document.getElementById('delete-folder-message');
  
  if (modal && msg) {
    msg.innerHTML = `フォルダ <strong>"${folderPath}"</strong> を削除しますか？<br><span style="font-size:0.78rem; color:#888;">※中身のファイル・サブフォルダもすべて削除されます。</span>`;
    modal.style.display = 'flex';
    setTimeout(() => modal.focus(), 50);
  }
}

function closeDeleteFolderModal() {
  const modal = document.getElementById('delete-folder-modal');
  if (modal) modal.style.display = 'none';
}

function confirmDeleteFolder() {
  if (!targetFolderPath) return;

  const targetPrefix = targetFolderPath + '/';
  const newFiles = {};

  Object.keys(files).forEach(key => {
    if (key !== targetFolderPath && key !== targetPrefix && !key.startsWith(targetPrefix)) {
      newFiles[key] = files[key];
    }
  });

  files = newFiles;
  closeDeleteFolderModal();
  saveToLocalStorage();
  renderFileList();
}

// ==========================================
// 5. 長押し / タッチ / 右クリックイベント管理
// ==========================================
let touchTimer = null;
let isLongPress = false;
let isFolderTouchMoved = false;

function handleFileTouchStart(e, fileName) {
  isLongPress = false;
  if (touchTimer) clearTimeout(touchTimer);
  touchTimer = setTimeout(() => {
    isLongPress = true;
    if (navigator.vibrate) navigator.vibrate(40);
    renameFile(fileName);
  }, 500);
}

function handleFileTouchMove() {
  if (touchTimer) { clearTimeout(touchTimer); touchTimer = null; }
}

function handleFileTouchEnd(e) {
  if (touchTimer) { clearTimeout(touchTimer); touchTimer = null; }
  if (isLongPress) {
    if (e.cancelable) e.preventDefault();
    e.stopPropagation();
    isLongPress = false;
  }
}

function handleFileTouchCancel() {
  if (touchTimer) { clearTimeout(touchTimer); touchTimer = null; }
}

function handleFileDblClick(e, fileName) {
  e.preventDefault();
  e.stopPropagation();
  renameFile(fileName);
}

function handleFileContextMenu(e, fileName) {
  e.preventDefault();
  e.stopPropagation();
  renameFile(fileName);
}

function handleFolderTouchStart(event, folderPath) {
  isFolderTouchMoved = false;
  if (touchTimer) clearTimeout(touchTimer);
  touchTimer = setTimeout(() => {
    if (!isFolderTouchMoved) {
      isLongPress = true;
      if (navigator.vibrate) navigator.vibrate(40);
      openRenameFolderModal(folderPath);
    }
  }, 500);
}

function handleFolderTouchMove() {
  isFolderTouchMoved = true;
  if (touchTimer) { clearTimeout(touchTimer); touchTimer = null; }
}

function handleFolderTouchEnd(event) {
  if (touchTimer) { clearTimeout(touchTimer); touchTimer = null; }
  if (isLongPress) {
    if (event.cancelable) event.preventDefault();
    event.stopPropagation();
    isLongPress = false;
  }
}

function handleFolderTouchCancel() {
  if (touchTimer) { clearTimeout(touchTimer); touchTimer = null; }
}

function handleFolderContextMenu(event, folderPath) {
  event.preventDefault();
  event.stopPropagation();
  openRenameFolderModal(folderPath);
}