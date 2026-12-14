//puzzle.js
let CELL_SIZE = 42;
const GAP_SIZE = 3;
let STEP = CELL_SIZE + GAP_SIZE;
let BOARD_ROWS = 6;
const BOARD_COLS = 5;
let REQUIRED_PIECES = 5;
let TRAY_SCALE = 0.6;

let currentMode = 'Hard';
let hardStageStep = 1;

const targetUrl = String.fromCharCode(104,116,116,112,115,58,47,47,100,111,99,115,46,103,111,111,103,108,101,46,99,111,109,47,102,111,114,109,115,47,100,47,101,47,49,70,65,73,112,81,76,83,99,107,114,117,121,106,104,68,122,110,120,112,73,85,122,84,50,83,85,65,68,116,115,120,77,57,79,84,99,109,82,54,56,84,108,95,73,113,111,50,65,72,110,69,66,78,56,119,47,118,105,101,119,102,111,114,109);

const displayUrl = "https://docs.google.com/spreadsheets/d/1OXCxszi_UR4tgxr9Mtv04KcWD6AcIHY7MVECnk9sYu4/edit?gid=61667610#gid=61667610";

const ubongoStageEl = document.getElementById('ubongo-stage');
const boardOuter = document.getElementById('board-outer');
const boardGrid = document.getElementById('board-grid');
const tray = document.getElementById('tray');
const btnRotate = document.getElementById('btn-rotate');
const btnFlip = document.getElementById('btn-flip');
const btnAutoSolve = document.getElementById('evlos');

let boardState = Array(BOARD_ROWS).fill(null).map(() => Array(BOARD_COLS).fill(null));
let selectedPiece = null;
let isCleared = false;
let isAutoSolving = false;
let pieceInstances = [];
let currentSolution = [];

const piecesData = [
  { id: 'p1',  colorClass: 'p1',  shape: [[1,1,1,1,1]] },             // I
  { id: 'p2',  colorClass: 'p2',  shape: [[1,0],[1,0],[1,0],[1,1]] },  // L
  { id: 'p3',  colorClass: 'p3',  shape: [[1,1],[1,1],[1,0]] },       // P
  { id: 'p4',  colorClass: 'p4',  shape: [[0,1],[1,1],[1,0],[1,0]] },  // N
  { id: 'p5',  colorClass: 'p5',  shape: [[0,1],[1,1],[0,1],[0,1]] },  // Y
  { id: 'p6',  colorClass: 'p6',  shape: [[1,1,1],[0,1,0],[0,1,0]] },  // T
  { id: 'p7',  colorClass: 'p7',  shape: [[0,1,1],[1,1,0],[0,1,0]] },  // F
  { id: 'p8',  colorClass: 'p8',  shape: [[1,0,0],[1,0,0],[1,1,1]] },  // V
  { id: 'p9',  colorClass: 'p9',  shape: [[1,0,0],[1,1,0],[0,1,1]] },  // W
  { id: 'p10', colorClass: 'p10', shape: [[1,1,0],[0,1,0],[0,1,1]] },  // Z
  { id: 'p11', colorClass: 'p11', shape: [[1,0,1],[1,1,1]] },          // U
  { id: 'p12', colorClass: 'p12', shape: [[0,1,0],[1,1,1],[0,1,0]] }   // X
];

