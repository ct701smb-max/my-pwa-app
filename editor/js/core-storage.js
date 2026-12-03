// ==========================================
// 1. コア状態管理 & IndexedDB ストレージ
// ==========================================
let files = {
  "index.html": `<!DOCTYPE html>\n`,
  "style.css": `body {\n  background-color: #fff; /*背景の色*/\n  color: #000; /*文字の色*/\n}`,
  "script.js": `console.log("Web Studio Initialized!");\n`
};
let activeFileName = "index.html";

const DB_NAME = 'WebStudioDB';
const DB_VERSION = 1;
const STORE_NAME = 'files_store';
const FILES_KEY = 'web_studio_files_v4';

// IndexedDB の初期化・取得
function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = (e) => resolve(e.target.result);
    request.onerror = (e) => reject(e.target.error);
  });
}

// データの読み込み
async function loadFilesFromStorage() {
  try {
    const db = await openDatabase();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.get(FILES_KEY);
      request.onsuccess = () => {
        if (request.result) {
          resolve(request.result);
        } else {
          // バックアップ：旧localStorageからの移行チェック
          const legacyFiles = localStorage.getItem('web_studio_files_v3');
          if (legacyFiles) {
            try {
              resolve(JSON.parse(legacyFiles));
              return;
            } catch (err) {}
          }
          resolve(null);
        }
      };
      request.onerror = () => resolve(null);
    });
  } catch (e) {
    console.warn("IndexedDB へのアクセスに失敗したため、初期値を使用します", e);
    return null;
  }
}

// データの保存
async function saveFilesToStorage(data) {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const request = store.put(data, FILES_KEY);
      request.onsuccess = () => resolve(true);
      request.onerror = (e) => reject(e.target.error);
    });
  } catch (e) {
    console.error("ストレージへの保存に失敗しました", e);
    return false;
  }
}

// 既存コード互換用の保存ラッパー
async function saveToLocalStorage() {
  try {
    await saveFilesToStorage(files);
  } catch (e) {
    console.error("ファイルの保存に失敗しました:", e);
  }
}

// ==========================================
// 2. ファイル形式・MIMEタイプ判定ヘルパー
// ==========================================
function isImageFile(fileName) { return /\.(png|jpe?g|gif|svg|webp|avif|bmp|ico)$/i.test(fileName); }
function isAudioFile(fileName) { return /\.(mp3|wav|ogg|m4a|aac)$/i.test(fileName); }
function isVideoFile(fileName) { return /\.(mp4|webm|ogv)$/i.test(fileName); }
function isPdfFile(fileName) { return /\.pdf$/i.test(fileName); }

function isBinaryMediaFile(fileName) {
  return isImageFile(fileName) || isAudioFile(fileName) || isVideoFile(fileName) || isPdfFile(fileName);
}

function getMimeType(fileName) {
  const ext = fileName.split('.').pop().toLowerCase();
  const mimeMap = {
    'png': 'image/png', 'jpg': 'image/jpeg', 'jpeg': 'image/jpeg',
    'gif': 'image/gif', 'svg': 'image/svg+xml', 'webp': 'image/webp',
    'avif': 'image/avif', 'bmp': 'image/bmp', 'ico': 'image/x-icon',
    'pdf': 'application/pdf', 'mp3': 'audio/mpeg', 'wav': 'audio/wav',
    'ogg': 'audio/ogg', 'm4a': 'audio/mp4', 'aac': 'audio/aac',
    'mp4': 'video/mp4', 'webm': 'video/webm', 'ogv': 'video/ogg'
  };
  return mimeMap[ext] || 'application/octet-stream';
}

function getDefaultHtmlFile() {
  const fileNames = Object.keys(files);
  const htmlFile = fileNames.find(name => name.toLowerCase().endsWith('.html'));
  if (htmlFile) return htmlFile;
  
  const firstFile = fileNames.find(name => !name.endsWith('/') && (!files[name] || typeof files[name] !== 'object' || !files[name].isFolder));
  return firstFile || null;
}