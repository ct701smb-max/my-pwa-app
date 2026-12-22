// ==========================================
// 1. プレビューシステム
// ==========================================
let currentPreviewDir = '';

function closePreview() {
  const modal = document.getElementById('preview-modal');
  if (modal) modal.style.display = 'none';
}

document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') {
    const modal = document.getElementById('preview-modal');
    if (modal && modal.style.display !== 'none') closePreview();
  }
});

function openInBrowser() {
  let modal = document.getElementById('preview-modal');
  if (modal && modal.style.display !== 'none') {
    closePreview();
    return;
  }

  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'preview-modal';
    modal.style.cssText = `
      position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
      background: rgba(0, 0, 0, 0.8); z-index: 9999; display: flex;
      flex-direction: column; align-items: center; justify-content: center;
    `;

    modal.addEventListener('click', function(e) {
      if (e.target === modal) closePreview();
    });

    modal.innerHTML = `
      <div style="width: 90%; height: 90%; background: #fff; border-radius: 8px; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.5);">
        <div style="background: #282a36; padding: 10px 16px; display: flex; justify-content: space-between; align-items: center; color: #fff;">
          <div style="display: flex; flex-direction: column; gap: 2px;">
            <span id="preview-title" style="font-weight: bold; font-family: sans-serif; font-size: 1rem;">Preview</span>
            <span id="preview-page-title" style="font-size: 0.85rem; color: #bd93f9; font-family: sans-serif; font-weight: normal;"></span>
          </div>
          <button onclick="closePreview()" style="background: #ff5555; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-weight: bold;">✕ 閉じる</button>
        </div>
        <div id="preview-body" style="width: 100%; height: 100%; overflow: auto; background: #f8f9fa;"></div>
      </div>
    `;
    document.body.appendChild(modal);
  } else {
    modal.style.display = 'flex';
  }

  const fileKeys = Object.keys(files || {});
  let targetFile = null;

  if (activeFileName && activeFileName.toLowerCase().endsWith('.html') && files[activeFileName]) {
    targetFile = activeFileName;
  } else {
    let activeDir = '';
    if (activeFileName && activeFileName.includes('/')) {
      activeDir = activeFileName.substring(0, activeFileName.lastIndexOf('/') + 1);
    }

    if (activeDir) {
      targetFile = fileKeys.sort().find(key => key.startsWith(activeDir) && key.toLowerCase().endsWith('.html'));
    }
    if (!targetFile) {
      targetFile = fileKeys.sort().find(key => key.toLowerCase().endsWith('.html'));
    }
    if (!targetFile && fileKeys.length > 0) {
      targetFile = fileKeys[0];
    }
  }

  if (targetFile) {
    window.renderPreviewFile(targetFile);
  } else {
    alert('表示できるファイルがありません。');
  }
}