function updateLayoutMetrics() {
  const isMobile = window.innerWidth <= 920;

  if (!isMobile) {
    CELL_SIZE = (BOARD_ROWS >= 12) ? 32 : ((BOARD_ROWS > 5) ? 36 : 42);
    STEP = CELL_SIZE + GAP_SIZE;
    TRAY_SCALE = 0.6;

    tray.style.width = '550px';
    tray.style.height = (BOARD_ROWS >= 12) ? '435px' : ((BOARD_ROWS > 5) ? '395px' : '365px');

    const cols = 4;
    const rows = 3;
    const colWidth = 550 / cols;
    const rowHeight = parseInt(tray.style.height, 10) / rows;

    piecesData.forEach((data, i) => {
      const c = i % cols;
      const r = Math.floor(i / cols);
      data.initX = c * colWidth + 10;
      data.initY = r * rowHeight + 10;
    });
  } else {
    tray.style.width = '100%';
    const trayWidth = tray.clientWidth || Math.max(280, window.innerWidth - 36);

    CELL_SIZE = Math.min(44, Math.max(30, Math.floor((trayWidth - 20) / 5) - GAP_SIZE));
    STEP = CELL_SIZE + GAP_SIZE;

    const cols = 3;
    const rows = 4;
    const colWidth = trayWidth / cols;
    const maxPieceFullWidth = 5 * CELL_SIZE + 4 * GAP_SIZE;

    TRAY_SCALE = Math.min(0.55, Math.max(0.32, (colWidth - 10) / maxPieceFullWidth));
    const rowHeight = Math.max(66, Math.ceil((3 * CELL_SIZE + 2 * GAP_SIZE) * TRAY_SCALE + 18));
    const trayHeight = rowHeight * rows + 8;

    tray.style.height = `${trayHeight}px`;

    piecesData.forEach((data, i) => {
      const c = i % cols;
      const r = Math.floor(i / cols);
      data.initX = c * colWidth + 8;
      data.initY = r * rowHeight + 8;
    });
  }

  const boardInnerWidth = CELL_SIZE * BOARD_COLS + GAP_SIZE * (BOARD_COLS - 1);
  const boardInnerHeight = CELL_SIZE * BOARD_ROWS + GAP_SIZE * (BOARD_ROWS - 1);
  boardOuter.style.width = `${boardInnerWidth + 12}px`;
  boardOuter.style.height = `${boardInnerHeight + 12}px`;
  boardGrid.style.gridTemplateColumns = `repeat(${BOARD_COLS}, ${CELL_SIZE}px)`;
  boardGrid.style.gridTemplateRows = `repeat(${BOARD_ROWS}, ${CELL_SIZE}px)`;

  document.querySelectorAll('.cell').forEach(cell => {
    cell.style.width = `${CELL_SIZE}px`;
    cell.style.height = `${CELL_SIZE}px`;
  });

  const boardRect = boardOuter.getBoundingClientRect();
  const trayRect = tray.getBoundingClientRect();

  pieceInstances.forEach((p, i) => {
    p.initX = piecesData[i].initX;
    p.initY = piecesData[i].initY;
    p.render();

    if (p.placedR !== null) {
      const snapLeft = (boardRect.left + 6 + p.placedC * STEP) - trayRect.left;
      const snapTop = (boardRect.top + 6 + p.placedR * STEP) - trayRect.top;
      p.element.style.left = `${snapLeft}px`;
      p.element.style.top = `${snapTop}px`;
    } else {
      p.updateScale(TRAY_SCALE);
      p.element.style.left = `${p.initX}px`;
      p.element.style.top = `${p.initY}px`;
    }
  });
}

window.addEventListener('resize', () => {
  if (ubongoStageEl.style.display === 'block') {
    updateLayoutMetrics();
  }
});

function selectPiece(piece) {
  if (isCleared || isAutoSolving) return;
  if (selectedPiece && selectedPiece !== piece) {
    selectedPiece.element.classList.remove('selected');
  }
  selectedPiece = piece;
  if (selectedPiece) {
    selectedPiece.element.classList.add('selected');
    btnRotate.disabled = false;
    btnFlip.disabled = false;
  } else {
    btnRotate.disabled = true;
    btnFlip.disabled = true;
  }
}

btnRotate.addEventListener('click', (e) => {
  e.stopPropagation();
  if (selectedPiece && !isCleared && !isAutoSolving) {
    selectedPiece.rotate();
  }
});

btnFlip.addEventListener('click', (e) => {
  e.stopPropagation();
  if (selectedPiece && !isCleared && !isAutoSolving) {
    selectedPiece.flip();
  }
});

if (btnAutoSolve) {
  btnAutoSolve.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!isCleared && !isAutoSolving) {
      autoSolvePuzzle();
    }
  });
}

// キーボードショートカット（R: 回転 / F: 反転）
document.addEventListener('keydown', (e) => {
  if (ubongoStageEl.style.display !== 'block' || isCleared || isAutoSolving || !selectedPiece) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;

  const key = e.key.toLowerCase();
  if (key === 'r') {
    e.preventDefault();
    selectedPiece.rotate();
  } else if (key === 'f') {
    e.preventDefault();
    selectedPiece.flip();
  }
});

