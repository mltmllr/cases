/* ═══════════════════════════════════════════════════════════════
   SVG DASHBOARD CHARTS
   15 chart types, drawn with inline SVG and vanilla JavaScript.
   Zero external dependencies. All rendering is client-side.
   All data is illustrative demo data, generated with a seeded
   pseudo-random function so every visit renders the same charts.
   ═══════════════════════════════════════════════════════════════ */
  (function() {
    'use strict';

    /* ── Shared utilities ─────────────────────────────── */
    const C = {
      /* Design-system colours at full strength (crimson-400, copper-300, rose-400,
         steel-300, violet and green accents), so the charts stay vivid on the dark ground. */
      crimson: '#e8524e',
      copper: '#de7e5c',
      rose: '#d4587a',
      steel: '#7ea8ba',
      violet: '#a78bfa',
      success: '#34d399',
      text1: 'var(--au-text-primary)',
      text2: 'var(--au-text-secondary)',
      text3: 'var(--au-text-tertiary)',
      gridLine: 'rgba(255,255,255,0.06)',
      bgOverlay: 'rgba(255,255,255,0.04)',
    };

    /* One colour per demo agent, taken from the design palette instead of neon tones. */
    const AGENT = {
      Kai: '#e8524e',      /* crimson-400 */
      Atlas: '#34d399',    /* green */
      Sentinel: '#f09aba', /* rose-300 */
      Pulse: '#f0b199',    /* copper-200 */
      Prism: '#a78bfa',    /* violet */
      Wave: '#7ea8ba',     /* steel-300 */
      Scout: '#d4d9e2',    /* slate-100 */
    };

    function svgEl(tag, attrs, parent) {
      const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
      for (const [k, v] of Object.entries(attrs || {})) el.setAttribute(k, v);
      if (parent) parent.appendChild(el);
      return el;
    }

    function makeSVG(w, h, parent) {
      const svg = svgEl('svg', { viewBox: `0 0 ${w} ${h}`, class: 'chart-svg', preserveAspectRatio: 'xMidYMid meet' });
      parent.appendChild(svg);
      return svg;
    }

    /* Tooltip singleton */
    const tip = document.createElement('div');
    tip.className = 'chart-tooltip';
    document.body.appendChild(tip);

    function showTip(evt, html) {
      tip.innerHTML = html;
      tip.classList.add('visible');
      const r = tip.getBoundingClientRect();
      tip.style.left = (evt.clientX - r.width / 2) + 'px';
      tip.style.top = (evt.clientY - r.height - 12) + 'px';
    }
    function hideTip() { tip.classList.remove('visible'); }

    /* IntersectionObserver factory for chart-enter animations */
    function onVisible(el, cb, threshold) {
      const obs = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) { cb(e.target); obs.disconnect(); } });
      }, { threshold: threshold || 0.25 });
      obs.observe(el);
    }

    /* Seeded pseudo-random for reproducible data */
    let seed = 42;
    function rand() { seed = (seed * 16807 + 0) % 2147483647; return (seed - 1) / 2147483646; }
    function randInt(min, max) { return Math.floor(rand() * (max - min + 1)) + min; }


    /* ═══════════════════════════════════════════════════
       1. COMMIT ACTIVITY BAR CHART — 30 Days
       ═══════════════════════════════════════════════════ */
    (function commitBarChart() {
      const container = document.getElementById('commitBarChart');
      if (!container) return;

      const W = 900, H = 270, PAD = { t: 34, r: 20, b: 34, l: 40 };
      const pw = W - PAD.l - PAD.r, ph = H - PAD.t - PAD.b;
      const svg = makeSVG(W, H, container);
      const defs = svgEl('defs', {}, svg);

      /* Gradients for each objective color */
      ['crimson', 'copper', 'steel'].forEach(name => {
        const grad = svgEl('linearGradient', { id: 'bg-' + name, x1: '0', y1: '0', x2: '0', y2: '1' }, defs);
        svgEl('stop', { offset: '0%', 'stop-color': C[name], 'stop-opacity': '1' }, grad);
        svgEl('stop', { offset: '100%', 'stop-color': C[name], 'stop-opacity': '0.7' }, grad);
      });

      /* Generate 30 days of data */
      const objectives = ['crimson', 'copper', 'steel'];
      const bars = [];
      for (let i = 0; i < 30; i++) {
        const dayOfWeek = (i + 2) % 7; // make weekdays busier
        const weekday = dayOfWeek < 5;
        const base = weekday ? 8 : 2;
        const commits = Math.max(0, Math.round(base + rand() * 22 + (weekday ? rand() * 12 : 0)));
        const obj = objectives[Math.floor(rand() * 3)];
        bars.push({ day: i, commits, obj });
      }
      const maxVal = Math.max(...bars.map(b => b.commits));

      /* Horizontal grid lines */
      const gridSteps = 5;
      for (let i = 0; i <= gridSteps; i++) {
        const y = PAD.t + (ph / gridSteps) * i;
        svgEl('line', { x1: PAD.l, y1: y, x2: W - PAD.r, y2: y, stroke: C.gridLine, 'stroke-width': '1' }, svg);
        const val = Math.round(maxVal * (1 - i / gridSteps));
        svgEl('text', {
          x: PAD.l - 8, y: y + 4, fill: C.text3, 'font-size': '9', 'font-family': 'var(--au-font-mono)', 'text-anchor': 'end'
        }, svg).textContent = val;
      }

      /* Bars */
      const barW = (pw / bars.length) * 0.72;
      const gap = (pw / bars.length) * 0.28;
      bars.forEach((b, i) => {
        const x = PAD.l + i * (barW + gap) + gap / 2;
        const barH = 0; // start at 0, animate in
        const y = PAD.t + ph;

        const g = svgEl('g', { class: 'commit-bar', opacity: '0.95' }, svg);
        g.dataset.idx = i;

        const rect = svgEl('rect', {
          x, y, width: barW, height: 0, rx: '3',
          fill: `url(#bg-${b.obj})`
        }, g);
        rect.dataset.targetH = (b.commits / maxVal) * ph;
        rect.dataset.targetY = PAD.t + ph - (b.commits / maxVal) * ph;

        /* Day labels (every 5th) */
        if (i % 5 === 0 || i === 29) {
          svgEl('text', {
            x: x + barW / 2, y: H - 8, fill: C.text3, 'font-size': '9',
            'font-family': 'var(--au-font-mono)', 'text-anchor': 'middle'
          }, svg).textContent = 'D' + (i + 1);
        }

        g.addEventListener('mouseenter', e => showTip(e, `<span style="color:${C[b.obj]}">Day ${i + 1}</span>: ${b.commits} commits`));
        g.addEventListener('mousemove', e => showTip(e, `<span style="color:${C[b.obj]}">Day ${i + 1}</span>: ${b.commits} commits`));
        g.addEventListener('mouseleave', hideTip);
      });

      /* Legend */
      const lg = svgEl('g', { transform: `translate(${W - PAD.r - 270}, 14)` }, svg);
      [['Analytics', 'crimson'], ['Streaming', 'copper'], ['Infrastructure', 'steel']].forEach(([label, col], i) => {
        svgEl('rect', { x: i * 88, y: -8, width: 10, height: 10, rx: '2', fill: C[col] }, lg);
        svgEl('text', { x: i * 88 + 14, y: 0, fill: C.text3, 'font-size': '9', 'font-family': 'var(--au-font-mono)' }, lg).textContent = label;
      });

      /* Animate on scroll */
      onVisible(container, () => {
        container.querySelectorAll('.commit-bar rect').forEach((rect, i) => {
          setTimeout(() => {
            rect.setAttribute('height', rect.dataset.targetH);
            rect.setAttribute('y', rect.dataset.targetY);
          }, i * 25);
        });
      });
    })();


    /* ═══════════════════════════════════════════════════
       2. AREA CHART — Test Coverage Over Time
       ═══════════════════════════════════════════════════ */
    (function areaChart() {
      const container = document.getElementById('areaChart');
      if (!container) return;

      const W = 900, H = 280, PAD = { t: 20, r: 30, b: 40, l: 50 };
      const pw = W - PAD.l - PAD.r, ph = H - PAD.t - PAD.b;
      const svg = makeSVG(W, H, container);
      const defs = svgEl('defs', {}, svg);

      /* Gradient fill */
      const grad = svgEl('linearGradient', { id: 'areaGrad', x1: '0', y1: '0', x2: '0', y2: '1' }, defs);
      svgEl('stop', { offset: '0%', 'stop-color': C.crimson, 'stop-opacity': '0.5' }, grad);
      svgEl('stop', { offset: '60%', 'stop-color': C.crimson, 'stop-opacity': '0.14' }, grad);
      svgEl('stop', { offset: '100%', 'stop-color': C.crimson, 'stop-opacity': '0' }, grad);

      /* Glow filter */
      const filter = svgEl('filter', { id: 'lineGlow' }, defs);
      svgEl('feGaussianBlur', { stdDeviation: '3', result: 'coloredBlur' }, filter);
      const merge = svgEl('feMerge', {}, filter);
      svgEl('feMergeNode', { in: 'coloredBlur' }, merge);
      svgEl('feMergeNode', { in: 'SourceGraphic' }, merge);

      const months = ['Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar'];
      const data = [62.1, 65.8, 71.2, 74.5, 78.3, 80.1, 82.4, 86.0, 88.7, 91.3, 94.2, 96.8];
      const minV = 50, maxV = 100;

      /* Grid lines */
      for (let v = 50; v <= 100; v += 10) {
        const y = PAD.t + ph - ((v - minV) / (maxV - minV)) * ph;
        svgEl('line', { x1: PAD.l, y1: y, x2: W - PAD.r, y2: y, stroke: C.gridLine, 'stroke-width': '1' }, svg);
        svgEl('text', {
          x: PAD.l - 10, y: y + 3, fill: C.text3, 'font-size': '9',
          'font-family': 'var(--au-font-mono)', 'text-anchor': 'end'
        }, svg).textContent = v + '%';
      }

      /* Compute points */
      const points = data.map((v, i) => ({
        x: PAD.l + (i / (data.length - 1)) * pw,
        y: PAD.t + ph - ((v - minV) / (maxV - minV)) * ph,
        val: v
      }));

      /* Smooth curve helper — Catmull-Rom to cubic bezier */
      function smoothPath(pts) {
        if (pts.length < 2) return '';
        let d = `M ${pts[0].x} ${pts[0].y}`;
        for (let i = 0; i < pts.length - 1; i++) {
          const p0 = pts[Math.max(0, i - 1)];
          const p1 = pts[i];
          const p2 = pts[i + 1];
          const p3 = pts[Math.min(pts.length - 1, i + 2)];
          const cp1x = p1.x + (p2.x - p0.x) / 6;
          const cp1y = p1.y + (p2.y - p0.y) / 6;
          const cp2x = p2.x - (p3.x - p1.x) / 6;
          const cp2y = p2.y - (p3.y - p1.y) / 6;
          d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
        }
        return d;
      }

      const linePath = smoothPath(points);
      const areaPath = linePath + ` L ${points[points.length-1].x} ${PAD.t + ph} L ${points[0].x} ${PAD.t + ph} Z`;

      /* Filled area */
      const areaEl = svgEl('path', { d: areaPath, fill: 'url(#areaGrad)' }, svg);

      /* Line */
      const lineEl = svgEl('path', {
        d: linePath, fill: 'none', stroke: C.crimson, 'stroke-width': '2.5',
        'stroke-linecap': 'round', 'stroke-linejoin': 'round', filter: 'url(#lineGlow)'
      }, svg);
      const totalLen = 1400; // approximate path length
      lineEl.setAttribute('stroke-dasharray', totalLen);
      lineEl.setAttribute('stroke-dashoffset', totalLen);

      /* Data dots */
      points.forEach((p, i) => {
        const dot = svgEl('circle', {
          cx: p.x, cy: p.y, r: '3.5', fill: C.crimson, stroke: 'var(--au-bg-base)', 'stroke-width': '2',
          class: 'area-dot', opacity: '0'
        }, svg);
        dot.addEventListener('mouseenter', e => showTip(e, `${months[i]}: <strong>${data[i]}%</strong>`));
        dot.addEventListener('mousemove', e => showTip(e, `${months[i]}: <strong>${data[i]}%</strong>`));
        dot.addEventListener('mouseleave', hideTip);
      });

      /* Month labels */
      points.forEach((p, i) => {
        svgEl('text', {
          x: p.x, y: H - 10, fill: C.text3, 'font-size': '9',
          'font-family': 'var(--au-font-mono)', 'text-anchor': 'middle'
        }, svg).textContent = months[i];
      });

      /* Animate */
      onVisible(container, () => {
        lineEl.style.transition = 'stroke-dashoffset 1.8s cubic-bezier(0.16,1,0.3,1)';
        lineEl.setAttribute('stroke-dashoffset', '0');
        svg.querySelectorAll('.area-dot').forEach((dot, i) => {
          setTimeout(() => dot.setAttribute('opacity', '1'), 400 + i * 80);
        });
      });
    })();


    /* ═══════════════════════════════════════════════════
       3. DONUT CHART — Repos by Objective
       ═══════════════════════════════════════════════════ */
    (function donutChart() {
      const container = document.getElementById('donutChart');
      if (!container) return;

      const layout = document.createElement('div');
      layout.className = 'donut-layout';
      container.appendChild(layout);

      const svg = makeSVG(200, 200, layout);
      svg.style.width = '180px'; svg.style.height = '180px'; svg.style.flexShrink = '0';

      const cx = 100, cy = 100, r = 72, circ = 2 * Math.PI * r;
      const segments = [
        { label: 'Obj 1 — Analytics', count: 5, color: C.crimson },
        { label: 'Obj 2 — Streaming', count: 3, color: C.copper },
        { label: 'Obj 3 — Infrastructure', count: 6, color: C.steel },
      ];
      const total = segments.reduce((s, seg) => s + seg.count, 0);

      let offset = 0;
      segments.forEach(seg => {
        const pct = seg.count / total;
        const dash = circ * pct;
        const circle = svgEl('circle', {
          cx, cy, r, fill: 'none', stroke: seg.color, 'stroke-width': '22',
          'stroke-dasharray': `${dash} ${circ - dash}`,
          'stroke-dashoffset': -offset,
          'stroke-linecap': 'butt',
          class: 'donut-segment', opacity: '1',
          transform: `rotate(-90 ${cx} ${cy})`
        }, svg);
        /* For animation: start fully hidden */
        circle.dataset.targetDash = dash;
        circle.dataset.targetOffset = -offset;
        circle.setAttribute('stroke-dasharray', `0 ${circ}`);
        circle.setAttribute('stroke-dashoffset', '0');

        circle.addEventListener('mouseenter', e => showTip(e, `${seg.label}: <strong>${seg.count}</strong> repos (${Math.round(pct*100)}%)`));
        circle.addEventListener('mousemove', e => showTip(e, `${seg.label}: <strong>${seg.count}</strong> repos (${Math.round(pct*100)}%)`));
        circle.addEventListener('mouseleave', hideTip);

        offset += dash;
      });

      /* Center text */
      svgEl('text', { x: cx, y: cy - 6, 'text-anchor': 'middle', fill: 'var(--au-text-primary)', 'font-family': 'var(--au-font-mono)', 'font-size': '28', 'font-weight': '800' }, svg).textContent = total;
      svgEl('text', { x: cx, y: cy + 14, 'text-anchor': 'middle', fill: C.text3, 'font-family': 'var(--au-font-sans, sans-serif)', 'font-size': '11' }, svg).textContent = 'repos';

      /* Legend */
      const legend = document.createElement('div');
      legend.className = 'donut-legend';
      segments.forEach(seg => {
        legend.innerHTML += `<div class="donut-legend-item"><div class="donut-legend-dot" style="background:${seg.color};"></div><span>${seg.label} <span style="color:${C.text3};font-family:var(--au-font-mono);">(${seg.count})</span></span></div>`;
      });
      layout.appendChild(legend);

      /* Animate */
      onVisible(container, () => {
        svg.querySelectorAll('.donut-segment').forEach((seg, i) => {
          setTimeout(() => {
            seg.style.transition = 'stroke-dasharray 0.8s cubic-bezier(0.16,1,0.3,1), stroke-dashoffset 0.8s cubic-bezier(0.16,1,0.3,1)';
            seg.setAttribute('stroke-dasharray', `${seg.dataset.targetDash} ${circ - parseFloat(seg.dataset.targetDash)}`);
            seg.setAttribute('stroke-dashoffset', seg.dataset.targetOffset);
          }, i * 150);
        });
      });
    })();


    /* ═══════════════════════════════════════════════════
       4. MULTI-LINE CHART — Agent Task Trends
       ═══════════════════════════════════════════════════ */
    (function trendChart() {
      const container = document.getElementById('trendChart');
      if (!container) return;

      const W = 440, H = 280, PAD = { t: 15, r: 15, b: 30, l: 35 };
      const pw = W - PAD.l - PAD.r, ph = H - PAD.t - PAD.b;
      const svg = makeSVG(W, H, container);

      const agents = [
        { name: 'Kai',      color: AGENT.Kai, base: 18 },
        { name: 'Atlas',    color: AGENT.Atlas, base: 14 },
        { name: 'Sentinel', color: AGENT.Sentinel, base: 10 },
        { name: 'Pulse',    color: AGENT.Pulse, base: 22 },
        { name: 'Prism',    color: AGENT.Prism, base: 12 },
        { name: 'Wave',     color: AGENT.Wave, base: 8  },
        { name: 'Scout',    color: AGENT.Scout, base: 16 },
      ];

      /* Generate 30 data points per agent */
      agents.forEach(a => {
        a.data = [];
        let v = a.base;
        for (let i = 0; i < 30; i++) {
          v = Math.max(1, v + (rand() - 0.45) * 6);
          a.data.push(Math.round(v * 10) / 10);
        }
      });

      const allVals = agents.flatMap(a => a.data);
      const minV = Math.floor(Math.min(...allVals) - 2);
      const maxV = Math.ceil(Math.max(...allVals) + 2);

      /* Grid lines */
      for (let i = 0; i <= 4; i++) {
        const y = PAD.t + (ph / 4) * i;
        svgEl('line', { x1: PAD.l, y1: y, x2: W - PAD.r, y2: y, stroke: C.gridLine, 'stroke-width': '1' }, svg);
        const val = Math.round(maxV - (i / 4) * (maxV - minV));
        svgEl('text', { x: PAD.l - 6, y: y + 3, fill: C.text3, 'font-size': '8', 'font-family': 'var(--au-font-mono)', 'text-anchor': 'end' }, svg).textContent = val;
      }

      /* Lines */
      agents.forEach(a => {
        const pts = a.data.map((v, i) => {
          const x = PAD.l + (i / (a.data.length - 1)) * pw;
          const y = PAD.t + ph - ((v - minV) / (maxV - minV)) * ph;
          return `${x},${y}`;
        }).join(' ');
        const line = svgEl('polyline', {
          points: pts, fill: 'none', stroke: a.color, 'stroke-width': '2',
          'stroke-linecap': 'round', 'stroke-linejoin': 'round',
          class: 'trend-line', opacity: '0.9',
          'data-agent': a.name
        }, svg);

        /* Draw-in animation setup */
        const pathLen = 1200;
        line.setAttribute('stroke-dasharray', pathLen);
        line.setAttribute('stroke-dashoffset', pathLen);
      });

      /* Hover: highlight one line */
      const lines = svg.querySelectorAll('.trend-line');
      function highlightAgent(name) {
        lines.forEach(l => {
          if (name && l.dataset.agent !== name) l.classList.add('dimmed');
          else l.classList.remove('dimmed');
          if (name && l.dataset.agent === name) l.classList.add('active');
          else l.classList.remove('active');
        });
        container.querySelectorAll('.trend-legend-item').forEach(li => {
          if (name && li.dataset.agent !== name) li.classList.add('dimmed');
          else li.classList.remove('dimmed');
        });
      }
      svg.addEventListener('mouseleave', () => highlightAgent(null));

      /* X axis labels */
      [0, 9, 19, 29].forEach(i => {
        const x = PAD.l + (i / 29) * pw;
        svgEl('text', { x, y: H - 8, fill: C.text3, 'font-size': '8', 'font-family': 'var(--au-font-mono)', 'text-anchor': 'middle' }, svg).textContent = 'D' + (i + 1);
      });

      /* Legend */
      const legendDiv = document.createElement('div');
      legendDiv.className = 'trend-legend';
      agents.forEach(a => {
        const item = document.createElement('div');
        item.className = 'trend-legend-item';
        item.dataset.agent = a.name;
        item.innerHTML = `<div class="trend-legend-dot" style="background:${a.color};"></div>${a.name}`;
        item.addEventListener('mouseenter', () => highlightAgent(a.name));
        item.addEventListener('mouseleave', () => highlightAgent(null));
        legendDiv.appendChild(item);
      });
      container.appendChild(legendDiv);

      /* Animate */
      onVisible(container, () => {
        lines.forEach((line, i) => {
          setTimeout(() => {
            line.style.transition = 'stroke-dashoffset 1.2s cubic-bezier(0.16,1,0.3,1), opacity 0.2s, stroke-width 0.2s';
            line.setAttribute('stroke-dashoffset', '0');
          }, i * 100);
        });
      });
    })();


    /* ═══════════════════════════════════════════════════
       5. GANTT / TIMELINE CHART
       ═══════════════════════════════════════════════════ */
    (function ganttChart() {
      const container = document.getElementById('ganttChart');
      if (!container) return;

      const projects = [
        { name: 'gtm-ai-toolkit',      start: 0,  end: 30, obj: 'crimson' },
        { name: 'analytics-automation', start: 2,  end: 22, obj: 'crimson' },
        { name: 'client-analytics',       start: 5,  end: 28, obj: 'crimson' },
        { name: 'analytics-service',    start: 18, end: 30, obj: 'crimson' },
        { name: 'website-mapper',       start: 8,  end: 14, obj: 'crimson' },
        { name: 'streaming-mvp',        start: 0,  end: 30, obj: 'copper' },
        { name: 'ai-audio-mastering',   start: 10, end: 20, obj: 'copper' },
        { name: 'brand-forge',          start: 12, end: 18, obj: 'copper' },
        { name: 'top-management',       start: 0,  end: 30, obj: 'steel' },
        { name: 'agents',               start: 0,  end: 30, obj: 'steel' },
        { name: 'dev-sandbox-breeder',  start: 3,  end: 25, obj: 'steel' },
        { name: 'skill-university',     start: 6,  end: 22, obj: 'steel' },
        { name: 'dev-diary',            start: 0,  end: 10, obj: 'steel' },
        { name: 'case-studies',         start: 14, end: 30, obj: 'steel' },
      ];

      const rows = projects.length;
      const W = 900, rowH = 26, PAD = { t: 25, r: 20, b: 20, l: 160 };
      const H = PAD.t + rows * rowH + PAD.b;
      const pw = W - PAD.l - PAD.r;
      const svg = makeSVG(W, H, container);
      const defs = svgEl('defs', {}, svg);

      /* Bar gradients */
      ['crimson', 'copper', 'steel'].forEach(name => {
        const grad = svgEl('linearGradient', { id: 'gantt-' + name, x1: '0', y1: '0', x2: '1', y2: '0' }, defs);
        svgEl('stop', { offset: '0%', 'stop-color': C[name], 'stop-opacity': '1' }, grad);
        svgEl('stop', { offset: '100%', 'stop-color': C[name], 'stop-opacity': '0.72' }, grad);
      });

      /* Grid: vertical lines for every 5 days */
      for (let d = 0; d <= 30; d += 5) {
        const x = PAD.l + (d / 30) * pw;
        svgEl('line', { x1: x, y1: PAD.t - 5, x2: x, y2: H - PAD.b, stroke: C.gridLine, 'stroke-width': '1' }, svg);
        svgEl('text', {
          x, y: PAD.t - 10, fill: C.text3, 'font-size': '8', 'font-family': 'var(--au-font-mono)', 'text-anchor': 'middle'
        }, svg).textContent = d === 0 ? 'Now-30d' : d === 30 ? 'Today' : 'D' + d;
      }

      /* Rows */
      projects.forEach((p, i) => {
        const y = PAD.t + i * rowH;

        /* Row stripe */
        if (i % 2 === 0) {
          svgEl('rect', { x: PAD.l, y, width: pw, height: rowH, fill: 'rgba(255,255,255,0.015)' }, svg);
        }

        /* Label */
        svgEl('text', {
          x: PAD.l - 8, y: y + rowH / 2 + 3, fill: C.text2, 'font-size': '9',
          'font-family': 'var(--au-font-mono)', 'text-anchor': 'end'
        }, svg).textContent = p.name;

        /* Bar */
        const barX = PAD.l + (p.start / 30) * pw;
        const barW = ((p.end - p.start) / 30) * pw;
        const bar = svgEl('rect', {
          x: barX, y: y + 5, width: 0, height: rowH - 10, rx: '4',
          fill: `url(#gantt-${p.obj})`, class: 'gantt-bar', opacity: '0.95'
        }, svg);
        bar.dataset.targetW = barW;

        bar.addEventListener('mouseenter', e => showTip(e, `<span style="color:${C[p.obj]}">${p.name}</span>: Day ${p.start} → ${p.end} (${p.end - p.start}d)`));
        bar.addEventListener('mousemove', e => showTip(e, `<span style="color:${C[p.obj]}">${p.name}</span>: Day ${p.start} → ${p.end} (${p.end - p.start}d)`));
        bar.addEventListener('mouseleave', hideTip);
      });

      /* Animate */
      onVisible(container, () => {
        svg.querySelectorAll('.gantt-bar').forEach((bar, i) => {
          setTimeout(() => {
            bar.style.transition = 'width 0.6s cubic-bezier(0.16,1,0.3,1)';
            bar.setAttribute('width', bar.dataset.targetW);
          }, i * 50);
        });
      });
    })();


    /* ═══════════════════════════════════════════════════
       6. RADAR / SPIDER CHART — Agent Capabilities
       ═══════════════════════════════════════════════════ */
    (function radarChart() {
      const container = document.getElementById('radarChart');
      if (!container) return;

      const W = 420, H = 360;
      const cx = W / 2, cy = H / 2 - 10, R = 130;
      const svg = makeSVG(W, H, container);
      const defs = svgEl('defs', {}, svg);

      /* Gradient fill for the data polygon */
      const grad = svgEl('linearGradient', { id: 'radarFill', x1: '0', y1: '0', x2: '0', y2: '1' }, defs);
      svgEl('stop', { offset: '0%', 'stop-color': C.crimson, 'stop-opacity': '0.55' }, grad);
      svgEl('stop', { offset: '100%', 'stop-color': C.steel, 'stop-opacity': '0.3' }, grad);

      /* Glow */
      const glow = svgEl('filter', { id: 'radarGlow' }, defs);
      svgEl('feGaussianBlur', { stdDeviation: '4', result: 'blur' }, glow);
      const m = svgEl('feMerge', {}, glow);
      svgEl('feMergeNode', { in: 'blur' }, m);
      svgEl('feMergeNode', { in: 'SourceGraphic' }, m);

      const dims = ['Architecture', 'Security', 'Testing', 'Operations', 'Analytics'];
      const values = [0.88, 0.76, 0.92, 0.81, 0.95]; // 0-1 scale
      const n = dims.length;

      function polarXY(angle, radius) {
        const a = angle - Math.PI / 2; // start from top
        return { x: cx + Math.cos(a) * radius, y: cy + Math.sin(a) * radius };
      }

      /* Concentric rings */
      for (let ring = 1; ring <= 5; ring++) {
        const r = (ring / 5) * R;
        const pts = [];
        for (let i = 0; i < n; i++) {
          const p = polarXY((2 * Math.PI / n) * i, r);
          pts.push(`${p.x},${p.y}`);
        }
        svgEl('polygon', {
          points: pts.join(' '), fill: 'none', stroke: C.gridLine, 'stroke-width': '1'
        }, svg);
      }

      /* Axis lines + labels */
      dims.forEach((dim, i) => {
        const angle = (2 * Math.PI / n) * i;
        const p = polarXY(angle, R);
        svgEl('line', { x1: cx, y1: cy, x2: p.x, y2: p.y, stroke: C.gridLine, 'stroke-width': '1' }, svg);

        const lp = polarXY(angle, R + 18);
        svgEl('text', {
          x: lp.x, y: lp.y + 4, fill: C.text2, 'font-size': '10',
          'font-family': 'var(--au-font-mono)', 'text-anchor': 'middle'
        }, svg).textContent = dim;
      });

      /* Data polygon */
      const dataPts = values.map((v, i) => {
        const p = polarXY((2 * Math.PI / n) * i, v * R);
        return p;
      });
      const polyPoints = dataPts.map(p => `${p.x},${p.y}`).join(' ');

      const dataArea = svgEl('polygon', {
        points: polyPoints, fill: 'url(#radarFill)',
        stroke: C.crimson, 'stroke-width': '2', 'stroke-linejoin': 'round',
        filter: 'url(#radarGlow)', class: 'radar-area', opacity: '0'
      }, svg);

      /* Data dots */
      dataPts.forEach((p, i) => {
        const dot = svgEl('circle', {
          cx: p.x, cy: p.y, r: '4', fill: C.crimson,
          stroke: 'var(--au-bg-base)', 'stroke-width': '2',
          class: 'radar-dot', opacity: '0'
        }, svg);
        dot.addEventListener('mouseenter', e => showTip(e, `${dims[i]}: <strong>${Math.round(values[i]*100)}%</strong>`));
        dot.addEventListener('mousemove', e => showTip(e, `${dims[i]}: <strong>${Math.round(values[i]*100)}%</strong>`));
        dot.addEventListener('mouseleave', hideTip);
      });

      /* Animate */
      onVisible(container, () => {
        setTimeout(() => {
          dataArea.style.transition = 'opacity 0.8s ease';
          dataArea.setAttribute('opacity', '1');
        }, 100);
        svg.querySelectorAll('.radar-dot').forEach((dot, i) => {
          setTimeout(() => {
            dot.style.transition = 'opacity 0.3s';
            dot.setAttribute('opacity', '1');
          }, 300 + i * 100);
        });
      });
    })();


    /* ═══════════════════════════════════════════════════
       7. STACKED BAR CHART — Lines of Code by Language
       ═══════════════════════════════════════════════════ */
    (function stackedBarChart() {
      const container = document.getElementById('stackedBarChart');
      if (!container) return;

      const langs = [
        { name: 'JavaScript', value: 18400, color: C.crimson },
        { name: 'Python',     value: 12300, color: C.steel },
        { name: 'CSS',        value: 8200,  color: C.rose },
        { name: 'HTML',       value: 6800,  color: C.copper },
        { name: 'TypeScript', value: 5100,  color: C.violet },
        { name: 'Shell',      value: 2600,  color: C.success },
      ];

      /* Right padding leaves room for the value label after the longest bar. */
      const W = 420, rowH = 36, PAD = { t: 10, r: 44, b: 10, l: 100 };
      const H = PAD.t + langs.length * rowH + PAD.b;
      const pw = W - PAD.l - PAD.r;
      const svg = makeSVG(W, H, container);
      const maxVal = Math.max(...langs.map(l => l.value));

      langs.forEach((lang, i) => {
        const y = PAD.t + i * rowH;

        /* Label */
        svgEl('text', {
          x: PAD.l - 8, y: y + rowH / 2 + 4, fill: C.text2, 'font-size': '10',
          'font-family': 'var(--au-font-mono)', 'text-anchor': 'end'
        }, svg).textContent = lang.name;

        /* Track bg */
        svgEl('rect', {
          x: PAD.l, y: y + 8, width: pw, height: rowH - 16, rx: '4',
          fill: 'rgba(255,255,255,0.03)'
        }, svg);

        /* Bar */
        const barW = (lang.value / maxVal) * pw;
        const bar = svgEl('rect', {
          x: PAD.l, y: y + 8, width: 0, height: rowH - 16, rx: '4',
          fill: lang.color, class: 'stack-segment', opacity: '1'
        }, svg);
        bar.dataset.targetW = barW;

        /* Value text */
        const valText = svgEl('text', {
          x: PAD.l + barW + 8, y: y + rowH / 2 + 4, fill: C.text3, 'font-size': '9',
          'font-family': 'var(--au-font-mono)', opacity: '0'
        }, svg);
        valText.textContent = (lang.value / 1000).toFixed(1) + 'k';

        bar.addEventListener('mouseenter', e => showTip(e, `${lang.name}: <strong>${lang.value.toLocaleString()}</strong> lines`));
        bar.addEventListener('mousemove', e => showTip(e, `${lang.name}: <strong>${lang.value.toLocaleString()}</strong> lines`));
        bar.addEventListener('mouseleave', hideTip);

        bar._valText = valText;
      });

      /* Animate */
      onVisible(container, () => {
        svg.querySelectorAll('.stack-segment').forEach((bar, i) => {
          setTimeout(() => {
            bar.style.transition = 'width 0.7s cubic-bezier(0.16,1,0.3,1)';
            bar.setAttribute('width', bar.dataset.targetW);
            setTimeout(() => {
              bar._valText.style.transition = 'opacity 0.3s';
              bar._valText.setAttribute('opacity', '1');
            }, 400);
          }, i * 80);
        });
      });
    })();


    /* ═══════════════════════════════════════════════════
       8. HEATMAP — Commit Frequency (7×52)
       ═══════════════════════════════════════════════════ */
    (function heatmapChart() {
      const container = document.getElementById('heatmapChart');
      if (!container) return;

      const cols = 52, rows = 7;
      const cellSize = 13, gap = 3;
      const PAD = { t: 20, r: 10, b: 30, l: 35 };
      const W = PAD.l + cols * (cellSize + gap) + PAD.r;
      const H = PAD.t + rows * (cellSize + gap) + PAD.b;
      const svg = makeSVG(W, H, container);

      const dayLabels = ['Mon', '', 'Wed', '', 'Fri', '', 'Sun'];
      dayLabels.forEach((label, i) => {
        if (!label) return;
        svgEl('text', {
          x: PAD.l - 6, y: PAD.t + i * (cellSize + gap) + cellSize / 2 + 3,
          fill: C.text3, 'font-size': '8', 'font-family': 'var(--au-font-mono)', 'text-anchor': 'end'
        }, svg).textContent = label;
      });

      /* Month labels (approximate) */
      const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      months.forEach((m, i) => {
        const col = Math.round((i / 12) * cols);
        svgEl('text', {
          x: PAD.l + col * (cellSize + gap), y: H - 8,
          fill: C.text3, 'font-size': '8', 'font-family': 'var(--au-font-mono)', 'text-anchor': 'start'
        }, svg).textContent = m;
      });

      /* Generate data with patterns */
      seed = 123;
      const data = [];
      for (let week = 0; week < cols; week++) {
        for (let day = 0; day < rows; day++) {
          const isWeekday = day < 5;
          const baseProb = isWeekday ? 0.65 : 0.25;
          const intense = (week > 10 && week < 18) || (week > 30 && week < 40); // intense periods
          const prob = intense ? baseProb + 0.2 : baseProb;
          const active = rand() < prob;
          let level = 0;
          if (active) {
            const r = rand();
            if (r < 0.35) level = 1;
            else if (r < 0.65) level = 2;
            else if (r < 0.85) level = 3;
            else level = 4;
          }
          data.push({ week, day, level });
        }
      }

      const colorScale = [
        'rgba(255,255,255,0.04)',    // 0: no activity
        'rgba(232,82,78,0.32)',      // 1: low
        'rgba(232,82,78,0.56)',      // 2: medium
        'rgba(232,82,78,0.8)',       // 3: high
        'rgba(232,82,78,1)',         // 4: very high
      ];
      const levelLabels = ['No commits', '1-3 commits', '4-8 commits', '9-15 commits', '16+ commits'];

      data.forEach(d => {
        const x = PAD.l + d.week * (cellSize + gap);
        const y = PAD.t + d.day * (cellSize + gap);
        const cell = svgEl('rect', {
          x, y, width: cellSize, height: cellSize, rx: '2',
          fill: colorScale[d.level], class: 'hm-cell', opacity: '0'
        }, svg);
        cell.dataset.week = d.week;
        cell.dataset.day = d.day;
        cell.dataset.level = d.level;

        cell.addEventListener('mouseenter', e => showTip(e, `Week ${d.week + 1}, ${dayLabels[d.day] || 'Day ' + (d.day+1)}: ${levelLabels[d.level]}`));
        cell.addEventListener('mousemove', e => showTip(e, `Week ${d.week + 1}, ${dayLabels[d.day] || 'Day ' + (d.day+1)}: ${levelLabels[d.level]}`));
        cell.addEventListener('mouseleave', hideTip);
      });

      /* Legend */
      const lx = W - PAD.r - 180, ly = H - 10;
      svgEl('text', { x: lx - 4, y: ly + 3, fill: C.text3, 'font-size': '8', 'font-family': 'var(--au-font-mono)', 'text-anchor': 'end' }, svg).textContent = 'Less';
      colorScale.forEach((color, i) => {
        svgEl('rect', { x: lx + i * 18, y: ly - 5, width: 13, height: 13, rx: '2', fill: color }, svg);
      });
      svgEl('text', { x: lx + 5 * 18 + 4, y: ly + 3, fill: C.text3, 'font-size': '8', 'font-family': 'var(--au-font-mono)' }, svg).textContent = 'More';

      /* Animate: fade in cells wave-style */
      onVisible(container, () => {
        svg.querySelectorAll('.hm-cell').forEach(cell => {
          const delay = parseInt(cell.dataset.week) * 12 + parseInt(cell.dataset.day) * 3;
          setTimeout(() => {
            cell.style.transition = 'opacity 0.3s';
            cell.setAttribute('opacity', '1');
          }, delay);
        });
      });
    })();


    /* ═══════════════════════════════════════════════════
       9. SORTED HEATMAP — Agent Activity by Hour
       ═══════════════════════════════════════════════════ */
    (function sortedHeatmapChart() {
      const container = document.getElementById('sortedHeatmapChart');
      if (!container) return;

      const agents = [
        { name: 'Kai',      base: 28 },
        { name: 'Pulse',    base: 24 },
        { name: 'Scout',    base: 20 },
        { name: 'Atlas',    base: 18 },
        { name: 'Sentinel', base: 15 },
        { name: 'Prism',    base: 12 },
        { name: 'Wave',     base: 9  },
      ];

      const hours = 24, rowCount = agents.length;
      const cellW = 30, cellH = 28, gap = 2;
      const PAD = { t: 30, r: 20, b: 30, l: 80 };
      const W = PAD.l + hours * (cellW + gap) + PAD.r;
      const H = PAD.t + rowCount * (cellH + gap) + PAD.b;
      const svg = makeSVG(W, H, container);

      /* Generate data: each agent has 24 hourly values */
      seed = 200;
      agents.forEach(a => {
        a.hours = [];
        let total = 0;
        for (let h = 0; h < 24; h++) {
          /* More activity during working hours */
          const workHour = (h >= 8 && h <= 18) ? 1.5 : 0.4;
          const val = Math.max(0, Math.round(a.base * workHour * (0.3 + rand() * 0.9)));
          a.hours.push(val);
          total += val;
        }
        a.total = total;
      });

      /* Sort by total activity descending */
      agents.sort((a, b) => b.total - a.total);

      const allVals = agents.flatMap(a => a.hours);
      const maxVal = Math.max(...allVals);

      /* Hour labels along top */
      for (let h = 0; h < 24; h++) {
        if (h % 3 === 0) {
          svgEl('text', {
            x: PAD.l + h * (cellW + gap) + cellW / 2, y: PAD.t - 8,
            fill: C.text3, 'font-size': '8', 'font-family': 'var(--au-font-mono)', 'text-anchor': 'middle'
          }, svg).textContent = h + ':00';
        }
      }

      /* Rows */
      agents.forEach((a, row) => {
        const y = PAD.t + row * (cellH + gap);

        /* Agent name */
        svgEl('text', {
          x: PAD.l - 8, y: y + cellH / 2 + 3,
          fill: C.text2, 'font-size': '10', 'font-family': 'var(--au-font-mono)', 'text-anchor': 'end'
        }, svg).textContent = a.name;

        /* Cells */
        a.hours.forEach((val, h) => {
          const x = PAD.l + h * (cellW + gap);
          const intensity = maxVal > 0 ? val / maxVal : 0;
          const alpha = 0.08 + intensity * 0.92;
          const cell = svgEl('rect', {
            x, y, width: cellW, height: cellH, rx: '3',
            fill: `rgba(232,82,78,${alpha.toFixed(2)})`,
            class: 'shm-cell', opacity: '0'
          }, svg);
          cell.dataset.row = row;
          cell.dataset.col = h;

          cell.addEventListener('mouseenter', e => showTip(e, `<span style="color:${C.crimson}">${a.name}</span> @ ${h}:00 — <strong>${val}</strong> actions`));
          cell.addEventListener('mousemove', e => showTip(e, `<span style="color:${C.crimson}">${a.name}</span> @ ${h}:00 — <strong>${val}</strong> actions`));
          cell.addEventListener('mouseleave', hideTip);
        });
      });

      /* Animate */
      onVisible(container, () => {
        svg.querySelectorAll('.shm-cell').forEach(cell => {
          const delay = parseInt(cell.dataset.col) * 15 + parseInt(cell.dataset.row) * 30;
          setTimeout(() => {
            cell.style.transition = 'opacity 0.3s';
            cell.setAttribute('opacity', '1');
          }, delay);
        });
      });
    })();


    /* ═══════════════════════════════════════════════════
       10. CONTINUOUS HEATMAP — Complexity vs Coverage
       ═══════════════════════════════════════════════════ */
    (function continuousHeatmapChart() {
      const container = document.getElementById('continuousHeatmapChart');
      if (!container) return;

      const W = 900, H = 340, PAD = { t: 20, r: 30, b: 40, l: 55 };
      const pw = W - PAD.l - PAD.r, ph = H - PAD.t - PAD.b;
      const svg = makeSVG(W, H, container);

      const gridCols = 22, gridRows = 16;
      const cellW = pw / gridCols, cellH = ph / gridRows;

      /* X axis = Lines of code (0 to 25000), Y axis = Test Coverage (0% to 100%) */
      const xMax = 25000, yMax = 100;

      /* Generate ~300 scattered data points with clustering */
      seed = 350;
      const points = [];
      /* Cluster 1: small repos, high coverage */
      for (let i = 0; i < 80; i++) {
        points.push({ x: 1000 + rand() * 5000, y: 70 + rand() * 28 });
      }
      /* Cluster 2: medium repos, medium coverage */
      for (let i = 0; i < 100; i++) {
        points.push({ x: 6000 + rand() * 8000, y: 40 + rand() * 40 });
      }
      /* Cluster 3: large repos, lower coverage */
      for (let i = 0; i < 60; i++) {
        points.push({ x: 14000 + rand() * 10000, y: 20 + rand() * 50 });
      }
      /* Scatter noise */
      for (let i = 0; i < 40; i++) {
        points.push({ x: rand() * xMax, y: rand() * yMax });
      }

      /* Bin into grid */
      const bins = Array.from({ length: gridRows }, () => Array(gridCols).fill(0));
      points.forEach(p => {
        const col = Math.min(gridCols - 1, Math.floor((p.x / xMax) * gridCols));
        const row = Math.min(gridRows - 1, Math.floor(((yMax - p.y) / yMax) * gridRows));
        bins[row][col]++;
      });
      const maxBin = Math.max(...bins.flat());

      /* Grid lines */
      for (let i = 0; i <= 4; i++) {
        const y = PAD.t + (ph / 4) * i;
        svgEl('line', { x1: PAD.l, y1: y, x2: W - PAD.r, y2: y, stroke: C.gridLine, 'stroke-width': '1' }, svg);
        svgEl('text', {
          x: PAD.l - 8, y: y + 3, fill: C.text3, 'font-size': '9',
          'font-family': 'var(--au-font-mono)', 'text-anchor': 'end'
        }, svg).textContent = Math.round(yMax - (i / 4) * yMax) + '%';
      }
      for (let i = 0; i <= 5; i++) {
        const x = PAD.l + (pw / 5) * i;
        svgEl('line', { x1: x, y1: PAD.t, x2: x, y2: H - PAD.b, stroke: C.gridLine, 'stroke-width': '1' }, svg);
        svgEl('text', {
          x, y: H - 10, fill: C.text3, 'font-size': '9',
          'font-family': 'var(--au-font-mono)', 'text-anchor': 'middle'
        }, svg).textContent = Math.round((i / 5) * xMax / 1000) + 'k';
      }

      /* Axis labels */
      svgEl('text', {
        x: PAD.l + pw / 2, y: H - 2, fill: C.text2, 'font-size': '10',
        'font-family': 'var(--au-font-mono)', 'text-anchor': 'middle'
      }, svg).textContent = 'Lines of Code';

      /* Draw cells */
      for (let row = 0; row < gridRows; row++) {
        for (let col = 0; col < gridCols; col++) {
          const count = bins[row][col];
          if (count === 0) continue;
          const intensity = count / maxBin;
          /* Blend from steel (low) to crimson (high) */
          const r = Math.round(126 + (232 - 126) * intensity);
          const g = Math.round(168 + (82 - 168) * intensity);
          const b = Math.round(186 + (78 - 186) * intensity);
          const alpha = 0.45 + intensity * 0.55;
          const x = PAD.l + col * cellW;
          const y = PAD.t + row * cellH;

          const cell = svgEl('rect', {
            x, y, width: cellW - 1, height: cellH - 1, rx: '2',
            fill: `rgba(${r},${g},${b},${alpha.toFixed(2)})`,
            class: 'chm-cell', opacity: '0'
          }, svg);
          cell.dataset.delay = col * 10 + row * 8;

          const covLow = Math.round(yMax - ((row + 1) / gridRows) * yMax);
          const covHigh = Math.round(yMax - (row / gridRows) * yMax);
          const locLow = Math.round((col / gridCols) * xMax);
          const locHigh = Math.round(((col + 1) / gridCols) * xMax);
          cell.addEventListener('mouseenter', e => showTip(e, `LoC ${locLow.toLocaleString()}–${locHigh.toLocaleString()}, Coverage ${covLow}–${covHigh}%: <strong>${count}</strong> repos`));
          cell.addEventListener('mousemove', e => showTip(e, `LoC ${locLow.toLocaleString()}–${locHigh.toLocaleString()}, Coverage ${covLow}–${covHigh}%: <strong>${count}</strong> repos`));
          cell.addEventListener('mouseleave', hideTip);
        }
      }

      /* Animate */
      onVisible(container, () => {
        svg.querySelectorAll('.chm-cell').forEach(cell => {
          setTimeout(() => {
            cell.style.transition = 'opacity 0.4s';
            cell.setAttribute('opacity', '1');
          }, parseInt(cell.dataset.delay));
        });
      });
    })();


    /* ═══════════════════════════════════════════════════
       11. HORIZON CHART — Weekly Commit Velocity
       ═══════════════════════════════════════════════════ */
    (function horizonChart() {
      const container = document.getElementById('horizonChart');
      if (!container) return;

      const agents = [
        { name: 'Kai',      color: AGENT.Kai },
        { name: 'Pulse',    color: AGENT.Pulse },
        { name: 'Scout',    color: AGENT.Scout },
        { name: 'Atlas',    color: AGENT.Atlas },
        { name: 'Sentinel', color: AGENT.Sentinel },
        { name: 'Prism',    color: AGENT.Prism },
        { name: 'Wave',     color: AGENT.Wave },
      ];

      const weeks = 52, bandH = 32, gap = 4;
      const PAD = { t: 10, r: 20, b: 25, l: 70 };
      const W = 900;
      const H = PAD.t + agents.length * (bandH + gap) + PAD.b;
      const pw = W - PAD.l - PAD.r;
      const svg = makeSVG(W, H, container);

      /* Generate weekly data per agent */
      seed = 500;
      const threshold = 15; /* values above this get banded */
      agents.forEach(a => {
        a.data = [];
        let v = 8 + rand() * 10;
        for (let w = 0; w < weeks; w++) {
          v = Math.max(0, v + (rand() - 0.45) * 8);
          a.data.push(Math.round(v * 10) / 10);
        }
      });

      const allMax = Math.max(...agents.flatMap(a => a.data));
      const bandThresholds = [threshold, threshold * 2, threshold * 3];

      /* Week labels along bottom */
      [0, 12, 25, 38, 51].forEach(w => {
        const x = PAD.l + (w / (weeks - 1)) * pw;
        svgEl('text', {
          x, y: H - 5, fill: C.text3, 'font-size': '8',
          'font-family': 'var(--au-font-mono)', 'text-anchor': 'middle'
        }, svg).textContent = 'W' + (w + 1);
      });

      /* Draw bands per agent */
      agents.forEach((a, ai) => {
        const y0 = PAD.t + ai * (bandH + gap);

        /* Agent label */
        svgEl('text', {
          x: PAD.l - 8, y: y0 + bandH / 2 + 3,
          fill: C.text2, 'font-size': '9', 'font-family': 'var(--au-font-mono)', 'text-anchor': 'end'
        }, svg).textContent = a.name;

        /* Background track */
        svgEl('rect', {
          x: PAD.l, y: y0, width: pw, height: bandH, rx: '2',
          fill: 'rgba(255,255,255,0.02)'
        }, svg);

        /* 3 stacked bands with increasing opacity */
        [0.35, 0.65, 1].forEach((opacity, bandIdx) => {
          const barW = pw / weeks;
          for (let w = 0; w < weeks; w++) {
            const val = a.data[w];
            const bandMin = bandIdx === 0 ? 0 : bandThresholds[bandIdx - 1];
            const bandMax = bandThresholds[bandIdx];
            const clipped = Math.max(0, Math.min(val, bandMax) - bandMin);
            const range = bandMax - bandMin;
            const h = range > 0 ? (clipped / range) * bandH : 0;
            if (h <= 0) continue;

            const x = PAD.l + (w / weeks) * pw;
            const rectY = y0 + bandH - h;
            const bar = svgEl('rect', {
              x, y: rectY, width: barW - 0.5, height: h,
              fill: a.color, opacity: '0',
              class: 'horizon-band'
            }, svg);
            bar.dataset.targetOpacity = opacity.toString();
            bar.dataset.delay = (w * 8 + ai * 40).toString();
          }
        });
      });

      /* Animate */
      onVisible(container, () => {
        svg.querySelectorAll('.horizon-band').forEach(bar => {
          setTimeout(() => {
            bar.style.transition = 'opacity 0.4s';
            bar.setAttribute('opacity', bar.dataset.targetOpacity);
          }, parseInt(bar.dataset.delay));
        });
      });
    })();


    /* ═══════════════════════════════════════════════════
       12. BARCODE CHART — Commit Timestamps, 90 Days
       ═══════════════════════════════════════════════════ */
    (function barcodeChart() {
      const container = document.getElementById('barcodeChart');
      if (!container) return;

      const W = 900, H = 160, PAD = { t: 20, r: 20, b: 30, l: 50 };
      const pw = W - PAD.l - PAD.r, ph = H - PAD.t - PAD.b;
      const svg = makeSVG(W, H, container);

      const days = 90;
      const objectives = [
        { name: 'Analytics', color: C.crimson },
        { name: 'Streaming', color: C.copper },
        { name: 'Infrastructure', color: C.steel },
      ];

      /* Generate ~400 timestamps with weekday bias */
      seed = 600;
      const commits = [];
      for (let i = 0; i < 420; i++) {
        const day = rand() * days;
        const dayOfWeek = Math.floor(day) % 7;
        /* Skip ~60% of weekend commits */
        if (dayOfWeek >= 5 && rand() > 0.4) continue;
        const obj = objectives[Math.floor(rand() * 3)];
        commits.push({ day, obj });
      }
      commits.sort((a, b) => a.day - b.day);

      /* Grid lines */
      for (let d = 0; d <= days; d += 15) {
        const x = PAD.l + (d / days) * pw;
        svgEl('line', { x1: x, y1: PAD.t, x2: x, y2: H - PAD.b, stroke: C.gridLine, 'stroke-width': '1' }, svg);
        svgEl('text', {
          x, y: H - 8, fill: C.text3, 'font-size': '9',
          'font-family': 'var(--au-font-mono)', 'text-anchor': 'middle'
        }, svg).textContent = d === 0 ? '90d ago' : d === 90 ? 'Today' : '-' + (90 - d) + 'd';
      }

      /* Draw barcode lines */
      commits.forEach((c, i) => {
        const x = PAD.l + (c.day / days) * pw;
        const line = svgEl('line', {
          x1: x, y1: PAD.t, x2: x, y2: H - PAD.b,
          stroke: c.obj.color, 'stroke-width': '1', opacity: '0',
          class: 'barcode-line'
        }, svg);
        line.dataset.delay = Math.floor(c.day * 3).toString();

        line.addEventListener('mouseenter', e => showTip(e, `<span style="color:${c.obj.color}">${c.obj.name}</span> — Day ${Math.floor(90 - c.day)}`));
        line.addEventListener('mousemove', e => showTip(e, `<span style="color:${c.obj.color}">${c.obj.name}</span> — Day ${Math.floor(90 - c.day)}`));
        line.addEventListener('mouseleave', hideTip);
      });

      /* Legend */
      const lg = svgEl('g', { transform: `translate(${PAD.l}, ${PAD.t - 6})` }, svg);
      objectives.forEach((obj, i) => {
        svgEl('rect', { x: i * 110, y: -8, width: 10, height: 10, rx: '2', fill: obj.color }, lg);
        svgEl('text', { x: i * 110 + 14, y: 0, fill: C.text3, 'font-size': '9', 'font-family': 'var(--au-font-mono)' }, lg).textContent = obj.name;
      });

      /* Animate */
      onVisible(container, () => {
        svg.querySelectorAll('.barcode-line').forEach(line => {
          setTimeout(() => {
            line.style.transition = 'opacity 0.15s';
            line.setAttribute('opacity', '0.85');
          }, parseInt(line.dataset.delay));
        });
      });
    })();


    /* ═══════════════════════════════════════════════════
       13. CANDLESTICK CHART — Daily Code Velocity
       ═══════════════════════════════════════════════════ */
    (function candlestickChart() {
      const container = document.getElementById('candlestickChart');
      if (!container) return;

      const W = 440, H = 300, PAD = { t: 20, r: 15, b: 35, l: 45 };
      const pw = W - PAD.l - PAD.r, ph = H - PAD.t - PAD.b;
      const svg = makeSVG(W, H, container);

      /* Generate 30 days of OHLC data */
      seed = 700;
      const candles = [];
      let prevClose = 120;
      for (let i = 0; i < 30; i++) {
        const drift = (rand() - 0.45) * 20;
        const open = Math.round(prevClose + (rand() - 0.5) * 8);
        const close = Math.round(open + drift);
        const high = Math.max(open, close) + Math.round(rand() * 15);
        const low = Math.min(open, close) - Math.round(rand() * 15);
        candles.push({ open, close, high, low, bullish: close >= open });
        prevClose = close;
      }

      const allVals = candles.flatMap(c => [c.high, c.low]);
      const minV = Math.min(...allVals) - 5;
      const maxV = Math.max(...allVals) + 5;

      /* Grid lines */
      const gridSteps = 5;
      for (let i = 0; i <= gridSteps; i++) {
        const y = PAD.t + (ph / gridSteps) * i;
        svgEl('line', { x1: PAD.l, y1: y, x2: W - PAD.r, y2: y, stroke: C.gridLine, 'stroke-width': '1' }, svg);
        const val = Math.round(maxV - (i / gridSteps) * (maxV - minV));
        svgEl('text', {
          x: PAD.l - 6, y: y + 3, fill: C.text3, 'font-size': '8',
          'font-family': 'var(--au-font-mono)', 'text-anchor': 'end'
        }, svg).textContent = val;
      }

      function yScale(v) { return PAD.t + ph - ((v - minV) / (maxV - minV)) * ph; }

      const candleW = (pw / candles.length) * 0.6;
      const candleGap = (pw / candles.length) * 0.4;

      candles.forEach((c, i) => {
        const x = PAD.l + i * (candleW + candleGap) + candleGap / 2;
        const midX = x + candleW / 2;
        const color = c.bullish ? C.success : C.crimson;

        const g = svgEl('g', { class: 'candle-group', opacity: '0' }, svg);
        g.dataset.idx = i;

        /* Wick (high-low line) */
        svgEl('line', {
          x1: midX, y1: yScale(c.high), x2: midX, y2: yScale(c.low),
          stroke: color, 'stroke-width': '1.5'
        }, g);

        /* Body (open-close rect) */
        const bodyTop = Math.min(yScale(c.open), yScale(c.close));
        const bodyH = Math.max(2, Math.abs(yScale(c.open) - yScale(c.close)));
        svgEl('rect', {
          x, y: bodyTop, width: candleW, height: bodyH, rx: '1.5',
          fill: color, opacity: '0.95'
        }, g);

        /* Day labels (every 5th) */
        if (i % 5 === 0 || i === 29) {
          svgEl('text', {
            x: midX, y: H - 8, fill: C.text3, 'font-size': '8',
            'font-family': 'var(--au-font-mono)', 'text-anchor': 'middle'
          }, svg).textContent = 'D' + (i + 1);
        }

        g.addEventListener('mouseenter', e => showTip(e, `Day ${i+1}: O:<strong>${c.open}</strong> H:<strong>${c.high}</strong> L:<strong>${c.low}</strong> C:<strong>${c.close}</strong>`));
        g.addEventListener('mousemove', e => showTip(e, `Day ${i+1}: O:<strong>${c.open}</strong> H:<strong>${c.high}</strong> L:<strong>${c.low}</strong> C:<strong>${c.close}</strong>`));
        g.addEventListener('mouseleave', hideTip);
      });

      /* Animate */
      onVisible(container, () => {
        svg.querySelectorAll('.candle-group').forEach((g, i) => {
          setTimeout(() => {
            g.style.transition = 'opacity 0.3s';
            g.setAttribute('opacity', '1');
          }, i * 30);
        });
      });
    })();


    /* ═══════════════════════════════════════════════════
       14. SORTED GROUPS — Test Results by Repository
       ═══════════════════════════════════════════════════ */
    (function sortedGroupsChart() {
      const container = document.getElementById('sortedGroupsChart');
      if (!container) return;

      const repos = [
        { name: 'dev-sandbox',    passed: 85,  failed: 3,  skipped: 7  },
        { name: 'gtm-toolkit',    passed: 72,  failed: 5,  skipped: 4  },
        { name: 'streaming-mvp',  passed: 49,  failed: 2,  skipped: 12 },
        { name: 'audio-master',   passed: 49,  failed: 0,  skipped: 3  },
        { name: 'analytics-svc',  passed: 38,  failed: 1,  skipped: 6  },
        { name: 'skill-uni',      passed: 28,  failed: 0,  skipped: 2  },
        { name: 'brand-forge',    passed: 22,  failed: 1,  skipped: 3  },
        { name: 'web-mapper',     passed: 14,  failed: 0,  skipped: 1  },
      ];

      /* Sort by total tests descending */
      repos.forEach(r => r.total = r.passed + r.failed + r.skipped);
      repos.sort((a, b) => b.total - a.total);

      const categories = [
        { key: 'passed',  label: 'Passed',  color: C.success },
        { key: 'failed',  label: 'Failed',  color: C.crimson },
        { key: 'skipped', label: 'Skipped', color: '#7e8a9f' },
      ];

      const rowH = 50, barH = 11, barGap = 2;
      const PAD = { t: 20, r: 55, b: 10, l: 95 };
      const W = 440;
      const H = PAD.t + repos.length * rowH + PAD.b;
      const pw = W - PAD.l - PAD.r;
      const svg = makeSVG(W, H, container);
      const maxVal = Math.max(...repos.map(r => r.total));

      /* Legend */
      const lg = svgEl('g', { transform: `translate(${PAD.l}, ${PAD.t - 8})` }, svg);
      categories.forEach((cat, i) => {
        svgEl('rect', { x: i * 75, y: -8, width: 8, height: 8, rx: '1.5', fill: cat.color }, lg);
        svgEl('text', { x: i * 75 + 12, y: 0, fill: C.text3, 'font-size': '8', 'font-family': 'var(--au-font-mono)' }, lg).textContent = cat.label;
      });

      repos.forEach((repo, ri) => {
        const baseY = PAD.t + ri * rowH + 12;

        /* Repo name */
        svgEl('text', {
          x: PAD.l - 6, y: baseY + (categories.length * (barH + barGap)) / 2,
          fill: C.text2, 'font-size': '9', 'font-family': 'var(--au-font-mono)', 'text-anchor': 'end'
        }, svg).textContent = repo.name;

        /* Row stripe */
        if (ri % 2 === 0) {
          svgEl('rect', { x: PAD.l, y: baseY - 4, width: pw, height: rowH - 4, fill: 'rgba(255,255,255,0.015)', rx: '3' }, svg);
        }

        categories.forEach((cat, ci) => {
          const y = baseY + ci * (barH + barGap);
          const val = repo[cat.key];
          const barW = maxVal > 0 ? (val / maxVal) * pw : 0;

          /* Track bg */
          svgEl('rect', { x: PAD.l, y, width: pw, height: barH, rx: '3', fill: 'rgba(255,255,255,0.02)' }, svg);

          /* Bar */
          const bar = svgEl('rect', {
            x: PAD.l, y, width: 0, height: barH, rx: '3',
            fill: cat.color, class: 'sgroup-bar', opacity: '0.95'
          }, svg);
          bar.dataset.targetW = barW;
          bar.dataset.delay = (ri * 60 + ci * 20).toString();

          /* Value label */
          const valText = svgEl('text', {
            x: PAD.l + barW + 6, y: y + barH - 2,
            fill: C.text3, 'font-size': '8', 'font-family': 'var(--au-font-mono)', opacity: '0'
          }, svg);
          valText.textContent = val;
          bar._valText = valText;

          bar.addEventListener('mouseenter', e => showTip(e, `${repo.name} — ${cat.label}: <strong>${val}</strong>`));
          bar.addEventListener('mousemove', e => showTip(e, `${repo.name} — ${cat.label}: <strong>${val}</strong>`));
          bar.addEventListener('mouseleave', hideTip);
        });
      });

      /* Animate */
      onVisible(container, () => {
        svg.querySelectorAll('.sgroup-bar').forEach(bar => {
          setTimeout(() => {
            bar.setAttribute('width', bar.dataset.targetW);
            setTimeout(() => {
              bar._valText.style.transition = 'opacity 0.3s';
              bar._valText.setAttribute('opacity', '1');
            }, 350);
          }, parseInt(bar.dataset.delay));
        });
      });
    })();


    /* ═══════════════════════════════════════════════════
       15. ARC DIAGRAM — Agent Collaboration Network
       ═══════════════════════════════════════════════════ */
    (function arcDiagramChart() {
      const container = document.getElementById('arcDiagramChart');
      if (!container) return;

      const agents = [
        { name: 'Kai',      color: AGENT.Kai },
        { name: 'Scout',    color: AGENT.Scout },
        { name: 'Atlas',    color: AGENT.Atlas },
        { name: 'Pulse',    color: AGENT.Pulse },
        { name: 'Sentinel', color: AGENT.Sentinel },
        { name: 'Prism',    color: AGENT.Prism },
        { name: 'Wave',     color: AGENT.Wave },
      ];

      /* Collaboration edges: [from, to, intensity(1-10)] */
      const edges = [
        [0, 1, 9], [0, 2, 8], [0, 3, 7], [0, 4, 6], [0, 5, 5], [0, 6, 4], /* Kai → all */
        [1, 2, 7], [1, 3, 6], [1, 4, 5], [1, 6, 4],                        /* Scout → most */
        [2, 3, 5], [2, 4, 4],                                                /* Atlas pairs */
        [3, 4, 6], [3, 5, 3],                                                /* Pulse pairs */
        [4, 5, 5],                                                            /* Sentinel-Prism */
        [5, 6, 3],                                                            /* Prism-Wave */
      ];

      const W = 900, nodeSpacing = 50;
      const PAD = { t: 20, r: 40, b: 20, l: 90 };
      const H = PAD.t + agents.length * nodeSpacing + PAD.b;
      const svg = makeSVG(W, H, container);
      const defs = svgEl('defs', {}, svg);

      /* Create blended gradients for each edge */
      edges.forEach((e, i) => {
        const grad = svgEl('linearGradient', { id: 'arcGrad' + i, x1: '0', y1: '0', x2: '0', y2: '1' }, defs);
        svgEl('stop', { offset: '0%', 'stop-color': agents[e[0]].color }, grad);
        svgEl('stop', { offset: '100%', 'stop-color': agents[e[1]].color }, grad);
      });

      /* Node positions: arranged vertically on the left side */
      const nodeX = PAD.l + 30;
      agents.forEach((a, i) => {
        a.y = PAD.t + i * nodeSpacing + nodeSpacing / 2;
      });

      /* Draw arcs */
      const arcGroup = svgEl('g', {}, svg);
      edges.forEach((e, i) => {
        const fromY = agents[e[0]].y;
        const toY = agents[e[1]].y;
        const midY = (fromY + toY) / 2;
        const span = Math.abs(toY - fromY);
        /* Arc extends rightward; wider span = larger arc */
        const arcRadius = span * 0.8;
        const cpX = nodeX + arcRadius;

        const d = `M ${nodeX} ${fromY} Q ${cpX} ${midY} ${nodeX} ${toY}`;
        const arc = svgEl('path', {
          d, fill: 'none', stroke: `url(#arcGrad${i})`,
          'stroke-width': Math.max(1, e[2] * 0.6),
          'stroke-linecap': 'round',
          class: 'arc-path', opacity: '0',
          'data-from': e[0], 'data-to': e[1]
        }, arcGroup);
        arc.dataset.delay = (i * 50).toString();
      });

      /* Draw nodes on top */
      agents.forEach((a, i) => {
        /* Label */
        svgEl('text', {
          x: PAD.l - 8, y: a.y + 4,
          fill: C.text2, 'font-size': '10', 'font-family': 'var(--au-font-mono)', 'text-anchor': 'end'
        }, svg).textContent = a.name;

        /* Node circle */
        const dot = svgEl('circle', {
          cx: nodeX, cy: a.y, r: '6', fill: a.color,
          stroke: 'var(--au-bg-base)', 'stroke-width': '2',
          class: 'arc-node', opacity: '0', 'data-agent': i
        }, svg);

        dot.addEventListener('mouseenter', e => {
          /* Highlight connections */
          svg.querySelectorAll('.arc-path').forEach(p => {
            const from = parseInt(p.dataset.from);
            const to = parseInt(p.dataset.to);
            if (from === i || to === i) {
              p.classList.add('highlighted');
              p.classList.remove('dimmed');
            } else {
              p.classList.add('dimmed');
              p.classList.remove('highlighted');
            }
          });
          const connections = edges.filter(ed => ed[0] === i || ed[1] === i).length;
          showTip(e, `<span style="color:${a.color}">${a.name}</span> — <strong>${connections}</strong> collaborations`);
        });
        dot.addEventListener('mousemove', e => {
          const connections = edges.filter(ed => ed[0] === i || ed[1] === i).length;
          showTip(e, `<span style="color:${a.color}">${a.name}</span> — <strong>${connections}</strong> collaborations`);
        });
        dot.addEventListener('mouseleave', () => {
          svg.querySelectorAll('.arc-path').forEach(p => {
            p.classList.remove('dimmed', 'highlighted');
          });
          hideTip();
        });
      });

      /* Animate */
      onVisible(container, () => {
        /* Nodes first */
        svg.querySelectorAll('.arc-node').forEach((dot, i) => {
          setTimeout(() => {
            dot.style.transition = 'opacity 0.3s';
            dot.setAttribute('opacity', '1');
          }, i * 60);
        });
        /* Then arcs */
        svg.querySelectorAll('.arc-path').forEach(arc => {
          setTimeout(() => {
            arc.style.transition = 'opacity 0.5s';
            arc.setAttribute('opacity', '0.75');
          }, 300 + parseInt(arc.dataset.delay));
        });
      });
    })();


  })();

/* Metric cards: count up once when they scroll into view. */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-animate-counters]').forEach((section) => {
    const run = () => {
      section.querySelectorAll('[data-target]').forEach((el) => {
        const target = parseFloat(el.dataset.target);
        const dec = parseInt(el.dataset.decimal || '0', 10);
        const sfx = el.dataset.suffix || '';
        if (reduce) { el.textContent = target.toFixed(dec) + sfx; return; }
        const start = performance.now();
        (function tick(now) {
          const p = Math.min((now - start) / 1200, 1);
          el.textContent = (target * (1 - Math.pow(1 - p, 3))).toFixed(dec) + sfx;
          if (p < 1) requestAnimationFrame(tick);
        })(start);
      });
    };
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { run(); obs.disconnect(); } });
    }, { threshold: 0.3 });
    obs.observe(section);
  });
})();
