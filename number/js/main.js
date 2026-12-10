document.addEventListener('DOMContentLoaded', () => {
  // --- 1. 指定したIDのモーダルを開く ---
  window.openModal = (modalId) => {
    const targetModal = document.getElementById(modalId);
    if (targetModal) {
      targetModal.removeAttribute('hidden');
    }
  };

  // --- 2. 指定したIDのモーダルを閉じる ---
  window.closeModal = (modalId) => {
    const targetModal = document.getElementById(modalId);
    if (targetModal) {
      targetModal.setAttribute('hidden', '');
    }
  };

  // --- 3. モーダルを切り替える（解説メニュー → 各解説へ） ---
  window.switchModal = (fromModalId, toModalId) => {
    window.closeModal(fromModalId);
    window.openModal(toModalId);
  };

  // --- 4 & 5. 「閉じる」ボタン（.close-btn）と背景クリックを document 全体で監視 ---
  document.addEventListener('click', (e) => {
    // 閉じるボタンが押された場合
    if (e.target.closest('.close-btn')) {
      const modal = e.target.closest('.modal');
      if (modal) {
        modal.setAttribute('hidden', '');
      }
    }
    // 背景（.modal 自体）がクリックされた場合
    if (e.target.classList.contains('modal')) {
      e.target.setAttribute('hidden', '');
    }
  });
});

// --- タブ切り替え ---
function switchTab(tabId) {
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    
  if (tabId === 'graph' && typeof drawGraphAndTable === 'function') { initGraphEvents(); drawGraphAndTable(); }
    
  const panels = document.querySelectorAll('.panel, .tab-content');
  panels.forEach(panel => {
    panel.classList.remove('active');
    panel.style.display = 'none';
  });

  if (window.event && window.event.currentTarget) {
    window.event.currentTarget.classList.add('active');
  }

  let target = document.getElementById(tabId) || document.getElementById('tab-' + tabId);

  if (target) {
    target.classList.add('active');
    target.style.display = 'block';

    if (tabId === 'size' && typeof convertUnit === 'function') convertUnit('size');
    if (tabId === 'capacity' && typeof convertUnit === 'function') convertUnit('capacity');
  }
}

// --- スマホ用ハンバーガーメニューの開閉 ---
function toggleNavMenu() {
  const tabs = document.getElementById('nav-tabs');
  const btn = document.getElementById('hamburger-btn');
  if (!tabs || !btn) return;

  const isOpen = tabs.classList.toggle('open');
  btn.classList.toggle('open', isOpen);
  btn.setAttribute('aria-expanded', isOpen);
}

// --- タブ切り替え ---
function switchTab(tabId) {
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  
  const panels = document.querySelectorAll('.panel, .tab-content');
  panels.forEach(panel => {
    panel.classList.remove('active');
    panel.style.display = 'none';
  });

  if (window.event && window.event.currentTarget) {
    window.event.currentTarget.classList.add('active');
  }

  let target = document.getElementById(tabId) || document.getElementById('tab-' + tabId);

  if (target) {
    target.classList.add('active');
    target.style.display = 'block';

    if (tabId === 'size' && typeof convertUnit === 'function') convertUnit('size');
    if (tabId === 'capacity' && typeof convertUnit === 'function') convertUnit('capacity');
  }

  // ★スマホでメニューが開いていたら、タブ選択後に自動で閉じる
  const tabs = document.getElementById('nav-tabs');
  const btn = document.getElementById('hamburger-btn');
  if (tabs && tabs.classList.contains('open')) {
    tabs.classList.remove('open');
    if (btn) {
      btn.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    }
  }
}