function getOrientations(shape) {
  const orientations = [];
  let curr = shape;
  for (let i = 0; i < 4; i++) {
    const rLen = curr.length;
    const cLen = curr[0].length;
    const rot = Array(cLen).fill(null).map((_, c) =>
      Array(rLen).fill(null).map((__, r) => curr[rLen - 1 - r][c])
    );
    const flipped = curr.map(row => [...row].reverse());
    [curr, flipped].forEach(cand => {
      const str = JSON.stringify(cand);
      if (!orientations.some(o => JSON.stringify(o) === str)) {
        orientations.push(cand);
      }
    });
    curr = rot;
  }
  return orientations;
}

const allOrientations = {};
piecesData.forEach(p => {
  allOrientations[p.id] = getOrientations(p.shape);
});

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// 分断された空きマス領域がすべて5の倍数マスになっているか高速判定
function hasValidEmptyRegions(simBoard) {
  const visited = Array.from({ length: BOARD_ROWS }, () => new Uint8Array(BOARD_COLS));
  const queueR = new Int16Array(BOARD_ROWS * BOARD_COLS);
  const queueC = new Int16Array(BOARD_ROWS * BOARD_COLS);

  for (let r = 0; r < BOARD_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS; c++) {
      if (simBoard[r][c] === null && visited[r][c] === 0) {
        let head = 0;
        let tail = 0;
        visited[r][c] = 1;
        queueR[tail] = r;
        queueC[tail] = c;
        tail++;

        while (head < tail) {
          const cr = queueR[head];
          const cc = queueC[head];
          head++;

          if (cr > 0 && simBoard[cr - 1][cc] === null && visited[cr - 1][cc] === 0) {
            visited[cr - 1][cc] = 1;
            queueR[tail] = cr - 1;
            queueC[tail] = cc;
            tail++;
          }
          if (cr + 1 < BOARD_ROWS && simBoard[cr + 1][cc] === null && visited[cr + 1][cc] === 0) {
            visited[cr + 1][cc] = 1;
            queueR[tail] = cr + 1;
            queueC[tail] = cc;
            tail++;
          }
          if (cc > 0 && simBoard[cr][cc - 1] === null && visited[cr][cc - 1] === 0) {
            visited[cr][cc - 1] = 1;
            queueR[tail] = cr;
            queueC[tail] = cc - 1;
            tail++;
          }
          if (cc + 1 < BOARD_COLS && simBoard[cr][cc + 1] === null && visited[cr][cc + 1] === 0) {
            visited[cr][cc + 1] = 1;
            queueR[tail] = cr;
            queueC[tail] = cc + 1;
            tail++;
          }
        }

        if (tail % 5 !== 0) return false;
      }
    }
  }
  return true;
}

// 同じ行または同じ列に黒マスが4つ以上並ばないか判定
function hasValidBlockedLineLimit(simBoard) {
  const colCounts = new Uint8Array(BOARD_COLS);
  for (let r = 0; r < BOARD_ROWS; r++) {
    let rowCount = 0;
    for (let c = 0; c < BOARD_COLS; c++) {
      if (simBoard[r][c] === 'BLOCKED') {
        rowCount++;
        colCounts[c]++;
        if (rowCount >= 4 || colCounts[c] >= 4) {
          return false;
        }
      }
    }
  }
  return true;
}

