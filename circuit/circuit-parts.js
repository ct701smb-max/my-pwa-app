// ============================================================================
// circuit-parts.js : パーツ定義・生成・端子計算・パーツ描画・ブレッドボード処理
// ============================================================================

const COLOR_CODE_MAP = [
  { digit: 0, color: '#000000' },
  { digit: 1, color: '#8B4513' },
  { digit: 2, color: '#FF0000' },
  { digit: 3, color: '#FF8C00' },
  { digit: 4, color: '#FFFF00' },
  { digit: 5, color: '#008000' },
  { digit: 6, color: '#0000FF' },
  { digit: 7, color: '#8A2BE2' },
  { digit: 8, color: '#808080' },
  { digit: 9, color: '#FFFFFF' }
];

function getResistorColorCodes(resistance) {
  if (!resistance || resistance <= 0) {
    return ['#8B4513', '#000000', '#000000', '#D4AF37'];
  }
  let val = Math.round(resistance);
  let strVal = val.toString();

  let d1 = parseInt(strVal[0]);
  let d2 = strVal.length > 1 ? parseInt(strVal[1]) : 0;
  let multiplier = strVal.length - 2;
  if (multiplier < 0) multiplier = 0;

  let color1 = COLOR_CODE_MAP[d1] ? COLOR_CODE_MAP[d1].color : '#8B4513';
  let color2 = COLOR_CODE_MAP[d2] ? COLOR_CODE_MAP[d2].color : '#000000';
  let color3 = COLOR_CODE_MAP[multiplier] ? COLOR_CODE_MAP[multiplier].color : '#000000';
  let color4 = '#D4AF37';

  return [color1, color2, color3, color4];
}

function formatResistance(res) {
  if (!res || res <= 0) return '0Ω';
  if (res >= 1000000) {
    let val = res / 1000000;
    return (Number.isInteger(val) ? val : val.toFixed(1)) + 'MΩ';
  }
  if (res >= 1000) {
    let val = res / 1000;
    return (Number.isInteger(val) ? val : val.toFixed(1)) + 'kΩ';
  }
  return `${res}Ω`;
}

