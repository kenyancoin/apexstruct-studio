/* ==========================================================================
   ApexStruct Studio — Structural & Site Materials Calculator Engine
   Upgrade #3
   Zero external dependencies. Supports USD / KES / EUR / GBP / AED synced
   with localStorage currency preference and apex:currency custom event.
   ========================================================================== */
(function () {
  'use strict';

  const FALLBACK_CURRENCIES = {
    USD: { symbol: '$', rate: 1, decimals: 0 },
    KES: { symbol: 'KES ', rate: 129.5, decimals: 0 },
    EUR: { symbol: '€', rate: 0.92, decimals: 0 },
    GBP: { symbol: '£', rate: 0.79, decimals: 0 },
    AED: { symbol: 'AED ', rate: 3.67, decimals: 0 }
  };

  /* Indicative Kenyan market benchmark prices stored in USD for live conversion. */
  const PRICES_USD = {
    cementBag50: 5.80,       // ~KES 750 / 50kg bag
    sandPerM3: 18.50,        // ~KES 2,400 / m3 river sand
    ballastPerM3: 16.20,     // ~KES 2,100 / m3 ballast
    rebarPerKg: 1.18,        // ~KES 153 / kg TMT Y-bars
    bindingWirePerKg: 1.65   // ~KES 215 / kg
  };

  /* Nominal concrete ratios (cement : sand : aggregate by loose volume). */
  const MIX_RATIOS = {
    C15: { label: 'C15 • 1:2:4', c: 1, s: 2, a: 4 },
    C20: { label: 'C20 • 1:1.5:3', c: 1, s: 1.5, a: 3 },
    C25: { label: 'C25 • 1:1:2', c: 1, s: 1, a: 2 },
    C30: { label: 'C30 • 1:1:1.8', c: 1, s: 1, a: 1.8 },
    C35: { label: 'C35 • 1:0.9:1.6', c: 1, s: 0.9, a: 1.6 },
    SCREED: { label: 'Screed • 1:3', c: 1, s: 3, a: 0 }
  };

  const TILE_BOX_COVERAGE = {
    '300x300': 1.08,
    '400x400': 1.60,
    '600x600': 1.44,
    '800x800': 1.28,
    '600x1200': 1.44
  };

  const MASONRY_SPECS = {
    stone200: { name: 'Stone 200mm', perSqm: 12.5, mortarM3PerSqm: 0.032 },
    stone150: { name: 'Stone 150mm', perSqm: 12.5, mortarM3PerSqm: 0.025 },
    block200: { name: 'Block 200mm', perSqm: 12.5, mortarM3PerSqm: 0.028 },
    brick: { name: 'Clay Brick', perSqm: 52, mortarM3PerSqm: 0.042 }
  };

  const REBAR_DIAMETERS = [8, 10, 12, 16, 20, 25];

  let rebarRows = [
    { id: 1, dia: 12, label: 'Slab Main Bars (Bottom)', lengthM: 8.4, qty: 32 },
    { id: 2, dia: 10, label: 'Slab Distribution Bars', lengthM: 12.0, qty: 24 },
    { id: 3, dia: 16, label: 'Beams & Column Main Bars', lengthM: 6.0, qty: 18 },
    { id: 4, dia: 8, label: 'Links / Stirrups', lengthM: 1.4, qty: 140 }
  ];
  let nextRebarId = 5;

  const stateSnapshot = {
    concrete: null,
    rebar: null,
    stair: null
  };

  function getActiveCurrency() {
    const currs = window.CURRENCIES || FALLBACK_CURRENCIES;
    try {
      const saved = localStorage.getItem('apex_currency')
        || localStorage.getItem('currency')
        || 'KES';
      return currs[saved] ? saved : 'KES';
    } catch (_err) {
      return 'KES';
    }
  }

  function formatMoney(amountUsd) {
    const currs = window.CURRENCIES || FALLBACK_CURRENCIES;
    const code = getActiveCurrency();
    const spec = currs[code] || FALLBACK_CURRENCIES.USD;
    const val = Number(amountUsd || 0) * Number(spec.rate || 1);
    return `${spec.symbol || `${code} `}${Math.round(val).toLocaleString('en-US')}`;
  }

  function num(id, fallback) {
    const el = document.getElementById(id);
    if (!el) return fallback || 0;
    const parsed = parseFloat(el.value);
    return Number.isFinite(parsed) ? parsed : (fallback || 0);
  }

  function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function escapeHtml(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function round(val, dec) {
    const mult = Math.pow(10, dec || 0);
    return Math.round(val * mult) / mult;
  }

  /* ------------------------------------------------------------------------
     Tab Switching
     ------------------------------------------------------------------------ */
  function initTabs() {
    const buttons = document.querySelectorAll('[data-eng-tab]');
    const panels = document.querySelectorAll('.upg-tab-panel');

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-eng-tab');
        buttons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        panels.forEach((panel) => {
          panel.classList.toggle('is-active', panel.id === `eng-panel-${target}`);
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     1. Concrete Mix Batcher
     ------------------------------------------------------------------------ */
  function calculateConcrete() {
    const mode = document.getElementById('conc-mode').value;
    document.getElementById('conc-dims-wrap').style.display = mode === 'dims' ? '' : 'none';
    document.getElementById('conc-vol-wrap').style.display = mode === 'volume' ? '' : 'none';

    let wetVol = 0;
    if (mode === 'dims') {
      const len = Math.max(0.1, num('conc-len', 1));
      const wid = Math.max(0.1, num('conc-wid', 1));
      const depM = Math.max(0.01, num('conc-dep', 150) / 1000);
      const count = Math.max(1, num('conc-count', 1));
      wetVol = len * wid * depM * count;
    } else {
      wetVol = Math.max(0.1, num('conc-vol', 1));
    }

    const gradeKey = document.getElementById('conc-grade').value;
    const mix = MIX_RATIOS[gradeKey] || MIX_RATIOS.C20;
    const dryFactor = Math.max(1.2, Math.min(1.8, num('conc-dry-factor', 1.54)));
    const wastePct = Math.max(0, Math.min(25, num('conc-waste', 5)));
    const wcRatio = Math.max(0.35, Math.min(0.7, num('conc-wc', 0.50)));
    const bagKg = Math.max(25, num('conc-bag-kg', 50));

    const totalWetWithWaste = wetVol * (1 + wastePct / 100);
    const totalDryVol = totalWetWithWaste * dryFactor;
    const sumParts = mix.c + mix.s + mix.a;

    const cementVol = (mix.c / sumParts) * totalDryVol;
    const sandVol = (mix.s / sumParts) * totalDryVol;
    const aggVol = (mix.a / sumParts) * totalDryVol;

    const cementKg = cementVol * 1440;
    const bags = Math.ceil(cementKg / bagKg);
    const exactCementKg = bags * bagKg;
    const sandTonnes = sandVol * 1.6;
    const aggTonnes = aggVol * 1.55;
    const waterLitres = Math.round(exactCementKg * wcRatio);

    const bagScale = bagKg / 50;
    const cementCostUsd = bags * PRICES_USD.cementBag50 * bagScale;
    const sandCostUsd = sandVol * PRICES_USD.sandPerM3;
    const aggCostUsd = aggVol * PRICES_USD.ballastPerM3;
    const totalCostUsd = cementCostUsd + sandCostUsd + aggCostUsd;

    setText('conc-ratio-badge', mix.label);
    setText('conc-out-bags', `${bags.toLocaleString('en-US')} bags`);
    setText('conc-out-cement-kg', `${exactCementKg.toLocaleString('en-US')} kg (${bagKg}kg bags)`);
    setText('conc-out-sand-m3', `${round(sandVol, 2)} m³`);
    setText('conc-out-sand-ton', `~${round(sandTonnes, 1)} tonnes`);
    setText('conc-out-agg-m3', `${round(aggVol, 2)} m³`);
    setText('conc-out-agg-ton', `~${round(aggTonnes, 1)} tonnes`);
    setText('conc-out-water', `${waterLitres.toLocaleString('en-US')} L`);
    setText('conc-out-cost', `Est. ${formatMoney(totalCostUsd)}`);

    const wheelM3 = 0.06;
    const tbody = document.getElementById('conc-table-body');
    if (tbody) {
      tbody.innerHTML = `
        <tr>
          <td><strong>Cement (${bagKg} kg bags)</strong></td>
          <td class="is-num">${bags} bags (${round(cementVol, 2)} m³)</td>
          <td class="is-num">${exactCementKg.toLocaleString('en-US')} kg</td>
          <td class="is-num">${Math.ceil(cementVol / wheelM3)}</td>
          <td class="is-num">${formatMoney(cementCostUsd)}</td>
        </tr>
        <tr>
          <td><strong>Clean River Sand</strong></td>
          <td class="is-num">${round(sandVol, 2)} m³</td>
          <td class="is-num">${round(sandTonnes, 2)} t</td>
          <td class="is-num">${Math.ceil(sandVol / wheelM3)}</td>
          <td class="is-num">${formatMoney(sandCostUsd)}</td>
        </tr>
        <tr>
          <td><strong>Crushed Ballast (12–20mm)</strong></td>
          <td class="is-num">${round(aggVol, 2)} m³</td>
          <td class="is-num">${round(aggTonnes, 2)} t</td>
          <td class="is-num">${aggVol > 0 ? Math.ceil(aggVol / wheelM3) : '—'}</td>
          <td class="is-num">${formatMoney(aggCostUsd)}</td>
        </tr>
        <tr>
          <td><strong>Clean Mixing Water</strong></td>
          <td class="is-num">${waterLitres.toLocaleString('en-US')} L</td>
          <td class="is-num">${round(waterLitres / 1000, 2)} t</td>
          <td class="is-num">—</td>
          <td class="is-num">Site supply</td>
        </tr>
        <tr class="is-total">
          <td colspan="4">TOTAL ESTIMATED MATERIAL COST (Wet Vol: ${round(wetVol, 2)} m³ + ${wastePct}% waste)</td>
          <td class="is-num">${formatMoney(totalCostUsd)}</td>
        </tr>
      `;
    }

    stateSnapshot.concrete = {
      grade: gradeKey,
      wetVol: round(wetVol, 2),
      bags,
      sandVol: round(sandVol, 2),
      aggVol: round(aggVol, 2),
      waterLitres,
      totalCostUsd
    };
  }

  /* ------------------------------------------------------------------------
     2. Rebar Weight & 12m Bar Schedule
     ------------------------------------------------------------------------ */
  function renderRebarRows() {
    const wrap = document.getElementById('rebar-rows-wrap');
    if (!wrap) return;

    wrap.innerHTML = rebarRows.map((row) => `
      <div class="upg-rebar-row" data-rebar-id="${row.id}">
        <div class="upg-field" style="margin-bottom:0;">
          <label>Diameter</label>
          <select class="upg-select" data-rb-field="dia">
            ${REBAR_DIAMETERS.map((d) => `<option value="${d}" ${row.dia === d ? 'selected' : ''}>Y${d} (${d}mm)</option>`).join('')}
          </select>
        </div>
        <div class="upg-field" style="margin-bottom:0;">
          <label>Member / Label</label>
          <input class="upg-input" type="text" data-rb-field="label" value="${escapeHtml(row.label)}" />
        </div>
        <div class="upg-field" style="margin-bottom:0;">
          <label>Cut Length (m)</label>
          <input class="upg-input" type="number" min="0.1" step="0.1" data-rb-field="lengthM" value="${row.lengthM}" />
        </div>
        <div class="upg-field" style="margin-bottom:0;">
          <label>Qty (bars)</label>
          <input class="upg-input" type="number" min="1" step="1" data-rb-field="qty" value="${row.qty}" />
        </div>
        <button type="button" class="btn btn-outline btn-sm" data-rb-remove="${row.id}" aria-label="Remove row">&times;</button>
      </div>
    `).join('');

    wrap.querySelectorAll('.upg-rebar-row').forEach((rowEl) => {
      const id = Number(rowEl.getAttribute('data-rebar-id'));
      const model = rebarRows.find((r) => r.id === id);
      if (!model) return;

      rowEl.querySelectorAll('[data-rb-field]').forEach((input) => {
        const field = input.getAttribute('data-rb-field');
        input.addEventListener('input', () => {
          if (field === 'dia' || field === 'lengthM' || field === 'qty') {
            model[field] = parseFloat(input.value) || 0;
          } else {
            model[field] = input.value;
          }
          calculateRebar();
        });
      });

      const removeBtn = rowEl.querySelector('[data-rb-remove]');
      if (removeBtn) {
        removeBtn.addEventListener('click', () => {
          if (rebarRows.length <= 1) return;
          rebarRows = rebarRows.filter((r) => r.id !== id);
          renderRebarRows();
          calculateRebar();
        });
      }
    });
  }

  function calculateRebar() {
    const wastePct = Math.max(0, Math.min(30, num('rebar-waste', 8)));
    const stockLen = Math.max(6, Math.min(12, num('rebar-stock-len', 12)));
    const byDia = {};

    rebarRows.forEach((row) => {
      const d = Number(row.dia || 12);
      const len = Math.max(0, Number(row.lengthM || 0)) * Math.max(0, Number(row.qty || 0));
      if (!byDia[d]) byDia[d] = 0;
      byDia[d] += len;
    });

    const summary = [];
    let totalWeightKg = 0;
    let totalBars = 0;

    Object.keys(byDia)
      .map(Number)
      .sort((a, b) => a - b)
      .forEach((dia) => {
        const unitKgM = (dia * dia) / 162.2;
        const rawLen = byDia[dia];
        const grossLen = rawLen * (1 + wastePct / 100);
        const stockBars = Math.ceil(grossLen / stockLen);
        const orderKg = stockBars * stockLen * unitKgM;
        const costUsd = orderKg * PRICES_USD.rebarPerKg;

        totalWeightKg += orderKg;
        totalBars += stockBars;

        summary.push({
          dia,
          unitKgM,
          grossLen,
          stockBars,
          orderKg,
          costUsd
        });
      });

    const bindingWireKg = Math.max(1, Math.ceil((totalWeightKg / 1000) * 10));
    const totalCostUsd = totalWeightKg * PRICES_USD.rebarPerKg + bindingWireKg * PRICES_USD.bindingWirePerKg;

    setText('rebar-out-kg', `${Math.round(totalWeightKg).toLocaleString('en-US')} kg`);
    setText('rebar-out-ton', `${round(totalWeightKg / 1000, 3)} tonnes`);
    setText('rebar-out-bars', `${totalBars} bars`);
    setText('rebar-out-wire', `${bindingWireKg} kg`);
    setText('rebar-out-cost', formatMoney(totalCostUsd));

    const tbody = document.getElementById('rebar-summary-body');
    if (tbody) {
      tbody.innerHTML = summary.map((item) => `
        <tr>
          <td><strong>Y${item.dia} (${item.dia} mm)</strong></td>
          <td class="is-num">${round(item.unitKgM, 3)}</td>
          <td class="is-num">${round(item.grossLen, 1)} m</td>
          <td class="is-num"><strong>${item.stockBars} &times; ${stockLen}m</strong></td>
          <td class="is-num">${round(item.orderKg, 1)} kg</td>
          <td class="is-num">${formatMoney(item.costUsd)}</td>
        </tr>
      `).join('') + `
        <tr class="is-subtotal">
          <td colspan="4">Binding Wire Allowance (~10 kg/tonne)</td>
          <td class="is-num">${bindingWireKg} kg</td>
          <td class="is-num">${formatMoney(bindingWireKg * PRICES_USD.bindingWirePerKg)}</td>
        </tr>
        <tr class="is-total">
          <td colspan="3">TOTAL REINFORCEMENT ORDER</td>
          <td class="is-num">${totalBars} bars</td>
          <td class="is-num">${Math.round(totalWeightKg).toLocaleString('en-US')} kg</td>
          <td class="is-num">${formatMoney(totalCostUsd)}</td>
        </tr>
      `;
    }

    stateSnapshot.rebar = { totalWeightKg: round(totalWeightKg, 1), totalBars, bindingWireKg, summary };
  }

  /* ------------------------------------------------------------------------
     3. Staircase Designer (Blondel Rule: 2R + T = 600–650 mm)
     ------------------------------------------------------------------------ */
  function calculateStair() {
    const totalRise = Math.max(1500, num('stair-rise-total', 3000));
    const targetR = Math.max(130, Math.min(220, num('stair-target-riser', 170)));
    const tread = Math.max(220, Math.min(350, num('stair-tread', 280)));
    const width = Math.max(850, num('stair-width', 1100));
    const waist = Math.max(120, num('stair-waist', 150));
    const layout = document.getElementById('stair-layout').value;

    const riserCount = Math.max(2, Math.round(totalRise / targetR));
    const actualR = totalRise / riserCount;
    const treadCount = layout === 'dogleg' ? Math.max(1, riserCount - 2) : Math.max(1, riserCount - 1);
    const blondel = (2 * actualR) + tread;
    const pitchRad = Math.atan2(actualR, tread);
    const pitchDeg = pitchRad * (180 / Math.PI);

    const totalRunMm = tread * treadCount;
    const flightCount = layout === 'dogleg' ? 2 : 1;
    const runPerFlightMm = layout === 'dogleg'
      ? Math.ceil(treadCount / 2) * tread + width
      : totalRunMm;

    /* Approximate concrete volume (waist slab + triangular steps + landing if dog-leg). */
    const slopeLenM = Math.hypot(totalRise / 1000, totalRunMm / 1000);
    const widthM = width / 1000;
    const waistVolM3 = slopeLenM * widthM * (waist / 1000);
    const stepsVolM3 = treadCount * (0.5 * (actualR / 1000) * (tread / 1000) * widthM);
    const landingVolM3 = layout === 'dogleg' ? (widthM * 2 + 0.1) * widthM * (waist / 1000) : 0;
    const totalConcM3 = (waistVolM3 + stepsVolM3 + landingVolM3) * 1.05;
    const cementBagsC20 = Math.ceil((totalConcM3 * 1.54 * (1 / 5.5) * 1440) / 50);

    let statusText = 'Comfortable (Ideal)';
    let statusClass = 'is-ok';
    let noteText = `Your staircase satisfies Blondel’s comfort rule (${round(blondel, 0)} mm is inside 600–650 mm) and stays within typical residential pitch limits.`;

    if (actualR > 195 || tread < 240 || blondel < 575 || blondel > 680) {
      statusText = 'Check Ergonomics';
      statusClass = 'is-danger';
      noteText = `Warning: 2R + T = ${round(blondel, 0)} mm or R = ${round(actualR, 1)} mm is outside safe residential comfort limits. Try adjusting Riser towards 165–175 mm and Tread towards 270–300 mm.`;
    } else if (blondel < 600 || blondel > 650 || pitchDeg > 38 || pitchDeg < 27) {
      statusText = 'Acceptable / Steep';
      statusClass = 'is-warn';
      noteText = `Acceptable but slightly outside the sweet spot (2R + T = ${round(blondel, 0)} mm; pitch = ${round(pitchDeg, 1)}°). Adjusting tread by ±10–15 mm will make climbing noticeably smoother.`;
    }

    const pill = document.getElementById('stair-status-pill');
    if (pill) {
      pill.textContent = statusText;
      pill.className = `upg-status-pill ${statusClass}`;
    }
    const noteEl = document.getElementById('stair-comfort-note');
    if (noteEl) {
      noteEl.textContent = noteText;
      noteEl.className = `upg-note-box ${statusClass === 'is-ok' ? '' : 'is-warn'}`;
    }

    setText('stair-out-r', `${round(actualR, 1)} mm`);
    setText('stair-out-risers-count', `${riserCount} risers (${flightCount} ${flightCount === 1 ? 'flight' : 'flights'})`);
    setText('stair-out-blondel', `${round(blondel, 0)} mm`);
    setText('stair-out-angle', `${round(pitchDeg, 1)}°`);
    setText('stair-out-conc', `${round(totalConcM3, 2)} m³`);
    setText('stair-out-bags', `~${cementBagsC20} bags (C20)`);

    const specsBody = document.getElementById('stair-specs-body');
    if (specsBody) {
      specsBody.innerHTML = `
        <tr><td><strong>Total Floor-to-Floor Rise</strong></td><td class="is-num">${totalRise.toLocaleString('en-US')} mm (${round(totalRise / 1000, 2)} m)</td></tr>
        <tr><td><strong>Risers &times; Actual Riser Height</strong></td><td class="is-num">${riserCount} &times; ${round(actualR, 1)} mm</td></tr>
        <tr><td><strong>Treads &times; Going</strong></td><td class="is-num">${treadCount} &times; ${tread} mm</td></tr>
        <tr><td><strong>Minimum Horizontal Space Needed</strong></td><td class="is-num">${round(runPerFlightMm / 1000, 2)} m long &times; ${round((layout === 'dogleg' ? width * 2 + 100 : width) / 1000, 2)} m wide</td></tr>
        <tr><td><strong>Minimum Overhead Clearance</strong></td><td class="is-num">2,000 mm vertical (recommended 2,100 mm)</td></tr>
        <tr><td><strong>Recommended Main Rebar (typical)</strong></td><td class="is-num">Y12 @ 150 mm c/c bottom; Y10 @ 200 mm distribution</td></tr>
      `;
    }

    renderStairSvg(riserCount, actualR, tread, layout);
    stateSnapshot.stair = { totalRise, riserCount, actualR: round(actualR, 1), tread, blondel: round(blondel, 0), pitchDeg: round(pitchDeg, 1), totalConcM3: round(totalConcM3, 2) };
  }

  function renderStairSvg(riserCount, actualR, tread, layout) {
    const wrap = document.getElementById('stair-svg-wrap');
    if (!wrap) return;

    const previewSteps = layout === 'dogleg' ? Math.max(4, Math.ceil(riserCount / 2)) : Math.min(20, riserCount);
    const totalW = previewSteps * tread + 420;
    const totalH = previewSteps * actualR;

    const padL = 70;
    const padR = 50;
    const padT = 32;
    const padB = 42;
    const vbW = 640;
    const vbH = 220;

    const scale = Math.min((vbW - padL - padR) / totalW, (vbH - padT - padB) / totalH);
    const baseY = vbH - padB;
    const startX = padL;

    let pathD = `M ${startX} ${baseY}`;
    let curX = startX;
    let curY = baseY;

    for (let i = 0; i < previewSteps; i += 1) {
      curY -= actualR * scale;
      pathD += ` L ${curX.toFixed(1)} ${curY.toFixed(1)}`;
      if (i < previewSteps - 1) {
        curX += tread * scale;
        pathD += ` L ${curX.toFixed(1)} ${curY.toFixed(1)}`;
      } else {
        curX += 420 * scale;
        pathD += ` L ${curX.toFixed(1)} ${curY.toFixed(1)}`;
      }
    }

    const waistPx = Math.max(10, 150 * scale);
    const backD = `${pathD} L ${curX.toFixed(1)} ${(curY + waistPx).toFixed(1)} L ${(startX + tread * scale * 0.4).toFixed(1)} ${baseY.toFixed(1)} Z`;

    wrap.innerHTML = `
      <svg viewBox="0 0 ${vbW} ${vbH}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Staircase Side Section Diagram">
        <!-- Floor lines -->
        <line x1="20" y1="${baseY}" x2="${vbW - 20}" y2="${baseY}" stroke="#64748b" stroke-width="1.5" stroke-dasharray="5 4" />
        <line x1="${(curX - 20).toFixed(1)}" y1="${curY.toFixed(1)}" x2="${vbW - 20}" y2="${curY.toFixed(1)}" stroke="#64748b" stroke-width="1.5" stroke-dasharray="5 4" />

        <!-- Concrete stair body -->
        <path d="${backD}" fill="rgba(217,119,6,0.18)" stroke="#d97706" stroke-width="2.2" stroke-linejoin="round" />

        <!-- Height dimension line -->
        <line x1="42" y1="${baseY}" x2="42" y2="${curY.toFixed(1)}" stroke="#0f172a" stroke-width="1.5" />
        <line x1="36" y1="${baseY}" x2="48" y2="${baseY}" stroke="#0f172a" stroke-width="1.5" />
        <line x1="36" y1="${curY.toFixed(1)}" x2="48" y2="${curY.toFixed(1)}" stroke="#0f172a" stroke-width="1.5" />
        <text x="34" y="${((baseY + curY) / 2).toFixed(1)}" font-size="11" font-weight="700" fill="#0f172a" text-anchor="end" dominant-baseline="middle">
          ${Math.round(previewSteps * actualR)} mm
        </text>

        <!-- Run dimension -->
        <line x1="${startX}" y1="${baseY + 18}" x2="${(curX - 420 * scale).toFixed(1)}" y2="${baseY + 18}" stroke="#0f172a" stroke-width="1.5" />
        <text x="${((startX + curX - 420 * scale) / 2).toFixed(1)}" y="${baseY + 34}" font-size="11" font-weight="700" fill="#0f172a" text-anchor="middle">
          ${layout === 'dogleg' ? `Flight 1 of 2 (${previewSteps} risers to landing)` : `Total Run: ${Math.round((previewSteps - 1) * tread)} mm`}
        </text>

        <!-- Label -->
        <text x="${vbW - 22}" y="20" font-size="11" font-weight="700" fill="#334155" text-anchor="end">
          R=${round(actualR, 1)}mm &bull; T=${tread}mm
        </text>
      </svg>
    `;
  }

  /* ------------------------------------------------------------------------
     4. Finishes & Shell Estimator (Tiles, Paint, Roofing, Masonry)
     ------------------------------------------------------------------------ */
  function renderMiniKpis(containerId, items) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = items.map((item) => `
      <div class="upg-kpi-card ${item.accent ? 'is-accent' : ''}">
        <div class="upg-kpi-label">${escapeHtml(item.label)}</div>
        <div class="upg-kpi-value" style="font-size:1.15rem;">${escapeHtml(item.value)}</div>
        <div class="upg-kpi-sub">${escapeHtml(item.sub)}</div>
      </div>
    `).join('');
  }

  function calculateFinishes() {
    /* Tiles */
    const tileArea = Math.max(0.5, num('tile-area', 120));
    const tileKey = document.getElementById('tile-size').value;
    const tileWaste = Math.max(0, num('tile-waste', 10));
    const boxCov = TILE_BOX_COVERAGE[tileKey] || 1.44;
    const grossTileArea = tileArea * (1 + tileWaste / 100);
    const boxes = Math.ceil(grossTileArea / boxCov);
    const adhesiveBags = Math.ceil(grossTileArea / 4.5);
    const groutKg = Math.ceil(grossTileArea * 0.25);

    renderMiniKpis('tile-results', [
      { label: 'Tile Boxes', value: `${boxes} boxes`, sub: `${round(grossTileArea, 1)} m² gross`, accent: true },
      { label: 'Adhesive (20kg)', value: `${adhesiveBags} bags`, sub: '~4.5 m² / bag' },
      { label: 'Tile Grout', value: `${groutKg} kg`, sub: 'Joint filler allowance' }
    ]);

    /* Paint */
    const paintGross = Math.max(1, num('paint-area', 320));
    const paintOpen = Math.max(0, num('paint-openings', 42));
    const coats = Math.max(1, num('paint-coats', 2));
    const cov = Math.max(4, num('paint-coverage', 10));
    const netPaintArea = Math.max(1, paintGross - paintOpen);
    const primerL = Math.ceil((netPaintArea / cov) * 1.05);
    const finishL = Math.ceil((netPaintArea * coats / cov) * 1.08);
    const drums20 = Math.ceil(finishL / 20);

    renderMiniKpis('paint-results', [
      { label: 'Finish Paint', value: `${finishL} L`, sub: `${drums20} × 20L drum(s)`, accent: true },
      { label: 'Undercoat / Primer', value: `${primerL} L`, sub: `${Math.ceil(primerL / 20)} × 20L drum(s)` },
      { label: 'Net Wall Area', value: `${round(netPaintArea, 1)} m²`, sub: `${coats} finish coat(s)` }
    ]);

    /* Roofing */
    const roofL = Math.max(2, num('roof-len', 14));
    const roofW = Math.max(2, num('roof-wid', 10));
    const pitchDeg = Math.max(5, Math.min(50, num('roof-pitch', 25)));
    const overhang = Math.max(0, num('roof-overhang', 0.6));
    const effW = Math.max(0.5, num('roof-eff-w', 0.76));

    const effLen = roofL + overhang * 2;
    const halfSpan = (roofW / 2) + overhang;
    const rafterLen = halfSpan / Math.cos(pitchDeg * Math.PI / 180);
    const slopeArea = effLen * rafterLen * 2;
    const sheetsPerSide = Math.ceil(effLen / effW);
    const totalSheets = sheetsPerSide * 2;
    const ridgeCaps = Math.ceil(effLen / 1.8);
    const roofNailsKg = Math.ceil(slopeArea * 0.15);

    renderMiniKpis('roof-results', [
      { label: 'Roofing Sheets', value: `${totalSheets} sheets`, sub: `Len ${round(rafterLen, 2)}m each`, accent: true },
      { label: 'Slope Area', value: `${round(slopeArea, 1)} m²`, sub: `Pitch ${pitchDeg}°` },
      { label: 'Ridge Caps & Nails', value: `${ridgeCaps} caps`, sub: `~${roofNailsKg} kg roof nails` }
    ]);

    /* Masonry */
    const masL = Math.max(1, num('mas-len', 65));
    const masH = Math.max(0.5, num('mas-hgt', 3.0));
    const masOpen = Math.max(0, num('mas-open', 24));
    const masSpec = MASONRY_SPECS[document.getElementById('mas-type').value] || MASONRY_SPECS.stone200;
    const netWallArea = Math.max(1, masL * masH - masOpen);
    const units = Math.ceil(netWallArea * masSpec.perSqm * 1.07);
    const mortarVol = netWallArea * masSpec.mortarM3PerSqm * 1.33;
    const mortarCementBags = Math.ceil(((mortarVol * (1 / 5)) * 1440) / 50);
    const mortarSandM3 = mortarVol * (4 / 5);

    renderMiniKpis('mas-results', [
      { label: `${masSpec.name}s`, value: `${units.toLocaleString('en-US')} pcs`, sub: 'Incl. 7% breakage', accent: true },
      { label: 'Mortar Cement', value: `${mortarCementBags} bags`, sub: '1:4 mix ratio' },
      { label: 'Building Sand', value: `${round(mortarSandM3, 2)} m³`, sub: `~${round(mortarSandM3 * 1.6, 1)} tonnes` }
    ]);
  }

  /* ------------------------------------------------------------------------
     Export CSV & Print
     ------------------------------------------------------------------------ */
  function exportEngineeringCsv() {
    const rows = [
      ['Section', 'Item', 'Value', 'Notes'],
      ['Concrete', 'Grade', stateSnapshot.concrete ? stateSnapshot.concrete.grade : '', ''],
      ['Concrete', 'Wet Volume (m3)', stateSnapshot.concrete ? stateSnapshot.concrete.wetVol : '', ''],
      ['Concrete', 'Cement Bags (50kg)', stateSnapshot.concrete ? stateSnapshot.concrete.bags : '', ''],
      ['Concrete', 'River Sand (m3)', stateSnapshot.concrete ? stateSnapshot.concrete.sandVol : '', ''],
      ['Concrete', 'Ballast (m3)', stateSnapshot.concrete ? stateSnapshot.concrete.aggVol : '', ''],
      ['Concrete', 'Water (Litres)', stateSnapshot.concrete ? stateSnapshot.concrete.waterLitres : '', ''],
      ['Rebar', 'Total Weight (kg)', stateSnapshot.rebar ? stateSnapshot.rebar.totalWeightKg : '', ''],
      ['Rebar', '12m Bars Total', stateSnapshot.rebar ? stateSnapshot.rebar.totalBars : '', ''],
      ['Rebar', 'Binding Wire (kg)', stateSnapshot.rebar ? stateSnapshot.rebar.bindingWireKg : '', ''],
      ['Staircase', 'Risers x Height', stateSnapshot.stair ? `${stateSnapshot.stair.riserCount} x ${stateSnapshot.stair.actualR} mm` : '', ''],
      ['Staircase', 'Tread (mm)', stateSnapshot.stair ? stateSnapshot.stair.tread : '', ''],
      ['Staircase', '2R + T (mm)', stateSnapshot.stair ? stateSnapshot.stair.blondel : '', 'Ideal 600-650mm'],
      ['Staircase', 'Concrete Vol (m3)', stateSnapshot.stair ? stateSnapshot.stair.totalConcM3 : '', '']
    ];

    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `apexstruct-engineering-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initTabs();
    renderRebarRows();

    [
      'conc-mode', 'conc-len', 'conc-wid', 'conc-dep', 'conc-count', 'conc-vol',
      'conc-grade', 'conc-dry-factor', 'conc-waste', 'conc-wc', 'conc-bag-kg'
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', calculateConcrete);
      if (el) el.addEventListener('change', calculateConcrete);
    });

    ['rebar-waste', 'rebar-stock-len'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', calculateRebar);
    });

    const addRebarBtn = document.getElementById('rebar-add-row');
    if (addRebarBtn) {
      addRebarBtn.addEventListener('click', () => {
        rebarRows.push({ id: nextRebarId++, dia: 12, label: 'Additional Bar Line', lengthM: 6.0, qty: 10 });
        renderRebarRows();
        calculateRebar();
      });
    }

    const presetBtn = document.getElementById('rebar-preset-slab');
    if (presetBtn) {
      presetBtn.addEventListener('click', () => {
        rebarRows = [
          { id: nextRebarId++, dia: 12, label: 'Suspended Slab Main Bars', lengthM: 9.2, qty: 42 },
          { id: nextRebarId++, dia: 10, label: 'Slab Top/Distribution Steel', lengthM: 12.0, qty: 30 },
          { id: nextRebarId++, dia: 16, label: 'Ring & Tie Beams (Main)', lengthM: 12.0, qty: 16 },
          { id: nextRebarId++, dia: 16, label: 'RC Columns (Main)', lengthM: 4.5, qty: 48 },
          { id: nextRebarId++, dia: 8, label: 'Beam/Column Links (Stirrups)', lengthM: 1.3, qty: 260 }
        ];
        renderRebarRows();
        calculateRebar();
      });
    }

    [
      'stair-rise-total', 'stair-target-riser', 'stair-tread', 'stair-width', 'stair-waist', 'stair-layout'
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', calculateStair);
      if (el) el.addEventListener('change', calculateStair);
    });

    [
      'tile-area', 'tile-size', 'tile-waste',
      'paint-area', 'paint-openings', 'paint-coats', 'paint-coverage',
      'roof-len', 'roof-wid', 'roof-pitch', 'roof-overhang', 'roof-eff-w',
      'mas-len', 'mas-hgt', 'mas-open', 'mas-type'
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', calculateFinishes);
      if (el) el.addEventListener('change', calculateFinishes);
    });

    const csvBtn = document.getElementById('eng-export-csv');
    if (csvBtn) csvBtn.addEventListener('click', exportEngineeringCsv);

    const printBtn = document.getElementById('eng-print-btn');
    if (printBtn) printBtn.addEventListener('click', () => window.print());

    window.addEventListener('apex:currency', () => {
      calculateConcrete();
      calculateRebar();
    });

    calculateConcrete();
    calculateRebar();
    calculateStair();
    calculateFinishes();
  });
})();