function generateSolvableBoard() {
  const canSimPlace = (simBoard, shape, r, c) => {
    if (r + shape.length > BOARD_ROWS || c + shape[0].length > BOARD_COLS) return false;
    for (let dr = 0; dr < shape.length; dr++) {
      for (let dc = 0; dc < shape[0].length; dc++) {
        if (shape[dr][dc] === 1 && simBoard[r + dr][c + dc] !== null) return false;
      }
    }
    return true;
  };

  const simPlace = (simBoard, shape, r, c, val) => {
    for (let dr = 0; dr < shape.length; dr++) {
      for (let dc = 0; dc < shape[0].length; dc++) {
        if (shape[dr][dc] === 1) simBoard[r + dr][c + dc] = val;
      }
    }
  };

  const totalCells = BOARD_ROWS * BOARD_COLS;
  const blockedCount = totalCells - REQUIRED_PIECES * 5;

  // 欠けマス（黒マス）を先にランダム配置し、残りを左上優先探索＋5の倍数枝刈りで高速充填
  for (let maskAttempt = 0; maskAttempt < 80; maskAttempt++) {
    const simBoard = Array(BOARD_ROWS).fill(null).map(() => Array(BOARD_COLS).fill(null));
    const blockedSet = new Set();

    if (blockedCount > 0) {
      const allCoords = [];
      for (let r = 0; r < BOARD_ROWS; r++) {
        for (let c = 0; c < BOARD_COLS; c++) {
          allCoords.push([r, c]);
        }
      }
      const pickedBlocked = shuffleArray(allCoords).slice(0, blockedCount);
      for (const [br, bc] of pickedBlocked) {
        simBoard[br][bc] = 'BLOCKED';
        blockedSet.add(`${br},${bc}`);
      }
    }

    // 同じ行・列に黒マスが4つ以上並ばないこと、かつ空き領域がすべて5の倍数であることを確認
    if (!hasValidBlockedLineLimit(simBoard)) continue;
    if (!hasValidEmptyRegions(simBoard)) continue;

    const chosenPieces = shuffleArray(piecesData).slice(0, REQUIRED_PIECES);
    const solutionSteps = [];
    const usedIds = new Set();
    let stepOps = 0;

    const solveFromTopLeft = () => {
      if (stepOps > 15000) return false;

      let targetR = -1;
      let targetC = -1;
      for (let r = 0; r < BOARD_ROWS; r++) {
        for (let c = 0; c < BOARD_COLS; c++) {
          if (simBoard[r][c] === null) {
            targetR = r;
            targetC = c;
            break;
          }
        }
        if (targetR !== -1) break;
      }

      if (targetR === -1) return true;

      for (const p of chosenPieces) {
        if (usedIds.has(p.id)) continue;
        const orients = shuffleArray(allOrientations[p.id]);
        for (const shape of orients) {
          const firstCol = shape[0].indexOf(1);
          const placeC = targetC - firstCol;
          if (placeC < 0) continue;

          if (canSimPlace(simBoard, shape, targetR, placeC)) {
            stepOps++;
            simPlace(simBoard, shape, targetR, placeC, p.id);
            usedIds.add(p.id);
            solutionSteps.push({
              id: p.id,
              shape: shape.map(row => [...row]),
              r: targetR,
              c: placeC
            });

            if (hasValidEmptyRegions(simBoard) && solveFromTopLeft()) {
              return true;
            }

            solutionSteps.pop();
            usedIds.delete(p.id);
            simPlace(simBoard, shape, targetR, placeC, null);
          }
        }
      }
      return false;
    };

    if (solveFromTopLeft()) {
      currentSolution = solutionSteps;
      return blockedSet;
    }
  }

  // フォールバック用の確定解盤面（同一行・列に4つ以上並ばないよう下段2行に分散配置）
  const fallback = new Set();
  for (let i = 0; i < blockedCount; i++) {
    const r = BOARD_ROWS - 1 - Math.floor(i / 3);
    const c = i % BOARD_COLS;
    fallback.add(`${r},${c}`);
  }
  currentSolution = [];
  return fallback;
}


