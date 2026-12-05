// ============================================================================
// circuit.js : メイン制御・UI・イベント・状態管理・全体描画
// （※ circuit-parts.js / circuit-calc.js / circuit-pdf.js より先に読み込む）
// ============================================================================

class CircuitApp {
  constructor() {
    this.mode = 'schematic';
    this.powerOn = true;
    this.components = [];
    this.wires = [];

    // 表示フラグとカウンターの初期化
    this.isStatusVisible = true;
    this.isVerifyMode = false; // false: 編集操作表示 / true: 動作確認モード（操作ボタン非表示・端子接続不可・配線色変更不可）
    this.isPositionSynced = true;
    this.circuitLabelCounter = 1;
    this.clipboard = null;

    this.toggleStatusBtn = document.getElementById('toggleStatusBtn');
    if (this.toggleStatusBtn) {
      this.toggleStatusBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleStatusVisibility();
      });
      this.initVerifyModeButton();
    }

    this.initResponsiveToolbarStyles();
    this.updateStatusButtonLabel();
    this.updateVerifyModeButton();

    window.addEventListener('resize', () => {
      this.updateStatusButtonLabel();
      this.updateVerifyModeButton();
    });

    this.syncPosBtn = document.getElementById('btn-sync-pos');
    if (this.syncPosBtn) {
      // 初期モードが回路図（schematic）なので最初から有効化＆ON表示にしておく
      this.syncPosBtn.disabled = false;
      this.syncPosBtn.style.opacity = '1';
      this.syncPosBtn.innerHTML = '🔗<span class="btn-text"> 位置連動: ON</span>';
      this.syncPosBtn.classList.add('active');

      this.syncPosBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.togglePositionSync();
      });
    }

    // 選択状態の管理
    this.selectedComponentIds = new Set();
    this.selectedWireIds = new Set();
    this.selectedWireId = null;
    this.selectedHole = null;

    // DOM・ツールバー要素の初期取得
    this.propToolbar = document.getElementById('prop-toolbar');
    this.svg = document.getElementById('circuit-svg') || document.querySelector('svg');
    this.canvasContainer = document.getElementById('canvas-container');

    this.history = [];
    this.historyIndex = -1;

    this.connectingStart = null;
    this.tempWirePos = null;
    this.selectionBox = null;

    this.gridSize = 20;

    this.viewState = {
      physical: { scale: 1, panX: 0, panY: 0 },
      schematic: { scale: 1, panX: 0, panY: 0 },
      breadboard: { scale: 1, panX: 0, panY: 0 }
    };

    // DOM要素の取得
    this.initElements();

    // 電源ボタンの初期表示設定（this.powerOn の初期値に合わせる）
    if (this.btnPower) {
      this.btnPower.innerHTML = this.powerOn
        ? '<span class="icon">⚡</span><span class="btn-text">電源 ON</span>'
        : '<span class="icon">🔌</span><span class="btn-text">電源 OFF</span>';
      this.btnPower.className = `btn ${this.powerOn ? 'btn-power-on' : 'btn-power-off'}`;
    }

    this.initEvents();
    this.loadState();
    this.render();
  }

  get scale() { return this.viewState[this.mode].scale; }
  set scale(val) { this.viewState[this.mode].scale = val; }
  get panX() { return this.viewState[this.mode].panX; }
  set panX(val) { this.viewState[this.mode].panX = val; }
  get panY() { return this.viewState[this.mode].panY; }
  set panY(val) { this.viewState[this.mode].panY = val; }

  isMobileViewport() {
    return window.matchMedia && window.matchMedia('(max-width: 600px)').matches;
  }

  supportsWireBendDrag() {
    return this.mode === 'schematic' || this.mode === 'physical';
  }

  // --------------------------------------------------------------------------
  // 座標・表示パーツ・モード別配線形状ヘルパー
  // --------------------------------------------------------------------------
  normalizeWiresByMode() {
    if (!Array.isArray(this.wires)) return;
    this.wires.forEach(wire => {
      if (!wire || typeof wire !== 'object') return;
      if (!wire.bendPosByMode || typeof wire.bendPosByMode !== 'object') {
        wire.bendPosByMode = {};
      }
      if (!wire.offsetByMode || typeof wire.offsetByMode !== 'object') {
        wire.offsetByMode = {};
      }

      const originMode = wire.mode || (wire.isBreadboard ? 'breadboard' : 'schematic');
      if (wire.bendPos && typeof wire.bendPos.x === 'number' && typeof wire.bendPos.y === 'number') {
        if (!wire.bendPosByMode[originMode]) {
          wire.bendPosByMode[originMode] = { x: wire.bendPos.x, y: wire.bendPos.y };
        }
      }

      if (
        (typeof wire.midOffsetX === 'number' && wire.midOffsetX !== 0) ||
        (typeof wire.midOffsetY === 'number' && wire.midOffsetY !== 0)
      ) {
        if (!wire.offsetByMode[originMode]) {
          wire.offsetByMode[originMode] = {
            midOffsetX: wire.midOffsetX || 0,
            midOffsetY: wire.midOffsetY || 0
          };
        }
      }
    });
  }

  getWireBendPos(wire, mode = this.mode) {
    if (!wire) return null;
    if (wire.bendPosByMode && wire.bendPosByMode[mode]) {
      const bp = wire.bendPosByMode[mode];
      if (typeof bp.x === 'number' && typeof bp.y === 'number') {
        return { x: bp.x, y: bp.y };
      }
    }
    const originMode = wire.mode || (wire.isBreadboard ? 'breadboard' : 'schematic');
    if (originMode === mode && wire.bendPos && typeof wire.bendPos.x === 'number' && typeof wire.bendPos.y === 'number') {
      return { x: wire.bendPos.x, y: wire.bendPos.y };
    }
    return null;
  }

  setWireBendPos(wire, bendPos, mode = this.mode) {
    if (!wire) return;
    if (!wire.bendPosByMode || typeof wire.bendPosByMode !== 'object') {
      wire.bendPosByMode = {};
    }
    if (bendPos && typeof bendPos.x === 'number' && typeof bendPos.y === 'number') {
      wire.bendPosByMode[mode] = { x: bendPos.x, y: bendPos.y };
    } else {
      delete wire.bendPosByMode[mode];
    }
  }

  getWireOffset(wire, mode = this.mode) {
    if (!wire) return { midOffsetX: 0, midOffsetY: 0 };
    if (wire.offsetByMode && wire.offsetByMode[mode]) {
      return {
        midOffsetX: wire.offsetByMode[mode].midOffsetX || 0,
        midOffsetY: wire.offsetByMode[mode].midOffsetY || 0
      };
    }
    const originMode = wire.mode || (wire.isBreadboard ? 'breadboard' : 'schematic');
    if (originMode === mode) {
      return {
        midOffsetX: wire.midOffsetX || 0,
        midOffsetY: wire.midOffsetY || 0
      };
    }
    return { midOffsetX: 0, midOffsetY: 0 };
  }

  clientToSvgPos(clientX, clientY) {
    const rect = this.svg.getBoundingClientRect();
    return {
      x: (clientX - rect.left - this.panX) / this.scale,
      y: (clientY - rect.top - this.panY) / this.scale
    };
  }

  snapToGrid(x, y) {
    if (this.mode === 'breadboard' || this.mode === 'schematic') {
      return {
        x: Math.round(x / (this.gridSize || 10)) * (this.gridSize || 10),
        y: Math.round(y / (this.gridSize || 10)) * (this.gridSize || 10)
      };
    }
    return { x, y };
  }

  getCompPos(comp) {
    if (!comp) return { x: 150, y: 150 };
    if (!comp.positions) {
      comp.positions = {
        physical: { x: comp.x || 150, y: comp.y || 150 },
        breadboard: { x: comp.x || 150, y: comp.y || 150 },
        schematic: { x: comp.x || 150, y: comp.y || 150 }
      };
    }
    const mode = this.mode || 'physical';
    if (!comp.positions[mode]) {
      comp.positions[mode] = { x: comp.x || 150, y: comp.y || 150 };
    }
    return comp.positions[mode];
  }

  getVisibleComponents() {
    if (!this.components) return [];
    if (this.mode === 'breadboard') {
      return this.components.filter(c => c && c.isBreadboard === true);
    }
    return this.components.filter(c => c && !c.isBreadboard);
  }

  getSchematicWirePoints(wire, p1, p2) {
    const bend = this.getWireBendPos(wire, 'schematic');
    if (bend) {
      const bx = bend.x;
      const by = bend.y;
      return [
        p1,
        { x: bx, y: p1.y },
        { x: bx, y: by },
        { x: p2.x, y: by },
        p2
      ];
    }

    const { midOffsetX: offsetX, midOffsetY: offsetY } = this.getWireOffset(wire, 'schematic');

    if (offsetY !== 0) {
      const yMid = (p1.y + p2.y) / 2 + offsetY;
      const xMid = Math.round((p1.x + p2.x) / 2 / 20) * 20 + offsetX;
      return [
        p1,
        { x: xMid, y: p1.y },
        { x: xMid, y: yMid },
        { x: p2.x, y: yMid },
        p2
      ];
    }

    if (Math.abs(p1.x - p2.x) < 5 || Math.abs(p1.y - p2.y) < 5) {
      return [p1, p2];
    }

    const midX = Math.round((p1.x + p2.x) / 2 / 20) * 20 + offsetX;
    return [
      p1,
      { x: midX, y: p1.y },
      { x: midX, y: p2.y },
      p2
    ];
  }

  getPhysicalControlPoint(wire, p1, p2) {
    const bend = this.getWireBendPos(wire, 'physical');
    if (bend) {
      return { x: bend.x, y: bend.y };
    }
    const { midOffsetX: offsetX, midOffsetY: offsetY } = this.getWireOffset(wire, 'physical');
    return {
      x: (p1.x + p2.x) / 2 + offsetX,
      y: (p1.y + p2.y) / 2 + 25 + offsetY
    };
  }

  getPhysicalWirePathData(wire, p1, p2) {
    const ctrl = this.getPhysicalControlPoint(wire, p1, p2);
    return `M ${p1.x} ${p1.y} Q ${ctrl.x} ${ctrl.y} ${p2.x} ${p2.y}`;
  }

  pointsToSvgPath(pts) {
    if (!pts || pts.length === 0) return '';
    return pts.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`).join(' ');
  }

  // --------------------------------------------------------------------------
  // 電源オフ時の導通・スイッチ状態リセット
  // --------------------------------------------------------------------------
  resetConductionOnPowerOff() {
    (this.components || []).forEach(comp => {
      if (!comp || typeof comp !== 'object') return;

      if (comp.type === 'switch') {
        if (comp.switchType === 'toggle') {
          comp.state = 0;
          comp.seqIndex = 0;
        } else {
          comp.state = false;
        }
        comp._lastSwitchToggleAt = 0;
      }

      if ('powered' in comp) comp.powered = false;
      if ('active' in comp) comp.active = false;
      if ('conducting' in comp) comp.conducting = false;
      if ('isConducting' in comp) comp.isConducting = false;
      if ('isActive' in comp) comp.isActive = false;
      if ('current' in comp) comp.current = 0;
      if ('voltageState' in comp) comp.voltageState = 0;
      if ('_powered' in comp) comp._powered = false;
      if ('_active' in comp) comp._active = false;
      if ('_conducting' in comp) comp._conducting = false;
      if ('_current' in comp) comp._current = 0;

      if (Array.isArray(comp.terminals)) {
        comp.terminals.forEach(term => {
          if (!term || typeof term !== 'object') return;
          if ('powered' in term) term.powered = false;
          if ('active' in term) term.active = false;
          if ('conducting' in term) term.conducting = false;
          if ('current' in term) term.current = 0;
          if ('voltage' in term) term.voltage = 0;
        });
      }
    });

    (this.wires || []).forEach(wire => {
      if (!wire || typeof wire !== 'object') return;
      if ('powered' in wire) wire.powered = false;
      if ('active' in wire) wire.active = false;
      if ('conducting' in wire) wire.conducting = false;
      if ('current' in wire) wire.current = 0;
    });
  }

  // --------------------------------------------------------------------------
  // 選択要素のコピー・貼り付け・削除
  // --------------------------------------------------------------------------
  copySelected() {
    if (!this.selectedComponentIds || this.selectedComponentIds.size === 0) {
      this.clipboard = null;
      return;
    }

    const copiedComps = (this.components || [])
      .filter(c => this.selectedComponentIds.has(c.id))
      .map(c => JSON.parse(JSON.stringify(c)));

    const copiedCompIds = new Set(copiedComps.map(c => c.id));
    const isBbMode = this.mode === 'breadboard';

    const copiedWires = (this.wires || [])
      .filter(w => {
        const isWireBb = w.isBreadboard === true || w.mode === 'breadboard';
        if (isBbMode !== isWireBb) return false;

        const isSelected = this.selectedWireIds && this.selectedWireIds.has(w.id);
        const isBothEndsCopied = copiedCompIds.has(w.fromCompId) && copiedCompIds.has(w.toCompId);
        return isSelected || isBothEndsCopied;
      })
      .map(w => JSON.parse(JSON.stringify(w)));

    this.clipboard = {
      components: copiedComps,
      wires: copiedWires,
      mode: this.mode
    };
  }

  paste() {
    if (!this.clipboard || !this.clipboard.components || this.clipboard.components.length === 0) {
      return;
    }

    const idMap = new Map();
    const termIdMap = new Map();
    const newComps = [];
    const newWires = [];
    const OFFSET = 30;

    this.clipboard.components.forEach(oldComp => {
      if (oldComp.x !== undefined) oldComp.x += OFFSET;
      if (oldComp.y !== undefined) oldComp.y += OFFSET;

      if (oldComp.positions) {
        Object.keys(oldComp.positions).forEach(m => {
          if (oldComp.positions[m]) {
            if (typeof oldComp.positions[m].x === 'number') oldComp.positions[m].x += OFFSET;
            if (typeof oldComp.positions[m].y === 'number') oldComp.positions[m].y += OFFSET;
          }
        });
      }

      const newComp = JSON.parse(JSON.stringify(oldComp));
      const newCompId = 'comp_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);

      idMap.set(oldComp.id, newCompId);
      newComp.id = newCompId;

      if (newComp.type === 'circuit-label') {
        if (typeof this.circuitLabelCounter === 'undefined') this.circuitLabelCounter = 1;
        newComp.text = `回路${this.circuitLabelCounter}`;
        this.circuitLabelCounter++;
      }

      if (newComp.terminals && Array.isArray(newComp.terminals)) {
        newComp.terminals.forEach(t => {
          const oldTermId = t.id;
          const newTermId = `${newCompId}_${t.name || t.polarity || Math.random().toString(36).substr(2, 4)}`;
          termIdMap.set(oldTermId, newTermId);
          t.id = newTermId;
        });
      }

      newComps.push(newComp);
    });

    this.clipboard.wires.forEach(oldWire => {
      if (oldWire.fromPos) {
        oldWire.fromPos.x += OFFSET;
        oldWire.fromPos.y += OFFSET;
      }
      if (oldWire.toPos) {
        oldWire.toPos.x += OFFSET;
        oldWire.toPos.y += OFFSET;
      }
      if (oldWire.bendPos) {
        oldWire.bendPos.x += OFFSET;
        oldWire.bendPos.y += OFFSET;
      }
      if (oldWire.bendPosByMode && typeof oldWire.bendPosByMode === 'object') {
        Object.keys(oldWire.bendPosByMode).forEach(m => {
          const bp = oldWire.bendPosByMode[m];
          if (bp && typeof bp.x === 'number' && typeof bp.y === 'number') {
            bp.x += OFFSET;
            bp.y += OFFSET;
          }
        });
      }

      const newWire = JSON.parse(JSON.stringify(oldWire));
      newWire.id = 'wire_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);

      if (idMap.has(oldWire.fromCompId)) newWire.fromCompId = idMap.get(oldWire.fromCompId);
      if (idMap.has(oldWire.toCompId)) newWire.toCompId = idMap.get(oldWire.toCompId);
      if (termIdMap.has(oldWire.fromTermId)) newWire.fromTermId = termIdMap.get(oldWire.fromTermId);
      if (termIdMap.has(oldWire.toTermId)) newWire.toTermId = termIdMap.get(oldWire.toTermId);

      newWires.push(newWire);
    });

    this.components.push(...newComps);
    this.wires.push(...newWires);
    this.normalizeWiresByMode();

    if (typeof this.updateCircuitLabelNumbers === 'function') {
      this.updateCircuitLabelNumbers();
    }

    this.selectedComponentIds.clear();
    this.selectedWireIds.clear();
    newComps.forEach(c => this.selectedComponentIds.add(c.id));
    newWires.forEach(w => this.selectedWireIds.add(w.id));

    this.saveState();
    if (typeof this.evaluateCircuit === 'function') this.evaluateCircuit();
    this.updatePropertyToolbar();
    this.render();
  }

  deleteSelected() {
    if (this.selectedWireId) {
      this.selectedWireIds.add(this.selectedWireId);
      this.selectedWireId = null;
    }

    if (this.selectedComponentIds.size === 0 && this.selectedWireIds.size === 0) return;

    if (this.selectedComponentIds.size > 0) {
      this.components = this.components.filter(comp => !this.selectedComponentIds.has(comp.id));
      this.wires = this.wires.filter(wire =>
        !this.selectedComponentIds.has(wire.fromCompId) &&
        !this.selectedComponentIds.has(wire.toCompId)
      );
      this.selectedComponentIds.clear();

      if (typeof this.updateCircuitLabelNumbers === 'function') {
        this.updateCircuitLabelNumbers();
      }
    }

    if (this.selectedWireIds.size > 0) {
      this.wires = this.wires.filter(wire => !this.selectedWireIds.has(wire.id));
      this.selectedWireIds.clear();
      this.selectedWireId = null;
    }

    this.hidePropertyToolbar();
    this.saveState();
    if (typeof this.evaluateCircuit === 'function') this.evaluateCircuit();
    this.render();
  }

  // --------------------------------------------------------------------------
  // DOM要素・イベント初期化
  // --------------------------------------------------------------------------
  initElements() {
    this.svg = document.getElementById('circuit-svg');
    this.viewportGroup = document.getElementById('viewport-group');
    this.statusBar = document.getElementById('status-bar');
    this.statusMessage = document.getElementById('status-message');
    this.statusIcon = document.getElementById('status-icon');
    this.btnPower = document.getElementById('btn-power');
    this.modeIndicator = document.getElementById('mode-indicator');
    this.canvasContainer = document.getElementById('canvas-container');
    this.propToolbar = document.getElementById('property-toolbar');
    this.dragGhost = document.getElementById('drag-ghost');
    this.confirmModal = document.getElementById('confirm-modal');
    this.modalOkBtn = document.getElementById('modal-ok-btn');
    this.modalCancelBtn = document.getElementById('modal-cancel-btn');
  }

  initResponsiveToolbarStyles() {
    if (document.getElementById('mobile-toolbar-fix-style')) return;

    const style = document.createElement('style');
    style.id = 'mobile-toolbar-fix-style';
    style.textContent = `
      @media (max-width: 600px) {
        .mode-tabs,
        .tab-group,
        .tabs {
          display: flex;
          flex-wrap: wrap;
          gap: 4px;
          max-width: 100%;
          box-sizing: border-box;
        }

        .mode-tabs .tab-btn,
        .tab-group .tab-btn,
        .tabs .tab-btn,
        .tab-btn {
          flex: 1 1 auto;
          min-width: 0;
          padding: 5px 7px;
          font-size: 0.75rem;
          line-height: 1.2;
          white-space: nowrap;
        }

        #toggleStatusBtn,
        #toggleVerifyBtn {
          display: inline-flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 4px 7px !important;
          font-size: 0.7rem !important;
          line-height: 1.25 !important;
          max-width: 100%;
          box-sizing: border-box;
          white-space: normal;
          text-align: center;
          vertical-align: middle;
        }

        #toggleVerifyBtn {
          margin-left: 4px !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  updateStatusButtonLabel() {
    if (!this.toggleStatusBtn) return;
    const isMobile = this.isMobileViewport();
    if (this.isStatusVisible) {
      this.toggleStatusBtn.innerHTML = isMobile
        ? '📃 ステータス<br>(表示中)'
        : '📃 ステータス（表示中）';
      this.toggleStatusBtn.classList.remove('active');
    } else {
      this.toggleStatusBtn.innerHTML = isMobile
        ? '⛔️ ステータス<br>(非表示中)'
        : '⛔️ ステータス（非表示中）';
      this.toggleStatusBtn.classList.add('active');
    }
  }

  initVerifyModeButton() {
    if (!this.toggleStatusBtn || document.getElementById('toggleVerifyBtn')) return;

    const btn = document.createElement('button');
    btn.id = 'toggleVerifyBtn';
    btn.type = 'button';
    btn.className = this.toggleStatusBtn.className || 'btn';
    btn.style.marginLeft = '6px';
    this.toggleStatusBtn.insertAdjacentElement('afterend', btn);
    this.toggleVerifyBtn = btn;
    this.updateVerifyModeButton();

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleVerifyMode();
    });
  }

  updateVerifyModeButton() {
    if (!this.toggleVerifyBtn) return;
    const isMobile = this.isMobileViewport();
    if (this.isVerifyMode) {
      this.toggleVerifyBtn.innerHTML = isMobile
        ? '🎛️ パーツ操作<br>(非表示・動作確認)'
        : '🎛️ パーツ操作: 非表示（動作確認）';
      this.toggleVerifyBtn.classList.add('active');
    } else {
      this.toggleVerifyBtn.innerHTML = isMobile
        ? '🎛️ パーツ操作<br>(表示中)'
        : '🎛️ パーツ操作: 表示中';
      this.toggleVerifyBtn.classList.remove('active');
    }
  }

  toggleVerifyMode() {
    this.isVerifyMode = !this.isVerifyMode;
    if (this.isVerifyMode) {
      this.connectingStart = null;
      this.tempWirePos = null;
      this.selectedHole = null;
    }
    this.updateVerifyModeButton();
    this.updatePropertyToolbar();
    this.render();
  }

  initEvents() {
    // 1. 表示モード切り替えタブ
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const targetBtn = e.currentTarget;
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        targetBtn.classList.add('active');

        this.mode = targetBtn.dataset.mode;
        const names = { physical: '実体配線図', breadboard: 'ブレッドボード図', schematic: '回路図' };
        if (this.modeIndicator) {
          this.modeIndicator.textContent = `表示モード: ${names[this.mode] || this.mode}`;
        }

        // 回路図モード（schematic）のときだけ有効化し、それ以外は無効化
        if (this.syncPosBtn) {
          const isSchematic = (this.mode === 'schematic');
          this.syncPosBtn.disabled = !isSchematic;
          this.syncPosBtn.style.opacity = isSchematic ? '1' : '0.5';

          // 実体配線図やブレッドボード図に切り替わったら連動をOFFに戻す
          if (!isSchematic && this.isPositionSynced) {
            this.isPositionSynced = false;
            this.syncPosBtn.innerHTML = '🔗<span class="btn-text"> 位置連動: OFF</span>';
            this.syncPosBtn.classList.remove('active');
          }
        }
        this.selectedHole = null;
        this.connectingStart = null;
        this.tempWirePos = null;
        this.selectedComponentIds.clear();
        this.selectedWireIds.clear();
        this.selectedWireId = null;
        if (typeof this.evaluateCircuit === 'function') this.evaluateCircuit();
        this.render();
      });
    });

    // 2. 電源ボタン
    if (this.btnPower) {
      this.btnPower.addEventListener('click', () => {
        this.powerOn = !this.powerOn;
        this.btnPower.innerHTML = this.powerOn
          ? '<span class="icon">⚡</span><span class="btn-text">電源 ON</span>'
          : '<span class="icon">🔌</span><span class="btn-text">電源 OFF</span>';
        this.btnPower.className = `btn ${this.powerOn ? 'btn-power-on' : 'btn-power-off'}`;

        const chkPowerOn = document.getElementById('chk-power-on');
        if (chkPowerOn) chkPowerOn.checked = this.powerOn;

        if (!this.powerOn) {
          this.resetConductionOnPowerOff();
        }

        if (typeof this.evaluateCircuit === 'function') this.evaluateCircuit();
        this.render();
      });
    }

    // 3. 削除・ツールバー・データ操作ボタン
    document.getElementById('btn-delete')?.addEventListener('click', () => this.deleteSelected());
    document.getElementById('btn-undo')?.addEventListener('click', () => this.undo());
    document.getElementById('btn-redo')?.addEventListener('click', () => this.redo());
    document.getElementById('btn-clear')?.addEventListener('click', () => this.clearAll());
    document.getElementById('btn-export-pdf')?.addEventListener('click', () => {
      if (typeof this.openPdfModal === 'function') this.openPdfModal();
    });
    document.getElementById('btn-save-data')?.addEventListener('click', () => this.exportDataToFile());
    document.getElementById('btn-load-data')?.addEventListener('click', () => document.getElementById('file-input')?.click());
    document.getElementById('file-input')?.addEventListener('change', (e) => this.importDataFromFile(e));

    // 4. パーツ説明モーダル制御
    const modalBtn = document.getElementById('parts-modal-btn');
    const modal = document.getElementById('parts-modal');
    if (modal && typeof PARTS_GUIDE_HTML !== 'undefined') {
      modal.innerHTML = PARTS_GUIDE_HTML;
    }

    const closeBtn = document.getElementById('modal-close-btn');
    if (modalBtn && modal && closeBtn) {
      const closeModal = () => modal.classList.add('hidden');

      modalBtn.addEventListener('click', () => modal.classList.remove('hidden'));
      closeBtn.addEventListener('click', closeModal);
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeModal();
      });

      const menuBtns = modal.querySelectorAll('.parts-menu-btn');
      const panels = modal.querySelectorAll('.parts-panel');
      menuBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
          const currentMenuBtn = e.currentTarget;
          menuBtns.forEach(b => b.classList.remove('active'));
          panels.forEach(p => {
            p.classList.add('hidden');
            p.classList.remove('active');
          });

          currentMenuBtn.classList.add('active');
          const targetPanel = document.getElementById(currentMenuBtn.dataset.target);
          if (targetPanel) {
            targetPanel.classList.remove('hidden');
            targetPanel.classList.add('active');
          }
        });
      });
    }

    // 5. キーボードショートカット
    window.addEventListener('keydown', (e) => {
      const activeTag = document.activeElement ? document.activeElement.tagName : '';
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(activeTag)) return;

      const isCmdOrCtrl = e.ctrlKey || e.metaKey;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        this.deleteSelected();
      }
      if (isCmdOrCtrl && (e.key === 'z' || e.key === 'Z')) { e.preventDefault(); this.undo(); }
      if (isCmdOrCtrl && (e.key === 'y' || e.key === 'Y')) { e.preventDefault(); this.redo(); }

      // 全選択 (Ctrl+A)
      if (isCmdOrCtrl && (e.key === 'a' || e.key === 'A')) {
        e.preventDefault();
        this.selectedComponentIds.clear();
        this.selectedWireIds.clear();
        this.selectedWireId = null;

        this.getVisibleComponents().forEach(comp => this.selectedComponentIds.add(comp.id));

        const isBbMode = this.mode === 'breadboard';
        (this.wires || []).forEach(wire => {
          const isWireBb = wire.isBreadboard === true || wire.mode === 'breadboard';
          if (isBbMode === isWireBb) this.selectedWireIds.add(wire.id);
        });

        this.updatePropertyToolbar();
        this.render();
      }

      // コピー＆即時貼り付け (Ctrl+C)
      if (isCmdOrCtrl && (e.key === 'c' || e.key === 'C')) {
        e.preventDefault();
        this.copySelected();
        this.paste();
      }
    });

    // 6. 右クリック・長押しメニューの無効化
    window.addEventListener('contextmenu', (e) => {
      const activeTag = e.target ? e.target.tagName : '';
      if (['INPUT', 'TEXTAREA'].includes(activeTag)) return;
      e.preventDefault();
    });
    document.documentElement.style.webkitTouchCallout = 'none';
    document.documentElement.style.webkitUserSelect = 'none';
    document.documentElement.style.userSelect = 'none';

    // 7. サブ初期化メソッドの実行
    this.initSvgZoom();
    this.initPaletteEvents();
    this.initCanvasEvents();
    this.initPinchZoomEvents();
    if (typeof this.initPdfModalEvents === 'function') this.initPdfModalEvents();
  }

  initSvgZoom() {
    if (document.querySelector('.svg-fullscreen-modal')) return;

    const modal = document.createElement('div');
    modal.className = 'svg-fullscreen-modal';
    modal.innerHTML = `
      <button class="svg-fullscreen-close" title="閉じる (Esc)">✖</button>
      <div class="svg-modal-content"></div>
    `;
    document.body.appendChild(modal);

    const modalContent = modal.querySelector('.svg-modal-content');
    const closeBtn = modal.querySelector('.svg-fullscreen-close');

    const closeModal = () => {
      modal.classList.remove('active');
      modalContent.innerHTML = '';
      document.body.style.overflow = '';
    };

    document.querySelectorAll('.parts-img').forEach(svg => {
      const zoomBtn = svg.querySelector('.zoom-btn');
      if (!zoomBtn) return;

      zoomBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const svgClone = svg.cloneNode(true);
        svgClone.removeAttribute('width');
        svgClone.removeAttribute('height');
        svgClone.style.width = '100%';
        svgClone.style.height = '100%';

        modalContent.innerHTML = '';
        modalContent.appendChild(svgClone);

        const cloneZoomBtn = svgClone.querySelector('.zoom-btn');
        if (cloneZoomBtn) {
          cloneZoomBtn.addEventListener('click', (event) => {
            event.stopPropagation();
            closeModal();
          });
        }

        svgClone.addEventListener('click', (event) => {
          event.stopPropagation();
          if (cloneZoomBtn && cloneZoomBtn.contains(event.target)) return;

          const path = [];
          let curr = event.target;
          while (curr && curr !== svgClone) {
            const parent = curr.parentNode;
            if (!parent) break;
            path.unshift(Array.from(parent.children).indexOf(curr));
            curr = parent;
          }

          let targetInOriginal = svg;
          for (const idx of path) {
            if (targetInOriginal && targetInOriginal.children[idx]) {
              targetInOriginal = targetInOriginal.children[idx];
            }
          }

          if (targetInOriginal && targetInOriginal !== svg) {
            targetInOriginal.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
            targetInOriginal.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
          }
        });

        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
      });
    });

    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeModal();
    });
  }

  initPaletteEvents() {
    document.querySelectorAll('.palette-item').forEach(item => {
      item.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', item.dataset.type);
        e.dataTransfer.effectAllowed = 'copy';
      });

      item.addEventListener('touchstart', (e) => {
        const startTouch = e.touches[0];
        const startX = startTouch.clientX;
        const startY = startTouch.clientY;
        const type = item.dataset.type;
        let isDraggingPart = false;

        const onTouchMove = (moveEvt) => {
          const touch = moveEvt.touches[0];
          const dx = touch.clientX - startX;
          const dy = touch.clientY - startY;

          if (!isDraggingPart) {
            if (dy > 10 && Math.abs(dy) > Math.abs(dx)) {
              isDraggingPart = true;
              if (this.dragGhost) {
                this.dragGhost.textContent = item.textContent;
                this.dragGhost.style.left = `${touch.clientX}px`;
                this.dragGhost.style.top = `${touch.clientY}px`;
                this.dragGhost.classList.remove('hidden');
              }
            }
          } else if (this.dragGhost) {
            moveEvt.preventDefault();
            this.dragGhost.style.left = `${touch.clientX}px`;
            this.dragGhost.style.top = `${touch.clientY}px`;
          }
        };

        const onTouchEnd = (endEvt) => {
          window.removeEventListener('touchmove', onTouchMove);
          window.removeEventListener('touchend', onTouchEnd);

          if (isDraggingPart) {
            this.dragGhost?.classList.add('hidden');
            const lastTouch = endEvt.changedTouches[0];
            const rect = this.svg.getBoundingClientRect();

            if (
              lastTouch.clientX >= rect.left && lastTouch.clientX <= rect.right &&
              lastTouch.clientY >= rect.top && lastTouch.clientY <= rect.bottom
            ) {
              const svgPos = this.clientToSvgPos(lastTouch.clientX, lastTouch.clientY);
              if (typeof this.addComponent === 'function') {
                this.addComponent(type, svgPos.x, svgPos.y);
              }
            }
          }
        };

        window.addEventListener('touchmove', onTouchMove, { passive: false });
        window.addEventListener('touchend', onTouchEnd);
      }, { passive: true });
    });

    if (this.canvasContainer) {
      this.canvasContainer.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
      });

      this.canvasContainer.addEventListener('drop', (e) => {
        e.preventDefault();
        const type = e.dataTransfer.getData('text/plain');
        if (type && this.svg && typeof this.addComponent === 'function') {
          const svgPos = this.clientToSvgPos(e.clientX, e.clientY);
          this.addComponent(type, svgPos.x, svgPos.y);
        }
      });
    }
  }

  initCanvasEvents() {
    if (!this.svg) return;
    this.svg.style.touchAction = 'none';

    this.svg.addEventListener('pointermove', (e) => {
      if (this.connectingStart) {
        this.tempWirePos = this.clientToSvgPos(e.clientX, e.clientY);
        this.render();
      }
    });

    this.svg.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' && !e.isPrimary) return;

      if (this.connectingStart && !e.target.classList.contains('terminal') && !e.target.classList.contains('bb-hole')) {
        this.connectingStart = null;
        this.tempWirePos = null;
        this.render();
        return;
      }

      const isComponent = e.target.closest('.component-group');
      const isTerminal = !this.isVerifyMode && e.target.classList.contains('terminal');
      const isHole = !this.isVerifyMode && e.target.classList.contains('bb-hole');
      const isWire = e.target.closest('.wire') || e.target.classList.contains('wire');

      if (!isComponent && !isTerminal && !isHole && !isWire) {
        const startPos = this.clientToSvgPos(e.clientX, e.clientY);
        const startX = startPos.x;
        const startY = startPos.y;

        const activeWireId =
          this.selectedWireId ||
          (this.selectedWireIds && this.selectedWireIds.size > 0
            ? Array.from(this.selectedWireIds)[0]
            : null);

        const hadSelectedWire = activeWireId !== null;
        const isWireBendMove = this.supportsWireBendDrag() && hadSelectedWire;
        const targetWire = isWireBendMove
          ? (this.wires || []).find(w => w.id === activeWireId)
          : null;

        const currentMode = this.mode;
        let p1 = null;
        let p2 = null;
        if (targetWire) {
          p1 = targetWire.fromCompId
            ? this.getTerminalPos(targetWire.fromCompId, targetWire.fromTermId)
            : targetWire.fromPos;
          p2 = targetWire.toCompId
            ? this.getTerminalPos(targetWire.toCompId, targetWire.toTermId)
            : targetWire.toPos;
        }

        const existingBend = targetWire ? this.getWireBendPos(targetWire, currentMode) : null;
        const initialBend =
          existingBend
            ? { x: existingBend.x, y: existingBend.y }
            : currentMode === 'physical' && p1 && p2
              ? this.getPhysicalControlPoint(targetWire, p1, p2)
              : p1 && p2
                ? {
                    x: (p1.x + p2.x) / 2 + (this.getWireOffset(targetWire, currentMode).midOffsetX || 0),
                    y: (p1.y + p2.y) / 2 + (this.getWireOffset(targetWire, currentMode).midOffsetY || 0)
                  }
                : { x: startX, y: startY };

        try { e.target.setPointerCapture(e.pointerId); } catch (err) {}

        let isSelecting = false;
        let isDraggingWire = false;

        const onPointerMove = (moveEvt) => {
          if (moveEvt.pointerType === 'touch' && !moveEvt.isPrimary) return;
          const curPos = this.clientToSvgPos(moveEvt.clientX, moveEvt.clientY);
          const dx = curPos.x - startX;
          const dy = curPos.y - startY;

          if (!isSelecting && !isDraggingWire && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) {
            if (isWireBendMove && targetWire) {
              isDraggingWire = true;
            } else if (!hadSelectedWire) {
              isSelecting = true;
            }
          }

          if (isDraggingWire && targetWire) {
            const snapped = this.snapToGrid(initialBend.x + dx, initialBend.y + dy);
            this.setWireBendPos(targetWire, { x: snapped.x, y: snapped.y }, currentMode);
            this.render();
            this.updatePropertyToolbar();
          }

          if (isSelecting) {
            this.selectionBox = {
              x1: Math.min(startX, curPos.x),
              x2: Math.max(startX, curPos.x),
              y1: Math.min(startY, curPos.y),
              y2: Math.max(startY, curPos.y)
            };
            this.render();
          }
        };

        const onPointerUp = (upEvt) => {
          try { e.target.releasePointerCapture(upEvt.pointerId); } catch (err) {}
          window.removeEventListener('pointermove', onPointerMove);
          window.removeEventListener('pointerup', onPointerUp);
          window.removeEventListener('pointercancel', onPointerUp);

          if (isDraggingWire) {
            isDraggingWire = false;
            this.saveState();
            this.updatePropertyToolbar();
          } else if (isSelecting && this.selectionBox) {
            const box = this.selectionBox;
            this.selectedComponentIds.clear();
            this.selectedWireIds.clear();

            this.components.forEach(comp => {
              const pos = this.getCompPos(comp);
              if (pos.x >= box.x1 && pos.x <= box.x2 && pos.y >= box.y1 && pos.y <= box.y2) {
                this.selectedComponentIds.add(comp.id);
              }
            });

            for (const wire of this.wires) {
              if (this.mode === 'breadboard' && wire.mode !== 'breadboard') continue;
              if (this.mode !== 'breadboard' && wire.mode === 'breadboard') continue;

              let wp1, wp2;
              if (wire.type === 'bridge') {
                wp1 = wire.fromPos;
                wp2 = wire.toPos;
              } else {
                wp1 = wire.fromCompId ? this.getTerminalPos(wire.fromCompId, wire.fromTermId) : wire.fromPos;
                wp2 = wire.toCompId ? this.getTerminalPos(wire.toCompId, wire.toTermId) : wire.toPos;
              }

              if (wp1 && wp2 && this.isWireInBox(wire, wp1, wp2, box)) {
                this.selectedWireIds.add(wire.id);
              }
            }
            this.selectionBox = null;
          } else {
            this.selectedComponentIds.clear();
            this.selectedWireIds.clear();
            this.selectedWireId = null;
            this.selectedHole = null;
            this.selectionBox = null;
            this.updatePropertyToolbar();
          }
          this.render();
        };

        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerup', onPointerUp);
        window.addEventListener('pointercancel', onPointerUp);
      }
    });
  }

  isLineIntersectBox(x1, y1, x2, y2, box) {
    if ((x1 >= box.x1 && x1 <= box.x2 && y1 >= box.y1 && y1 <= box.y2) ||
        (x2 >= box.x1 && x2 <= box.x2 && y2 >= box.y1 && y2 <= box.y2)) {
      return true;
    }

    const lines = [
      { p1: { x: box.x1, y: box.y1 }, p2: { x: box.x2, y: box.y1 } },
      { p1: { x: box.x2, y: box.y1 }, p2: { x: box.x2, y: box.y2 } },
      { p1: { x: box.x2, y: box.y2 }, p2: { x: box.x1, y: box.y2 } },
      { p1: { x: box.x1, y: box.y2 }, p2: { x: box.x1, y: box.y1 } }
    ];

    const lineIntersect = (a, b, c, d) => {
      const ccw = (pA, pB, pC) => (pC.y - pA.y) * (pB.x - pA.x) > (pB.y - pA.y) * (pC.x - pA.x);
      return (ccw(a, c, d) !== ccw(b, c, d)) && (ccw(a, b, c) !== ccw(a, b, d));
    };

    return lines.some(l => lineIntersect({ x: x1, y: y1 }, { x: x2, y: y2 }, l.p1, l.p2));
  }

  isWireInBox(wire, p1, p2, box) {
    if (this.mode === 'schematic') {
      const pts = this.getSchematicWirePoints(wire, p1, p2);
      for (let i = 0; i < pts.length - 1; i++) {
        if (this.isLineIntersectBox(pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y, box)) {
          return true;
        }
      }
      return false;
    } else if (this.mode === 'physical') {
      const ctrl = this.getPhysicalControlPoint(wire, p1, p2);
      const steps = 16;
      let prevX = p1.x;
      let prevY = p1.y;

      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const currX = (1 - t) * (1 - t) * p1.x + 2 * (1 - t) * t * ctrl.x + t * t * p2.x;
        const currY = (1 - t) * (1 - t) * p1.y + 2 * (1 - t) * t * ctrl.y + t * t * p2.y;
        if (this.isLineIntersectBox(prevX, prevY, currX, currY, box)) return true;
        prevX = currX;
        prevY = currY;
      }
      return false;
    }
    return this.isLineIntersectBox(p1.x, p1.y, p2.x, p2.y, box);
  }

  initPinchZoomEvents() {
    let initialDist = 0;
    let startScale = 1;
    let startPanX = 0;
    let startPanY = 0;
    let startMidX = 0;
    let startMidY = 0;
    let svgRect = null;

    this.svg.style.touchAction = 'none';
    const getDistance = (t1, t2) => Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);

    this.svg.addEventListener('touchstart', (e) => {
      if (e.touches.length >= 2) {
        e.preventDefault();
        this.isPinching = true;
        this.connectingStart = null;
        this.tempWirePos = null;

        initialDist = getDistance(e.touches[0], e.touches[1]);
        startScale = this.scale;
        startPanX = this.panX;
        startPanY = this.panY;
        startMidX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        startMidY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
        svgRect = this.svg.getBoundingClientRect();
      }
    }, { capture: true, passive: false });

    this.svg.addEventListener('touchmove', (e) => {
      if (e.touches.length >= 2 && initialDist > 0 && svgRect) {
        e.preventDefault();
        const currentDist = getDistance(e.touches[0], e.touches[1]);
        const newScale = Math.max(0.4, Math.min(startScale * (currentDist / initialDist), 3.0));

        const currentMidX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        const currentMidY = (e.touches[0].clientY + e.touches[1].clientY) / 2;

        const midXInSvg = startMidX - svgRect.left;
        const midYInSvg = startMidY - svgRect.top;

        this.panX = (startPanX - midXInSvg) * (newScale / startScale) + midXInSvg + (currentMidX - startMidX);
        this.panY = (startPanY - midYInSvg) * (newScale / startScale) + midYInSvg + (currentMidY - startMidY);
        this.scale = newScale;

        if (this.viewportGroup) {
          this.viewportGroup.setAttribute('transform', `translate(${this.panX}, ${this.panY}) scale(${this.scale})`);
        }
      }
    }, { capture: true, passive: false });

    const endTouch = (e) => {
      if (e.touches.length < 2) {
        initialDist = 0;
        svgRect = null;
      }
      if (e.touches.length === 0) {
        this.isPinching = false;
      }
    };

    this.svg.addEventListener('touchend', endTouch, { capture: true });
    this.svg.addEventListener('touchcancel', endTouch, { capture: true });
  }

  // --------------------------------------------------------------------------
  // データ保存・読み込み・履歴管理 (Undo / Redo / Clear)
  // --------------------------------------------------------------------------
  exportDataToFile() {
    const state = JSON.stringify({ components: this.components, wires: this.wires, viewState: this.viewState }, null, 2);
    const blob = new Blob([state], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `circuit_data_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  importDataFromFile(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = JSON.parse(evt.target.result);
        if (data.components && data.wires) {
          this.components = data.components;
          this.wires = data.wires;
          this.normalizeWiresByMode();
          if (data.viewState) this.viewState = data.viewState;
          this.components.forEach(c => {
            if (c.rotation === undefined) c.rotation = { physical: 0, schematic: 0, breadboard: 0 };
            if (c.type === 'resistor' && !c.resistance) c.resistance = 100;
            if (c.type === 'cds' && c.light === undefined) c.light = 50;
            if (typeof this.generateTerminals === 'function') {
              c.terminals = this.generateTerminals(c.id, c.type, c.flipped, this.getCompRotation(c));
            }
          });
          this.selectedComponentIds.clear();
          this.selectedWireId = null;
          this.saveState();
          if (typeof this.evaluateCircuit === 'function') this.evaluateCircuit();
          this.render();
          alert('回路データを正常に読み込みました。');
        } else {
          alert('無効な回路データファイルです。');
        }
      } catch (err) {
        alert('ファイルの読み込みに失敗しました。');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  saveToLocalStorage() {
    try {
      this.normalizeWiresByMode();
      const state = JSON.stringify({
        components: this.components,
        wires: this.wires,
        viewState: this.viewState,
        circuitLabelCounter: this.circuitLabelCounter
      });
      localStorage.setItem('circuit_sim_data_v9', state);
    } catch (e) {
      console.warn('localStorage への保存に失敗しました:', e);
    }
  }

  saveState() {
    if (this.historyIndex < this.history.length - 1) {
      this.history = this.history.slice(0, this.historyIndex + 1);
    }
    this.normalizeWiresByMode();
    const state = JSON.stringify({
      components: this.components,
      wires: this.wires,
      viewState: this.viewState,
      circuitLabelCounter: this.circuitLabelCounter
    });
    this.history.push(state);
    this.historyIndex++;
    this.saveToLocalStorage();
  }

  loadState() {
    let saved = null;
    try {
      saved = localStorage.getItem('circuit_sim_data_v9');
    } catch (e) {
      console.warn('localStorage からの読み込みに失敗しました:', e);
    }

    if (saved) {
      try {
        const data = JSON.parse(saved);
        this.components = data.components || [];
        this.wires = data.wires || [];
        this.normalizeWiresByMode();
        if (data.viewState) this.viewState = data.viewState;
        if (data.circuitLabelCounter !== undefined) this.circuitLabelCounter = data.circuitLabelCounter;

        this.components.forEach(c => {
          if (c.rotation === undefined) c.rotation = { physical: 0, schematic: 0, breadboard: 0 };
          if (c.type === 'resistor' && !c.resistance) c.resistance = 100;
          if (c.type === 'cds' && c.light === undefined) c.light = 50;
          if (typeof this.generateTerminals === 'function') {
            c.terminals = this.generateTerminals(c.id, c.type, c.flipped, this.getCompRotation(c));
          }
        });

        this.history = [saved];
        this.historyIndex = 0;

        if (typeof this.updateCircuitLabelNumbers === 'function') this.updateCircuitLabelNumbers();
        if (typeof this.evaluateCircuit === 'function') this.evaluateCircuit();
        this.render();
      } catch (e) {
        console.error('保存データのパースエラー:', e);
      }
    } else {
      this.saveState();
    }
  }

  undo() {
    if (this.historyIndex > 0) {
      this.historyIndex--;
      const data = JSON.parse(this.history[this.historyIndex]);
      this.components = data.components || [];
      this.wires = data.wires || [];
      this.normalizeWiresByMode();
      if (data.viewState) this.viewState = data.viewState;

      this.selectedComponentIds.clear();
      this.selectedWireIds.clear();
      this.selectedWireId = null;

      this.saveToLocalStorage();
      if (typeof this.updateCircuitLabelNumbers === 'function') this.updateCircuitLabelNumbers();
      if (typeof this.evaluateCircuit === 'function') this.evaluateCircuit();
      this.render();
    }
  }

  redo() {
    if (this.historyIndex < this.history.length - 1) {
      this.historyIndex++;
      const data = JSON.parse(this.history[this.historyIndex]);
      this.components = data.components || [];
      this.wires = data.wires || [];
      this.normalizeWiresByMode();
      if (data.viewState) this.viewState = data.viewState;

      this.selectedComponentIds.clear();
      this.selectedWireIds.clear();
      this.selectedWireId = null;

      this.saveToLocalStorage();
      if (typeof this.updateCircuitLabelNumbers === 'function') this.updateCircuitLabelNumbers();
      if (typeof this.evaluateCircuit === 'function') this.evaluateCircuit();
      this.render();
    }
  }

  showConfirmModal() {
    return new Promise((resolve) => {
      if (!this.confirmModal) {
        resolve(window.confirm('すべての回路要素を消去してリセットしますか？'));
        return;
      }

      this.confirmModal.classList.remove('hidden');

      const handleOk = () => { cleanup(); resolve(true); };
      const handleCancel = () => { cleanup(); resolve(false); };
      const handleKeyDown = (e) => {
        if (e.key === 'Enter') { e.preventDefault(); handleOk(); }
        else if (e.key === 'Escape') { e.preventDefault(); handleCancel(); }
      };

      const cleanup = () => {
        this.confirmModal.classList.add('hidden');
        this.modalOkBtn.removeEventListener('click', handleOk);
        this.modalCancelBtn.removeEventListener('click', handleCancel);
        window.removeEventListener('keydown', handleKeyDown);
      };

      this.modalOkBtn.addEventListener('click', handleOk);
      this.modalCancelBtn.addEventListener('click', handleCancel);
      window.addEventListener('keydown', handleKeyDown);
    });
  }

  async clearAll() {
    const confirmed = await this.showConfirmModal();
    if (!confirmed) return;

    this.components = [];
    this.wires = [];
    this.selectedComponentIds.clear();
    this.selectedWireIds.clear();
    this.selectedWireId = null;

    this.powerOn = false;
    if (this.btnPower) {
      this.btnPower.innerHTML = '<span class="icon">🔌</span><span class="btn-text">電源 OFF</span>';
      this.btnPower.className = 'btn btn-power-off';
    }

    this.saveState();
    if (typeof this.evaluateCircuit === 'function') this.evaluateCircuit();
    this.render();
  }

  // --------------------------------------------------------------------------
  // ステータス表示・全体描画・プロパティツールバー
  // --------------------------------------------------------------------------
  toggleStatusVisibility() {
    this.isStatusVisible = !this.isStatusVisible;
    if (this.statusBar) {
      this.statusBar.classList.toggle('hidden', !this.isStatusVisible);
    }
    this.updateStatusButtonLabel();
  }

  togglePositionSync() {
    // 回路図モード以外では切り替えない
    if (this.mode !== 'schematic') return;

    this.isPositionSynced = !this.isPositionSynced;

    if (this.syncPosBtn) {
      if (this.isPositionSynced) {
        this.syncPosBtn.innerHTML = '🔗<span class="btn-text"> 位置連動: ON</span>';
        this.syncPosBtn.classList.add('active');
      } else {
        this.syncPosBtn.innerHTML = '🔗<span class="btn-text"> 位置連動: OFF</span>';
        this.syncPosBtn.classList.remove('active');
      }
    }

    // ONにした瞬間に、回路図のパーツ配置を実体配線図に一致させる（配線形状は各モード独立のまま維持）
    if (this.isPositionSynced) {
      (this.components || []).forEach(comp => {
        if (!comp.isBreadboard) {
          const schematicPos = this.getCompPos(comp);
          comp.positions.physical = { x: schematicPos.x, y: schematicPos.y };
        }
      });
      this.saveState();
      this.render();
    }
  }

  setStatus(typeOrItems, icon, msg) {
    if (!this.statusMessage) return;
    const hiddenClass = !this.isStatusVisible ? ' hidden' : '';

    if (Array.isArray(typeOrItems)) {
      if (this.statusBar) this.statusBar.className = `status-bar status-multi${hiddenClass}`;
      if (this.statusIcon) this.statusIcon.style.display = 'none';

      this.statusMessage.innerHTML = '';
      const container = document.createElement('div');
      container.className = 'status-list';

      typeOrItems.forEach(item => {
        const badge = document.createElement('div');
        badge.className = `status-item status-${item.type}`;
        badge.innerHTML = `<span class="status-item-icon">${item.icon}</span> <span class="status-item-text">${item.msg}</span>`;
        container.appendChild(badge);
      });

      this.statusMessage.appendChild(container);
    } else {
      if (this.statusBar) this.statusBar.className = `status-bar status-${typeOrItems}${hiddenClass}`;
      if (this.statusIcon) {
        this.statusIcon.style.display = '';
        this.statusIcon.textContent = icon;
      }
      this.statusMessage.innerHTML = '';
      this.statusMessage.textContent = msg;
    }
  }

  hidePropertyToolbar() {
    if (!this.propToolbar) return;
    this.propToolbar.classList.add('hidden');
    this.propToolbar.style.display = 'none';
  }

  toggleSwitchComponent(comp) {
    if (!comp || comp.type !== 'switch') return false;

    const now = Date.now();
    if (typeof comp._lastSwitchToggleAt === 'number' && (now - comp._lastSwitchToggleAt) < 80) {
      return false;
    }
    comp._lastSwitchToggleAt = now;

    if (comp.switchType === 'toggle') {
      const sequence = [0, 1, 0, 2];
      let currentIndex = typeof comp.seqIndex === 'number'
        ? comp.seqIndex
        : sequence.indexOf(Number(comp.state));
      if (currentIndex === -1) currentIndex = 0;

      const nextIndex = (currentIndex + 1) % sequence.length;
      comp.seqIndex = nextIndex;
      comp.state = sequence[nextIndex];
    } else {
      const currentVisual = typeof this.getSwitchVisualState === 'function'
        ? this.getSwitchVisualState(comp).isClosed
        : Boolean(comp.state);
      comp.state = !currentVisual;
    }

    return true;
  }

  render() {
    if (!this.viewportGroup) return;
    this.normalizeWiresByMode();
    this.viewportGroup.innerHTML = '';
    this.viewportGroup.setAttribute('transform', `translate(${this.panX}, ${this.panY}) scale(${this.scale})`);

    const simResult = typeof this.evaluateCircuit === 'function' ? this.evaluateCircuit() : {};
    const activeMap = simResult.activeMap || new Map();
    const currentMap = simResult.currentMap || new Map();

    if (this.mode === 'breadboard' && typeof this.renderBreadboardBackground === 'function') {
      this.renderBreadboardBackground();
    }

    // 1. 配線の描画
    (this.wires || []).forEach(wire => {
      const isBbMode = this.mode === 'breadboard';
      const isWireBb = wire.isBreadboard === true || wire.mode === 'breadboard';
      if (isBbMode !== isWireBb) return;

      let p1, p2;
      if (wire.type === 'bridge') {
        if (this.mode !== 'breadboard') return;
        p1 = wire.fromPos;
        p2 = wire.toPos;
      } else {
        p1 = wire.fromCompId ? this.getTerminalPos(wire.fromCompId, wire.fromTermId) : wire.fromPos;
        p2 = wire.toCompId ? this.getTerminalPos(wire.toCompId, wire.toTermId) : wire.toPos;
      }

      if (p1 && p2) {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        let d = '';

        if (this.mode === 'schematic') {
          const pts = this.getSchematicWirePoints(wire, p1, p2);
          d = this.pointsToSvgPath(pts);
        } else if (this.mode === 'breadboard') {
          d = `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y}`;
        } else {
          d = this.getPhysicalWirePathData(wire, p1, p2);
        }

        line.setAttribute('d', d);
        const isSelected = this.selectedWireIds ? this.selectedWireIds.has(wire.id) : false;
        line.setAttribute('class', isSelected ? 'wire selected-wire' : 'wire');
        line.style.stroke = wire.color || '#2563eb';

        line.addEventListener('pointerdown', (e) => {
          e.stopPropagation();

          if (this.connectingStart) {
            this.connectingStart = null;
            this.tempWirePos = null;
            this.render();
            return;
          }

          this.selectedComponentIds.clear();

          if (e.shiftKey) {
            if (this.selectedWireIds.has(wire.id)) this.selectedWireIds.delete(wire.id);
            else this.selectedWireIds.add(wire.id);
          } else if (!this.selectedWireIds.has(wire.id)) {
            this.selectedWireIds.clear();
            this.selectedWireIds.add(wire.id);
          }

          this.selectedWireId = this.selectedWireIds.size > 0 ? wire.id : null;
          this.updatePropertyToolbar();
          this.render();

          if (this.supportsWireBendDrag()) {
            const currentMode = this.mode;
            let isDragging = false;
            const startPointer = this.clientToSvgPos(e.clientX, e.clientY);
            const savedBend = this.getWireBendPos(wire, currentMode);
            const offset = this.getWireOffset(wire, currentMode);
            const initialBend =
              savedBend
                ? { x: savedBend.x, y: savedBend.y }
                : currentMode === 'physical'
                  ? this.getPhysicalControlPoint(wire, p1, p2)
                  : {
                      x: (p1.x + p2.x) / 2 + (offset.midOffsetX || 0),
                      y: (p1.y + p2.y) / 2 + (offset.midOffsetY || 0)
                    };

            const onPointerMove = (moveEvt) => {
              const curPointer = this.clientToSvgPos(moveEvt.clientX, moveEvt.clientY);
              const dx = curPointer.x - startPointer.x;
              const dy = curPointer.y - startPointer.y;
              if (Math.abs(dx) > 2 || Math.abs(dy) > 2) isDragging = true;

              if (isDragging) {
                const snapped = this.snapToGrid(initialBend.x + dx, initialBend.y + dy);
                this.setWireBendPos(wire, { x: snapped.x, y: snapped.y }, currentMode);
                this.render();
                this.updatePropertyToolbar();
              }
            };

            const onPointerUp = () => {
              window.removeEventListener('pointermove', onPointerMove);
              window.removeEventListener('pointerup', onPointerUp);
              if (isDragging) {
                this.saveState();
                this.updatePropertyToolbar();
              }
            };

            window.addEventListener('pointermove', onPointerMove);
            window.addEventListener('pointerup', onPointerUp);
          }
        });

        this.viewportGroup.appendChild(line);
      }
    });

    // 2. ドラッグ作成中の仮配線
    if (!this.isVerifyMode && this.connectingStart && this.tempWirePos) {
      const p1 = this.getTerminalPos(this.connectingStart.compId, this.connectingStart.termId);
      if (p1) {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        let d = '';
        if (this.mode === 'schematic') {
          const midX = (p1.x + this.tempWirePos.x) / 2;
          d = `M ${p1.x} ${p1.y} L ${midX} ${p1.y} L ${midX} ${this.tempWirePos.y} L ${this.tempWirePos.x} ${this.tempWirePos.y}`;
        } else {
          d = `M ${p1.x} ${p1.y} L ${this.tempWirePos.x} ${this.tempWirePos.y}`;
        }
        line.setAttribute('d', d);
        line.setAttribute('class', 'wire-temp');
        this.viewportGroup.appendChild(line);
      }
    }

    // 3. 範囲選択ボックス
    if (this.selectionBox) {
      const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      rect.setAttribute('x', Math.min(this.selectionBox.x1, this.selectionBox.x2));
      rect.setAttribute('y', Math.min(this.selectionBox.y1, this.selectionBox.y2));
      rect.setAttribute('width', Math.abs(this.selectionBox.x2 - this.selectionBox.x1));
      rect.setAttribute('height', Math.abs(this.selectionBox.y2 - this.selectionBox.y1));
      rect.setAttribute('fill', 'rgba(52, 152, 219, 0.2)');
      rect.setAttribute('stroke', '#3498db');
      rect.setAttribute('stroke-dasharray', '4');
      rect.setAttribute('pointer-events', 'none');
      this.viewportGroup.appendChild(rect);
    }

    // 4. パーツ（コンポーネント）の描画
    this.getVisibleComponents().forEach(comp => {
      const pos = this.getCompPos(comp);
      const rot = this.getCompRotation(comp);

      if (typeof this.generateTerminals === 'function') {
        comp.terminals = this.generateTerminals(comp.id, comp.type, comp.flipped, rot);
      }

      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('transform', `translate(${pos.x}, ${pos.y})`);
      g.setAttribute('class', 'component-group');

      if (this.selectedComponentIds && this.selectedComponentIds.has(comp.id)) {
        const selRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        selRect.setAttribute('x', -55);
        selRect.setAttribute('y', -30);
        selRect.setAttribute('width', 110);
        selRect.setAttribute('height', 60);
        selRect.setAttribute('rx', 8);
        selRect.setAttribute('class', 'selection-box');
        selRect.setAttribute('transform', `rotate(${rot})`);
        g.appendChild(selRect);
      }

      const isCompWorking = this.powerOn ? (activeMap.get(comp.id) || false) : false;
      const compCurrent = this.powerOn ? (currentMap.get(comp.id) || 0) : 0;

      const bodyG = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      bodyG.setAttribute('transform', `rotate(${rot})`);
      if (typeof this.renderComponentBody === 'function') {
        this.renderComponentBody(bodyG, comp, isCompWorking, compCurrent);
      }
      g.appendChild(bodyG);

      // 端子の描画・接続イベント
      (comp.terminals || []).forEach(term => {
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', term.relX);
        circle.setAttribute('cy', term.relY);
        circle.setAttribute('r', 6);
        circle.setAttribute('fill', term.polarity === 'pos' ? '#ef4444' : (term.polarity === 'neg' ? '#2563eb' : '#4b5563'));
        circle.setAttribute('stroke', '#ffffff');
        circle.setAttribute('stroke-width', '2');
        circle.setAttribute('class', 'terminal');

        // 動作確認モード時は端子選択・配線操作を無効化し、パーツ本体のクリックに委ねる
        if (this.isVerifyMode) {
          circle.style.pointerEvents = 'none';
        } else {
          circle.addEventListener('pointerdown', (e) => {
            if (e.pointerType === 'touch' && !e.isPrimary) return;
            e.stopPropagation();

            this.selectedComponentIds.clear();
            this.selectedComponentIds.add(comp.id);
            this.selectedWireIds.clear();
            this.selectedWireId = null;

            if (!this.connectingStart) {
              this.connectingStart = { compId: comp.id, termId: term.id };
            } else {
              if (this.connectingStart.termId !== term.id) {
                this.wires.push({
                  id: 'wire_' + Date.now(),
                  mode: this.mode,
                  isBreadboard: this.mode === 'breadboard',
                  fromCompId: this.connectingStart.compId,
                  fromTermId: this.connectingStart.termId,
                  toCompId: comp.id,
                  toTermId: term.id,
                  midOffsetX: 0,
                  midOffsetY: 0,
                  bendPos: null,
                  bendPosByMode: {},
                  offsetByMode: {}
                });
                this.saveState();
                if (typeof this.evaluateCircuit === 'function') this.evaluateCircuit();
              }
              this.connectingStart = null;
              this.tempWirePos = null;
            }
            this.updatePropertyToolbar();
            this.render();
          });
        }

        g.appendChild(circle);
      });

      // コンポーネントのクリック・ドラッグ移動
      g.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'touch' && !e.isPrimary) return;
        if (!this.isVerifyMode && e.target.classList.contains('terminal')) return;
        e.stopPropagation();

        if (this.connectingStart) {
          this.connectingStart = null;
          this.tempWirePos = null;
          this.render();
          return;
        }

        if (!this.selectedComponentIds.has(comp.id) && !e.shiftKey) {
          this.selectedComponentIds.clear();
          this.selectedWireIds.clear();
          this.selectedWireId = null;
          this.selectedComponentIds.add(comp.id);
        } else if (e.shiftKey) {
          this.selectedComponentIds.add(comp.id);
        }

        let switchedNow = false;
        if (comp.type === 'switch') {
          switchedNow = this.toggleSwitchComponent(comp);
          if (switchedNow) {
            this.saveState();
            if (typeof this.evaluateCircuit === 'function') this.evaluateCircuit();
          }
        }

        this.updatePropertyToolbar();
        this.render();

        let isDragging = true;
        const startX = e.clientX;
        const startY = e.clientY;
        const activeMode = this.mode;
        const initialPositions = new Map();
        const anchorId = comp.id;

        this.selectedComponentIds.forEach(id => {
          const targetComp = this.components.find(c => c.id === id);
          if (targetComp) {
            const p = this.getCompPos(targetComp);
            initialPositions.set(id, { x: p.x, y: p.y });
          }
        });

        const initialWireBends = new Map();
        if (this.selectedComponentIds.size > 1) {
          const isBbMode = activeMode === 'breadboard';
          (this.wires || []).forEach(w => {
            const isWireBb = w.isBreadboard === true || w.mode === 'breadboard';
            if (isBbMode !== isWireBb) return;

            const bothEndsSelected =
              this.selectedComponentIds.has(w.fromCompId) &&
              this.selectedComponentIds.has(w.toCompId);
            const wireSelected = this.selectedWireIds && this.selectedWireIds.has(w.id);

            const modeBend = this.getWireBendPos(w, activeMode);
            if ((bothEndsSelected || wireSelected) && modeBend) {
              initialWireBends.set(w.id, { x: modeBend.x, y: modeBend.y });
            }
          });
        }

        let hasMoved = false;

        const onMove = (moveEvt) => {
          if (!isDragging) return;
          if (moveEvt.pointerType === 'touch' && !moveEvt.isPrimary) return;
          const dx = (moveEvt.clientX - startX) / this.scale;
          const dy = (moveEvt.clientY - startY) / this.scale;
          if (Math.hypot(dx, dy) > 2) hasMoved = true;

          const anchorInit = initialPositions.get(anchorId);
          const anchorSnapped = anchorInit
            ? this.snapToGrid(anchorInit.x + dx, anchorInit.y + dy)
            : null;
          const deltaX = anchorInit && anchorSnapped ? anchorSnapped.x - anchorInit.x : dx;
          const deltaY = anchorInit && anchorSnapped ? anchorSnapped.y - anchorInit.y : dy;

          this.selectedComponentIds.forEach(id => {
            const targetComp = this.components.find(c => c.id === id);
            const initP = initialPositions.get(id);
            if (targetComp && initP) {
              const snapped = id === anchorId && anchorSnapped
                ? anchorSnapped
                : this.snapToGrid(initP.x + dx, initP.y + dy);
              if (!targetComp.positions) targetComp.positions = {};

              targetComp.positions[activeMode] = { x: snapped.x, y: snapped.y };

              if (this.isPositionSynced && activeMode === 'schematic') {
                targetComp.positions.physical = { x: snapped.x, y: snapped.y };
              }
            }
          });

          if (initialWireBends.size > 0) {
            (this.wires || []).forEach(w => {
              const initBend = initialWireBends.get(w.id);
              if (initBend) {
                this.setWireBendPos(w, {
                  x: initBend.x + deltaX,
                  y: initBend.y + deltaY
                }, activeMode);
              }
            });
          }

          if (typeof this.evaluateCircuit === 'function') this.evaluateCircuit();
          this.render();
        };

        const onUp = () => {
          if (isDragging) {
            isDragging = false;
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onUp);
            if (hasMoved && !switchedNow) {
              this.saveState();
            }
          }
        };

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
      });

      this.viewportGroup.appendChild(g);
    });

    this.updatePropertyToolbar();
  }

  updatePropertyToolbar() {
    if (!this.propToolbar) return;

    // 動作確認モード時はパーツ操作・配線色変更ツールバーを非表示にする
    if (this.isVerifyMode) {
      this.hidePropertyToolbar();
      return;
    }

    // 1. 配線が選択されている場合
    if (this.selectedWireIds && this.selectedWireIds.size > 0) {
      const selectedWire = this.wires ? this.wires.find(w => this.selectedWireIds.has(w.id)) : null;
      if (!selectedWire) {
        this.hidePropertyToolbar();
        return;
      }

      this.propToolbar.innerHTML = '';
      this.propToolbar.style.display = 'flex';
      this.propToolbar.style.flexDirection = 'row';
      this.propToolbar.style.gap = '6px';
      this.propToolbar.style.alignItems = 'center';

      let x = null, y = null;
      const modeBend = this.getWireBendPos(selectedWire, this.mode);
      if (typeof selectedWire.x1 === 'number' && typeof selectedWire.x2 === 'number') {
        x = (selectedWire.x1 + selectedWire.x2) / 2;
        y = (selectedWire.y1 + selectedWire.y2) / 2;
      } else if (selectedWire.from && typeof selectedWire.from.x === 'number') {
        x = (selectedWire.from.x + selectedWire.to.x) / 2;
        y = (selectedWire.from.y + selectedWire.to.y) / 2;
      } else if (modeBend && typeof modeBend.x === 'number') {
        x = modeBend.x;
        y = modeBend.y;
      } else {
        const p1 = selectedWire.fromCompId && typeof this.getTerminalPos === 'function'
          ? this.getTerminalPos(selectedWire.fromCompId, selectedWire.fromTermId)
          : selectedWire.fromPos;
        const p2 = selectedWire.toCompId && typeof this.getTerminalPos === 'function'
          ? this.getTerminalPos(selectedWire.toCompId, selectedWire.toTermId)
          : selectedWire.toPos;
        if (p1 && p2) {
          x = (p1.x + p2.x) / 2;
          y = (p1.y + p2.y) / 2;
        }
      }

      if (x !== null && y !== null) {
        this.propToolbar.style.left = `${x * (this.scale || 1) + (this.panX || 0)}px`;
        this.propToolbar.style.top = `${y * (this.scale || 1) + (this.panY || 0) - 35}px`;
      }

      const currentColor = selectedWire.color || '#2563eb';
      const presetColors = ['#2563eb', '#ef4444', '#10b981', '#f59e0b', '#000000'];

      presetColors.forEach(color => {
        const btn = document.createElement('button');
        btn.className = 'wire-color-btn';
        btn.style.backgroundColor = color;
        btn.style.width = '20px';
        btn.style.height = '20px';
        btn.style.borderRadius = '50%';
        btn.style.border = currentColor === color ? '2px solid #000' : '2px solid #fff';
        btn.style.cursor = 'pointer';
        btn.onclick = (e) => {
          e.stopPropagation();
          selectedWire.color = color;
          this.saveState();
          this.updatePropertyToolbar();
          this.render();
        };
        this.propToolbar.appendChild(btn);
      });

      const colorPicker = document.createElement('input');
      colorPicker.type = 'color';
      colorPicker.value = currentColor;
      colorPicker.style.width = '26px';
      colorPicker.style.height = '26px';
      colorPicker.style.border = 'none';
      colorPicker.style.cursor = 'pointer';
      colorPicker.oninput = (e) => {
        selectedWire.color = e.target.value;
        this.saveState();
        this.render();
      };
      this.propToolbar.appendChild(colorPicker);

      this.propToolbar.classList.remove('hidden');
      return;
    }

    // 2. パーツが1つ選択されている場合
    if (this.selectedComponentIds && this.selectedComponentIds.size === 1) {
      const compId = Array.from(this.selectedComponentIds)[0];
      const comp = this.components ? this.components.find(c => c.id === compId) : null;
      if (!comp) {
        this.hidePropertyToolbar();
        return;
      }

      const pos = this.getCompPos(comp);
      this.propToolbar.style.left = `${pos.x * (this.scale || 1) + (this.panX || 0)}px`;
      this.propToolbar.style.top = `${(pos.y - 35) * (this.scale || 1) + (this.panY || 0)}px`;
      this.propToolbar.innerHTML = '';
      this.propToolbar.style.display = 'flex';
      this.propToolbar.style.flexDirection = 'column';
      this.propToolbar.style.gap = '4px';
      this.propToolbar.style.alignItems = 'center';

      // 1段目（回転・反転ボタン）
      const row1 = document.createElement('div');
      row1.style.display = 'flex';
      row1.style.gap = '4px';
      row1.style.alignItems = 'center';

      if (comp.type !== 'circuit-label') {
        const rotBtn = document.createElement('button');
        rotBtn.className = 'prop-btn';
        rotBtn.textContent = '🔄 回転';
        rotBtn.onclick = (e) => {
          e.stopPropagation();
          if (typeof this.rotateSelectedComponent === 'function') this.rotateSelectedComponent();
        };
        row1.appendChild(rotBtn);
      }

      if (['battery', 'led', 'motor', 'rgb-led', 'switch'].includes(comp.type)) {
        const flipBtn = document.createElement('button');
        flipBtn.className = 'prop-btn';
        flipBtn.textContent = '⇄ 反転';
        flipBtn.onclick = (e) => {
          e.stopPropagation();
          if (typeof this.flipSelectedComponent === 'function') this.flipSelectedComponent();
        };
        row1.appendChild(flipBtn);
      }

      if (row1.children.length > 0) this.propToolbar.appendChild(row1);

      // 2段目（パーツ固有の設定）
      const row2 = document.createElement('div');
      row2.style.display = 'flex';
      row2.style.gap = '4px';
      row2.style.alignItems = 'center';

      if (comp.type === 'battery') {
        const minusBtn = document.createElement('button');
        minusBtn.className = 'prop-btn';
        minusBtn.textContent = '-1.5V';
        minusBtn.onclick = (e) => {
          e.stopPropagation();
          comp.voltage = Math.max(1.5, Math.round(((comp.voltage || 1.5) - 1.5) * 10) / 10);
          this.saveState();
          if (typeof this.evaluateCircuit === 'function') this.evaluateCircuit();
          this.render();
        };

        const vLabel = document.createElement('span');
        vLabel.style.fontSize = '0.85rem';
        vLabel.style.fontWeight = 'bold';
        vLabel.textContent = ` ${Number(comp.voltage || 1.5).toFixed(1)}V `;

        const plusBtn = document.createElement('button');
        plusBtn.className = 'prop-btn';
        plusBtn.textContent = '+1.5V';
        plusBtn.onclick = (e) => {
          e.stopPropagation();
          comp.voltage = Math.min(12.0, Math.round(((comp.voltage || 1.5) + 1.5) * 10) / 10);
          this.saveState();
          if (typeof this.evaluateCircuit === 'function') this.evaluateCircuit();
          this.render();
        };

        row2.appendChild(minusBtn);
        row2.appendChild(vLabel);
        row2.appendChild(plusBtn);
        this.propToolbar.appendChild(row2);

      } else if (comp.type === 'resistor') {
        const currentVal = comp.resistance || 100;
        const rSelect = document.createElement('select');
        rSelect.style.fontSize = '0.85rem';
        rSelect.style.padding = '2px 4px';
        rSelect.style.borderRadius = '4px';

        const options = [
          { label: '10 Ω', value: 10 },
          { label: '100 Ω', value: 100 },
          { label: '220 Ω', value: 220 },
          { label: '330 Ω', value: 330 },
          { label: '1 kΩ', value: 1000 },
          { label: '5.6 kΩ', value: 5600 },
          { label: '10 kΩ', value: 10000 },
          { label: '100 kΩ', value: 100000 },
          { label: '1 MΩ', value: 1000000 }
        ];

        options.forEach(opt => {
          const optionEl = document.createElement('option');
          optionEl.value = opt.value;
          optionEl.textContent = opt.label;
          if (opt.value === currentVal) optionEl.selected = true;
          rSelect.appendChild(optionEl);
        });

        const rInput = document.createElement('input');
        rInput.type = 'number';
        rInput.value = currentVal;
        rInput.min = '1';
        rInput.style.width = '65px';
        rInput.style.fontSize = '0.85rem';
        rInput.style.padding = '2px 4px';
        rInput.style.borderRadius = '4px';

        const updateResistance = (val) => {
          const parsedVal = parseFloat(val);
          if (isNaN(parsedVal) || parsedVal <= 0) return;
          comp.resistance = parsedVal;
          rInput.value = parsedVal;
          rSelect.value = options.some(opt => opt.value === parsedVal) ? parsedVal : '';
          this.saveState();
          if (typeof this.evaluateCircuit === 'function') this.evaluateCircuit();
          this.render();
        };

        rSelect.onchange = (e) => { e.stopPropagation(); updateResistance(rSelect.value); };
        rInput.onchange = (e) => { e.stopPropagation(); updateResistance(rInput.value); };

        const unitSpan = document.createElement('span');
        unitSpan.textContent = 'Ω';
        unitSpan.style.fontSize = '0.85rem';

        const stopProp = (e) => e.stopPropagation();
        rSelect.addEventListener('pointerdown', stopProp);
        rSelect.addEventListener('mousedown', stopProp);
        rInput.addEventListener('pointerdown', stopProp);
        rInput.addEventListener('mousedown', stopProp);
        rInput.addEventListener('keydown', stopProp);

        row2.appendChild(rSelect);
        row2.appendChild(rInput);
        row2.appendChild(unitSpan);
        this.propToolbar.appendChild(row2);

      } else if (comp.type === 'switch') {
        const toggleBtn = document.createElement('button');
        toggleBtn.className = 'prop-btn';
        const isToggle = comp.switchType === 'toggle';
        toggleBtn.textContent = isToggle ? '🔀 通常スイッチに変更' : '🔀 トグルスイッチに変更';

        toggleBtn.onclick = (e) => {
          e.stopPropagation();
          if (comp.switchType === 'toggle') {
            comp.switchType = 'push';
            comp.state = false;
            comp.terminals = [
              { id: `${comp.id}_t1`, name: '1', polarity: 'none', relX: -20, relY: 0 },
              { id: `${comp.id}_t2`, name: '2', polarity: 'none', relX: 20, relY: 0 }
            ];
          } else {
            comp.switchType = 'toggle';
            comp.state = 0;
            comp.terminals = [
              { id: `${comp.id}_t1`, name: 'COM', polarity: 'none', relX: -25, relY: 0 },
              { id: `${comp.id}_t2`, name: '1', polarity: 'none', relX: 25, relY: -15 },
              { id: `${comp.id}_t3`, name: '2', polarity: 'none', relX: 25, relY: 15 }
            ];
          }

          if (this.wires) {
            const validTerminalIds = new Set(comp.terminals.map(t => t.id));
            this.wires = this.wires.filter(w => {
              if (w.fromCompId === comp.id && !validTerminalIds.has(w.fromTermId)) return false;
              if (w.toCompId === comp.id && !validTerminalIds.has(w.toTermId)) return false;
              return true;
            });
          }

          this.saveState();
          if (typeof this.evaluateCircuit === 'function') this.evaluateCircuit();
          this.render();
          this.updatePropertyToolbar();
        };

        row2.appendChild(toggleBtn);
        this.propToolbar.appendChild(row2);

      } else if (comp.type === 'cds') {
        const slider = document.createElement('input');
        slider.type = 'range';
        slider.min = '0';
        slider.max = '100';
        slider.value = comp.light !== undefined ? comp.light : 50;
        slider.className = 'prop-slider';

        const lightLabel = document.createElement('span');
        lightLabel.style.fontSize = '0.85rem';
        lightLabel.style.fontWeight = 'bold';

        const updateLabel = () => {
          const val = parseInt(slider.value, 10);
          comp.light = val;
          const r = typeof this.getCdsResistance === 'function'
            ? this.getCdsResistance(comp)
            : 100000 * Math.pow(100 / 100000, val / 100);
          const rText = typeof formatResistance === 'function'
            ? formatResistance(Math.round(r))
            : (r >= 1000 ? `${(r / 1000).toFixed(1)} kΩ` : `${Math.round(r)} Ω`);
          lightLabel.textContent = ` ☀️${val}% (${rText}) `;
        };

        updateLabel();
        row1.appendChild(lightLabel);

        const stopProp = (e) => e.stopPropagation();
        slider.addEventListener('pointerdown', stopProp);
        slider.addEventListener('mousedown', stopProp);
        slider.addEventListener('touchstart', stopProp);

        slider.oninput = (e) => {
          e.stopPropagation();
          updateLabel();
          if (typeof this.evaluateCircuit === 'function') this.evaluateCircuit();
          this.render();
        };

        slider.onchange = (e) => {
          e.stopPropagation();
          this.saveState();
          this.render();
        };

        row2.appendChild(slider);
        this.propToolbar.appendChild(row2);

      } else if (comp.type === 'transistor' || comp.type === 'npn' || comp.type === 'pnp') {
        const typeBtn = document.createElement('button');
        typeBtn.className = 'prop-btn';
        const currentType = (comp.transistorType || comp.type) === 'pnp' ? 'PNP' : 'NPN';
        typeBtn.textContent = `タイプ: ${currentType}`;

        typeBtn.onclick = (e) => {
          e.stopPropagation();
          const nextType = currentType === 'NPN' ? 'pnp' : 'npn';
          comp.transistorType = nextType;
          comp.type = nextType;
          comp.isPnp = (nextType === 'pnp');

          this.saveState();
          if (typeof this.evaluateCircuit === 'function') this.evaluateCircuit();
          this.render();
        };

        row2.appendChild(typeBtn);
        this.propToolbar.appendChild(row2);
      }

      if (this.propToolbar.children.length === 0) {
        this.hidePropertyToolbar();
      } else {
        this.propToolbar.classList.remove('hidden');
      }
    } else {
      this.hidePropertyToolbar();
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.app = new CircuitApp();
});
