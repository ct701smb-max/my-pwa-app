// ==========================================
// 1. CodeMirror エディタ本体初期化
// ==========================================
const editor = CodeMirror.fromTextArea(document.getElementById("code-editor"), {
  lineNumbers: true,
  mode: "htmlmixed",
  autoCloseTags: true,
  undoDepth: 200,
  lineWrapping: true,
  extraKeys: {
    "Ctrl-F": function(cm, e) { 
      if (e) e.preventDefault();
      openHeaderSearch();
    },
    "Cmd-F": function(cm, e) { 
      if (e) e.preventDefault();
      openHeaderSearch();
    },
    "Tab": function(cm) {
      if (cm.somethingSelected()) {
        cm.indentSelection("add");
      } else {
        cm.replaceSelection("  ", "end");
      }
    }
  }
});

// エディタ変更時の自動保存＆リアルタイム検索更新
editor.on("change", () => {
  if (!isBinaryMediaFile(activeFileName)) {
    files[activeFileName] = editor.getValue();
    saveToLocalStorage();
    const searchInput = document.getElementById('search-input');
    if (searchInput && searchInput.value) {
      startSearch(false);
    }
  }
});

function undo() { if (typeof editor !== 'undefined' && editor) editor.undo(); }
function redo() { if (typeof editor !== 'undefined' && editor) editor.redo(); }

// ==========================================
// 2. ピンチイン/ピンチアウトによるフォントサイズ変更
// ==========================================
(function initEditorPinchZoom(cmInstance) {
  const wrapper = cmInstance.getWrapperElement();
  let currentFontSize = 20;
  const MIN_FONT_SIZE = 12;
  const MAX_FONT_SIZE = 60;

  let startDistance = 0;
  let initialFontSizeOnTouch = currentFontSize;
  let isPinching = false;

  function getDistance(touch1, touch2) {
    const dx = touch1.clientX - touch2.clientX;
    const dy = touch1.clientY - touch2.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  }

  wrapper.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
      startDistance = getDistance(e.touches[0], e.touches[1]);
      initialFontSizeOnTouch = currentFontSize;
      isPinching = true;
    }
  }, { passive: false });

  wrapper.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2 && startDistance > 0) {
      e.preventDefault();
      const currentDistance = getDistance(e.touches[0], e.touches[1]);
      const scale = currentDistance / startDistance;

      let newFontSize = initialFontSizeOnTouch * scale;
      newFontSize = Math.max(MIN_FONT_SIZE, Math.min(MAX_FONT_SIZE, newFontSize));

      currentFontSize = newFontSize;
      wrapper.style.fontSize = `${currentFontSize}px`;
    }
  }, { passive: false });

  function handlePinchEnd() {
    if (isPinching) {
      isPinching = false;
      startDistance = 0;
      cmInstance.refresh();
    }
  }

  wrapper.addEventListener('touchend', (e) => { if (e.touches.length < 2) handlePinchEnd(); });
  wrapper.addEventListener('touchcancel', handlePinchEnd);
})(editor);

// ==========================================
// 3. 検索機能
// ==========================================
let searchOverlay = null;
let searchMatches = [];
let currentMatchIndex = -1;
let activeMarker = null;

window.addEventListener('keydown', function(e) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
    e.preventDefault();
    openHeaderSearch();
  }
});

function openHeaderSearch() {
  const container = document.getElementById('header-search-container');
  if (!container) return;
  container.classList.add('active');
  setTimeout(() => {
    const input = document.getElementById('search-input');
    if (input) {
      input.focus();
      input.select();
    }
  }, 50);
}

function toggleHeaderSearch(event) {
  if (event) event.stopPropagation();
  const container = document.getElementById('header-search-container');
  if (!container) return;

  if (container.classList.contains('active')) {
    container.classList.remove('active');
  } else {
    openHeaderSearch();
  }
}