// 現在の空きマスから残りの解を探索（プレイヤーの途中配置を活かせる場合用）
function findRemainingSolution() {
  const simBoard = boardState.map(row => [...row]);
  const unusedPieces = pieceInstances.filter(p => p.placedR === null);

  let emptyCount = 0;
  for (let r = 0; r < BOARD_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS; c++) {
      if (simBoard[r][c] === null) emptyCount++;
    }
  }

  if (emptyCount === 0) return [];
  if (emptyCount % 5 !== 0) return null;
  const needed = emptyCount / 5;
  if (unusedPieces.length < needed) return null;
  if (!hasValidEmptyRegions(simBoard)) return null;

  const canSimPlace = (shape, r, c) => {
    if (r + shape.length > BOARD_ROWS || c + shape[0].length > BOARD_COLS) return false;
    for (let dr = 0; dr < shape.length; dr++) {
      for (let dc = 0; dc < shape[0].length; dc++) {
        if (shape[dr][dc] === 1 && simBoard[r + dr][c + dc] !== null) return false;
      }
    }
    return true;
  };

  const simPlace = (shape, r, c, val) => {
    for (let dr = 0; dr < shape.length; dr++) {
      for (let dc = 0; dc < shape[0].length; dc++) {
        if (shape[dr][dc] === 1) simBoard[r + dr][c + dc] = val;
      }
    }
  };

  const steps = [];
  const usedIds = new Set();
  let ops = 0;

  const solve = () => {
    if (ops > 40000) return false;

    let targetR = -1;
    let targetC = -1;
    for (let r = 0; r < BOARD_ROWS; r++) {
      for (let c = 0; c < BOARD_COLS; c++) {
        if (simBoard[r][c] === null) {
          targetR = r;
          targetC = c;
          break;
        }
      }
      if (targetR !== -1) break;
    }

    if (targetR === -1) return true;

    for (const p of unusedPieces) {
      if (usedIds.has(p.id)) continue;
      for (const shape of allOrientations[p.id]) {
        const firstCol = shape[0].indexOf(1);
        const placeC = targetC - firstCol;
        if (placeC < 0) continue;

        if (canSimPlace(shape, targetR, placeC)) {
          ops++;
          simPlace(shape, targetR, placeC, p.id);
          usedIds.add(p.id);
          steps.push({
            id: p.id,
            shape: shape.map(row => [...row]),
            r: targetR,
            c: placeC
          });

          if (hasValidEmptyRegions(simBoard) && solve()) return true;

          steps.pop();
          usedIds.delete(p.id);
          simPlace(shape, targetR, placeC, null);
        }
      }
    }
    return false;
  };

  return solve() ? steps : null;
}

function autoSolvePuzzle() {
  if (isCleared || isAutoSolving) return;
  isAutoSolving = true;
  selectPiece(null);
  btnRotate.disabled = true;
  btnFlip.disabled = true;
  if (btnAutoSolve) {
    btnAutoSolve.disabled = true;
    btnAutoSolve.style.pointerEvents = 'none';
  }

  let plan = findRemainingSolution();

  // 途中配置から解けない状態なら、一旦すべてトレイに戻して初期正解パターンを使用
  if (!plan) {
    pieceInstances.forEach(p => {
      if (p.placedR !== null) {
        p.resetPosition();
      }
    });
    plan = currentSolution.length > 0 ? currentSolution : findRemainingSolution();
  }

  if (!plan || plan.length === 0) {
    isAutoSolving = false;
    if (btnAutoSolve) {
      btnAutoSolve.disabled = false;
      btnAutoSolve.style.pointerEvents = 'auto';
    }
    checkClear();
    return;
  }

  plan.forEach((step, idx) => {
    setTimeout(() => {
      const piece = pieceInstances.find(p => p.id === step.id);
      if (piece) {
        if (piece.placedR !== null) piece.removeFromBoard();
        piece.shape = step.shape.map(row => [...row]);
        piece.render();
        piece.placeOnBoard(
          step.r,
          step.c,
          boardOuter.getBoundingClientRect(),
          tray.getBoundingClientRect()
        );
      }

      if (idx === plan.length - 1) {
        isAutoSolving = false;
        checkClear();
      }
    }, idx * 200);
  });
}