Object.assign(CircuitApp.prototype, {
  getCompFlipped(comp) {
    if (!comp) return false;
    if (this.mode === 'breadboard') {
      return comp.breadboardFlipped !== undefined ? comp.breadboardFlipped : !!comp.flipped;
    }
    return !!comp.flipped;
  },

  // スイッチ見た目の正規化ヘルパー（通常: boolean, トグル: 0|1|2）
  getSwitchVisualState(comp) {
    if (!comp || comp.type !== 'switch') {
      return { isToggle: false, isClosed: false, toggleState: 0 };
    }
    const isToggle = comp.switchType === 'toggle';
    if (isToggle) {
      const n = Number(comp.state);
      const toggleState = (n === 1 || n === 2) ? n : 0;
      return { isToggle: true, isClosed: toggleState !== 0, toggleState };
    }
    return { isToggle: false, isClosed: Boolean(comp.state), toggleState: 0 };
  },

  updateCircuitLabelNumbers() {
    const labels = this.components.filter(c => c.type === 'circuit-label');
    labels.forEach((comp, index) => {
      comp.text = `回路${index + 1}`;
    });
    this.circuitLabelCounter = labels.length + 1;
  },

  createComponent(type, x, y) {
    const id = 'comp_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    const comp = { id, type, x, y, rotation: 0, terminals: [] };

    switch (type) {
      case 'battery':
        comp.voltage = 1.5;
        comp.terminals = [
          { id: `${id}_t1`, name: '+', polarity: 'pos', relX: -30, relY: 0 },
          { id: `${id}_t2`, name: '-', polarity: 'neg', relX: 30, relY: 0 }
        ];
        break;
      case 'resistor':
        comp.resistance = 100;
        comp.terminals = [
          { id: `${id}_t1`, name: '1', polarity: 'none', relX: -30, relY: 0 },
          { id: `${id}_t2`, name: '2', polarity: 'none', relX: 30, relY: 0 }
        ];
        break;
      case 'switch':
        comp.switchType = 'push';
        comp.state = false;
        comp.terminals = [
          { id: `${id}_t1`, name: '1', polarity: 'none', relX: -20, relY: 0 },
          { id: `${id}_t2`, name: '2', polarity: 'none', relX: 20, relY: 0 }
        ];
        break;
      case 'led':
        comp.terminals = [
          { id: `${id}_t1`, name: 'A', polarity: 'pos', relX: -20, relY: 0 },
          { id: `${id}_t2`, name: 'K', polarity: 'neg', relX: 20, relY: 0 }
        ];
        break;
      case 'cds':
        comp.light = 50;
        comp.terminals = [
          { id: `${id}_t1`, name: '1', polarity: 'none', relX: -20, relY: 0 },
          { id: `${id}_t2`, name: '2', polarity: 'none', relX: 20, relY: 0 }
        ];
        break;
      case 'npn':
      case 'transistor':
        comp.vbeThreshold = 0.6;
        comp.isPnp = false;
        comp.terminals = [
          { id: `${id}_b`, name: 'B', polarity: 'base', relX: -20, relY: 0 },
          { id: `${id}_c`, name: 'C', polarity: 'collector', relX: 20, relY: -20 },
          { id: `${id}_e`, name: 'E', polarity: 'emitter', relX: 20, relY: 20 }
        ];
        break;
      case 'pnp':
        comp.vbeThreshold = 0.6;
        comp.isPnp = true;
        comp.terminals = [
          { id: `${id}_b`, name: 'B', polarity: 'base', relX: -20, relY: 0 },
          { id: `${id}_c`, name: 'C', polarity: 'collector', relX: 20, relY: -20 },
          { id: `${id}_e`, name: 'E', polarity: 'emitter', relX: 20, relY: 20 }
        ];
        break;
      case 'circuit-label':
        if (typeof this.circuitLabelCounter === 'undefined') this.circuitLabelCounter = 1;
        comp.text = `回路${this.circuitLabelCounter}`;
        this.circuitLabelCounter++;
        comp.width = 80;
        comp.height = 32;
        comp.terminals = [];
        break;
      default:
        comp.terminals = [
          { id: `${id}_t1`, name: '1', polarity: 'none', relX: -20, relY: 0 },
          { id: `${id}_t2`, name: '2', polarity: 'none', relX: 20, relY: 0 }
        ];
        break;
    }
    return comp;
  },

  addComponent(type, rawX, rawY) {
    const { x, y } = this.snapToGrid(rawX, rawY);
    const id = 'comp_' + Date.now() + '_' + Math.floor(Math.random() * 1000);

    const voltage = (type === 'battery') ? 1.5 : undefined;
    const resistance = (type === 'resistor') ? 100 : undefined;
    const light = (type === 'cds') ? 50 : undefined;
    const hFE = (type === 'transistor') ? 100 : undefined;
    const flipped = false;

    let text = undefined, width = undefined, height = undefined;
    if (type === 'circuit-label') {
      if (typeof this.circuitLabelCounter === 'undefined') this.circuitLabelCounter = 1;
      text = `回路${this.circuitLabelCounter}`;
      width = 80;
      height = 32;
    }

    const rotation = { physical: 0, schematic: 0, breadboard: 0 };
    const positions = { physical: { x, y }, breadboard: { x, y }, schematic: { x, y } };
    const terminals = this.generateTerminals(id, type, flipped, rotation[this.mode]);

    const newComp = {
      id, type, text, width, height, positions,
      state: false,
      voltage, resistance, light, hFE, flipped, rotation, terminals,
      isBreadboard: this.mode === 'breadboard'
    };

    this.components.push(newComp);
    if (type === 'circuit-label') this.updateCircuitLabelNumbers();

    if (this.selectedComponentIds) {
      this.selectedComponentIds.clear();
      this.selectedComponentIds.add(id);
    }
    this.selectedWireId = null;

    this.saveState();
    this.render();
  },

  getCompRotation(comp) {
    if (typeof comp.rotation === 'object' && comp.rotation !== null) {
      return comp.rotation[this.mode] || 0;
    }
    return comp.rotation || 0;
  },

  generateTerminals(id, type, flipped, rotation = 0) {
    const dir = flipped ? -1 : 1;
    let baseTerminals = [];

    if (type === 'battery') {
      baseTerminals = [
        { id: `${id}_t1`, name: '+', baseRelX: 45 * dir, baseRelY: 0, polarity: 'pos' },
        { id: `${id}_t2`, name: '-', baseRelX: -45 * dir, baseRelY: 0, polarity: 'neg' }
      ];
    } else if (type === 'resistor') {
      baseTerminals = [
        { id: `${id}_t1`, name: '1', baseRelX: -35 * dir, baseRelY: 0, polarity: 'none' },
        { id: `${id}_t2`, name: '2', baseRelX: 35 * dir, baseRelY: 0, polarity: 'none' }
      ];
    } else if (type === 'switch') {
      const comp = this.components ? this.components.find(c => c.id === id) : null;
      const isToggle = comp && comp.switchType === 'toggle';
      if (isToggle) {
        baseTerminals = [
          { id: `${id}_t1`, name: 'COM (共通)', baseRelX: -30 * dir, baseRelY: 0, polarity: 'none' },
          { id: `${id}_t2`, name: '1 (接点1)', baseRelX: 30 * dir, baseRelY: -15, polarity: 'none' },
          { id: `${id}_t3`, name: '2 (接点2)', baseRelX: 30 * dir, baseRelY: 15, polarity: 'none' }
        ];
      } else {
        baseTerminals = [
          { id: `${id}_t1`, name: '1', baseRelX: -30 * dir, baseRelY: 0, polarity: 'none' },
          { id: `${id}_t2`, name: '2', baseRelX: 30 * dir, baseRelY: 0, polarity: 'none' }
        ];
      }
    } else if (type === 'led') {
      baseTerminals = [
        { id: `${id}_t1`, name: '+ (アノード)', baseRelX: -35 * dir, baseRelY: 0, polarity: 'pos' },
        { id: `${id}_t2`, name: '- (カソード)', baseRelX: 35 * dir, baseRelY: 0, polarity: 'neg' }
      ];
    } else if (type === 'rgb-led') {
      if (this.mode === 'schematic') {
        baseTerminals = [
          { id: `${id}_t1`, name: '-', baseRelX: 0, baseRelY: -40, polarity: 'neg' },
          { id: `${id}_t2`, name: '+赤', baseRelX: -30 * dir, baseRelY: 50, polarity: 'pos' },
          { id: `${id}_t3`, name: '+緑', baseRelX: 0 * dir, baseRelY: 50, polarity: 'pos' },
          { id: `${id}_t4`, name: '+青', baseRelX: 30 * dir, baseRelY: 50, polarity: 'pos' }
        ];
      } else {
        baseTerminals = [
          { id: `${id}_t1`, name: '-', baseRelX: -45 * dir, baseRelY: 60, polarity: 'neg' },
          { id: `${id}_t2`, name: '+赤', baseRelX: -15 * dir, baseRelY: 60, polarity: 'pos' },
          { id: `${id}_t3`, name: '+緑', baseRelX: 15 * dir, baseRelY: 60, polarity: 'pos' },
          { id: `${id}_t4`, name: '+青', baseRelX: 45 * dir, baseRelY: 60, polarity: 'pos' }
        ];
      }
    } else if (type === 'motor') {
      baseTerminals = [
        { id: `${id}_t1`, name: '+', baseRelX: -35 * dir, baseRelY: 0, polarity: 'pos' },
        { id: `${id}_t2`, name: '-', baseRelX: 35 * dir, baseRelY: 0, polarity: 'neg' }
      ];
    } else if (type === 'cds') {
      baseTerminals = [
        { id: `${id}_t1`, name: '1', baseRelX: -35, baseRelY: 0, polarity: 'none' },
        { id: `${id}_t2`, name: '2', baseRelX: 35, baseRelY: 0, polarity: 'none' }
      ];
    } else if (type === 'transistor' || type === 'npn' || type === 'pnp') {
      if (this.mode === 'schematic') {
        baseTerminals = [
          { id: `${id}_t1`, name: 'E (エミッタ)', baseRelX: 25, baseRelY: 8, polarity: 'none' },
          { id: `${id}_t2`, name: 'C (コレクタ)', baseRelX: 25, baseRelY: -12, polarity: 'none' },
          { id: `${id}_t3`, name: 'B (ベース)',   baseRelX: -35, baseRelY: -2, polarity: 'none' }
        ];
      } else {
        baseTerminals = [
          { id: `${id}_t1`, name: 'E (エミッタ)', baseRelX: -15 * dir, baseRelY: 50, polarity: 'none' },
          { id: `${id}_t2`, name: 'C (コレクタ)', baseRelX: 0, baseRelY: 50, polarity: 'none' },
          { id: `${id}_t3`, name: 'B (ベース)',   baseRelX: 15 * dir, baseRelY: 50, polarity: 'none' }
        ];
      }
    } else if (type === 'circuit-label') {
      baseTerminals = [];
    }

    const rad = (rotation * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);

    return baseTerminals.map(t => ({
      id: t.id,
      name: t.name,
      relX: Math.round(t.baseRelX * cos - t.baseRelY * sin),
      relY: Math.round(t.baseRelX * sin + t.baseRelY * cos),
      polarity: t.polarity
    }));
  },

  rotateSelectedComponent() {
    if (this.selectedComponentIds.size !== 1) return;
    const compId = Array.from(this.selectedComponentIds)[0];
    const comp = this.components.find(c => c.id === compId);
    if (!comp) return;

    if (typeof comp.rotation !== 'object' || comp.rotation === null) {
      const oldRot = comp.rotation || 0;
      comp.rotation = { physical: oldRot, schematic: oldRot, breadboard: oldRot };
    }

    const curRot = comp.rotation[this.mode] || 0;
    comp.rotation[this.mode] = (curRot + 90) % 360;
    comp.terminals = this.generateTerminals(comp.id, comp.type, comp.flipped, comp.rotation[this.mode]);

    this.saveState();
    this.evaluateCircuit();
    this.render();
  },

  flipSelectedComponent() {
    if (this.selectedComponentIds.size !== 1) return;
    const compId = Array.from(this.selectedComponentIds)[0];
    const comp = this.components.find(c => c.id === compId);
    if (!comp) return;

    comp.flipped = !comp.flipped;

    if (comp.type === 'switch' && comp.switchType === 'toggle') {
      if (this.wires) {
        this.wires = this.wires.filter(w => w.fromCompId !== comp.id && w.toCompId !== comp.id);
      }
    } else if (['battery', 'led', 'motor'].includes(comp.type) || (comp.type === 'switch' && comp.switchType !== 'toggle')) {
      this.wires.forEach(w => {
        if (w.fromCompId === comp.id) {
          if (w.fromTermId === `${comp.id}_t1`) w.fromTermId = `${comp.id}_t2`;
          else if (w.fromTermId === `${comp.id}_t2`) w.fromTermId = `${comp.id}_t1`;
        }
        if (w.toCompId === comp.id) {
          if (w.toTermId === `${comp.id}_t1`) w.toTermId = `${comp.id}_t2`;
          else if (w.toTermId === `${comp.id}_t2`) w.toTermId = `${comp.id}_t1`;
        }
      });
    } else if (comp.type === 'transistor' || comp.type === 'npn' || comp.type === 'pnp') {
      this.wires.forEach(w => {
        if (w.fromCompId === comp.id) {
          if (w.fromTermId === `${comp.id}_t1`) w.fromTermId = `${comp.id}_t3`;
          else if (w.fromTermId === `${comp.id}_t3`) w.fromTermId = `${comp.id}_t1`;
        }
        if (w.toCompId === comp.id) {
          if (w.toTermId === `${comp.id}_t1`) w.toTermId = `${comp.id}_t3`;
          else if (w.toTermId === `${comp.id}_t3`) w.toTermId = `${comp.id}_t1`;
        }
      });
    }

    comp.terminals = this.generateTerminals(comp.id, comp.type, comp.flipped, this.getCompRotation(comp));
    if (typeof this.saveState === 'function') this.saveState();
    if (typeof this.evaluateCircuit === 'function') this.evaluateCircuit();
    if (typeof this.render === 'function') this.render();
  },

  getTerminalPos(compId, termId) {
    const comp = this.components.find(c => c.id === compId);
    if (!comp) return null;

    const rot = this.getCompRotation(comp);
    const updatedTerminals = this.generateTerminals(comp.id, comp.type, comp.flipped, rot);
    const term = updatedTerminals.find(t => t.id === termId);

    if (!term) return null;
    const pos = this.getCompPos(comp);
    return { x: pos.x + term.relX, y: pos.y + term.relY };
  },

  getTerminalAbsolutePos(comp, terminal) {
    if (!comp || !terminal) return { x: 0, y: 0 };
    const pos = this.getCompPos(comp);
    return { x: pos.x + (terminal.relX || 0), y: pos.y + (terminal.relY || 0) };
  },

  getTerminalPosByTermId(termId) {
    const visibleComps = typeof this.getVisibleComponents === 'function'
      ? this.getVisibleComponents()
      : (this.components || []);

    for (const comp of visibleComps) {
      if (!comp.terminals) continue;
      const term = comp.terminals.find(t => t.id === termId);
      if (term) return this.getTerminalAbsolutePos(comp, term);
    }
    return null;
  },

  renderComponentBody(g, comp, isWorking, current) {
    if (g && typeof g === 'object' && g.type && (!comp || !comp.type)) {
      const temp = g; g = comp; comp = temp;
    }
    if (!g || !comp) return;
    const mode = this.mode;

    if (comp.type === 'battery' || comp.type === 'dc_source') {
      const rawV = comp.voltage !== undefined ? comp.voltage : (comp.v || 1.5);
      const vText = `${Number(rawV).toFixed(1)}V`;
      if (mode === 'schematic') {
        const posTerminalX = comp.flipped ? -10 : 10;
        const negTerminalX = comp.flipped ? 10 : -10;
        g.innerHTML += `<rect x="-35" y="-22" width="70" height="44" fill="white" stroke="black" stroke-width="2" rx="4"/>
                        <line x1="-35" y1="0" x2="-10" y2="0" stroke="black" stroke-width="2"/>
                        <line x1="${negTerminalX}" y1="-6" x2="${negTerminalX}" y2="6" stroke="black" stroke-width="1.5"/>
                        <line x1="${posTerminalX}" y1="-12" x2="${posTerminalX}" y2="12" stroke="black" stroke-width="3"/>
                        <line x1="10" y1="0" x2="35" y2="0" stroke="black" stroke-width="2"/>
                        <text x="${comp.flipped ? -25 : 15}" y="-8" font-size="11" font-weight="bold" fill="#ef4444">+</text>
                        <text x="${comp.flipped ? 15 : -25}" y="-8" font-size="11" font-weight="bold" fill="#2563eb">-</text>
                        <text x="-14" y="18" font-size="10">${vText}</text>`;
      } else {
        const posLabelX = comp.flipped ? -28 : 22;
        const negLabelX = comp.flipped ? 22 : -28;
        const capX = comp.flipped ? -41 : 35;
        g.innerHTML += `<rect x="-40" y="-16" width="75" height="32" rx="4" fill="#1f2937" stroke="#111827" stroke-width="2"/>
                        <rect x="${comp.flipped ? -35 : 20}" y="-16" width="15" height="32" fill="#f59e0b"/>
                        <rect x="${capX}" y="-8" width="6" height="16" rx="2" fill="#9ca3af"/>
                        <text x="${posLabelX}" y="5" fill="white" font-weight="bold" font-size="14">+</text>
                        <text x="${negLabelX}" y="5" fill="white" font-weight="bold" font-size="14">-</text>
                        <text x="-15" y="4" fill="#9ca3af" font-size="11">${vText}</text>`;
      }
    } else if (comp.type === 'resistor') {
      const rVal = comp.resistance || 100;
      const rText = typeof formatResistance === 'function' ? formatResistance(rVal) : `${rVal}Ω`;
      const colors = typeof getResistorColorCodes === 'function' ? getResistorColorCodes(rVal) : ['#ca8a04', '#ca8a04', '#ca8a04', '#ca8a04'];
      if (mode === 'schematic') {
        g.innerHTML += `<rect x="-35" y="-22" width="70" height="44" fill="white" stroke="black" stroke-width="2" rx="4"/>
                        <rect x="-20" y="-8" width="40" height="16" fill="white" stroke="black" stroke-width="2"/>
                        <line x1="-35" y1="0" x2="-20" y2="0" stroke="black" stroke-width="2"/>
                        <line x1="20" y1="0" x2="35" y2="0" stroke="black" stroke-width="2"/>
                        <text x="-18" y="18" font-size="10">${rText}</text>`;
      } else {
        g.innerHTML += `<line x1="-35" y1="0" x2="35" y2="0" stroke="#9ca3af" stroke-width="3"/>
                        <rect x="-22" y="-10" width="44" height="20" rx="6" fill="#fef08a" stroke="#ca8a04" stroke-width="2"/>
                        <rect x="-12" y="-10" width="4" height="20" fill="${colors[0]}"/>
                        <rect x="-4" y="-10" width="4" height="20" fill="${colors[1]}"/>
                        <rect x="4" y="-10" width="4" height="20" fill="${colors[2]}"/>
                        <rect x="12" y="-10" width="4" height="20" fill="${colors[3]}"/>
                        <text x="-22" y="24" font-size="11" font-weight="bold" fill="#374151">${rText}</text>`;
      }
    } else if (comp.type === 'led') {
      let opacity = 0.3, glowRadius = 0, activeColor = '#6b7280';
      if (isWorking) {
        activeColor = comp.color || '#ef4444';
        const ratio = Math.min(current / 0.02, 1.5);
        const factor = Math.sqrt(ratio);
        opacity = Math.min(Math.max(0.15 + factor * 0.85, 0.15), 1.0);
        glowRadius = Math.round(factor * 18);
      }
      const glowStyle = isWorking ? `style="filter: drop-shadow(0 0 ${glowRadius}px ${activeColor});"` : '';
      const posX = comp.flipped ? 18 : -25;
      const negX = comp.flipped ? -25 : 18;
      if (mode === 'schematic') {
        const polyPoints = comp.flipped ? "10,-10 10,10 -10,0" : "-10,-10 -10,10 10,0";
        const lineX = comp.flipped ? -10 : 10;
        const arrowPath = comp.flipped
          ? "M 2,-12 L -6,-20 M -2,-20 L -6,-20 L -6,-16 M -2,-6 L -10,-14 M -6,-14 L -10,-14 L -10,-10"
          : "M -2,-12 L 6,-20 M 2,-20 L 6,-20 L 6,-16 M 2,-6 L 10,-14 M 6,-14 L 10,-14 L 10,-10";
        g.innerHTML += `<rect x="-35" y="-22" width="70" height="44" fill="white" stroke="black" stroke-width="2" rx="4"/>
                        <line x1="-35" y1="0" x2="35" y2="0" stroke="black" stroke-width="2"/>
                        <polygon points="${polyPoints}" fill="${activeColor}" fill-opacity="${opacity}" stroke="black" stroke-width="2"/>
                        <line x1="${lineX}" y1="-10" x2="${lineX}" y2="10" stroke="black" stroke-width="2"/>
                        <path d="${arrowPath}" stroke="black" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
                        <text x="${posX}" y="-10" font-size="11" font-weight="bold" fill="#ef4444">+</text>
                        <text x="${negX}" y="-10" font-size="11" font-weight="bold" fill="#2563eb">-</text>`;
      } else {
        g.innerHTML += `<line x1="-35" y1="0" x2="35" y2="0" stroke="#9ca3af" stroke-width="3"/>
                        <circle cx="0" cy="0" r="16" fill="${activeColor}" fill-opacity="${opacity}" ${glowStyle} stroke="#b91c1c" stroke-width="2"/>
                        <path d="M -8 -6 A 12 12 0 0 1 8 -6" fill="none" stroke="white" stroke-width="2" opacity="0.5"/>
                        <text x="${posX}" y="-10" font-size="12" font-weight="bold" fill="#ef4444">+</text>
                        <text x="${negX}" y="-10" font-size="12" font-weight="bold" fill="#2563eb">-</text>`;
      }
    } else if (comp.type === 'rgb-led') {
      let opacity = 0.3, glowRadius = 0, activeColor = '#6b7280';
      if (isWorking) {
        if (comp.color) activeColor = comp.color;
        else if (comp.activeColor) activeColor = comp.activeColor;
        else {
          let rVal = 0, gVal = 0, bVal = 0;
          if (comp.rgbChannels) {
            const parseLum = (val) => typeof val === 'number' ? Math.min(255, Math.max(0, val)) : (val ? 255 : 0);
            rVal = parseLum(comp.rgbChannels.r);
            gVal = parseLum(comp.rgbChannels.g);
            bVal = parseLum(comp.rgbChannels.b);
          }
          activeColor = (rVal > 0 || gVal > 0 || bVal > 0) ? `rgb(${rVal}, ${gVal}, ${bVal})` : '#6b7280';
        }
        const maxLum = Math.max(Number(comp.rgbChannels?.r) || 0, Number(comp.rgbChannels?.g) || 0, Number(comp.rgbChannels?.b) || 0);
        const lumRatio = maxLum / 255;
        opacity = Math.min(Math.max(0.2 + lumRatio * 0.8, 0.2), 1.0);
        glowRadius = Math.round(lumRatio * 18);
      }
      const glowStyle = isWorking ? `style="filter: drop-shadow(0 0 ${glowRadius}px ${activeColor});"` : '';
      const labels = comp.flipped
        ? [{ x: -45, text: 'B', color: '#3b82f6' }, { x: -15, text: 'G', color: '#10b981' }, { x: 15, text: 'R', color: '#ef4444' }, { x: 45, text: 'ー', color: '#2563eb' }]
        : [{ x: -45, text: 'ー', color: '#2563eb' }, { x: -15, text: 'R', color: '#ef4444' }, { x: 15, text: 'G', color: '#10b981' }, { x: 45, text: 'B', color: '#3b82f6' }];

      if (mode === 'schematic') {
        const channels = comp.flipped
          ? [{ id: 'b', x: -30, color: '#3b82f6', label: 'B' }, { id: 'g', x: 0, color: '#10b981', label: 'G' }, { id: 'r', x: 30, color: '#ef4444', label: 'R' }]
          : [{ id: 'r', x: -30, color: '#ef4444', label: 'R' }, { id: 'g', x: 0, color: '#10b981', label: 'G' }, { id: 'b', x: 30, color: '#3b82f6', label: 'B' }];
        let ledsSvg = '';
        channels.forEach(ch => {
          let chVal = (comp.rgbCurrents && comp.rgbCurrents[ch.id]) || (comp.rgbChannels && comp.rgbChannels[ch.id]) || 0;
          const isChActive = isWorking && !!chVal;
          const chOpacity = isChActive ? Math.min(Math.max(0.3, (typeof chVal === 'number' ? (chVal > 1 ? chVal / 255 : chVal) : 1)), 1.0) : 0.2;
          const chFill = isChActive ? ch.color : '#6b7280';
          ledsSvg += `
            <line x1="${ch.x}" y1="-12" x2="${ch.x}" y2="22" stroke="black" stroke-width="1.5"/>
            <polygon points="${ch.x - 6},6 ${ch.x + 6},6 ${ch.x},-4" fill="${chFill}" fill-opacity="${chOpacity}" stroke="black" stroke-width="1.5"/>
            <line x1="${ch.x - 6}" y1="-4" x2="${ch.x + 6}" y2="-4" stroke="black" stroke-width="1.5"/>
            <path d="M ${ch.x + 3},-4 L ${ch.x + 9},-10 M ${ch.x + 6},-10 L ${ch.x + 9},-10 L ${ch.x + 9},-7 M ${ch.x + 5},1 L ${ch.x + 11},-5 M ${ch.x + 8},-5 L ${ch.x + 11},-5 L ${ch.x + 11},-2" stroke="black" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
            <text x="${ch.x}" y="31" font-size="10" font-weight="bold" fill="${ch.color}" text-anchor="middle">${ch.label}</text>`;
        });
        g.innerHTML += `<rect x="-48" y="-30" width="96" height="68" fill="white" stroke="black" stroke-width="2" rx="4"/>
                        <line x1="-30" y1="-12" x2="30" y2="-12" stroke="black" stroke-width="1.5"/>
                        <line x1="0" y1="-12" x2="0" y2="-30" stroke="black" stroke-width="1.5"/>
                        <text x="0" y="-33" font-size="11" font-weight="bold" fill="#2563eb" text-anchor="middle">-</text>
                        ${ledsSvg}`;
      } else {
        g.innerHTML += `<line x1="-45" y1="40" x2="-45" y2="0" stroke="#9ca3af" stroke-width="2"/>
                        <line x1="-15" y1="40" x2="-15" y2="0" stroke="#9ca3af" stroke-width="2"/>
                        <line x1="15" y1="40" x2="15" y2="0" stroke="#9ca3af" stroke-width="2"/>
                        <line x1="45" y1="40" x2="45" y2="0" stroke="#9ca3af" stroke-width="2"/>
                        <circle cx="0" cy="-6" r="18" fill="${isWorking ? activeColor : '#d1d5db'}" fill-opacity="${opacity}" ${glowStyle} stroke="#9ca3af" stroke-width="2"/>
                        <path d="M -10 -12 A 14 14 0 0 1 10 -12" fill="none" stroke="white" stroke-width="2" opacity="0.6"/>
                        <text x="${labels[0].x}" y="50" font-size="10" font-weight="bold" fill="${labels[0].color}" text-anchor="middle">${labels[0].text}</text>
                        <text x="${labels[1].x}" y="50" font-size="10" font-weight="bold" fill="${labels[1].color}" text-anchor="middle">${labels[1].text}</text>
                        <text x="${labels[2].x}" y="50" font-size="10" font-weight="bold" fill="${labels[2].color}" text-anchor="middle">${labels[2].text}</text>
                        <text x="${labels[3].x}" y="50" font-size="10" font-weight="bold" fill="${labels[3].color}" text-anchor="middle">${labels[3].text}</text>`;
      }
    } else if (comp.type === 'cds') {
      const lightVal = comp.light !== undefined ? comp.light : 50;
      comp.resistance = typeof this.getCdsResistance === 'function' ? this.getCdsResistance(comp) : 1000;
      const rText = typeof formatResistance === 'function' ? formatResistance(comp.resistance) : `${comp.resistance}Ω`;
      if (mode === 'schematic') {
        g.innerHTML += `<rect x="-35" y="-22" width="70" height="44" fill="white" stroke="black" stroke-width="2" rx="4"/>
                        <rect x="-20" y="-8" width="40" height="16" fill="white" stroke="black" stroke-width="2"/>
                        <line x1="-35" y1="0" x2="-20" y2="0" stroke="black" stroke-width="2"/>
                        <line x1="20" y1="0" x2="35" y2="0" stroke="black" stroke-width="2"/>
                        <path d="M -12 -16 L -4 -9 M -4 -9 L -8 -9 M -4 -9 L -4 -13" stroke="black" stroke-width="1.5" fill="none"/>
                        <path d="M -4 -16 L 4 -9 M 4 -9 L 0 -9 M 4 -9 L 4 -13" stroke="black" stroke-width="1.5" fill="none"/>
                        <text x="-20" y="18" font-size="10">${rText}</text>`;
      } else {
        g.innerHTML += `<line x1="-35" y1="0" x2="35" y2="0" stroke="#9ca3af" stroke-width="3"/>
                        <circle cx="0" cy="0" r="16" fill="#fde047" stroke="#ca8a04" stroke-width="2"/>
                        <path d="M -10 -8 Q -5 -12 0 -8 T 10 -8 M -10 -2 Q -5 -6 0 -2 T 10 -2 M -10 4 Q -5 0 0 4 T 10 4" fill="none" stroke="#b91c1c" stroke-width="1.5"/>
                        <text x="-22" y="26" font-size="10" font-weight="bold" fill="#374151">☀️${lightVal}%</text>`;
      }
    } else if (comp.type === 'switch') {
      const { isToggle, isClosed, toggleState } = this.getSwitchVisualState(comp);
      const isFlipped = typeof this.getCompFlipped === 'function' ? this.getCompFlipped(comp) : !!comp.flipped;
      const scaleX = isFlipped ? -1 : 1;
      const textTransformAttr = isFlipped ? 'transform="scale(-1, 1)" text-anchor="middle" x="0"' : '';

      if (mode === 'schematic') {
        if (isToggle) {
          let targetY = toggleState === 1 ? -15 : (toggleState === 2 ? 15 : 0);
          g.innerHTML += `<g transform="scale(${scaleX}, 1)">
                            <rect x="-35" y="-25" width="70" height="50" fill="white" stroke="black" stroke-width="2" rx="4"/>
                            <circle cx="-15" cy="0" r="3" fill="black"/><circle cx="15" cy="-15" r="3" fill="black"/><circle cx="15" cy="15" r="3" fill="black"/>
                            <line x1="-15" y1="0" x2="15" y2="${targetY}" stroke="black" stroke-width="2.5"/>
                            <line x1="-35" y1="0" x2="-15" y2="0" stroke="black" stroke-width="2"/>
                            <line x1="15" y1="-15" x2="35" y2="-15" stroke="black" stroke-width="2"/>
                            <line x1="15" y1="15" x2="35" y2="15" stroke="black" stroke-width="2"/>
                          </g>`;
        } else {
          const lineY = !isClosed ? -12 : 0;
          g.innerHTML += `<g transform="scale(${scaleX}, 1)">
                            <rect x="-35" y="-22" width="70" height="44" fill="white" stroke="black" stroke-width="2" rx="4"/>
                            <circle cx="-15" cy="0" r="3" fill="black"/><circle cx="15" cy="0" r="3" fill="black"/>
                            <line x1="-15" y1="0" x2="15" y2="${lineY}" stroke="black" stroke-width="2.5"/>
                            <line x1="-35" y1="0" x2="-15" y2="0" stroke="black" stroke-width="2"/>
                            <line x1="15" y1="0" x2="35" y2="0" stroke="black" stroke-width="2"/>
                          </g>`;
        }
      } else {
        if (isToggle) {
          let knobY = 0, btnColor = '#ef4444', labelText = 'OFF';
          if (toggleState === 1) { knobY = -10; btnColor = '#10b981'; labelText = '回路1 ON'; }
          else if (toggleState === 2) { knobY = 10; btnColor = '#3b82f6'; labelText = '回路2 ON'; }
          g.innerHTML += `<g transform="scale(${scaleX}, 1)">
                            <rect x="-25" y="-22" width="50" height="44" rx="6" fill="#374151" stroke="#1f2937" stroke-width="2"/>
                            <line x1="0" y1="0" x2="0" y2="${knobY}" stroke="#9ca3af" stroke-width="4"/>
                            <circle cx="0" cy="${knobY}" r="8" fill="${btnColor}"/>
                          </g>
                          <text ${textTransformAttr || 'x="-20"'} y="32" font-size="10" font-weight="bold" fill="#374151">${labelText}</text>`;
        } else {
          const btnColor = isClosed ? '#10b981' : '#ef4444';
          g.innerHTML += `<g transform="scale(${scaleX}, 1)">
                            <rect x="-25" y="-15" width="50" height="30" rx="6" fill="#374151" stroke="#1f2937" stroke-width="2"/>
                            <circle cx="${isClosed ? 8 : -8}" cy="0" r="9" fill="${btnColor}"/>
                          </g>
                          <text ${textTransformAttr || 'x="-18"'} y="26" font-size="11" font-weight="bold" fill="#374151">${isClosed ? 'スイッチON' : 'スイッチOFF'}</text>`;
        }
      }
    } else if (comp.type === 'motor') {
      let durationSec = 1.0, direction = 'normal';
      if (isWorking) {
        const absCurrent = Math.abs(current);
        const factor = Math.sqrt(Math.min(Math.max(absCurrent / 0.03, 0.01), 3.0));
        durationSec = Math.max(0.1, (0.5 / factor)).toFixed(2);
        direction = current < 0 ? 'reverse' : 'normal';
      }
      const rotStyle = isWorking ? `style="animation-duration: ${durationSec}s; animation-direction: ${direction};"` : '';
      const rotClass = isWorking ? 'class="rotating"' : '';
      const posX = comp.flipped ? 20 : -28;
      const negX = comp.flipped ? -28 : 20;
      if (mode === 'schematic') {
        g.innerHTML += `<rect x="-35" y="-22" width="70" height="44" fill="white" stroke="black" stroke-width="2" rx="4"/>
                        <circle cx="0" cy="0" r="14" fill="white" stroke="black" stroke-width="2"/>
                        <text x="-5" y="5" font-size="13" font-weight="bold">M</text>
                        <line x1="-35" y1="0" x2="-14" y2="0" stroke="black" stroke-width="2"/>
                        <line x1="14" y1="0" x2="35" y2="0" stroke="black" stroke-width="2"/>
                        <text x="${posX}" y="-10" font-size="11" font-weight="bold" fill="#ef4444">+</text>
                        <text x="${negX}" y="-10" font-size="11" font-weight="bold" fill="#2563eb">-</text>`;
      } else {
        g.innerHTML += `<circle cx="0" cy="0" r="22" fill="#9ca3af" stroke="#4b5563" stroke-width="2"/>
                        <g ${rotClass} ${rotStyle}>
                          <path d="M 0 0 L -10 -20 L 10 -20 Z" fill="#2563eb"/>
                          <path d="M 0 0 L -10 20 L 10 20 Z" fill="#2563eb"/>
                        </g>
                        <circle cx="0" cy="0" r="4" fill="#1f2937"/>
                        <text x="${posX}" y="-10" font-size="12" font-weight="bold" fill="#ef4444">+</text>
                        <text x="${negX}" y="-10" font-size="12" font-weight="bold" fill="#2563eb">-</text>`;
      }
    } else if (comp.type === 'transistor' || comp.type === 'npn' || comp.type === 'pnp') {
      const isNpn = (comp.transistorType || comp.type) !== 'pnp';
      const typeLabel = isNpn ? 'NPN' : 'PNP';
      const modelName = isNpn ? 'C1815' : 'A1015';
      if (mode === 'schematic') {
        const arrowSvg = isNpn
          ? `<g transform="translate(8, 8) rotate(23.2)"><polygon points="0,0 -8,-4 -8,4" fill="black"/></g>`
          : `<g transform="translate(-6, 2) rotate(23.2)"><polygon points="0,0 8,-4 8,4" fill="black"/></g>`;
        g.innerHTML += `<rect x="-35" y="-22" width="70" height="44" fill="white" stroke="black" stroke-width="2" rx="4"/>
                        <circle cx="0" cy="-2" r="13" fill="none" stroke="black" stroke-width="1.5"/>
                        <line x1="-6" y1="-8" x2="-6" y2="4" stroke="black" stroke-width="2.5"/>
                        <line x1="-20" y1="-2" x2="-6" y2="-2" stroke="black" stroke-width="2"/>
                        <line x1="-6" y1="-6" x2="8" y2="-12" stroke="black" stroke-width="2"/>
                        <line x1="8" y1="-12" x2="20" y2="-12" stroke="black" stroke-width="2"/>
                        <line x1="-6" y1="2" x2="8" y2="8" stroke="black" stroke-width="2"/>
                        <line x1="8" y1="8" x2="20" y2="8" stroke="black" stroke-width="2"/>
                        ${arrowSvg}
                        <text x="-28" y="2" font-size="9" font-weight="bold">B</text>
                        <text x="12" y="-14" font-size="9" font-weight="bold">C</text>
                        <text x="12" y="18" font-size="9" font-weight="bold">E</text>
                        <text x="-30" y="-12" font-size="8" fill="#4b5563">${typeLabel}</text>`;
      } else {
        g.innerHTML += `<line x1="-15" y1="5" x2="-15" y2="30" stroke="#9ca3af" stroke-width="2.5" stroke-linecap="round"/>
                        <line x1="0" y1="5" x2="0" y2="30" stroke="#9ca3af" stroke-width="2.5" stroke-linecap="round"/>
                        <line x1="15" y1="5" x2="15" y2="30" stroke="#9ca3af" stroke-width="2.5" stroke-linecap="round"/>
                        <path d="M -22 -22 C -22 -35, 22 -35, 22 -22 L 20 5 L -20 5 Z" fill="#27272a" stroke="#09090b" stroke-width="2"/>
                        <path d="M -18 -20 L 18 -20 L 16 2 L -16 2 Z" fill="#3f3f46"/>
                        <text x="0" y="-10" fill="#e4e4e7" font-size="9" font-family="monospace" font-weight="bold" text-anchor="middle">${modelName}</text>
                        <text x="0" y="-1" fill="#a1a1aa" font-size="7" font-family="monospace" text-anchor="middle">${typeLabel}</text>
                        <text x="-15" y="42" font-size="10" font-weight="bold" fill="#ef4444" text-anchor="middle">E</text>
                        <text x="0" y="42" font-size="10" font-weight="bold" fill="#10b981" text-anchor="middle">C</text>
                        <text x="15" y="42" font-size="10" font-weight="bold" fill="#3b82f6" text-anchor="middle">B</text>`;
      }
    } else if (comp.type === 'circuit-label') {
      const w = comp.width || 80, h = comp.height || 32;
      const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      rect.setAttribute('x', -w / 2); rect.setAttribute('y', -h / 2);
      rect.setAttribute('width', w); rect.setAttribute('height', h);
      rect.setAttribute('fill', '#ffffff'); rect.setAttribute('stroke', '#000000');
      rect.setAttribute('stroke-width', '1.5'); rect.setAttribute('rx', '4'); rect.setAttribute('ry', '4');
      g.appendChild(rect);

      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('x', '0'); text.setAttribute('y', '0');
      text.setAttribute('fill', '#000000'); text.setAttribute('font-size', '13');
      text.setAttribute('font-weight', 'bold'); text.setAttribute('text-anchor', 'middle');
      text.setAttribute('dominant-baseline', 'central');
      text.textContent = comp.text || '回路';
      g.appendChild(text);
    }
  },

  // --- ブレッドボード関連 ---
  // 座標から一意のブレッドボードノードIDを取得（電源ラインのID不整合を統一）
  getBreadboardHoleNodeId(x, y) {
    const near = (val, target) => Math.abs(val - target) <= 5;
    const startX = 140;
    const colIndex = Math.round((x - startX) / 20);
    const colX = startX + colIndex * 20;

    if (colIndex < 0 || colIndex >= 26 || !near(x, colX)) {
      return `bb_invalid_${Math.round(x)}_${Math.round(y)}`;
    }

    if (near(y, 80)) return 'bb_power_top_pos';
    if (near(y, 100)) return 'bb_power_top_neg';
    if (near(y, 360)) return 'bb_power_bottom_pos';
    if (near(y, 380)) return 'bb_power_bottom_neg';

    for (let r = 0; r < 5; r++) {
      if (near(y, 130 + r * 20)) return `bb_col_${colIndex + 1}_top`;
    }
    for (let r = 0; r < 5; r++) {
      if (near(y, 250 + r * 20)) return `bb_col_${colIndex + 1}_bottom`;
    }

    return `bb_invalid_${Math.round(x)}_${Math.round(y)}`;
  },

  // 接続選択状態の一括リセットヘルパー
  clearBreadboardSelection() {
    this.connectingStart = null;
    this.selectedPin = null;
    this.selectedHole = null;
    this.tempWirePos = null;
  },

  handleHoleClick(x, y, nodeId) {
    // 常に座標ベースで正規化したnodeIdを使用する（ID不一致による導通漏れを防止）
    const normalizedNodeId = this.getBreadboardHoleNodeId(x, y);
    const holePos = { x, y, nodeId: normalizedNodeId };

    // 1. すでに「パーツの端子」が選択されている場合 → この穴と接続
    const startPin = this.connectingStart || this.selectedPin;
    if (startPin) {
      const compId = startPin.compId || startPin.componentId;
      const termId = startPin.termId || startPin.terminalId;

      // 同じ端子・穴への重複配線を防止
      const isDuplicate = (this.wires || []).some(w =>
        w.mode === 'breadboard' &&
        w.fromCompId === compId &&
        w.fromTermId === termId &&
        w.toPos && w.toPos.x === holePos.x && w.toPos.y === holePos.y
      );

      if (!isDuplicate) {
        this.wires.push({
          id: 'wire_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
          mode: 'breadboard',
          isBreadboard: true,
          fromCompId: compId,
          fromTermId: termId,
          toPos: holePos
        });
        if (typeof this.saveState === 'function') this.saveState();
        if (typeof this.evaluateCircuit === 'function') this.evaluateCircuit();
      }

      this.clearBreadboardSelection();
      this.render();
      return;
    }

    // 2. まだ何も選択されていない場合 → この穴を選択状態にする
    if (!this.selectedHole) {
      this.selectedHole = holePos;
      this.tempWirePos = { x: holePos.x, y: holePos.y };
      this.selectedWireId = null;
      this.render();
      return;
    }

    // 3. 同じ穴をもう一度クリックした場合 → 選択解除
    if (this.selectedHole.x === holePos.x && this.selectedHole.y === holePos.y) {
      this.clearBreadboardSelection();
      this.render();
      return;
    }

    // 4. 別の穴がすでに選択されている場合 → 穴同士をジャンパー線（bridge）で接続
    const isDuplicateBridge = (this.wires || []).some(w =>
      w.type === 'bridge' && w.mode === 'breadboard' &&
      ((w.fromPos.x === this.selectedHole.x && w.fromPos.y === this.selectedHole.y && w.toPos.x === holePos.x && w.toPos.y === holePos.y) ||
       (w.fromPos.x === holePos.x && w.fromPos.y === holePos.y && w.toPos.x === this.selectedHole.x && w.toPos.y === this.selectedHole.y))
    );

    if (!isDuplicateBridge) {
      this.wires.push({
        id: 'bridge_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        type: 'bridge',
        mode: 'breadboard',
        isBreadboard: true,
        fromPos: { ...this.selectedHole },
        toPos: holePos,
        color: '#ef4444'
      });
      if (typeof this.saveState === 'function') this.saveState();
      if (typeof this.evaluateCircuit === 'function') this.evaluateCircuit();
    }

    this.clearBreadboardSelection();
    this.render();
  },

  handleTerminalClick(comp, terminal) {
    if (!comp || !terminal) return;
    const compObj = typeof comp === 'object' ? comp : (this.components || []).find(c => c.id === comp);
    const compId = compObj ? compObj.id : comp;
    const termId = typeof terminal === 'object' ? terminal.id : terminal;

    // 親パーツを選択状態にする
    if (compId && this.selectedComponentIds) {
      this.selectedComponentIds.clear();
      this.selectedComponentIds.add(compId);
      this.selectedWireId = null;
    }

    // 1. ブレッドボードモードで「穴」が先に選択されている場合 → この端子と接続！
    if (this.mode === 'breadboard' && this.selectedHole) {
      const holePos = {
        ...this.selectedHole,
        nodeId: this.getBreadboardHoleNodeId(this.selectedHole.x, this.selectedHole.y)
      };

      const isDuplicate = (this.wires || []).some(w =>
        w.mode === 'breadboard' &&
        w.fromCompId === compId &&
        w.fromTermId === termId &&
        w.toPos && w.toPos.x === holePos.x && w.toPos.y === holePos.y
      );

      if (!isDuplicate) {
        this.wires.push({
          id: 'wire_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
          mode: 'breadboard',
          isBreadboard: true,
          fromCompId: compId,
          fromTermId: termId,
          toPos: holePos
        });
        if (typeof this.saveState === 'function') this.saveState();
        if (typeof this.evaluateCircuit === 'function') this.evaluateCircuit();
      }

      this.clearBreadboardSelection();
      this.render();
      return;
    }

    // 2. すでに別の端子が選択されている場合
    const startPin = this.connectingStart || this.selectedPin;
    if (startPin) {
      const startCompId = startPin.compId || startPin.componentId;
      const startTermId = startPin.termId || startPin.terminalId;

      // 同じ端子を再クリックした場合はキャンセル
      if (startCompId === compId && startTermId === termId) {
        this.clearBreadboardSelection();
        this.render();
        return;
      }

      // 回路図・実体配線図モードなら端子同士を直接ワイヤー接続
      if (this.mode !== 'breadboard') {
        if (typeof this.addWire === 'function') {
          this.addWire(startCompId, startTermId, compId, termId);
        } else {
          this.wires.push({
            id: 'wire_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
            mode: this.mode,
            fromCompId: startCompId,
            fromTermId: startTermId,
            toCompId: compId,
            toTermId: termId
          });
          if (typeof this.saveState === 'function') this.saveState();
          if (typeof this.evaluateCircuit === 'function') this.evaluateCircuit();
        }
        this.clearBreadboardSelection();
        this.render();
        return;
      }

      // ブレッドボードモードで別の端子をクリックした場合は、選択端子を新しい方に切り替え
      const termPos = this.getTerminalPos(compId, termId);
      this.connectingStart = { compId, termId };
      this.selectedPin = { compId, termId };
      this.selectedHole = null;
      this.tempWirePos = termPos ? { x: termPos.x, y: termPos.y } : null;
      this.render();
      return;
    }

    // 3. 新しく端子を選択開始
    const termPos = this.getTerminalPos(compId, termId);
    this.connectingStart = { compId, termId };
    this.selectedPin = { compId, termId };
    this.selectedHole = null;
    this.tempWirePos = termPos ? { x: termPos.x, y: termPos.y } : null;
    this.render();
  },

  renderBreadboardBackground() {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'breadboard-bg');
    const startX = 140;

    let html = `
      <rect x="100" y="50" width="580" height="360" rx="12" fill="#f8fafc" stroke="#cbd5e1" stroke-width="4"/>
      <rect x="110" y="60" width="560" height="340" rx="8" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
      <rect x="110" y="222" width="560" height="16" fill="#e2e8f0"/>
      <line x1="135" y1="72" x2="645" y2="72" stroke="#ef4444" stroke-width="1.5" stroke-dasharray="6,4"/>
      <line x1="135" y1="112" x2="645" y2="112" stroke="#3b82f6" stroke-width="1.5" stroke-dasharray="6,4"/>
      <text x="120" y="84" font-size="12" font-weight="bold" fill="#ef4444">+</text>
      <text x="120" y="104" font-size="12" font-weight="bold" fill="#3b82f6">-</text>
      <line x1="135" y1="348" x2="645" y2="348" stroke="#ef4444" stroke-width="1.5" stroke-dasharray="6,4"/>
      <line x1="135" y1="388" x2="645" y2="388" stroke="#3b82f6" stroke-width="1.5" stroke-dasharray="6,4"/>
      <text x="120" y="364" font-size="12" font-weight="bold" fill="#ef4444">+</text>
      <text x="120" y="384" font-size="12" font-weight="bold" fill="#3b82f6">-</text>
      <line x1="${startX}" y1="80" x2="${startX + 25 * 20}" y2="80" stroke="#eab308" stroke-width="2" opacity="0.4"/>
      <line x1="${startX}" y1="100" x2="${startX + 25 * 20}" y2="100" stroke="#eab308" stroke-width="2" opacity="0.4"/>
      <line x1="${startX}" y1="360" x2="${startX + 25 * 20}" y2="360" stroke="#eab308" stroke-width="2" opacity="0.4"/>
      <line x1="${startX}" y1="380" x2="${startX + 25 * 20}" y2="380" stroke="#eab308" stroke-width="2" opacity="0.4"/>
    `;

    for (let col = 0; col < 26; col++) {
      const x = startX + col * 20;
      html += `<line x1="${x}" y1="130" x2="${x}" y2="210" stroke="#eab308" stroke-width="2" opacity="0.35"/>`;
      html += `<line x1="${x}" y1="250" x2="${x}" y2="330" stroke="#eab308" stroke-width="2" opacity="0.35"/>`;
    }

    ['A', 'B', 'C', 'D', 'E'].forEach((label, idx) => {
      const y = 130 + idx * 20 + 4;
      html += `<text x="122" y="${y}" font-size="10" fill="#64748b" font-weight="bold">${label}</text>`;
      html += `<text x="658" y="${y}" font-size="10" fill="#64748b" font-weight="bold">${label}</text>`;
    });
    ['F', 'G', 'H', 'I', 'J'].forEach((label, idx) => {
      const y = 250 + idx * 20 + 4;
      html += `<text x="122" y="${y}" font-size="10" fill="#64748b" font-weight="bold">${label}</text>`;
      html += `<text x="658" y="${y}" font-size="10" fill="#64748b" font-weight="bold">${label}</text>`;
    });

    for (let col = 1; col <= 26; col++) {
      const x = startX + (col - 1) * 20;
      if (col % 5 === 0 || col === 1) {
        html += `<text x="${x}" y="120" font-size="10" text-anchor="middle" fill="#64748b" font-weight="bold">${col}</text>`;
        html += `<text x="${x}" y="344" font-size="10" text-anchor="middle" fill="#64748b" font-weight="bold">${col}</text>`;
      }
    }
    g.innerHTML = html;

    // 選択中の穴と「同じ導通グループ（列・電源ライン）」をハイライト判定
    const activeNodeId = this.selectedHole
      ? this.getBreadboardHoleNodeId(this.selectedHole.x, this.selectedHole.y)
      : null;

    const createSquareHole = (x, y, customColor, customStroke) => {
      const nodeId = this.getBreadboardHoleNodeId(x, y);
      const isSelected = this.selectedHole && this.selectedHole.x === x && this.selectedHole.y === y;
      const isSameNode = !isSelected && activeNodeId && activeNodeId === nodeId;

      const holeGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      holeGroup.setAttribute('class', 'bb-hole-group');
      holeGroup.setAttribute('data-node-id', nodeId);
      holeGroup.style.cursor = 'pointer';
      holeGroup.style.touchAction = 'none';

      // 当たり判定を広げた透明なヒットエリア（18x18px）でクリック・タップ漏れを防止
      const hitArea = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      hitArea.setAttribute('x', x - 9);
      hitArea.setAttribute('y', y - 9);
      hitArea.setAttribute('width', 18);
      hitArea.setAttribute('height', 18);
      hitArea.setAttribute('fill', 'transparent');

      // 見た目の穴
      const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      rect.setAttribute('x', x - 4.5);
      rect.setAttribute('y', y - 4.5);
      rect.setAttribute('width', 9);
      rect.setAttribute('height', 9);
      rect.setAttribute('rx', 1.5);
      rect.setAttribute('fill', isSelected ? '#ef4444' : (isSameNode ? '#fde047' : (customColor || '#475569')));
      rect.setAttribute('stroke', isSelected ? '#b91c1c' : (isSameNode ? '#ca8a04' : (customStroke || '#cbd5e1')));
      rect.setAttribute('stroke-width', isSelected || isSameNode ? '1.8' : '1');
      rect.setAttribute('class', 'bb-hole');
      rect.setAttribute('data-x', x);
      rect.setAttribute('data-y', y);
      rect.setAttribute('data-node-id', nodeId);

      // 選択中の穴には外周リングを表示して視認性を向上
      if (isSelected) {
        const ring = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        ring.setAttribute('cx', x);
        ring.setAttribute('cy', y);
        ring.setAttribute('r', 8);
        ring.setAttribute('fill', 'none');
        ring.setAttribute('stroke', '#ef4444');
        ring.setAttribute('stroke-width', '1.5');
        holeGroup.appendChild(ring);
      }

      holeGroup.appendChild(rect);
      holeGroup.appendChild(hitArea);

      let startXPos = 0, startYPos = 0, isTouchMoved = false;
      holeGroup.addEventListener('pointerdown', (e) => {
        if (this.isPinching || (e.pointerType === 'touch' && !e.isPrimary)) return;
        if (e.pointerType === 'touch') {
          isTouchMoved = false;
          startXPos = e.clientX;
          startYPos = e.clientY;
          return;
        }
        e.stopPropagation();
        this.handleHoleClick(x, y, nodeId);
      });
      holeGroup.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch' && !isTouchMoved && Math.hypot(e.clientX - startXPos, e.clientY - startYPos) > 8) {
          isTouchMoved = true;
        }
      });
      holeGroup.addEventListener('pointerup', (e) => {
        if (e.pointerType === 'touch' && !this.isPinching && !isTouchMoved) {
          e.stopPropagation();
          e.preventDefault();
          this.handleHoleClick(x, y, nodeId);
        }
      });
      return holeGroup;
    };

    for (let col = 0; col < 26; col++) {
      const x = startX + col * 20;
      g.appendChild(createSquareHole(x, 80, '#fca5a5', '#ef4444'));
      g.appendChild(createSquareHole(x, 100, '#93c5fd', '#3b82f6'));
      g.appendChild(createSquareHole(x, 360, '#fca5a5', '#ef4444'));
      g.appendChild(createSquareHole(x, 380, '#93c5fd', '#3b82f6'));
    }

    for (let col = 1; col <= 26; col++) {
      const x = startX + (col - 1) * 20;
      for (let r = 0; r < 5; r++) g.appendChild(createSquareHole(x, 130 + r * 20));
      for (let r = 0; r < 5; r++) g.appendChild(createSquareHole(x, 250 + r * 20));
    }
    this.viewportGroup.appendChild(g);
  }
});
