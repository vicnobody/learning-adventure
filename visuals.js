/**
 * visuals.js
 * Rich, interactive, animated SVG/HTML mini-demos for Learning Adventure cards.
 * Exports: window.renderCardVisual(item, containerEl)
 */
(function () {
  'use strict';

  const STYLE_ID = 'la-visuals-styles';

  function injectVisualStyles() {
    if (typeof document === 'undefined') return;
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .lav-stage {
        position: relative;
        width: 100%;
        border-radius: 16px;
        background: linear-gradient(145deg, #fffdf8 0%, #f4f8ff 100%);
        border: 1.5px solid rgba(59, 130, 246, 0.14);
        padding: 12px;
        box-sizing: border-box;
        overflow: hidden;
        user-select: none;
        font-family: inherit;
        box-shadow: inset 0 1px 0 rgba(255,255,255,0.9), 0 4px 12px rgba(15, 23, 42, 0.04);
      }
      .lav-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 8px;
        font-size: 12px;
        font-weight: 700;
        color: #334155;
      }
      .lav-badge {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 3px 9px;
        border-radius: 999px;
        background: #e0f2fe;
        color: #0369a1;
        font-size: 11.5px;
        font-weight: 700;
        white-space: nowrap;
      }
      .lav-badge-warm {
        background: #fef3c7;
        color: #b45309;
      }
      .lav-badge-green {
        background: #dcfce7;
        color: #15803d;
      }
      .lav-badge-purple {
        background: #f3e8ff;
        color: #7e22ce;
      }
      .lav-svg-wrap {
        width: 100%;
        display: flex;
        justify-content: center;
        align-items: center;
      }
      .lav-svg-wrap svg {
        width: 100%;
        max-width: 300px;
        height: auto;
        display: block;
        overflow: visible;
      }
      .lav-controls {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 6px;
        margin-top: 8px;
      }
      .lav-btn {
        appearance: none;
        border: 1.5px solid #cbd5e1;
        background: #ffffff;
        color: #1e293b;
        border-radius: 999px;
        padding: 5px 11px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        transition: transform 0.14s cubic-bezier(0.34, 1.56, 0.64, 1), background-color 0.15s, border-color 0.15s, box-shadow 0.15s;
        box-shadow: 0 2px 4px rgba(15, 23, 42, 0.05);
        font-family: inherit;
      }
      .lav-btn:hover {
        transform: translateY(-1px);
        border-color: #60a5fa;
        box-shadow: 0 4px 8px rgba(59, 130, 246, 0.14);
      }
      .lav-btn:active {
        transform: scale(0.95);
      }
      .lav-btn.is-active {
        background: #2563eb;
        color: #ffffff;
        border-color: #2563eb;
      }
      .lav-btn-warm.is-active {
        background: #f59e0b;
        border-color: #d97706;
        color: #ffffff;
      }
      .lav-slider-row {
        display: flex;
        align-items: center;
        gap: 8px;
        width: 100%;
        padding: 2px 4px;
        font-size: 12px;
        font-weight: 600;
        color: #475569;
      }
      .lav-slider {
        flex: 1;
        accent-color: #f59e0b;
        cursor: pointer;
        height: 6px;
      }
      .lav-hint {
        text-align: center;
        font-size: 11px;
        color: #64748b;
        margin-top: 6px;
      }

      /* Animations */
      @keyframes lav-float {
        0%, 100% { transform: translateY(0px) rotate(0deg); }
        50% { transform: translateY(-6px) rotate(2deg); }
      }
      @keyframes lav-pulse {
        0%, 100% { transform: scale(1); opacity: 0.85; }
        50% { transform: scale(1.12); opacity: 1; }
      }
      @keyframes lav-flow {
        to { stroke-dashoffset: -24; }
      }
      @keyframes lav-bubble {
        0% { transform: translateY(0) scale(0.6); opacity: 0.9; }
        100% { transform: translateY(-34px) scale(1.2); opacity: 0; }
      }
      @keyframes lav-drop {
        0% { transform: translateY(-28px) scale(0.8); opacity: 0; }
        30% { opacity: 1; }
        100% { transform: translateY(14px) scale(1.05); opacity: 0; }
      }
      @keyframes lav-orbit {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
      @keyframes lav-shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-3px) rotate(-0.8deg); }
        75% { transform: translateX(3px) rotate(0.8deg); }
      }
      @keyframes lav-sparkle {
        0% { transform: scale(0) rotate(0deg); opacity: 1; }
        60% { transform: scale(1.25) rotate(25deg); opacity: 1; }
        100% { transform: scale(0.3) rotate(60deg); opacity: 0; }
      }
      .lav-float { animation: lav-float 3s ease-in-out infinite; }
      .lav-pulse { animation: lav-pulse 2s ease-in-out infinite; }
      .lav-shake { animation: lav-shake 0.35s ease-in-out 2; }
      .lav-electron-path {
        stroke-dasharray: 6 6;
        animation: lav-flow 0.7s linear infinite;
      }
      .lav-pizza-slice {
        cursor: pointer;
        transition: transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.2s;
        transform-origin: 100px 92px;
      }
      .lav-pizza-slice:hover {
        filter: brightness(1.06);
      }
      .lav-pizza-slice.is-eaten {
        opacity: 0.18;
        transform: scale(0.88);
      }
    `;
    document.head.appendChild(style);
  }

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const k in attrs) {
        if (k === 'className') node.className = attrs[k];
        else if (k === 'textContent') node.textContent = attrs[k];
        else if (k === 'innerHTML') node.innerHTML = attrs[k];
        else if (k.startsWith('on') && typeof attrs[k] === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), attrs[k]);
        } else {
          node.setAttribute(k, attrs[k]);
        }
      }
    }
    if (children) {
      (Array.isArray(children) ? children : [children]).forEach((c) => {
        if (c != null) node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
      });
    }
    return node;
  }

  function svgEl(tag, attrs, children) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) {
      for (const k in attrs) {
        if (k === 'textContent') node.textContent = attrs[k];
        else node.setAttribute(k, attrs[k]);
      }
    }
    if (children) {
      (Array.isArray(children) ? children : [children]).forEach((c) => {
        if (c != null) node.appendChild(c);
      });
    }
    return node;
  }

  function gcd(a, b) {
    return b === 0 ? a : gcd(b, a % b);
  }

  // 1. Interactive Fraction Pizza / Pie Slicer
  function renderFractionPizza(item, stage) {
    const params = item.visualParams || {};
    const total = Math.max(2, Math.min(12, Number(params.denominator || params.totalSlices || 8)));
    const initialActive = Math.max(1, Math.min(total, Number(params.numerator || params.highlightSlices || Math.ceil(total / 2))));
    const eaten = new Array(total).fill(false);
    for (let i = initialActive; i < total; i++) eaten[i] = true;

    const badge = el('span', { className: 'lav-badge lav-badge-warm' });
    const header = el('div', { className: 'lav-header' }, [
      el('span', { textContent: '🍕 分數披薩切片機' }),
      badge
    ]);

    const svg = svgEl('svg', { viewBox: '0 0 200 184' });
    // Plate
    svg.appendChild(svgEl('circle', { cx: 100, cy: 92, r: 78, fill: '#f8fafc', stroke: '#cbd5e1', 'stroke-width': 3 }));
    svg.appendChild(svgEl('circle', { cx: 100, cy: 92, r: 70, fill: '#fef2f2', stroke: '#e2e8f0', 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }));

    const cx = 100, cy = 92, r = 68;
    const slicesGroup = svgEl('g');
    const sliceNodes = [];

    for (let i = 0; i < total; i++) {
      const a0 = (i * 2 * Math.PI) / total - Math.PI / 2;
      const a1 = ((i + 1) * 2 * Math.PI) / total - Math.PI / 2;
      const x1 = cx + r * Math.cos(a0);
      const y1 = cy + r * Math.sin(a0);
      const x2 = cx + r * Math.cos(a1);
      const y2 = cy + r * Math.sin(a1);
      const largeArc = (a1 - a0) > Math.PI ? 1 : 0;

      const d = `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
      const g = svgEl('g', { class: 'lav-pizza-slice' + (eaten[i] ? ' is-eaten' : '') });

      // Crust arc
      const rCrust = r;
      const cx1 = cx + rCrust * Math.cos(a0);
      const cy1 = cy + rCrust * Math.sin(a0);
      const cx2 = cx + rCrust * Math.cos(a1);
      const cy2 = cy + rCrust * Math.sin(a1);
      const pathCheese = svgEl('path', { d, fill: '#fde047', stroke: '#d97706', 'stroke-width': 1.5 });
      const pathCrust = svgEl('path', {
        d: `M ${cx1.toFixed(2)} ${cy1.toFixed(2)} A ${rCrust} ${rCrust} 0 ${largeArc} 1 ${cx2.toFixed(2)} ${cy2.toFixed(2)}`,
        fill: 'none',
        stroke: '#ea580c',
        'stroke-width': 7,
        'stroke-linecap': 'round'
      });

      const midA = (a0 + a1) / 2;
      const px = cx + r * 0.54 * Math.cos(midA);
      const py = cy + r * 0.54 * Math.sin(midA);
      const pep = svgEl('circle', { cx: px.toFixed(1), cy: py.toFixed(1), r: 6.5, fill: '#ef4444' });
      const basil = svgEl('circle', {
        cx: (cx + r * 0.32 * Math.cos(midA + 0.15)).toFixed(1),
        cy: (cy + r * 0.32 * Math.sin(midA + 0.15)).toFixed(1),
        r: 3,
        fill: '#22c55e'
      });

      g.appendChild(pathCheese);
      g.appendChild(pathCrust);
      g.appendChild(pep);
      g.appendChild(basil);

      g.addEventListener('click', () => {
        eaten[i] = !eaten[i];
        updatePizza();
      });

      slicesGroup.appendChild(g);
      sliceNodes.push(g);
    }

    svg.appendChild(slicesGroup);

    function updatePizza() {
      let remaining = 0;
      for (let i = 0; i < total; i++) {
        if (!eaten[i]) remaining++;
        sliceNodes[i].setAttribute('class', 'lav-pizza-slice' + (eaten[i] ? ' is-eaten' : ''));
      }
      const div = gcd(remaining, total);
      const simp = remaining === 0 ? '0' : (div > 1 && remaining < total ? ` = ${remaining / div}/${total / div}` : '');
      const pct = Math.round((remaining / total) * 100);
      badge.textContent = `還剩 ${remaining}/${total}${simp} (${pct}%)`;
    }

    const controls = el('div', { className: 'lav-controls' }, [
      el('button', {
        className: 'lav-btn',
        textContent: '全吃光',
        onClick: () => { eaten.fill(true); updatePizza(); }
      }),
      el('button', {
        className: 'lav-btn',
        textContent: '剩一半',
        onClick: () => {
          for (let i = 0; i < total; i++) eaten[i] = i >= Math.floor(total / 2);
          updatePizza();
        }
      }),
      el('button', {
        className: 'lav-btn is-active',
        textContent: '完整披薩',
        onClick: () => { eaten.fill(false); updatePizza(); }
      })
    ]);

    updatePizza();
    stage.appendChild(header);
    stage.appendChild(el('div', { className: 'lav-svg-wrap' }, svg));
    stage.appendChild(controls);
    stage.appendChild(el('div', { className: 'lav-hint', textContent: '點一點披薩切片，看看分數怎麼變化！' }));
  }

  // 2. Interactive Lever / Seesaw Balance
  function renderLever(item, stage) {
    const params = item.visualParams || {};
    const leftWeight = Number(params.leftWeight || 3); // Elephant = 3 units
    const rightWeight = Number(params.rightWeight || 1); // Dog = 1 unit
    let leftPos = 1; // 1, 2, 3
    let rightPos = 3; // 1, 2, 3

    const badge = el('span', { className: 'lav-badge lav-badge-green' });
    const header = el('div', { className: 'lav-header' }, [
      el('span', { textContent: '⚖️ 槓桿蹺蹺板實驗室' }),
      badge
    ]);

    const svg = svgEl('svg', { viewBox: '0 0 280 155' });
    // Ground
    svg.appendChild(svgEl('line', { x1: 15, y1: 138, x2: 265, y2: 138, stroke: '#cbd5e1', 'stroke-width': 3, 'stroke-linecap': 'round' }));
    // Fulcrum triangle
    svg.appendChild(svgEl('polygon', { points: '140,104 122,138 158,138', fill: '#f59e0b', stroke: '#b45309', 'stroke-width': 2 }));
    svg.appendChild(svgEl('circle', { cx: 140, cy: 104, r: 4, fill: '#fff' }));

    const beamGroup = svgEl('g', { style: 'transform-origin: 140px 104px; transition: transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);' });
    // Beam bar
    beamGroup.appendChild(svgEl('rect', { x: 25, y: 98, width: 230, height: 9, rx: 4.5, fill: '#3b82f6', stroke: '#1d4ed8', 'stroke-width': 1.5 }));

    // Distance markers
    const leftCoords = { 1: 108, 2: 74, 3: 40 };
    const rightCoords = { 1: 172, 2: 206, 3: 240 };

    [1, 2, 3].forEach((d) => {
      beamGroup.appendChild(svgEl('circle', { cx: leftCoords[d], cy: 102.5, r: 2.5, fill: '#dbeafe' }));
      beamGroup.appendChild(svgEl('circle', { cx: rightCoords[d], cy: 102.5, r: 2.5, fill: '#dbeafe' }));
    });

    const leftActor = svgEl('g', { style: 'transition: transform 0.35s ease;' });
    leftActor.appendChild(svgEl('text', { x: 0, y: 90, 'font-size': '28', 'text-anchor': 'middle', textContent: '🐘' }));
    leftActor.appendChild(svgEl('text', { x: 0, y: 60, 'font-size': '10', 'font-weight': 'bold', fill: '#1e293b', 'text-anchor': 'middle', textContent: `${leftWeight}0kg` }));

    const rightActor = svgEl('g', { style: 'transition: transform 0.35s ease;' });
    rightActor.appendChild(svgEl('text', { x: 0, y: 91, 'font-size': '24', 'text-anchor': 'middle', textContent: '🐶' }));
    rightActor.appendChild(svgEl('text', { x: 0, y: 65, 'font-size': '10', 'font-weight': 'bold', fill: '#1e293b', 'text-anchor': 'middle', textContent: `${rightWeight}0kg` }));

    beamGroup.appendChild(leftActor);
    beamGroup.appendChild(rightActor);
    svg.appendChild(beamGroup);

    function updateLever() {
      leftActor.setAttribute('transform', `translate(${leftCoords[leftPos]}, 0)`);
      rightActor.setAttribute('transform', `translate(${rightCoords[rightPos]}, 0)`);

      const leftTorque = leftWeight * leftPos;
      const rightTorque = rightWeight * rightPos;
      const diff = rightTorque - leftTorque;
      const angle = Math.max(-16, Math.min(16, diff * 4));
      beamGroup.setAttribute('style', `transform-origin: 140px 104px; transition: transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1); transform: rotate(${angle}deg);`);

      if (diff === 0) {
        badge.className = 'lav-badge lav-badge-green';
        badge.textContent = `⚖️ 完美平衡！(${leftTorque} = ${rightTorque})`;
      } else if (diff < 0) {
        badge.className = 'lav-badge lav-badge-warm';
        badge.textContent = `↙️ 大象較重 (${leftTorque} > ${rightTorque})`;
      } else {
        badge.className = 'lav-badge';
        badge.textContent = `↘️ 小狗較重 (${leftTorque} < ${rightTorque})`;
      }
    }

    const controls = el('div', { className: 'lav-controls' }, [
      el('button', {
        className: 'lav-btn',
        textContent: '🐘 移近中心',
        onClick: () => { leftPos = Math.max(1, leftPos - 1); updateLever(); }
      }),
      el('button', {
        className: 'lav-btn',
        textContent: '🐘 移遠一點',
        onClick: () => { leftPos = Math.min(3, leftPos + 1); updateLever(); }
      }),
      el('button', {
        className: 'lav-btn',
        textContent: '🐶 移近',
        onClick: () => { rightPos = Math.max(1, rightPos - 1); updateLever(); }
      }),
      el('button', {
        className: 'lav-btn is-active',
        textContent: '🐶 移遠',
        onClick: () => { rightPos = Math.min(3, rightPos + 1); updateLever(); }
      })
    ]);

    updateLever();
    stage.appendChild(header);
    stage.appendChild(el('div', { className: 'lav-svg-wrap' }, svg));
    stage.appendChild(controls);
    stage.appendChild(el('div', { className: 'lav-hint', textContent: '移動大象或小狗的位置，試著讓蹺蹺板保持水平！' }));
  }

  // 3. Animated Sun & Shadow Angle Slider
  function renderSunShadow(item, stage) {
    let angleDeg = Number((item.visualParams && item.visualParams.angle) || 40);

    const badge = el('span', { className: 'lav-badge lav-badge-warm' });
    const header = el('div', { className: 'lav-header' }, [
      el('span', { textContent: '☀️ 太陽與影子長短實驗' }),
      badge
    ]);

    const svg = svgEl('svg', { viewBox: '0 0 280 150' });
    const skyRect = svgEl('rect', { x: 0, y: 0, width: 280, height: 118, rx: 12, fill: '#bae6fd' });
    svg.appendChild(skyRect);

    // Sun path arc
    svg.appendChild(svgEl('path', {
      d: 'M 25 115 A 115 95 0 0 1 255 115',
      fill: 'none',
      stroke: 'rgba(255,255,255,0.6)',
      'stroke-width': 2,
      'stroke-dasharray': '4 4'
    }));

    // Ground
    svg.appendChild(svgEl('rect', { x: 0, y: 115, width: 280, height: 35, rx: 6, fill: '#86efac' }));

    // Shadow polygon
    const shadow = svgEl('polygon', { points: '140,115 140,122 180,122 140,115', fill: 'rgba(15, 23, 42, 0.28)' });
    svg.appendChild(shadow);

    // Light ray
    const ray = svgEl('line', { x1: 50, y1: 40, x2: 140, y2: 75, stroke: '#fde047', 'stroke-width': 2, 'stroke-dasharray': '4 3', opacity: 0.75 });
    svg.appendChild(ray);

    // Pole / Little Tree
    svg.appendChild(svgEl('rect', { x: 136, y: 78, width: 8, height: 37, rx: 2, fill: '#92400e' }));
    svg.appendChild(svgEl('circle', { cx: 140, cy: 70, r: 16, fill: '#22c55e' }));

    // Sun group
    const sun = svgEl('g');
    sun.appendChild(svgEl('circle', { cx: 0, cy: 0, r: 14, fill: '#facc15', stroke: '#f97316', 'stroke-width': 2 }));
    sun.appendChild(svgEl('circle', { cx: 0, cy: 0, r: 19, fill: 'rgba(250, 204, 21, 0.28)' }));
    svg.appendChild(sun);

    const slider = el('input', {
      type: 'range',
      className: 'lav-slider',
      min: '15',
      max: '165',
      value: String(angleDeg)
    });

    function updateSun() {
      const rad = (angleDeg * Math.PI) / 180;
      const sx = 140 - 115 * Math.cos(rad);
      const sy = 115 - 92 * Math.sin(rad);
      sun.setAttribute('transform', `translate(${sx.toFixed(1)}, ${sy.toFixed(1)})`);

      // Shadow points away from sun
      const treeHeight = 45;
      const cot = Math.cos(rad) / Math.max(0.22, Math.sin(rad));
      const shadowOffset = Math.max(-125, Math.min(125, treeHeight * cot * 1.1));
      const tipX = 140 + shadowOffset;

      shadow.setAttribute('points', `136,115 144,115 ${tipX.toFixed(1)},124 ${(tipX - 6).toFixed(1)},124`);
      ray.setAttribute('x1', sx.toFixed(1));
      ray.setAttribute('y1', sy.toFixed(1));
      ray.setAttribute('x2', tipX.toFixed(1));
      ray.setAttribute('y2', '120');

      let timeLabel = '正午 ☀️ 影子最短';
      let sky = '#bae6fd';
      if (angleDeg < 55) {
        timeLabel = '早晨 🌅 影子長在西邊';
        sky = '#fed7aa';
      } else if (angleDeg > 125) {
        timeLabel = '黃昏 🌇 影子長在東邊';
        sky = '#fdba74';
      }
      skyRect.setAttribute('fill', sky);
      badge.textContent = `${angleDeg}° · ${timeLabel}`;
    }

    slider.addEventListener('input', (e) => {
      angleDeg = Number(e.target.value);
      updateSun();
    });

    updateSun();
    stage.appendChild(header);
    stage.appendChild(el('div', { className: 'lav-svg-wrap' }, svg));
    stage.appendChild(el('div', { className: 'lav-slider-row' }, [
      el('span', { textContent: '🌅 東方' }),
      slider,
      el('span', { textContent: '西方 🌇' })
    ]));
    stage.appendChild(el('div', { className: 'lav-hint', textContent: '拖動太陽滑桿，觀察影子長度和方向怎麼改變！' }));
  }

  // 4. Interactive Battery-Switch-Bulb Circuit
  function renderCircuit(item, stage) {
    let isClosed = Boolean(item.visualParams && item.visualParams.closed);

    const badge = el('span', { className: 'lav-badge' });
    const header = el('div', { className: 'lav-header' }, [
      el('span', { textContent: '💡 電池與燈泡通路實驗' }),
      badge
    ]);

    const svg = svgEl('svg', { viewBox: '0 0 260 150' });
    // Wires base
    svg.appendChild(svgEl('path', {
      d: 'M 45 95 L 45 40 L 105 40 M 155 40 L 210 40 L 210 115 L 45 115 L 45 105',
      fill: 'none',
      stroke: '#64748b',
      'stroke-width': 5,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    }));

    // Animated electron flow path (hidden when open)
    const flowPath = svgEl('path', {
      d: 'M 45 95 L 45 40 L 210 40 L 210 115 L 45 115 Z',
      fill: 'none',
      stroke: '#facc15',
      'stroke-width': 3,
      class: 'lav-electron-path',
      opacity: '0'
    });
    svg.appendChild(flowPath);

    // Battery on left
    svg.appendChild(svgEl('rect', { x: 28, y: 74, width: 34, height: 34, rx: 5, fill: '#1e293b' }));
    svg.appendChild(svgEl('rect', { x: 28, y: 74, width: 34, height: 12, rx: 4, fill: '#ef4444' }));
    svg.appendChild(svgEl('rect', { x: 39, y: 69, width: 12, height: 5, rx: 2, fill: '#94a3b8' }));
    svg.appendChild(svgEl('text', { x: 45, y: 98, fill: '#fff', 'font-size': '11', 'font-weight': 'bold', 'text-anchor': 'middle', textContent: '1.5V' }));

    // Bulb on right
    const bulbGlow = svgEl('circle', { cx: 210, cy: 76, r: 28, fill: 'rgba(250, 204, 21, 0)', style: 'transition: fill 0.25s;' });
    const bulbGlass = svgEl('circle', { cx: 210, cy: 76, r: 17, fill: '#e2e8f0', stroke: '#475569', 'stroke-width': 2, style: 'transition: fill 0.25s;' });
    const bulbBase = svgEl('rect', { x: 202, y: 92, width: 16, height: 10, rx: 2, fill: '#94a3b8' });
    const bulbRays = svgEl('g', { opacity: '0', style: 'transition: opacity 0.25s;' });
    [[-24, -14], [24, -14], [-28, 2], [28, 2], [0, -27]].forEach(([dx, dy]) => {
      bulbRays.appendChild(svgEl('line', {
        x1: 210 + dx * 0.72, y1: 76 + dy * 0.72,
        x2: 210 + dx, y2: 76 + dy,
        stroke: '#f59e0b', 'stroke-width': 2.5, 'stroke-linecap': 'round'
      }));
    });
    svg.appendChild(bulbGlow);
    svg.appendChild(bulbRays);
    svg.appendChild(bulbGlass);
    svg.appendChild(bulbBase);

    // Interactive Knife Switch at top (105,40 to 155,40)
    const switchGroup = svgEl('g', { style: 'cursor: pointer;' });
    switchGroup.appendChild(svgEl('rect', { x: 98, y: 12, width: 64, height: 42, fill: 'transparent' }));
    switchGroup.appendChild(svgEl('circle', { cx: 105, cy: 40, r: 4.5, fill: '#0f172a' }));
    switchGroup.appendChild(svgEl('circle', { cx: 155, cy: 40, r: 4.5, fill: '#0f172a' }));
    const switchArm = svgEl('line', {
      x1: 105, y1: 40, x2: 155, y2: 20,
      stroke: '#ea580c', 'stroke-width': 5, 'stroke-linecap': 'round',
      style: 'transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);'
    });
    switchGroup.appendChild(switchArm);
    svg.appendChild(switchGroup);

    const btn = el('button', { className: 'lav-btn' });

    function updateCircuit() {
      if (isClosed) {
        switchArm.setAttribute('x2', '155');
        switchArm.setAttribute('y2', '40');
        flowPath.setAttribute('opacity', '1');
        bulbGlow.setAttribute('fill', 'rgba(250, 204, 21, 0.42)');
        bulbGlass.setAttribute('fill', '#fef08a');
        bulbRays.setAttribute('opacity', '1');
        badge.className = 'lav-badge lav-badge-warm';
        badge.textContent = '⚡ 通路！燈泡亮起來了';
        btn.className = 'lav-btn lav-btn-warm is-active';
        btn.textContent = '🔌 打開開關（斷路）';
      } else {
        switchArm.setAttribute('x2', '148');
        switchArm.setAttribute('y2', '18');
        flowPath.setAttribute('opacity', '0');
        bulbGlow.setAttribute('fill', 'rgba(250, 204, 21, 0)');
        bulbGlass.setAttribute('fill', '#e2e8f0');
        bulbRays.setAttribute('opacity', '0');
        badge.className = 'lav-badge';
        badge.textContent = '⭕ 斷路中（未通電）';
        btn.className = 'lav-btn';
        btn.textContent = '⚡ 壓下開關（通路）';
      }
    }

    const toggle = () => { isClosed = !isClosed; updateCircuit(); };
    switchGroup.addEventListener('click', toggle);
    btn.addEventListener('click', toggle);

    updateCircuit();
    stage.appendChild(header);
    stage.appendChild(el('div', { className: 'lav-svg-wrap' }, svg));
    stage.appendChild(el('div', { className: 'lav-controls' }, btn));
    stage.appendChild(el('div', { className: 'lav-hint', textContent: '點擊開關或按鈕，讓電流形成完整迴路！' }));
  }

  // 5. Animated Acid-Base Color Changer (Purple Cabbage Juice)
  function renderAcidBase(item, stage) {
    let mode = 'neutral'; // 'acid' | 'neutral' | 'base'

    const badge = el('span', { className: 'lav-badge lav-badge-purple' });
    const header = el('div', { className: 'lav-header' }, [
      el('span', { textContent: '🧪 紫色高麗菜汁酸鹼變色' }),
      badge
    ]);

    const svg = svgEl('svg', { viewBox: '0 0 240 145' });
    // pH scale bar at bottom
    const phColors = ['#ef4444', '#f43f5e', '#a855f7', '#6366f1', '#14b8a6', '#22c55e'];
    phColors.forEach((c, idx) => {
      svg.appendChild(svgEl('rect', { x: 30 + idx * 30, y: 126, width: 30, height: 8, fill: c, rx: idx === 0 || idx === 5 ? 3 : 0 }));
    });
    const phPointer = svgEl('polygon', { points: '120,118 115,125 125,125', fill: '#1e293b', style: 'transition: transform 0.35s ease;' });
    svg.appendChild(phPointer);

    // Beaker
    const liquid = svgEl('path', {
      d: 'M 86 58 L 154 58 L 158 104 Q 158 110 150 110 L 90 110 Q 82 110 82 104 Z',
      fill: '#9333ea',
      style: 'transition: fill 0.5s ease;'
    });
    svg.appendChild(liquid);
    svg.appendChild(svgEl('path', {
      d: 'M 80 35 L 82 104 Q 82 112 90 112 L 150 112 Q 158 112 158 104 L 160 35',
      fill: 'none',
      stroke: '#475569',
      'stroke-width': 3,
      'stroke-linecap': 'round'
    }));

    // Droplet & bubbles group
    const fxGroup = svgEl('g');
    svg.appendChild(fxGroup);

    function triggerDrop(color) {
      fxGroup.innerHTML = '';
      const drop = svgEl('circle', { cx: 120, cy: 36, r: 5, fill: color, style: 'animation: lav-drop 0.55s ease-in forwards;' });
      fxGroup.appendChild(drop);
      for (let i = 0; i < 4; i++) {
        const b = svgEl('circle', {
          cx: 100 + i * 13,
          cy: 98,
          r: 3 + (i % 2),
          fill: 'rgba(255,255,255,0.65)',
          style: `animation: lav-bubble ${0.6 + i * 0.12}s ease-out ${0.2 + i * 0.08}s forwards;`
        });
        fxGroup.appendChild(b);
      }
    }

    const btnAcid = el('button', { className: 'lav-btn', textContent: '🍋 滴入檸檬汁 (酸)' });
    const btnNeutral = el('button', { className: 'lav-btn', textContent: '💧 加純水 (中性)' });
    const btnBase = el('button', { className: 'lav-btn', textContent: '🧼 滴入肥皂水 (鹼)' });

    function updatePH(nextMode, animate) {
      mode = nextMode;
      btnAcid.className = 'lav-btn' + (mode === 'acid' ? ' is-active' : '');
      btnNeutral.className = 'lav-btn' + (mode === 'neutral' ? ' is-active' : '');
      btnBase.className = 'lav-btn' + (mode === 'base' ? ' is-active' : '');

      if (mode === 'acid') {
        liquid.setAttribute('fill', '#f43f5e');
        phPointer.setAttribute('transform', 'translate(-65, 0)');
        badge.className = 'lav-badge';
        badge.style.background = '#ffe4e6';
        badge.style.color = '#be123c';
        badge.textContent = 'pH 2.5 酸性 → 變粉紅！';
        if (animate) triggerDrop('#facc15');
      } else if (mode === 'base') {
        liquid.setAttribute('fill', '#10b981');
        phPointer.setAttribute('transform', 'translate(65, 0)');
        badge.className = 'lav-badge lav-badge-green';
        badge.style.background = '';
        badge.style.color = '';
        badge.textContent = 'pH 10.5 鹼性 → 變藍綠！';
        if (animate) triggerDrop('#99f6e4');
      } else {
        liquid.setAttribute('fill', '#9333ea');
        phPointer.setAttribute('transform', 'translate(0, 0)');
        badge.className = 'lav-badge lav-badge-purple';
        badge.style.background = '';
        badge.style.color = '';
        badge.textContent = 'pH 7.0 中性 → 紫色';
        if (animate) triggerDrop('#bae6fd');
      }
    }

    btnAcid.addEventListener('click', () => updatePH('acid', true));
    btnNeutral.addEventListener('click', () => updatePH('neutral', true));
    btnBase.addEventListener('click', () => updatePH('base', true));

    updatePH('neutral', false);
    stage.appendChild(header);
    stage.appendChild(el('div', { className: 'lav-svg-wrap' }, svg));
    stage.appendChild(el('div', { className: 'lav-controls' }, [btnAcid, btnNeutral, btnBase]));
  }

  // 6. Animated Bouncing / Parabola Basketball Trajectory
  function renderParabola(item, stage) {
    let arcMode = 'normal'; // 'high' | 'normal' | 'flat'
    const badge = el('span', { className: 'lav-badge lav-badge-warm', textContent: '🏀 拋物線投籃軌道' });
    const header = el('div', { className: 'lav-header' }, [
      el('span', { textContent: '🏀 重力與拋物線' }),
      badge
    ]);

    const svg = svgEl('svg', { viewBox: '0 0 280 145' });
    // Floor
    svg.appendChild(svgEl('line', { x1: 10, y1: 132, x2: 270, y2: 132, stroke: '#cbd5e1', 'stroke-width': 3 }));
    // Backboard & Hoop
    svg.appendChild(svgEl('rect', { x: 245, y: 35, width: 6, height: 42, rx: 2, fill: '#1e293b' }));
    svg.appendChild(svgEl('line', { x1: 222, y1: 62, x2: 245, y2: 62, stroke: '#ef4444', 'stroke-width': 3.5, 'stroke-linecap': 'round' }));
    svg.appendChild(svgEl('path', { d: 'M 224 63 L 228 80 L 240 80 L 243 63', fill: 'none', stroke: '#94a3b8', 'stroke-width': 1.5, 'stroke-dasharray': '2 2' }));

    const arcPath = svgEl('path', { fill: 'none', stroke: '#fb923c', 'stroke-width': 2.5, 'stroke-dasharray': '5 4' });
    svg.appendChild(arcPath);

    const ball = svgEl('text', { x: 32, y: 112, 'font-size': '22', 'text-anchor': 'middle', textContent: '🏀' });
    svg.appendChild(ball);

    let rafId = null;
    function getControlPoint() {
      if (arcMode === 'high') return { cx: 135, cy: -22, label: '高拋物線 · 進球率高！' };
      if (arcMode === 'flat') return { cx: 135, cy: 52, label: '平射球 · 容易打鐵' };
      return { cx: 135, cy: 10, label: '黃金 45° 拋物線 ✨' };
    }

    function shoot() {
      if (rafId) cancelAnimationFrame(rafId);
      const { cx, cy, label } = getControlPoint();
      const x0 = 32, y0 = 112, x2 = 233, y2 = 62;
      arcPath.setAttribute('d', `M ${x0} ${y0} Q ${cx} ${cy} ${x2} ${y2}`);
      badge.textContent = label;

      const start = performance.now();
      const duration = 950;
      function step(now) {
        if (!stage.isConnected) return;
        const t = Math.min(1, (now - start) / duration);
        const inv = 1 - t;
        const bx = inv * inv * x0 + 2 * inv * t * cx + t * t * x2;
        const by = inv * inv * y0 + 2 * inv * t * cy + t * t * y2;
        ball.setAttribute('x', bx.toFixed(1));
        ball.setAttribute('y', by.toFixed(1));
        if (t < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          // Drop through net
          ball.setAttribute('y', '122');
        }
      }
      rafId = requestAnimationFrame(step);
    }

    const controls = el('div', { className: 'lav-controls' }, [
      el('button', { className: 'lav-btn is-active', textContent: '🏀 投出黃金弧線', onClick: () => { arcMode = 'normal'; shoot(); } }),
      el('button', { className: 'lav-btn', textContent: '🚀 超高拋射', onClick: () => { arcMode = 'high'; shoot(); } }),
      el('button', { className: 'lav-btn', textContent: '💨 低平快射', onClick: () => { arcMode = 'flat'; shoot(); } })
    ]);

    stage.appendChild(header);
    stage.appendChild(el('div', { className: 'lav-svg-wrap' }, svg));
    stage.appendChild(controls);
    shoot();
  }

  // 7. Animated Sine Wave / Sound Wave Visualizer
  function renderSineWave(item, stage) {
    let freq = 2;
    let amp = 28;
    const badge = el('span', { className: 'lav-badge', textContent: '🎵 440 Hz 中音' });
    const header = el('div', { className: 'lav-header' }, [
      el('span', { textContent: '〰️ 聲波與正弦波震動' }),
      badge
    ]);

    const svg = svgEl('svg', { viewBox: '0 0 280 120' });
    svg.appendChild(svgEl('line', { x1: 10, y1: 60, x2: 270, y2: 60, stroke: '#cbd5e1', 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }));
    const wavePath = svgEl('path', { fill: 'none', stroke: '#3b82f6', 'stroke-width': 3.5, 'stroke-linecap': 'round' });
    svg.appendChild(wavePath);

    let phase = 0;
    function tick() {
      if (!stage.isConnected) return;
      phase += 0.08 * freq;
      let d = '';
      for (let x = 10; x <= 270; x += 4) {
        const norm = (x - 10) / 260;
        const y = 60 + Math.sin(norm * Math.PI * 2 * freq - phase) * amp;
        d += (x === 10 ? 'M ' : ' L ') + x + ' ' + y.toFixed(1);
      }
      wavePath.setAttribute('d', d);
      requestAnimationFrame(tick);
    }

    const controls = el('div', { className: 'lav-controls' }, [
      el('button', {
        className: 'lav-btn',
        textContent: '🥁 低音大鼓',
        onClick: () => { freq = 1.2; amp = 38; wavePath.setAttribute('stroke', '#8b5cf6'); badge.textContent = '🥁 低頻大聲 (120 Hz)'; }
      }),
      el('button', {
        className: 'lav-btn is-active',
        textContent: '🎹 中音鋼琴',
        onClick: () => { freq = 2.5; amp = 26; wavePath.setAttribute('stroke', '#3b82f6'); badge.textContent = '🎹 中頻 (440 Hz)'; }
      }),
      el('button', {
        className: 'lav-btn',
        textContent: '🪈 高音直笛',
        onClick: () => { freq = 5; amp = 16; wavePath.setAttribute('stroke', '#ec4899'); badge.textContent = '🪈 高頻清亮 (880 Hz)'; }
      })
    ]);

    stage.appendChild(header);
    stage.appendChild(el('div', { className: 'lav-svg-wrap' }, svg));
    stage.appendChild(controls);
    requestAnimationFrame(tick);
  }

  // 8. Animated Plate Tectonics / Volcano / Earth
  function renderPlateTectonics(item, stage) {
    let pressure = 0;
    const badge = el('span', { className: 'lav-badge lav-badge-warm', textContent: '🌋 板塊運動模擬' });
    const header = el('div', { className: 'lav-header' }, [
      el('span', { textContent: '🌏 板塊擠壓與造山火山' }),
      badge
    ]);

    const svg = svgEl('svg', { viewBox: '0 0 280 140' });
    // Magma layer
    svg.appendChild(svgEl('rect', { x: 10, y: 100, width: 260, height: 32, rx: 6, fill: '#ea580c' }));
    // Left plate
    const leftPlate = svgEl('path', { d: 'M 15 76 L 136 76 L 128 102 L 15 102 Z', fill: '#78716c', style: 'transition: transform 0.45s ease;' });
    // Right plate
    const rightPlate = svgEl('path', { d: 'M 144 76 L 265 76 L 265 102 L 152 102 Z', fill: '#57534e', style: 'transition: transform 0.45s ease;' });
    // Mountain / Volcano peak
    const peak = svgEl('polygon', { points: '140,76 112,76 168,76', fill: '#a8a29e', style: 'transition: all 0.45s ease;' });
    const lava = svgEl('path', { d: 'M 140 30 L 132 50 L 148 50 Z', fill: '#facc15', opacity: '0', style: 'transition: opacity 0.3s;' });
    const smoke = svgEl('text', { x: 140, y: 26, 'font-size': '20', 'text-anchor': 'middle', opacity: '0', textContent: '💨' });

    svg.appendChild(peak);
    svg.appendChild(leftPlate);
    svg.appendChild(rightPlate);
    svg.appendChild(lava);
    svg.appendChild(smoke);

    function updatePlates() {
      const shift = pressure * 12;
      leftPlate.setAttribute('transform', `translate(${shift}, 0)`);
      rightPlate.setAttribute('transform', `translate(${-shift}, 0)`);
      const peakY = 76 - pressure * 24;
      peak.setAttribute('points', `140,${peakY} 108,76 172,76`);

      if (pressure === 0) {
        lava.setAttribute('opacity', '0');
        smoke.setAttribute('opacity', '0');
        badge.textContent = '⛰️ 平靜的地殼板塊';
      } else if (pressure === 1) {
        lava.setAttribute('opacity', '0');
        smoke.setAttribute('opacity', '0');
        badge.textContent = '🏔️ 板塊擠壓隆起高山！';
      } else {
        lava.setAttribute('opacity', '1');
        smoke.setAttribute('opacity', '1');
        svg.classList.add('lav-shake');
        setTimeout(() => svg.classList.remove('lav-shake'), 700);
        badge.textContent = '🌋 岩漿噴發成火山！';
      }
    }

    const controls = el('div', { className: 'lav-controls' }, [
      el('button', {
        className: 'lav-btn is-active',
        textContent: '💥 擠壓板塊',
        onClick: () => { pressure = (pressure + 1) % 3; updatePlates(); }
      }),
      el('button', {
        className: 'lav-btn',
        textContent: '🔄 重置地形',
        onClick: () => { pressure = 0; updatePlates(); }
      })
    ]);

    updatePlates();
    stage.appendChild(header);
    stage.appendChild(el('div', { className: 'lav-svg-wrap' }, svg));
    stage.appendChild(controls);
  }

  // 9. Animated Magnet Attracting Paperclips
  function renderMagnet(item, stage) {
    let magnetOn = false;
    const badge = el('span', { className: 'lav-badge', textContent: '🧲 磁力實驗' });
    const header = el('div', { className: 'lav-header' }, [
      el('span', { textContent: '🧲 磁鐵與磁場吸力' }),
      badge
    ]);

    const svg = svgEl('svg', { viewBox: '0 0 260 135' });
    // Field lines
    const fieldLines = svgEl('g', { opacity: '0.18', style: 'transition: opacity 0.3s;' });
    fieldLines.appendChild(svgEl('ellipse', { cx: 130, cy: 68, rx: 85, ry: 48, fill: 'none', stroke: '#3b82f6', 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }));
    fieldLines.appendChild(svgEl('ellipse', { cx: 130, cy: 68, rx: 64, ry: 32, fill: 'none', stroke: '#3b82f6', 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }));
    svg.appendChild(fieldLines);

    // Bar Magnet
    svg.appendChild(svgEl('rect', { x: 45, y: 52, width: 50, height: 32, rx: 5, fill: '#ef4444' }));
    svg.appendChild(svgEl('rect', { x: 95, y: 52, width: 50, height: 32, rx: 5, fill: '#3b82f6' }));
    svg.appendChild(svgEl('text', { x: 70, y: 73, fill: '#fff', 'font-size': '15', 'font-weight': 'bold', 'text-anchor': 'middle', textContent: 'N' }));
    svg.appendChild(svgEl('text', { x: 120, y: 73, fill: '#fff', 'font-size': '15', 'font-weight': 'bold', 'text-anchor': 'middle', textContent: 'S' }));

    const clips = [
      { rest: [215, 34], pulled: [152, 54] },
      { rest: [228, 72], pulled: [155, 68] },
      { rest: [208, 108], pulled: [152, 82] }
    ].map((pos) => {
      const t = svgEl('text', {
        x: pos.rest[0], y: pos.rest[1],
        'font-size': '20',
        style: 'transition: all 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);',
        textContent: '📎'
      });
      svg.appendChild(t);
      return { node: t, pos };
    });

    const btn = el('button', { className: 'lav-btn is-active', textContent: '🧲 靠近迴紋針！' });
    btn.addEventListener('click', () => {
      magnetOn = !magnetOn;
      fieldLines.setAttribute('opacity', magnetOn ? '0.85' : '0.18');
      clips.forEach(({ node, pos }) => {
        const target = magnetOn ? pos.pulled : pos.rest;
        node.setAttribute('x', target[0]);
        node.setAttribute('y', target[1]);
      });
      badge.textContent = magnetOn ? '✨ 吸住了！鐵製品會被磁鐵吸引' : '🧲 磁力準備中';
      btn.textContent = magnetOn ? '🔄 放開迴紋針' : '🧲 靠近迴紋針！';
    });

    stage.appendChild(header);
    stage.appendChild(el('div', { className: 'lav-svg-wrap' }, svg));
    stage.appendChild(el('div', { className: 'lav-controls' }, btn));
  }

  // 10. Interactive Atom / Molecule Orbit
  function renderAtom(item, stage) {
    let electrons = 6;
    const badge = el('span', { className: 'lav-badge lav-badge-purple' });
    const header = el('div', { className: 'lav-header' }, [
      el('span', { textContent: '⚛️ 原子微觀世界' }),
      badge
    ]);

    const svg = svgEl('svg', { viewBox: '0 0 220 135' });
    const cx = 110, cy = 68;
    [0, 60, 120].forEach((rot) => {
      svg.appendChild(svgEl('ellipse', {
        cx, cy, rx: 52, ry: 20,
        fill: 'none', stroke: '#93c5fd', 'stroke-width': 1.5,
        transform: `rotate(${rot} ${cx} ${cy})`
      }));
    });
    svg.appendChild(svgEl('circle', { cx, cy, r: 12, fill: '#f59e0b' }));
    svg.appendChild(svgEl('circle', { cx: cx - 3, cy: cy - 3, r: 4, fill: '#ef4444' }));
    svg.appendChild(svgEl('circle', { cx: cx + 4, cy: cy + 2, r: 4, fill: '#ef4444' }));

    const orbitGroup = svgEl('g');
    svg.appendChild(orbitGroup);

    function drawElectrons() {
      orbitGroup.innerHTML = '';
      for (let i = 0; i < electrons; i++) {
        const rot = (i % 3) * 60;
        const g = svgEl('g', {
          style: `transform-origin: ${cx}px ${cy}px; animation: lav-orbit ${2.2 + (i % 3) * 0.6}s linear infinite; animation-delay: -${i * 0.5}s;`
        });
        g.appendChild(svgEl('circle', {
          cx: cx + 52 * Math.cos((rot * Math.PI) / 180),
          cy: cy + 52 * Math.sin((rot * Math.PI) / 180),
          r: 4.5,
          fill: '#2563eb'
        }));
        orbitGroup.appendChild(g);
      }
      const names = { 1: '氫原子 (H)', 2: '氦原子 (He)', 6: '碳原子 (C)', 8: '氧原子 (O)' };
      badge.textContent = `${names[electrons] || '原子'} · ${electrons} 顆電子`;
    }

    const controls = el('div', { className: 'lav-controls' }, [
      el('button', { className: 'lav-btn', textContent: 'H (1)', onClick: () => { electrons = 1; drawElectrons(); } }),
      el('button', { className: 'lav-btn', textContent: 'He (2)', onClick: () => { electrons = 2; drawElectrons(); } }),
      el('button', { className: 'lav-btn is-active', textContent: 'C (6)', onClick: () => { electrons = 6; drawElectrons(); } }),
      el('button', { className: 'lav-btn', textContent: 'O (8)', onClick: () => { electrons = 8; drawElectrons(); } })
    ]);

    drawElectrons();
    stage.appendChild(header);
    stage.appendChild(el('div', { className: 'lav-svg-wrap' }, svg));
    stage.appendChild(controls);
  }

  // 11. Interactive Exponential / Doubling Visualizer
  function renderExponential(item, stage) {
    let step = 1; // 2^step
    const badge = el('span', { className: 'lav-badge lav-badge-warm' });
    const header = el('div', { className: 'lav-header' }, [
      el('span', { textContent: '📈 指數倍增奇蹟' }),
      badge
    ]);

    const grid = el('div', {
      style: 'display:flex;flex-wrap:wrap;gap:4px;justify-content:center;align-items:center;min-height:84px;padding:8px;background:#fff;border-radius:10px;border:1px dashed #cbd5e1;'
    });

    function updateDots() {
      const count = Math.pow(2, step);
      badge.textContent = `2^${step} = ${count} 倍！`;
      grid.innerHTML = '';
      const displayCount = Math.min(count, 64);
      for (let i = 0; i < displayCount; i++) {
        grid.appendChild(el('span', {
          style: 'width:11px;height:11px;border-radius:50%;background:#3b82f6;display:inline-block;animation:lav-pulse 1.5s infinite;',
        }));
      }
      if (count > 64) {
        grid.appendChild(el('span', {
          textContent: ` ...還有 ${count - 64} 個！`,
          style: 'font-size:12px;font-weight:700;color:#ef4444;margin-left:4px;'
        }));
      }
    }

    const controls = el('div', { className: 'lav-controls' }, [
      el('button', { className: 'lav-btn is-active', textContent: '✖️2 再翻倍！', onClick: () => { step = step >= 8 ? 1 : step + 1; updateDots(); } }),
      el('button', { className: 'lav-btn', textContent: '🔄 回到 2', onClick: () => { step = 1; updateDots(); } })
    ]);

    updateDots();
    stage.appendChild(header);
    stage.appendChild(grid);
    stage.appendChild(controls);
  }

  // 12. Lively Animated Real-Case Fallback Card (for language, history, map, biology, etc.)
  function renderAnimatedFallback(item, stage) {
    const emoji = item.emoji || '✨';
    const realCase = item.realCase || item.title || '生活大發現';
    let pops = 0;

    const badge = el('span', { className: 'lav-badge', textContent: '🌟 生活實例動畫' });
    const header = el('div', { className: 'lav-header' }, [
      el('span', { textContent: `${item.subject || '探索'} 小劇場` }),
      badge
    ]);

    const box = el('div', {
      style: 'position:relative;display:flex;align-items:center;gap:14px;padding:12px;background:#fff;border-radius:12px;border:1px solid #e2e8f0;cursor:pointer;'
    });

    const emojiEl = el('div', {
      className: 'lav-float',
      textContent: emoji,
      style: 'font-size:44px;line-height:1;flex-shrink:0;'
    });

    const textCol = el('div', { style: 'flex:1;min-width:0;' }, [
      el('div', { textContent: realCase, style: 'font-size:13px;font-weight:700;color:#1e293b;line-height:1.45;' }),
      el('div', { textContent: '點我一下會有驚喜火花 ✨', style: 'font-size:11px;color:#64748b;margin-top:4px;' })
    ]);

    box.addEventListener('click', () => {
      pops++;
      const sparks = ['✨', '🌟', '💡', '🎉'];
      for (let i = 0; i < 4; i++) {
        const s = el('span', {
          textContent: sparks[(pops + i) % sparks.length],
          style: `position:absolute;left:${24 + i * 18}px;top:${10 + (i % 2) * 28}px;font-size:16px;pointer-events:none;animation:lav-sparkle 0.7s ease-out forwards;`
        });
        box.appendChild(s);
        setTimeout(() => s.remove(), 750);
      }
      badge.textContent = `🎉 發現 +${pops}`;
    });

    box.appendChild(emojiEl);
    box.appendChild(textCol);
    stage.appendChild(header);
    stage.appendChild(box);
  }

  /**
   * Main Contract: window.renderCardVisual(item, containerEl)
   */
  window.renderCardVisual = function renderCardVisual(item, containerEl) {
    if (!containerEl) return;
    injectVisualStyles();

    const safeItem = item || {};
    const vType = String(safeItem.visualType || '').toLowerCase();

    containerEl.innerHTML = '';
    const stage = el('div', { className: 'lav-stage' });

    if (vType.includes('fraction') || vType.includes('pizza') || vType.includes('pie')) {
      renderFractionPizza(safeItem, stage);
    } else if (vType.includes('lever') || vType.includes('seesaw') || vType.includes('balance') || vType.includes('torque')) {
      renderLever(safeItem, stage);
    } else if (vType.includes('shadow') || vType.includes('sun')) {
      renderSunShadow(safeItem, stage);
    } else if (vType.includes('circuit') || vType.includes('battery') || vType.includes('bulb') || vType.includes('electric')) {
      renderCircuit(safeItem, stage);
    } else if (vType.includes('acid') || vType.includes('base') || vType.includes('ph') || vType.includes('cabbage')) {
      renderAcidBase(safeItem, stage);
    } else if (vType.includes('parabola') || vType.includes('basket') || vType.includes('projectile') || vType.includes('trajectory')) {
      renderParabola(safeItem, stage);
    } else if (vType.includes('sine') || vType.includes('wave') || vType.includes('sound') || vType.includes('freq')) {
      renderSineWave(safeItem, stage);
    } else if (vType.includes('plate') || vType.includes('volcano') || vType.includes('tectonic') || vType.includes('earth')) {
      renderPlateTectonics(safeItem, stage);
    } else if (vType.includes('magnet') || vType.includes('compass')) {
      renderMagnet(safeItem, stage);
    } else if (vType.includes('atom') || vType.includes('molecule')) {
      renderAtom(safeItem, stage);
    } else if (vType.includes('exp') || vType.includes('double') || vType.includes('growth')) {
      renderExponential(safeItem, stage);
    } else {
      renderAnimatedFallback(safeItem, stage);
    }

    containerEl.appendChild(stage);
  };
})();