function setupPuzzleStage() {
  if (currentMode === 'Easy') {
    BOARD_ROWS = 11;
    REQUIRED_PIECES = 10;
    document.getElementById('stage-title').innerText = "パズル認証(HARD)";
    document.getElementById('stage-desc').innerText = "12種類のピースから正しいピースを選び、白い50マスをすべて埋めてください。";
  } else {
    if (hardStageStep === 1) {
      BOARD_ROWS = 6;
      REQUIRED_PIECES = 5;
      document.getElementById('stage-title').innerText = "パズル認証(EASY)";
      document.getElementById('stage-desc').innerText = "12種類のピースから正しいピースを選び、白い25マスをすべて埋めてください。";
    } else {
      BOARD_ROWS = 13;
      REQUIRED_PIECES = 12;
      document.getElementById('stage-title').innerText = "パズル認証 (HELL)";
      document.getElementById('stage-desc').innerText = "最終ステージ：12種類のピースすべてを使い、白い60マスをすべて埋めてください。";
    }
  }

  isCleared = false;
  isAutoSolving = false;
  if (btnAutoSolve) {
    btnAutoSolve.disabled = false;
    btnAutoSolve.style.pointerEvents = 'auto';
  }
  selectPiece(null);
  document.querySelectorAll('.piece').forEach(el => el.remove());
  pieceInstances = [];

  document.getElementById('tray-header').innerText = "パーツトレイ (12 ピース)";
  document.getElementById('control-buttons').style.visibility = "visible";
  document.getElementById('tray-instructions').style.visibility = "visible";
  document.getElementById('clear-result').style.display = "none";

  updateLayoutMetrics();

  const blockedSet = generateSolvableBoard();

  boardGrid.innerHTML = '';
  boardState = Array(BOARD_ROWS).fill(null).map(() => Array(BOARD_COLS).fill(null));

  for (let r = 0; r < BOARD_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.style.width = `${CELL_SIZE}px`;
      cell.style.height = `${CELL_SIZE}px`;
      if (blockedSet.has(`${r},${c}`)) {
        cell.classList.add('blocked');
        boardState[r][c] = 'BLOCKED';
      } else {
        cell.addEventListener('click', () => {
          if (!selectedPiece || isCleared || isAutoSolving) return;
          tryTapPlace(selectedPiece, r, c);
        });
      }
      boardGrid.appendChild(cell);
    }
  }

  piecesData.forEach(data => {
    const p = new Piece(data);
    pieceInstances.push(p);
  });
}

function initPuzzle(mode = 'Hard') {
  currentMode = mode;
  hardStageStep = 1;
  setupPuzzleStage();
}

function tryTapPlace(piece, tapR, tapC) {
  const wasPlaced = piece.placedR !== null;
  const oldR = piece.placedR;
  const oldC = piece.placedC;
  if (wasPlaced) piece.removeFromBoard();

  const h = piece.shape.length;
  const w = piece.shape[0].length;
  const candidates = [
    [tapR, tapC],
    [tapR - Math.floor(h / 2), tapC - Math.floor(w / 2)],
    [tapR - (h - 1), tapC],
    [tapR, tapC - (w - 1)],
    [tapR - (h - 1), tapC - (w - 1)]
  ];

  for (const [candR, candC] of candidates) {
    if (piece.canPlace(candR, candC)) {
      piece.placeOnBoard(candR, candC, boardOuter.getBoundingClientRect(), tray.getBoundingClientRect());
      checkClear();
      return;
    }
  }

  if (wasPlaced) {
    piece.placeOnBoard(oldR, oldC, boardOuter.getBoundingClientRect(), tray.getBoundingClientRect());
  }
}

class Piece {
  constructor(data) {
    this.id = data.id;
    this.colorClass = data.colorClass;
    this.shape = data.shape;
    this.initX = data.initX;
    this.initY = data.initY;

    this.placedR = null;
    this.placedC = null;
    this.currentScale = TRAY_SCALE;

    this.element = document.createElement('div');
    this.element.className = `piece ${this.colorClass}`;
    tray.appendChild(this.element);

    this.render();
    this.resetPosition();
    this.initDrag();
  }

  render() {
    this.element.innerHTML = '';
    const grid = document.createElement('div');
    grid.className = 'piece-grid';
    grid.style.gridTemplateRows = `repeat(${this.shape.length}, ${CELL_SIZE}px)`;
    grid.style.gridTemplateColumns = `repeat(${this.shape[0].length}, ${CELL_SIZE}px)`;

    for (let r = 0; r < this.shape.length; r++) {
      for (let c = 0; c < this.shape[0].length; c++) {
        const block = document.createElement('div');
        block.style.width = `${CELL_SIZE}px`;
        block.style.height = `${CELL_SIZE}px`;
        if (this.shape[r][c] === 1) {
          block.className = 'block';
        } else {
          block.style.visibility = 'hidden';
        }
        grid.appendChild(block);
      }
    }
    this.element.appendChild(grid);
    this.updateScale(this.currentScale);
  }

