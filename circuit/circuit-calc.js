// ============================================================================
// circuit-calc.js : 回路の導通解析・電圧/抵抗/電流計算・シミュレーション評価
// ============================================================================

Object.assign(CircuitApp.prototype, {
  getCdsResistance(comp) {
    const light = comp.light !== undefined ? comp.light : 50;
    const R_MIN = 100;
    const R_MAX = 100000;
    return R_MAX * Math.pow(R_MIN / R_MAX, light / 100);
  },

  // 抵抗値(Ω)に応じた輝度(0〜255)の段階判定
  getLuminanceFromResistance(r) {
    if (r <= 100)     return 255;
    if (r <= 220)     return 220;
    if (r <= 330)     return 180;
    if (r <= 1000)    return 130;
    if (r <= 5600)    return 80;
    if (r <= 10000)   return 45;
    if (r <= 100000)  return 15;
    return 0;
  },

  evaluateCircuit() {
    try {
      const visibleComps = typeof this.getVisibleComponents === 'function'
        ? this.getVisibleComponents()
        : (this.components || []);

      const uniqueComponents = Array.from(
        new Map(visibleComps.map(c => [c.id, c])).values()
      );

      const activeMap = new Map();
      const currentMap = new Map();

      uniqueComponents.forEach(c => {
        activeMap.set(c.id, false);
        currentMap.set(c.id, 0);
      });

      if (!this.powerOn) {
        this.setStatus('info', 'ℹ️', '電源はOFFです。');
        return { status: 'OFF', activeMap, currentMap, totalResistance: 0, totalCurrent: 0 };
      }

      if (uniqueComponents.length === 0) {
        const modeLabel = this.mode === 'breadboard' ? 'ブレッドボードにパーツが配置されていません。' : 'パーツが配置されていません。';
        this.setStatus('info', 'ℹ️', modeLabel);
        return { status: 'EMPTY', activeMap, currentMap, totalResistance: 0, totalCurrent: 0 };
      }

      // --- 1. ノード構築 ---
      const termNodeMap = new Map();
      const allTerms = [];
      uniqueComponents.forEach(c => {
        if (c && c.terminals && Array.isArray(c.terminals)) {
          c.terminals.forEach(t => allTerms.push(t));
        }
      });

      let nodeIdCounter = 0;
      allTerms.forEach(t => {
        if (t && t.id) termNodeMap.set(t.id, null);
      });

      const validWires = (this.wires || []).filter(w => {
        const isBbWire = w.isBreadboard === true || w.mode === 'breadboard';
        return this.mode === 'breadboard' ? isBbWire : (!isBbWire && w.type !== 'bridge');
      });

      const unionNodes = (idA, idB) => {
        if (!idA || !idB) return;
        const n1 = termNodeMap.get(idA);
        const n2 = termNodeMap.get(idB);
        if (n1 === null && n2 === null) {
          const newN = 'node_' + (++nodeIdCounter);
          termNodeMap.set(idA, newN);
          termNodeMap.set(idB, newN);
        } else if (n1 !== null && n2 === null) {
          termNodeMap.set(idB, n1);
        } else if (n1 === null && n2 !== null) {
          termNodeMap.set(idA, n2);
        } else if (n1 !== n2 && n1 !== null && n2 !== null) {
          allTerms.forEach(t => {
            if (termNodeMap.get(t.id) === n2) termNodeMap.set(t.id, n1);
          });
        }
      };

      validWires.forEach(w => {
        if (w.fromTermId && w.toTermId) unionNodes(w.fromTermId, w.toTermId);
      });

      if (this.mode === 'breadboard') {
        // 穴同士をジャンパー線（bridge）で結んだグループを管理するUnion-Find
        const holeParent = new Map();
        const findHoleRoot = (hId) => {
          if (!hId) return null;
          if (!holeParent.has(hId)) holeParent.set(hId, hId);
          if (holeParent.get(hId) !== hId) {
            holeParent.set(hId, findHoleRoot(holeParent.get(hId)));
          }
          return holeParent.get(hId);
        };
        const unionHoles = (h1, h2) => {
          const r1 = findHoleRoot(h1);
          const r2 = findHoleRoot(h2);
          if (r1 && r2 && r1 !== r2) holeParent.set(r2, r1);
        };

        // 1. まずジャンパー線（穴 ⇔ 穴）の導通グループをすべて確定させる（順序依存を解消）
        validWires.forEach(w => {
          if (w.type === 'bridge' && w.fromPos && w.toPos) {
            const hNode1 = this.getBreadboardHoleNodeId(w.fromPos.x, w.fromPos.y);
            const hNode2 = this.getBreadboardHoleNodeId(w.toPos.x, w.toPos.y);
            if (hNode1 && hNode2 && !hNode1.startsWith('bb_invalid_') && !hNode2.startsWith('bb_invalid_')) {
              unionHoles(hNode1, hNode2);
            }
          }
        });

        // 2. 明示的に接続された「パーツ端子 ⇔ 穴」のワイヤーを、確定した穴グループへ紐づける
        const holeGroupToTerms = new Map();
        validWires.forEach(w => {
          if (w.type === 'bridge') return;

          // 端子 → 穴
          if (w.fromTermId && w.toPos) {
            const hNode = this.getBreadboardHoleNodeId(w.toPos.x, w.toPos.y);
            if (hNode && !hNode.startsWith('bb_invalid_')) {
              const rootHole = findHoleRoot(hNode);
              if (!holeGroupToTerms.has(rootHole)) holeGroupToTerms.set(rootHole, []);
              holeGroupToTerms.get(rootHole).push(w.fromTermId);
            }
          }
          // 穴 → 端子（逆向きデータ構造の保険）
          if (w.fromPos && w.toTermId) {
            const hNode = this.getBreadboardHoleNodeId(w.fromPos.x, w.fromPos.y);
            if (hNode && !hNode.startsWith('bb_invalid_')) {
              const rootHole = findHoleRoot(hNode);
              if (!holeGroupToTerms.has(rootHole)) holeGroupToTerms.set(rootHole, []);
              holeGroupToTerms.get(rootHole).push(w.toTermId);
            }
          }
        });

        // 3. 同じブレッドボード導通グループ（同じ縦列・電源ライン・ジャンパー線経由）に挿さっている端子同士を結合
        holeGroupToTerms.forEach((terms) => {
          for (let i = 0; i < terms.length; i++) {
            for (let j = i + 1; j < terms.length; j++) {
              unionNodes(terms[i], terms[j]);
            }
          }
        });
      } else {
        allTerms.forEach(t1 => {
          const p1 = this.getTerminalPosByTermId(t1.id);
          if (!p1) return;
          allTerms.forEach(t2 => {
            if (t1.id === t2.id) return;
            const comp1 = uniqueComponents.find(c => (c.terminals || []).some(t => t.id === t1.id));
            const comp2 = uniqueComponents.find(c => (c.terminals || []).some(t => t.id === t2.id));
            if (comp1 && comp2 && comp1.id === comp2.id) return;

            const p2 = this.getTerminalPosByTermId(t2.id);
            if (!p2) return;
            if (Math.hypot(p1.x - p2.x, p1.y - p2.y) < 10) unionNodes(t1.id, t2.id);
          });
        });
      }

      allTerms.forEach(t => {
        if (termNodeMap.get(t.id) === null) termNodeMap.set(t.id, 'node_' + (++nodeIdCounter));
      });

      // --- 2. 独立した回路グループへの分割 ---
      const compNodeMap = new Map();
      uniqueComponents.forEach(c => {
        const nodes = new Set();
        (c.terminals || []).forEach(t => {
          const nId = termNodeMap.get(t.id);
          if (nId) nodes.add(nId);
        });
        compNodeMap.set(c.id, nodes);
      });

      const visitedComps = new Set();
      const rawSubCircuits = [];

      uniqueComponents.forEach(startComp => {
        if (visitedComps.has(startComp.id)) return;
        const groupComps = [];
        const queue = [startComp];
        visitedComps.add(startComp.id);

        while (queue.length > 0) {
          const currComp = queue.shift();
          groupComps.push(currComp);
          const currNodes = compNodeMap.get(currComp.id) || new Set();

          uniqueComponents.forEach(otherComp => {
            if (visitedComps.has(otherComp.id)) return;
            const otherNodes = compNodeMap.get(otherComp.id) || new Set();
            for (const n of currNodes) {
              if (otherNodes.has(n)) {
                visitedComps.add(otherComp.id);
                queue.push(otherComp);
                break;
              }
            }
          });
        }
        rawSubCircuits.push(groupComps);
      });

      const subCircuits = rawSubCircuits.filter(group => {
        return group.some(c => c.type === 'battery') || group.length >= 2;
      });

      if (subCircuits.length === 0) {
        this.setStatus('warning', '⚠️', '電源（乾電池）が配置されていないか、回路が未接続です。');
        return { status: 'NO_BATTERY', activeMap, currentMap, totalResistance: 0, totalCurrent: 0 };
      }

      const getToggleTerms = (comp) => {
        const terms = comp.terminals || [];
        return {
          comTerm: terms.find(t => t.id?.endsWith('_t1') || t.name?.startsWith('COM')) || terms[0],
          term1:   terms.find(t => t.id?.endsWith('_t2') || t.name?.startsWith('1'))   || terms[1],
          term2:   terms.find(t => t.id?.endsWith('_t3') || t.name?.startsWith('2'))   || terms[2]
        };
      };

      // 見た目の状態（getSwitchVisualState）と完全に一致するスイッチ状態取得
      const resolveSwitchState = (comp) => {
        if (typeof this.getSwitchVisualState === 'function') {
          return this.getSwitchVisualState(comp);
        }
        const isToggle = comp.switchType === 'toggle';
        if (isToggle) {
          const n = Number(comp.state);
          const toggleState = (n === 1 || n === 2) ? n : 0;
          return { isToggle: true, isClosed: toggleState !== 0, toggleState };
        }
        return { isToggle: false, isClosed: Boolean(comp.state), toggleState: 0 };
      };

      // 通常スイッチ・トグルスイッチ共通の導通先端子取得（見た目OFF時は必ず null）
      const getSwitchConnectedTerm = (comp, inTerm) => {
        if (!comp || comp.type !== 'switch' || !inTerm) return null;
        const terms = comp.terminals || [];
        const { isToggle, isClosed, toggleState } = resolveSwitchState(comp);

        if (isToggle) {
          const { comTerm, term1, term2 } = getToggleTerms(comp);
          if (toggleState === 1 && comTerm && term1) {
            if (inTerm.id === comTerm.id) return term1;
            if (inTerm.id === term1.id) return comTerm;
          } else if (toggleState === 2 && comTerm && term2) {
            if (inTerm.id === comTerm.id) return term2;
            if (inTerm.id === term2.id) return comTerm;
          }
          return null;
        }

        if (!isClosed || terms.length < 2) return null;
        return terms.find(t => t.id !== inTerm.id) || null;
      };

      const getResValue = (r) => {
        if (r.type === 'cds') {
          const val = typeof this.getCdsResistance === 'function' ? this.getCdsResistance(r) : 100000;
          return (typeof val === 'number' && !isNaN(val) && val > 0) ? val : 100000;
        }
        const parsed = parseFloat(r.resistance);
        return (!isNaN(parsed) && parsed > 0) ? parsed : 100;
      };

      const isNodeConnectedToPos = (startNodeId, subComps) => {
        if (!startNodeId) return false;
        const posNodes = new Set();
        subComps.filter(c => c.type === 'battery').forEach(b => {
          const posTerm = (b.terminals || []).find(t => t.polarity === 'pos');
          if (posTerm) posNodes.add(termNodeMap.get(posTerm.id));
        });

        const connectedTerms = allTerms.filter(t => termNodeMap.get(t.id) === startNodeId);
        for (const t of connectedTerms) {
          const comp = subComps.find(c => (c.terminals || []).some(term => term.id === t.id));
          if (comp && comp.type === 'cds') {
            const rCds = typeof this.getCdsResistance === 'function' ? this.getCdsResistance(comp) : 100000;
            if (rCds < 10000) return false;
          }
        }

        const visited = new Set();
        const queue = [startNodeId];
        while (queue.length > 0) {
          const curr = queue.shift();
          if (visited.has(curr)) continue;
          visited.add(curr);
          if (posNodes.has(curr)) return true;

          const terms = allTerms.filter(t => termNodeMap.get(t.id) === curr);
          for (const t of terms) {
            const comp = subComps.find(c => (c.terminals || []).some(term => term.id === t.id));
            if (!comp || comp.type === 'battery' || comp.type === 'transistor') continue;

            if (comp.type === 'switch') {
              const targetTerm = getSwitchConnectedTerm(comp, t);
              if (targetTerm) {
                const nextN = termNodeMap.get(targetTerm.id);
                if (nextN && !visited.has(nextN)) queue.push(nextN);
              }
              continue;
            }

            (comp.terminals || []).forEach(otherT => {
              if (otherT.id !== t.id) {
                const nextN = termNodeMap.get(otherT.id);
                if (nextN && !visited.has(nextN)) queue.push(nextN);
              }
            });
          }
        }
        return false;
      };

      const subCircuitResults = [];

      // --- 3. 独立回路ごとに解析を実行 ---
      subCircuits.forEach((subComps, index) => {
        const circuitId = index + 1;
        const batteriesInSub = subComps.filter(c => c.type === 'battery');

        if (batteriesInSub.length === 0) {
          subCircuitResults.push({
            id: circuitId, status: 'NO_BATTERY', type: 'warning', icon: '⚠️',
            msg: '電源（乾電池）が接続されていません', totalVoltage: 0, totalResistance: 0, totalCurrent: 0
          });
          return;
        }

        const nodeVoltageMap = new Map();
        let hasReverseShort = false;
        const batteryNodes = new Set();
        batteriesInSub.forEach(b => {
          (b.terminals || []).forEach(t => {
            const nId = termNodeMap.get(t.id);
            if (nId) batteryNodes.add(nId);
          });
        });

        const visitedBatteries = new Set();
        batteryNodes.forEach(startNodeId => {
          if (!nodeVoltageMap.has(startNodeId)) {
            nodeVoltageMap.set(startNodeId, 0);
            const queue = [startNodeId];
            while (queue.length > 0) {
              const currNode = queue.shift();
              const currV = nodeVoltageMap.get(currNode);

              batteriesInSub.forEach(b => {
                if (visitedBatteries.has(b.id)) return;
                const posTerm = (b.terminals || []).find(t => t.polarity === 'pos');
                const negTerm = (b.terminals || []).find(t => t.polarity === 'neg');
                if (!posTerm || !negTerm) return;

                const posNode = termNodeMap.get(posTerm.id);
                const negNode = termNodeMap.get(negTerm.id);
                const bVoltage = Number(b.voltage) || 1.5;

                if (currNode === negNode) {
                  const targetV = currV + bVoltage;
                  if (nodeVoltageMap.has(posNode)) {
                    const existingPosV = nodeVoltageMap.get(posNode);
                    if (existingPosV > currV) { if (targetV > existingPosV) nodeVoltageMap.set(posNode, targetV); }
                    else hasReverseShort = true;
                  } else { nodeVoltageMap.set(posNode, targetV); queue.push(posNode); }
                  visitedBatteries.add(b.id);
                } else if (currNode === posNode) {
                  const targetV = currV - bVoltage;
                  if (nodeVoltageMap.has(negNode)) {
                    const existingNegV = nodeVoltageMap.get(negNode);
                    if (existingNegV < currV) { if (targetV < existingNegV) nodeVoltageMap.set(negNode, targetV); }
                    else hasReverseShort = true;
                  } else { nodeVoltageMap.set(negNode, targetV); queue.push(negNode); }
                  visitedBatteries.add(b.id);
                }
              });
            }
          }
        });

        if (hasReverseShort) {
          subComps.forEach(c => {
            activeMap.set(c.id, false);
            currentMap.set(c.id, 0);
          });
          subCircuitResults.push({
            id: circuitId, status: 'SHORT', type: 'error', icon: '💥',
            msg: '電池の向き（極性）が逆向き接続でショートしています！', totalVoltage: 0, totalResistance: 0, totalCurrent: 0
          });
          return;
        }

        const rawPaths = [];
        Array.from(nodeVoltageMap.keys()).forEach(startNode => {
          const vStart = nodeVoltageMap.get(startNode);
          const traceFromNode = (currentNode, currentPath, visitedCompSet) => {
            const vCurr = nodeVoltageMap.get(currentNode);
            if (vCurr !== undefined && vCurr < vStart && currentPath.length > 0) {
              rawPaths.push({ path: [...currentPath], voltage: vStart - vCurr });
              return;
            }

            const connectedTerms = allTerms.filter(t => termNodeMap.get(t.id) === currentNode);
            connectedTerms.forEach(inTerm => {
              const comp = subComps.find(c => (c.terminals || []).some(t => t.id === inTerm.id));
              if (!comp || comp.type === 'battery' || visitedCompSet.has(comp.id)) return;

              let canPass = true, outTerm = null;
              const terms = comp.terminals || [];

              if (comp.type === 'switch') {
                outTerm = getSwitchConnectedTerm(comp, inTerm);
                if (!outTerm) canPass = false;
              } else if (comp.type === 'led' || comp.type === 'rgb-led') {
                if (inTerm.polarity === 'pos') outTerm = terms.find(t => t.polarity === 'neg');
                else canPass = false;
              } else if (comp.type === 'transistor' || comp.type === 'npn' || comp.type === 'pnp') {
                const isPnp = comp.isPnp || comp.type === 'pnp';
                const emitTerm = terms.find(t => t.polarity === 'emitter' || t.id.endsWith('_e') || t.id.endsWith('_t1'));
                const colTerm  = terms.find(t => t.polarity === 'collector' || t.id.endsWith('_c') || t.id.endsWith('_t2'));
                const baseTerm = terms.find(t => t.polarity === 'base' || t.id.endsWith('_b') || t.id.endsWith('_t3'));
                const baseNode = baseTerm ? termNodeMap.get(baseTerm.id) : null;
                let isBaseOn = false;

                if (baseNode) {
                  const connTerms = allTerms.filter(t => termNodeMap.get(t.id) === baseNode);
                  let rToPos = 0, rToNeg = 0;
                  connTerms.forEach(t => {
                    const parentComp = subComps.find(c => (c.terminals || []).some(term => term.id === t.id));
                    if (!parentComp) return;
                    if (parentComp.type === 'resistor') rToPos += (parseFloat(parentComp.resistance) || 100);
                    else if (parentComp.type === 'cds') rToNeg += (typeof this.getCdsResistance === 'function' ? this.getCdsResistance(parentComp) : 100000);
                  });

                  if (rToPos > 0 && rToNeg > 0) {
                    const baseVoltageRatio = rToNeg / (rToPos + rToNeg);
                    isBaseOn = isPnp ? (baseVoltageRatio <= 0.3) : (baseVoltageRatio > 0.3);
                  } else {
                    isBaseOn = isNodeConnectedToPos(baseNode, subComps);
                  }
                }

                if (baseTerm && inTerm.id === baseTerm.id) canPass = false;
                else if (!isPnp && colTerm && inTerm.id === colTerm.id) { if (isBaseOn) outTerm = emitTerm; else canPass = false; }
                else if (isPnp && emitTerm && inTerm.id === emitTerm.id) { if (isBaseOn) outTerm = colTerm; else canPass = false; }
                else canPass = false;
              } else {
                outTerm = terms.find(t => t.id !== inTerm.id);
              }

              if (canPass && outTerm) {
                traceFromNode(termNodeMap.get(outTerm.id), [...currentPath, { comp, inTerm }], new Set(visitedCompSet).add(comp.id));
              }
            });
          };
          traceFromNode(startNode, [], new Set());
        });

        if (rawPaths.length === 0) {
          const hasOffSwitch = subComps.some(c => {
            if (c.type !== 'switch') return false;
            return !resolveSwitchState(c).isClosed;
          });
          subCircuitResults.push({
            id: circuitId, status: 'OPEN', type: 'warning',
            icon: hasOffSwitch ? '🔘' : '⚡',
            msg: hasOffSwitch ? 'スイッチがOFFになっています' : '回路が未接続か、接続向きが正しくありません',
            totalVoltage: 0, totalResistance: 0, totalCurrent: 0
          });
          return;
        }

        const validPaths = [];
        const seenPathKeys = new Set();
        rawPaths.forEach(item => {
          const key = item.path.map(p => String(p.comp.id)).sort().join(',');
          if (!seenPathKeys.has(key)) { seenPathKeys.add(key); validPaths.push(item); }
        });

        const totalVoltage = validPaths.length > 0 ? Math.max(0, ...validPaths.map(p => p.voltage)) : 0;
        if (totalVoltage <= 0) {
          subCircuitResults.push({
            id: circuitId, status: 'REVERSE_BATTERY', type: 'warning', icon: '⚠️',
            msg: '電池の向き（極性）が打ち消し合っています', totalVoltage: 0, totalResistance: 0, totalCurrent: 0
          });
          return;
        }

        // --- ショート判定と低抵抗・過電流警告の分離 ---
        let isShortCircuit = false;
        let hasLowResistanceWarning = false;
        let minPathResistance = Infinity;

        validPaths.forEach(item => {
          const pathResistors = item.path.filter(p => p.comp.type === 'resistor' || p.comp.type === 'cds');
          const pathResistance = pathResistors.reduce((sum, p) => sum + getResValue(p.comp), 0);

          if (pathResistors.length === 0 || pathResistance < 5) {
            isShortCircuit = true;
          } else {
            if (pathResistance < minPathResistance) minPathResistance = pathResistance;
            if (pathResistance < 100) {
              hasLowResistanceWarning = true;
            }
          }
        });

        if (isShortCircuit) {
          subComps.forEach(c => {
            activeMap.set(c.id, false);
            currentMap.set(c.id, 0);
            if (c.type === 'rgb-led') {
              c.rgbCurrents = { r: 0, g: 0, b: 0 };
              c.rgbChannels = { r: false, g: false, b: false };
            }
          });

          subCircuitResults.push({
            id: circuitId, status: 'SHORT', type: 'error', icon: '💥',
            msg: 'ショート（過電流）！適切な抵抗器を接続してください', totalVoltage, totalResistance: 0, totalCurrent: 0
          });
          return;
        }

        const branchMap = new Map();
        validPaths.forEach(item => {
          const resistors = item.path.map(p => p.comp).filter(c => c.type === 'resistor' || c.type === 'cds');
          if (resistors.length > 0) {
            const key = resistors.map(r => String(r.id)).sort().join('-');
            if (!branchMap.has(key)) branchMap.set(key, resistors);
          }
        });

        const branchList = Array.from(branchMap.values());
        let totalResistance = 0;

        if (branchList.length > 0) {
          const commonResistorIds = branchList[0].map(r => String(r.id)).filter(id => branchList.every(b => b.some(r => String(r.id) === id)));
          let R_common = 0;
          branchList[0].forEach(r => { if (commonResistorIds.includes(String(r.id))) R_common += getResValue(r); });

          let branchConductance = 0;
          branchList.forEach(resistors => {
            let R_branch_unique = 0;
            resistors.forEach(r => { if (!commonResistorIds.includes(String(r.id))) R_branch_unique += getResValue(r); });
            if (R_branch_unique > 0) branchConductance += (1 / R_branch_unique);
          });
          totalResistance = R_common + (branchConductance > 0 ? (1 / branchConductance) : 0);
        }

        subComps.forEach(c => {
          if (c.type === 'rgb-led') {
            c.rgbCurrents = { r: 0, g: 0, b: 0 };
            c.rgbChannels = { r: false, g: false, b: false };
          }
        });

        const totalCurrent = totalResistance > 0 ? (totalVoltage / totalResistance) : totalVoltage;
        const VF_PER_LED = 2.0;
        let hasLedInCircuit = false, subLedActiveCount = 0;

        validPaths.forEach(item => {
          const path = item.path;
          const ledCountInPath = path.filter(p => p.comp.type === 'led' || p.comp.type === 'rgb-led').length;
          if (ledCountInPath > 0) hasLedInCircuit = true;
          const requiredVoltage = ledCountInPath * VF_PER_LED;

          path.forEach(pItem => {
            const comp = pItem.comp, inTerm = pItem.inTerm;
            if (comp.type === 'led' || comp.type === 'rgb-led') {
              if (totalVoltage >= requiredVoltage) {
                activeMap.set(comp.id, true);
                currentMap.set(comp.id, (currentMap.get(comp.id) || 0) + totalCurrent);
                subLedActiveCount++;

                if (comp.type === 'rgb-led' && inTerm) {
                  const pathResistors = path.filter(p => p.comp.type === 'resistor' || p.comp.type === 'cds');
                  const pathResistance = pathResistors.reduce((sum, p) => sum + getResValue(p.comp), 0);
                  const name = (inTerm.name || '').toLowerCase(), id = (inTerm.id || '').toLowerCase();

                  let ch = null;
                  if (name.includes('赤') || name.includes('r') || id.endsWith('t2') || id.endsWith('_r')) ch = 'r';
                  else if (name.includes('緑') || name.includes('g') || id.endsWith('t3') || id.endsWith('_g')) ch = 'g';
                  else if (name.includes('青') || name.includes('b') || id.endsWith('t4') || id.endsWith('_b')) ch = 'b';

                  if (ch) {
                    if (!comp.rgbChannels) comp.rgbChannels = { r: 0, g: 0, b: 0 };
                    comp.rgbChannels[ch] = typeof this.getLuminanceFromResistance === 'function'
                      ? this.getLuminanceFromResistance(pathResistance)
                      : (pathResistance <= 100 ? 255 : 128);
                  }
                }
              }
            } else if (comp.type !== 'battery') {
              activeMap.set(comp.id, true);
              let currentVal = totalCurrent;
              if (comp.type === 'motor' && inTerm && (inTerm.polarity === 'neg' || inTerm.id.endsWith('_t2'))) {
                currentVal = -totalCurrent;
              }
              currentMap.set(comp.id, currentVal);
            }
          });
        });

        if (hasLedInCircuit && subLedActiveCount === 0) {
          subCircuitResults.push({
            id: circuitId, status: 'LOW_VOLTAGE', type: 'warning', icon: '💡',
            msg: `電圧不足 (電源: 約 ${totalVoltage.toFixed(1)}V) / LED点灯の必要電圧に達していません`,
            totalVoltage, totalResistance, totalCurrent
          });
          return;
        }

        const formatV = `約 ${totalVoltage.toFixed(1)}V`;
        const formatR = totalResistance >= 1000 ? `約 ${(totalResistance / 1000).toFixed(2)} kΩ` : `約 ${totalResistance.toFixed(1)} Ω`;
        const formatI = totalCurrent >= 1 ? `約 ${totalCurrent.toFixed(2)} A` : `約 ${(totalCurrent * 1000).toFixed(1)} mA`;

        if (hasLowResistanceWarning) {
          const rWarnText = Number.isFinite(minPathResistance) ? `${minPathResistance}Ω` : formatR;
          subCircuitResults.push({
            id: circuitId, status: 'OVER_CURRENT', type: 'warning', icon: '⚠️',
            msg: `過電流注意（抵抗値 ${rWarnText} が小さめです） ｜ 電圧: ${formatV} ｜ 合成抵抗: ${formatR} ｜ 全電流: ${formatI}`,
            totalVoltage, totalResistance, totalCurrent
          });
          return;
        }

        subCircuitResults.push({
          id: circuitId, status: 'OK', type: 'success', icon: '✅',
          msg: `動作中 ｜ 電圧: ${formatV} ｜ 合成抵抗: ${formatR} ｜ 全電流: ${formatI}`,
          totalVoltage, totalResistance, totalCurrent
        });
      });

      const statusItems = subCircuitResults.map(r => ({
        type: r.type,
        icon: r.icon,
        msg: `${subCircuitResults.length > 1 ? `【回路 ${r.id}】` : ''}${r.msg}`
      }));

      this.setStatus(statusItems);

      return {
        status: 'OK',
        activeMap,
        currentMap,
        statusMessages: subCircuitResults.map(r => r.msg),
        totalResistance: subCircuitResults[0]?.totalResistance || 0,
        totalCurrent: subCircuitResults[0]?.totalCurrent || 0
      };
    } catch (err) {
      console.error('evaluateCircuit Error:', err);
      return { status: 'ERROR', activeMap: new Map(), currentMap: new Map(), totalResistance: 0, totalCurrent: 0 };
    }
  }
});