function handleOutsideClickOrTouch(event) {
  const container = document.getElementById('header-search-container');
  const searchBtn = document.querySelector('.search-toggle-btn');
  if (!container) return;

  if (container.classList.contains('active')) {
    const isInsideContainer = container.contains(event.target);
    const isSearchBtn = searchBtn && searchBtn.contains(event.target);
    if (!isInsideContainer && !isSearchBtn) {
      container.classList.remove('active');
    }
  }
}

if (window.PointerEvent) {
  document.addEventListener('pointerdown', handleOutsideClickOrTouch);
} else {
  document.addEventListener('touchstart', handleOutsideClickOrTouch);
  document.addEventListener('click', handleOutsideClickOrTouch);
}

function handleSearchKey(event) {
  if (event.key === "Enter") {
    event.preventDefault();
    if (event.shiftKey) { findPrev(); } else { findNext(); }
  }
}

function clearSearch() {
  if (typeof editor !== 'undefined' && editor) {
    if (searchOverlay) { editor.removeOverlay(searchOverlay); searchOverlay = null; }
    if (activeMarker) { activeMarker.clear(); activeMarker = null; }
  }
  searchMatches = [];
  currentMatchIndex = -1;
  updateSearchCounter(0, 0);
}

function createSearchOverlay(query) {
  return {
    token: function(stream) {
      query = query.toLowerCase();
      if (stream.string.substr(stream.pos).toLowerCase().indexOf(query) === 0) {
        for (var i = 0; i < query.length; i++) { stream.next(); }
        return "custom-search-match";
      } else {
        stream.next();
        while (stream.pos < stream.string.length) {
          if (stream.string.substr(stream.pos).toLowerCase().indexOf(query) === 0) break;
          stream.next();
        }
      }
    }
  };
}

function startSearch(shouldJump = true) {
  const query = document.getElementById('search-input').value;
  clearSearch();
  if (!query || typeof editor === 'undefined' || !editor) return;

  editor.refresh();
  searchOverlay = createSearchOverlay(query);
  editor.addOverlay(searchOverlay);

  const cursor = editor.getSearchCursor(new RegExp(escapeRegExp(query), "i"));
  while (cursor.findNext()) {
    searchMatches.push({ from: cursor.from(), to: cursor.to() });
  }

  if (searchMatches.length > 0) {
    currentMatchIndex = 0;
    if (shouldJump) {
      selectAndScrollToMatch(0);
    } else {
      highlightMatch(0);
      updateSearchCounter(1, searchMatches.length);
    }
  }
}

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function highlightMatch(index) {
  if (index < 0 || index >= searchMatches.length || typeof editor === 'undefined' || !editor) return;
  const match = searchMatches[index];
  if (activeMarker) activeMarker.clear();
  activeMarker = editor.markText(match.from, match.to, { className: "cm-custom-search-match-active" });
}

function selectAndScrollToMatch(index) {
  if (index < 0 || index >= searchMatches.length || typeof editor === 'undefined' || !editor) return;
  const match = searchMatches[index];
  
  editor.refresh();
  highlightMatch(index);
  editor.setCursor(match.from);
  editor.scrollIntoView({ from: match.from, to: match.to }, 50);
  window.scrollTo(0, 0);

  updateSearchCounter(index + 1, searchMatches.length);
}

function findNext() {
  if (searchMatches.length === 0) return;
  currentMatchIndex = (currentMatchIndex + 1) % searchMatches.length;
  selectAndScrollToMatch(currentMatchIndex);
}

function findPrev() {
  if (searchMatches.length === 0) return;
  currentMatchIndex = (currentMatchIndex - 1 + searchMatches.length) % searchMatches.length;
  selectAndScrollToMatch(currentMatchIndex);
}

function updateSearchCounter(current, total) {
  const counterEl = document.getElementById('search-counter');
  if (!counterEl) return;
  if (total === 0) {
    counterEl.textContent = "0 / 0";
    counterEl.style.color = "#6c7086";
  } else {
    counterEl.textContent = `${current} / ${total}`;
    counterEl.style.color = "#41bd37";
  }
}