  updateScale(scale) {
    this.currentScale = scale;
    this.element.style.transform = `scale(${scale})`;
  }

  rotate() {
    if (this.placedR !== null) this.removeFromBoard();

    const rows = this.shape.length;
    const cols = this.shape[0].length;
    let rotated = Array(cols).fill(null).map(() => Array(rows).fill(0));

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        rotated[c][rows - 1 - r] = this.shape[r][c];
      }
    }
    this.shape = rotated;
    this.render();
    this.resetPosition();
  }

  flip() {
    if (this.placedR !== null) this.removeFromBoard();

    this.shape = this.shape.map(row => [...row].reverse());
    this.render();
    this.resetPosition();
  }

  resetPosition() {
    this.removeFromBoard();
    this.updateScale(TRAY_SCALE);
    this.element.style.left = `${this.initX}px`;
    this.element.style.top = `${this.initY}px`;
  }

  initDrag() {
    let isDragging = false;
    let startPointerX, startPointerY;
    let grabOffsetRatioX = 0.5, grabOffsetRatioY = 0.5;
    let hasDragged = false;
    let wasAlreadySelected = false;

    this.element.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      if (isCleared || isAutoSolving) return;
      selectPiece(this);
      this.flip();
    });

    this.element.addEventListener('pointerdown', (e) => {
      if (e.button === 2 || isCleared || isAutoSolving) return;

      wasAlreadySelected = (selectedPiece === this);
      selectPiece(this);

      isDragging = true;
      hasDragged = false;
      startPointerX = e.clientX;
      startPointerY = e.clientY;

      const rect = this.element.getBoundingClientRect();

      grabOffsetRatioX = (e.clientX - rect.left) / rect.width;
      grabOffsetRatioY = (e.clientY - rect.top) / rect.height;

      this.element.setPointerCapture(e.pointerId);
    });

    this.element.addEventListener('pointermove', (e) => {
      if (!isDragging || isCleared || isAutoSolving) return;

      const dx = e.clientX - startPointerX;
      const dy = e.clientY - startPointerY;

      if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
        if (!hasDragged) {
          hasDragged = true;
          if (this.placedR !== null) {
            this.removeFromBoard();
          }
        }
      }

      if (!hasDragged) return;

      const boardRect = boardOuter.getBoundingClientRect();
      const trayRect = tray.getBoundingClientRect();

      const touchLift = (e.pointerType === 'touch') ? 45 : 0;
      const effectiveY = e.clientY - touchLift;

      const isOverBoard = (
        e.clientX >= boardRect.left - 15 && e.clientX <= boardRect.right + 15 &&
        effectiveY >= boardRect.top - 15 && effectiveY <= boardRect.bottom + 15
      );

      const targetScale = isOverBoard ? 1.0 : TRAY_SCALE;
      this.updateScale(targetScale);

      const pieceWidth = (this.shape[0].length * CELL_SIZE + (this.shape[0].length - 1) * GAP_SIZE) * targetScale;
      const pieceHeight = (this.shape.length * CELL_SIZE + (this.shape.length - 1) * GAP_SIZE) * targetScale;

      const posX = (e.clientX - trayRect.left) - (grabOffsetRatioX * pieceWidth);
      const posY = (effectiveY - trayRect.top) - (grabOffsetRatioY * pieceHeight);

      this.element.style.left = `${posX}px`;
      this.element.style.top = `${posY}px`;
    });

    this.element.addEventListener('pointerup', (e) => {
      if (!isDragging) return;
      isDragging = false;
      this.element.releasePointerCapture(e.pointerId);

      if (isCleared || isAutoSolving) return;

      if (!hasDragged && e.button === 0) {
        if (wasAlreadySelected) {
          this.rotate();
        }
        return;
      }

      const boardRect = boardOuter.getBoundingClientRect();
      const pieceRect = this.element.getBoundingClientRect();

      const relX = pieceRect.left - (boardRect.left + 6);
      const relY = pieceRect.top - (boardRect.top + 6);

      const targetC = Math.round(relX / STEP);
      const targetR = Math.round(relY / STEP);

      if (this.canPlace(targetR, targetC)) {
        this.placeOnBoard(targetR, targetC, boardRect, tray.getBoundingClientRect());
        checkClear();
      } else {
        this.resetPosition();
      }
    });
  }

  canPlace(r, c) {
    for (let pr = 0; pr < this.shape.length; pr++) {
      for (let pc = 0; pc < this.shape[0].length; pc++) {
        if (this.shape[pr][pc] === 1) {
          const br = r + pr;
          const bc = c + pc;
          if (br < 0 || br >= BOARD_ROWS || bc < 0 || bc >= BOARD_COLS) return false;
          if (boardState[br][bc] !== null) return false;
        }
      }
    }
    return true;
  }

  placeOnBoard(r, c, boardRect, trayRect) {
    this.placedR = r;
    this.placedC = c;
    this.updateScale(1.0);
    for (let pr = 0; pr < this.shape.length; pr++) {
      for (let pc = 0; pc < this.shape[0].length; pc++) {
        if (this.shape[pr][pc] === 1) {
          boardState[r + pr][c + pc] = this.id;
        }
      }
    }

    const snapLeft = (boardRect.left + 6 + c * STEP) - trayRect.left;
    const snapTop = (boardRect.top + 6 + r * STEP) - trayRect.top;

    this.element.style.left = `${snapLeft}px`;
    this.element.style.top = `${snapTop}px`;
  }

  removeFromBoard() {
    if (this.placedR === null) return;
    for (let r = 0; r < BOARD_ROWS; r++) {
      for (let c = 0; c < BOARD_COLS; c++) {
        if (boardState[r][c] === this.id) {
          boardState[r][c] = null;
        }
      }
    }
    this.placedR = null;
    this.placedC = null;
  }
}