function resolveNormalizedPath(targetPath, baseDir = '') {
  if (!targetPath) return null;

  let clean = targetPath.trim().replace(/^['"]|['"]$/g, '');
  if (clean.startsWith('data:') || clean.startsWith('http://') || clean.startsWith('https://')) {
    return null;
  }

  clean = clean.replace(/^\/+/, '');
  let combined = (!clean.startsWith('/') && baseDir) ? baseDir + clean : clean;

  const parts = combined.split('/');
  const stack = [];
  for (const part of parts) {
    if (part === '' || part === '.') continue;
    if (part === '..') {
      if (stack.length > 0) stack.pop();
    } else {
      stack.push(part);
    }
  }
  const normalized = stack.join('/');
  const fileKeys = Object.keys(files || {});

  if (files[normalized]) return normalized;
  const exactMatch = fileKeys.find(k => k.replace(/^\/+/, '') === normalized);
  if (exactMatch) return exactMatch;

  const lowerMatch = fileKeys.find(k => k.replace(/^\/+/, '').toLowerCase() === normalized.toLowerCase());
  if (lowerMatch) return lowerMatch;

  return null;
}

window.renderPreviewFile = function(fileName, baseDir = '') {
    // iframe内から window.parent.files と window.parent.resolveNormalizedPath を確実に参照できるようにする
  window.files = files;
  window.resolveNormalizedPath = resolveNormalizedPath;
  const resolvedTarget = resolveNormalizedPath(fileName, baseDir);
  const title = document.getElementById('preview-title');
  const pageTitleEl = document.getElementById('preview-page-title');
  const container = document.getElementById('preview-body');
  
  if (!resolvedTarget || !files[resolvedTarget]) {
    alert(`ファイル "${fileName}" が見つかりませんでした。`);
    return;
  }

  currentPreviewDir = resolvedTarget.includes('/') ? resolvedTarget.substring(0, resolvedTarget.lastIndexOf('/') + 1) : '';
  if (title) title.textContent = `プレビュー: ${resolvedTarget}`;
  if (pageTitleEl) pageTitleEl.textContent = '';
  const fileData = files[resolvedTarget];

  if (isPdfFile(resolvedTarget)) {
    const blobUrl = fileData instanceof Blob ? URL.createObjectURL(fileData) : fileData;
    container.innerHTML = `<iframe src="${blobUrl}" style="width:100%; height:100%; border:none;"></iframe>`;
    return;
  }
  if (isImageFile(resolvedTarget)) {
    container.innerHTML = `<div style="display:flex; justify-content:center; align-items:center; height:100%; padding:20px;"><img src="${fileData}" style="max-width:100%; max-height:100%; object-fit:contain;"></div>`;
    return;
  }
  if (isAudioFile(resolvedTarget)) {
    container.innerHTML = `<div style="display:flex; justify-content:center; align-items:center; height:100%;"><audio controls src="${fileData}"></audio></div>`;
    return;
  }
  if (isVideoFile(resolvedTarget)) {
    container.innerHTML = `<div style="display:flex; justify-content:center; align-items:center; height:100%; background:#000;"><video controls src="${fileData}" style="max-width:100%; max-height:100%;"></video></div>`;
    return;
  }

  let html = fileData;
  const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  if (titleMatch && titleMatch[1] && pageTitleEl) {
    pageTitleEl.textContent = titleMatch[1].trim();
  }

  const resolveFilePath = (relPath, customBaseDir = currentPreviewDir) => resolveNormalizedPath(relPath, customBaseDir);

  const replaceCssUrls = (cssText, cssBaseDir = currentPreviewDir) => {
    return cssText.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi, (match, quote, urlPath) => {
      const resolvedKey = resolveFilePath(urlPath, cssBaseDir);
      return (resolvedKey && files[resolvedKey]) ? `url('${files[resolvedKey]}')` : match;
    });
  };

  const replaceAttributePaths = (htmlText, targetDir = currentPreviewDir) => {
    // 元のクォーテーション（' または "）を \2 でキャプチャし、置換後も同じ quote を使う
    return htmlText.replace(/\b(src|srcset|data-[a-z0-9_-]+)\s*=\s*(["'])([^"']+)\2/gi, (match, attr, quote, pathValue) => {
      if (attr.toLowerCase() === 'srcset') {
        const newSrcset = pathValue.split(',').map(part => {
          const trimmed = part.trim();
          const spaceIdx = trimmed.search(/\s/);
          let imgUrl = trimmed;
          let descriptor = '';
          if (spaceIdx !== -1) {
            imgUrl = trimmed.substring(0, spaceIdx);
            descriptor = trimmed.substring(spaceIdx);
          }
          const resKey = resolveNormalizedPath(imgUrl, targetDir);
          return (resKey && files[resKey]) ? files[resKey] + descriptor : part;
        }).join(', ');
        return `${attr}=${quote}${newSrcset}${quote}`;
      }

      const resolvedKey = resolveNormalizedPath(pathValue, targetDir);
      return (resolvedKey && files[resolvedKey]) ? `${attr}=${quote}${files[resolvedKey]}${quote}` : match;
    });
  };

  // 1. 外部CSS
  html = html.replace(/<link\s+[^>]*href=["']([^"']+)["'][^>]*>/gi, (match, cssFile) => {
    const resolvedKey = resolveFilePath(cssFile);
    if (resolvedKey && files[resolvedKey]) {
      const cssDir = resolvedKey.includes('/') ? resolvedKey.substring(0, resolvedKey.lastIndexOf('/') + 1) : '';
      const processedCss = replaceCssUrls(files[resolvedKey], cssDir);
      return `<style>\n/* Loaded: ${resolvedKey} */\n${processedCss}\n</style>`;
    }
    return match;
  });

  // 2. <style> 内 url()
  html = html.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (match, cssContent) => {
    return `<style>${replaceCssUrls(cssContent, currentPreviewDir)}</style>`;
  });

  // 3. インラインスタイル url()
  html = html.replace(/style=(["'])([\s\S]*?)\1/gi, (match, quote, styleAttr) => {
    return `style=${quote}${replaceCssUrls(styleAttr, currentPreviewDir)}${quote}`;
  });

  // 4. 外部JS
  html = html.replace(/<script\s+[^>]*src=["']([^"']+)["']><\/script>/gi, (match, jsFile) => {
    const resolvedKey = resolveFilePath(jsFile);
    return (resolvedKey && files[resolvedKey]) ? `<script>\n${files[resolvedKey]}\n<\/script>` : match;
  });

  // 5. iframe srcdoc変換
  html = html.replace(/<iframe\b([^>]*?)\bsrc=["']([^"']+)["']([^>]*?)>/gi, (match, before, srcPath, after) => {
    const resolvedKey = resolveFilePath(srcPath);
    if (resolvedKey && files[resolvedKey]) {
      let childHtml = files[resolvedKey];
      const childDir = resolvedKey.includes('/') ? resolvedKey.substring(0, resolvedKey.lastIndexOf('/') + 1) : '';

      childHtml = childHtml.replace(/<link\s+[^>]*href=["']([^"']+)["'][^>]*>/gi, (m, cssFile) => {
        const resolvedCssKey = resolveNormalizedPath(cssFile, childDir);
        if (resolvedCssKey && files[resolvedCssKey]) {
          const childCssDir = resolvedCssKey.includes('/') ? resolvedCssKey.substring(0, resolvedCssKey.lastIndexOf('/') + 1) : '';
          return `<style>\n/* Loaded: ${resolvedCssKey} */\n${replaceCssUrls(files[resolvedCssKey], childCssDir)}\n</style>`;
        }
        return m;
      });

      childHtml = childHtml.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (m, cssContent) => {
        return `<style>${replaceCssUrls(cssContent, childDir)}</style>`;
      });

        
      childHtml = replaceAttributePaths(childHtml, childDir);

      const childClickInterceptor = `
<script>
  document.addEventListener('click', function(e) {
    window.focus();
    const a = e.target.closest('a');
    if (!a) return;
    const href = a.getAttribute('href');
    const target = a.getAttribute('target');
    if (!href) return;

    if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('javascript:') || href.startsWith('mailto:')) {
      if (href.startsWith('http://') || href.startsWith('https://')) a.setAttribute('target', '_blank');
      return;
    }
    if (href.startsWith('#')) return;

    const topWin = window.top || window.parent;
    if (target && target !== '_self' && target !== '_top' && target !== '_parent') {
      const targetIframe = topWin.document.querySelector('iframe[name="' + target + '"]') || topWin.document.getElementById(target);
      if (targetIframe) {
        e.preventDefault();
        e.stopPropagation();
        if (topWin.resolveNormalizedPath && topWin.files) {
          const resolved = topWin.resolveNormalizedPath(href, '${childDir}');
          if (resolved && topWin.files[resolved]) topWin.renderPreviewFile(href, '${childDir}');
        }
        return;
      }
    }

    e.preventDefault();
    e.stopPropagation();
    if (topWin.renderPreviewFile) topWin.renderPreviewFile(href, '${childDir}');
  }, true);
<\/script>
`;
      childHtml += childClickInterceptor;

      const escapedHtml = childHtml
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

      return `<iframe ${before} srcdoc="${escapedHtml}" ${after}>`;
    }
    return match;
  });

  // 6. メインHTML内のパス置換
  html = replaceAttributePaths(html, currentPreviewDir);
    const mediaInterceptor = `
<script>
  (function() {
    function resolvePreviewMedia(path) {
      if (!path || typeof path !== 'string') return path;
      const trimmed = path.trim();
      if (
        trimmed.startsWith('http://') ||
        trimmed.startsWith('https://') ||
        trimmed.startsWith('data:') ||
        trimmed.startsWith('blob:')
      ) {
        return path;
      }
      const parentWin = window.parent;
      if (!parentWin || !parentWin.files) {
        console.warn('[PreviewMedia] window.parent.files にアクセスできません:', trimmed);
        return path;
      }

      // 1. 通常のパス解決
      if (typeof parentWin.resolveNormalizedPath === 'function') {
        const key = parentWin.resolveNormalizedPath(trimmed, '${currentPreviewDir}');
        if (key && parentWin.files[key]) {
          return parentWin.files[key];
        }
      }

      // 2. 見つからない場合はファイル名（末尾一致）でフォールバック検索
      const fileName = trimmed.split('/').pop().split('?')[0].toLowerCase();
      const matchedKey = Object.keys(parentWin.files).find(k => k.split('/').pop().toLowerCase() === fileName);
      if (matchedKey && parentWin.files[matchedKey]) {
        return parentWin.files[matchedKey];
      }

      console.warn('[PreviewMedia] ファイルが見つかりません:', trimmed);
      return path;
    }

    // ① img.src = ... の代入をフック
    const imgProto = HTMLImageElement.prototype;
    const srcDesc = Object.getOwnPropertyDescriptor(imgProto, 'src');
    if (srcDesc && srcDesc.set) {
      Object.defineProperty(imgProto, 'src', {
        get: function() { return srcDesc.get.call(this); },
        set: function(val) { srcDesc.set.call(this, resolvePreviewMedia(val)); },
        configurable: true
      });
    }

    // ② img.setAttribute('src', ...) をフック
    const origSetAttr = Element.prototype.setAttribute;
    Element.prototype.setAttribute = function(name, value) {
      if (this.tagName === 'IMG' && String(name).toLowerCase() === 'src') {
        value = resolvePreviewMedia(value);
      }
      return origSetAttr.call(this, name, value);
    };

    // ③ innerHTML += "<img src='...'>" 等で後から追加された img も自動で変換
    const observer = new MutationObserver(function(mutations) {
      mutations.forEach(function(mutation) {
        mutation.addedNodes.forEach(function(node) {
          if (node.nodeType !== 1) return;
          const imgs = node.tagName === 'IMG' ? [node] : node.querySelectorAll('img');
          imgs.forEach(function(img) {
            const rawSrc = img.getAttribute('src');
            if (rawSrc && !rawSrc.startsWith('data:') && !rawSrc.startsWith('blob:') && !rawSrc.startsWith('http')) {
              const resolved = resolvePreviewMedia(rawSrc);
              if (resolved !== rawSrc) {
                origSetAttr.call(img, 'src', resolved);
              }
            }
          });
        });
      });
    });

    if (document.documentElement) {
      observer.observe(document.documentElement, { childList: true, subtree: true });
    }
  })();
<\/script>
`;

  // HTMLの先頭（<head>の直後、なければ先頭）にフックを挿入してユーザーJSより先に実行させる
  if (/<head\b[^>]*>/i.test(html)) {
    html = html.replace(/<head\b[^>]*>/i, (m) => m + mediaInterceptor);
  } else {
    html = mediaInterceptor + html;
  }
  const clickInterceptor = `
<script>
  document.addEventListener('click', function(e) {
    window.focus();
    const a = e.target.closest('a');
    if (!a) return;

    const href = a.getAttribute('href');
    const target = a.getAttribute('target');
    if (!href) return;

    if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('javascript:') || href.startsWith('mailto:')) {
      if (href.startsWith('http://') || href.startsWith('https://')) a.setAttribute('target', '_blank');
      return;
    }

    if (href.startsWith('#')) {
      e.preventDefault();
      e.stopPropagation();
      if (href === '#') return;
      const targetId = href.substring(1);
      const targetEl = document.getElementById(targetId) || document.querySelector('[name="' + targetId + '"]');
      if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    if (target && target !== '_self' && target !== '_top' && target !== '_parent') {
      const targetIframe = document.querySelector('iframe[name="' + target + '"]') || document.getElementById(target);
      if (targetIframe) {
        e.preventDefault();
        e.stopPropagation();
        if (window.parent && typeof window.parent.resolveNormalizedPath === 'function') {
          const resolved = window.parent.resolveNormalizedPath(href, '${currentPreviewDir}');
          if (resolved && window.parent.files && window.parent.files[resolved]) {
            targetIframe.srcdoc = window.parent.files[resolved];
          }
        }
        return;
      }
    }

    e.preventDefault();
    e.stopPropagation();
    if (window.parent && typeof window.parent.renderPreviewFile === 'function') {
      window.parent.renderPreviewFile(href, '${currentPreviewDir}');
    }
  }, true);
<\/script>
`;

  html += clickInterceptor;

  container.innerHTML = '';
  const iframe = document.createElement('iframe');
  iframe.style.width = '100%';
  iframe.style.height = '100%';
  iframe.style.border = 'none';

  iframe.onload = () => {
    try {
      if (iframe.contentWindow) {
        iframe.contentWindow.files = files;
        iframe.contentWindow.focus();
      }
    } catch (err) {
      console.warn("Could not inject files/focus into iframe window:", err);
    }
  };

  iframe.srcdoc = html;
  container.appendChild(iframe);
};

// ==========================================
// 2. ショートカットキー設定
// ==========================================
function handleShortcutKeys(event) {
  const isCtrlOrCmd = event.ctrlKey || event.metaKey;
  if (isCtrlOrCmd) {
    const key = event.key ? event.key.toLowerCase() : '';

    // Ctrl + P / Cmd + P : プレビューを開く
    if (key === 'p') {
      event.preventDefault();
      const previewBtn = document.querySelector('button[onclick*="openInBrowser()"]');
      if (previewBtn) previewBtn.click();
    }

    // Ctrl + T / Cmd + T : タグ一覧を開閉する
    if (key === 't') {
      event.preventDefault();
      const tagListBtn = document.querySelector('.footer-toggle-btn') 
        || document.querySelector('button[onclick*="toggleFooter()"]');
      if (tagListBtn) tagListBtn.click();
    }
  }
}

window.addEventListener('keydown', handleShortcutKeys, true);

function attachShortcutToIframes() {
  const iframes = document.querySelectorAll('iframe');
  iframes.forEach(iframe => {
    try {
      iframe.contentWindow.removeEventListener('keydown', handleShortcutKeys, true);
      iframe.contentWindow.addEventListener('keydown', handleShortcutKeys, true);
    } catch (e) {}
  });
}

document.addEventListener('DOMContentLoaded', attachShortcutToIframes);
setInterval(attachShortcutToIframes, 2000);

// ==========================================
// 3. アプリケーション初期起動処理
// ==========================================
async function initCoreState() {
  const loadedFiles = await loadFilesFromStorage();
  if (loadedFiles) {
    files = loadedFiles;
  }

  renderFileList();

  const targetFile = getDefaultHtmlFile();
  if (targetFile) {
    switchFile(targetFile);
    setTimeout(() => {
      if (typeof editor !== 'undefined' && editor) {
        editor.refresh();
        editor.focus();
      }
    }, 50);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initCoreState();
});