function checkClear() {
  for (let r = 0; r < BOARD_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS; c++) {
      if (boardState[r][c] === null) return;
    }
  }

  selectPiece(null);
  isCleared = true;

  // Hardモードの1ステージ目（5×6）クリア時は2ステージ目（5×13）へ遷移
  if (currentMode === 'Hard' && hardStageStep === 1) {
    const overlay = document.getElementById('clear-overlay');
    const subtext = document.getElementById('clear-subtext');
    const originalSubtext = subtext ? subtext.innerText : '';
    if (subtext) subtext.innerText = "第1段階突破！ 最終パズルへ進みます...";

    overlay.classList.add('show');

    setTimeout(() => {
      overlay.classList.add('fade-out');
      setTimeout(() => {
        overlay.classList.remove('show', 'fade-out');
        if (subtext) subtext.innerText = originalSubtext;
        hardStageStep = 2;
        setupPuzzleStage();
      }, 600);
    }, 1200);
    return;
  }

  document.getElementById('tray-header').innerText = "AUTHENTICATION COMPLETE";
  document.getElementById('control-buttons').style.visibility = "hidden";
  document.getElementById('tray-instructions').style.visibility = "hidden";

  const boardRect = boardOuter.getBoundingClientRect();
  const trayRect = tray.getBoundingClientRect();

  pieceInstances.forEach(p => {
    p.element.classList.remove('selected');
    if (p.placedR === null) {
      p.element.style.display = 'none';
    } else {
      const snapLeft = (boardRect.left + 6 + p.placedC * STEP) - trayRect.left;
      const snapTop = (boardRect.top + 6 + p.placedR * STEP) - trayRect.top;
      p.element.style.left = `${snapLeft}px`;
      p.element.style.top = `${snapTop}px`;
      p.element.style.pointerEvents = 'none';
      p.element.style.cursor = 'default';
    }
  });

  document.getElementById('winner-list-link').href = displayUrl;
  document.getElementById('form-direct-link').href = targetUrl;
  document.getElementById('clear-result').style.display = 'flex';

  const overlay = document.getElementById('clear-overlay');
  overlay.classList.add('show');

  setTimeout(() => {
    overlay.classList.add('fade-out');
    setTimeout(() => {
      overlay.classList.remove('show', 'fade-out');
      window.open(targetUrl, '_blank');
    }, 600);
  }, 1500);
}