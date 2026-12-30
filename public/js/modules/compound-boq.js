/* ==========================================================================
   ApexStruct Studio — Smart "Compound & Yard -> BOQ" Auto-Estimator
   Upgrade #2
   Reads CAD JSON (apex_cad_autosave_v1 or passed design object) using
   PPM = 40 (1 meter = 40 world pixels) and computes a complete categorized
   House + Perimeter + Yard + Amenities + MEP Bill of Quantities in USD/KES/
   EUR/GBP/AED with CSV export & HTML summary rendering.
   ========================================================================== */
(function (global) {
  'use strict';

  const PPM = 40;
  const AUTOSAVE_KEY = 'apex_cad_autosave_v1';

  const FALLBACK_CURRENCIES = {
    USD: { symbol: '$', rate: 1, decimals: 0, label: 'USD' },
    KES: { symbol: 'KES ', rate: 129.5, decimals: 0, label: 'KES' },
    EUR: { symbol: '€', rate: 0.92, decimals: 0, label: 'EUR' },
    GBP: { symbol: '£', rate: 0.79, decimals: 0, label: 'GBP' },
    AED: { symbol: 'AED ', rate: 3.67, decimals: 0, label: 'AED' }
  };

  const TIER_MULTIPLIERS = {
    economy: { label: 'Economy Finish', mult: 0.80, houseRateUsd: 420 },
    standard: { label: 'Standard Quality', mult: 1.00, houseRateUsd: 560 },
    executive: { label: 'Executive Modern', mult: 1.28, houseRateUsd: 740 },
    luxury: { label: 'Luxury Architectural', mult: 1.65, houseRateUsd: 980 }
  };

  /* Indicative benchmark rates in USD (converted dynamically to active currency). */
  const UNIT_RATES_USD = {
    perimeterWallPerM: 145,       // 2.4m stone/block wall + coping + foundation
    fencePerM: 68,                // steel/timber/mesh perimeter fence w/ concrete posts
    mainGateEach: 1850,           // sliding/swing steel gate + concrete pillars
    pedGateEach: 420,             // pedestrian steel access gate
    guardHouseEach: 4800,         // masonry guard house w/ window & door
    pavingPerSqm: 26,             // cabro block paving w/ compacted base & kerbs
    lawnPerSqm: 8.5,              // topsoil dressing + Kikuyu grass turfing
    gardenBedPerSqm: 18,          // raised planter + shrubs/edging
    porchPatioPerSqm: 165,        // tiled concrete porch/veranda w/ slab
    parkingBayPerSqm: 34,         // reinforced paved bay w/ wheel stops
    carportEach: 3400,            // steel canopy carport structure
    garageEach: 9500,             // enclosed masonry garage w/ shutter door
    poolPerSqm: 620,              // reinforced tiled pool shell + filtration
    jacuzziEach: 5800,            // outdoor spa tub + plumbing
    gazeboEach: 4200,             // timber/steel pergola gazebo + base
    bbqEach: 1650,                // built-in masonry outdoor BBQ/kitchenette
    playgroundEach: 2400,         // turf safety pad + play structure
    treeEach: 45,                 // mature ornamental/fruit tree planted
    palmEach: 110,                // ornamental palm tree planted
    hedgePerM: 16,                // perimeter trimmed hedge planting
    solarPanelEach: 460,          // panel + share of inverter/mounting
    waterTankEach: 1250,          // elevated tank + stand + piping
    generatorEach: 6800,          // standby generator + concrete plinth + changeover
    acUnitEach: 780,              // split-unit AC supply & installation
    septicTankEach: 3200,         // masonry/biodigester septic system
    staircaseEach: 2600,          // reinforced concrete staircase allowance
    doorEach: 320,                // timber/steel door set & hardware
    windowEach: 280               // aluminium glazed window unit
  };

  function getCurrencies() {
    if (global.CURRENCIES && typeof global.CURRENCIES === 'object') {
      return global.CURRENCIES;
    }
    return FALLBACK_CURRENCIES;
  }

  function getActiveCurrency() {
    try {
      const saved = global.localStorage.getItem('apex_currency')
        || global.localStorage.getItem('currency')
        || 'KES';
      const currs = getCurrencies();
      return currs[saved] ? saved : 'KES';
    } catch (_err) {
      return 'KES';
    }
  }

  function formatMoney(amountUsd, currencyCode) {
    const currs = getCurrencies();
    const code = currencyCode && currs[currencyCode] ? currencyCode : getActiveCurrency();
    const spec = currs[code] || FALLBACK_CURRENCIES.USD;
    const rate = Number(spec.rate || 1);
    const val = Number(amountUsd || 0) * rate;
    const decimals = typeof spec.decimals === 'number' ? spec.decimals : 0;
    const formatted = Math.round(val * Math.pow(10, decimals)) / Math.pow(10, decimals);
    return `${spec.symbol || `${code} `}${formatted.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    })}`;
  }

  function readAutosave() {
    try {
      const raw = global.localStorage.getItem(AUTOSAVE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (_err) {
      return null;
    }
  }

  function objDimensionsMeters(obj) {
    const wPx = Math.abs(Number(obj.w || obj.width || 0));
    const hPx = Math.abs(Number(obj.h || obj.height || obj.d || obj.depth || 0));
    return {
      wM: wPx / PPM,
      hM: hPx / PPM,
      areaSqm: (wPx * hPx) / (PPM * PPM),
      lengthM: Math.max(wPx, hPx) / PPM
    };
  }

  function wallLengthMeters(wall) {
    const x1 = Number(wall.x1 || 0);
    const y1 = Number(wall.y1 || 0);
    const x2 = Number(wall.x2 || 0);
    const y2 = Number(wall.y2 || 0);
    return Math.hypot(x2 - x1, y2 - y1) / PPM;
  }

  function analyzeDesign(design) {
    const d = design && typeof design === 'object' ? design : {};
    const rooms = Array.isArray(d.rooms) ? d.rooms : [];
    const walls = Array.isArray(d.walls) ? d.walls : [];
    const doors = Array.isArray(d.doors) ? d.doors : [];
    const windows = Array.isArray(d.windows) ? d.windows : [];
    const columns = Array.isArray(d.columns) ? d.columns : [];
    const stairs = Array.isArray(d.stairs) ? d.stairs : [];
    const objects = Array.isArray(d.furniture)
      ? d.furniture
      : (Array.isArray(d.objects) ? d.objects : []);

    const metrics = {
      roomCount: rooms.length,
      houseFootprintSqm: 0,
      roomSchedule: [],
      wallCount: walls.length,
      totalWallLengthM: 0,
      perimeterWallM: 0,
      fenceM: 0,
      mainGates: 0,
      pedGates: 0,
      guardHouses: 0,
      pavingSqm: 0,
      lawnSqm: 0,
      gardenBedSqm: 0,
      porchPatioSqm: 0,
      parkingBaySqm: 0,
      carports: 0,
      garages: 0,
      poolSqm: 0,
      jacuzzis: 0,
      gazebos: 0,
      bbqs: 0,
      playgrounds: 0,
      trees: 0,
      palms: 0,
      hedgeM: 0,
      solarPanels: 0,
      waterTanks: 0,
      generators: 0,
      acUnits: 0,
      septicTanks: 0,
      doors: doors.length,
      windows: windows.length,
      columns: columns.length,
      stairs: stairs.length,
      totalObjects: objects.length
    };

    rooms.forEach((room, idx) => {
      const wM = Math.abs(Number(room.w || room.width || 0)) / PPM;
      const hM = Math.abs(Number(room.h || room.height || 0)) / PPM;
      const area = wM * hM;
      metrics.houseFootprintSqm += area;
      metrics.roomSchedule.push({
        index: idx + 1,
        label: String(room.label || room.name || `Room ${idx + 1}`).trim(),
        widthM: Math.round(wM * 100) / 100,
        depthM: Math.round(hM * 100) / 100,
        areaSqm: Math.round(area * 100) / 100
      });
    });

    walls.forEach((wall) => {
      const len = wallLengthMeters(wall);
      metrics.totalWallLengthM += len;
      if (wall.isPerimeter || String(wall.type || '').toLowerCase() === 'perimeter') {
        metrics.perimeterWallM += len;
      }
    });

    objects.forEach((obj) => {
      const kind = String(obj.kind || obj.type || '').trim();
      const dim = objDimensionsMeters(obj);

      switch (kind) {
        case 'perimeterWall':
          metrics.perimeterWallM += dim.lengthM;
          break;
        case 'fence':
          metrics.fenceM += dim.lengthM;
          break;
        case 'gate':
          metrics.mainGates += 1;
          break;
        case 'pedGate':
          metrics.pedGates += 1;
          break;
        case 'guardHouse':
          metrics.guardHouses += 1;
          break;
        case 'paving':
          metrics.pavingSqm += dim.areaSqm;
          break;
        case 'lawn':
          metrics.lawnSqm += dim.areaSqm;
          break;
        case 'gardenBed':
          metrics.gardenBedSqm += dim.areaSqm;
          break;
        case 'porch':
        case 'patio':
        case 'steps':
          metrics.porchPatioSqm += dim.areaSqm;
          break;
        case 'parkingBay':
          metrics.parkingBaySqm += dim.areaSqm;
          break;
        case 'carport':
          metrics.carports += 1;
          break;
        case 'garage':
          metrics.garages += 1;
          break;
        case 'pool':
          metrics.poolSqm += dim.areaSqm;
          break;
        case 'jacuzzi':
          metrics.jacuzzis += 1;
          break;
        case 'gazebo':
          metrics.gazebos += 1;
          break;
        case 'bbq':
          metrics.bbqs += 1;
          break;
        case 'playground':
          metrics.playgrounds += 1;
          break;
        case 'tree':
          metrics.trees += 1;
          break;
        case 'palmTree':
          metrics.palms += 1;
          break;
        case 'hedge':
          metrics.hedgeM += dim.lengthM;
          break;
        case 'solar':
          metrics.solarPanels += 1;
          break;
        case 'waterTank':
          metrics.waterTanks += 1;
          break;
        case 'generator':
          metrics.generators += 1;
          break;
        case 'acUnit':
          metrics.acUnits += 1;
          break;
        case 'septicTank':
          metrics.septicTanks += 1;
          break;
        default:
          break;
      }
    });

    /* Round continuous quantities to clean decimals. */
    const round1 = (n) => Math.round(n * 10) / 10;
    metrics.houseFootprintSqm = round1(metrics.houseFootprintSqm);
    metrics.totalWallLengthM = round1(metrics.totalWallLengthM);
    metrics.perimeterWallM = round1(metrics.perimeterWallM);
    metrics.fenceM = round1(metrics.fenceM);
    metrics.pavingSqm = round1(metrics.pavingSqm);
    metrics.lawnSqm = round1(metrics.lawnSqm);
    metrics.gardenBedSqm = round1(metrics.gardenBedSqm);
    metrics.porchPatioSqm = round1(metrics.porchPatioSqm);
    metrics.parkingBaySqm = round1(metrics.parkingBaySqm);
    metrics.poolSqm = round1(metrics.poolSqm);
    metrics.hedgeM = round1(metrics.hedgeM);

    return metrics;
  }

  function estimateHouseAndCompound(design, options) {
    const opts = options || {};
    const tierKey = TIER_MULTIPLIERS[opts.tier] ? opts.tier : 'standard';
    const tier = TIER_MULTIPLIERS[tierKey];
    const floors = Math.max(1, Math.min(8, Number(opts.floors || 1)));
    const currency = opts.currency || getActiveCurrency();
    const contingencyPct = Number(opts.contingencyPct != null ? opts.contingencyPct : 10);
    const profFeePct = Number(opts.profFeePct != null ? opts.profFeePct : 8);

    const metrics = analyzeDesign(design);
    const effectiveFootprint = metrics.houseFootprintSqm > 0
      ? metrics.houseFootprintSqm
      : Number(opts.fallbackAreaSqm || 0);
    const totalGfa = Math.round(effectiveFootprint * floors * 10) / 10;

    const lines = [];
    function addLine(category, item, qty, unit, unitRateUsd) {
      if (!qty || qty <= 0) return;
      const roundedQty = Math.round(qty * 10) / 10;
      const adjRate = unitRateUsd * tier.mult;
      const amountUsd = roundedQty * adjRate;
      lines.push({
        category,
        item,
        qty: roundedQty,
        unit,
        rateUsd: adjRate,
        amountUsd
      });
    }

    /* Section A: Main Building */
    if (totalGfa > 0) {
      lines.push({
        category: 'Main Building',
        item: `Building Construction (${floors} ${floors === 1 ? 'Storey' : 'Storeys'}, ${tier.label})`,
        qty: totalGfa,
        unit: 'm²',
        rateUsd: tier.houseRateUsd,
        amountUsd: totalGfa * tier.houseRateUsd
      });
    }
    if (floors > 1 && metrics.stairs === 0 && totalGfa > 0) {
      addLine('Main Building', 'Reinforced Concrete Staircase Allowance', floors - 1, 'flights', UNIT_RATES_USD.staircaseEach);
    } else if (metrics.stairs > 0) {
      addLine('Main Building', 'Reinforced Concrete Staircase(s)', metrics.stairs, 'flights', UNIT_RATES_USD.staircaseEach);
    }

    /* Section B: Perimeter & Security */
    addLine('Perimeter & Security', 'Stone/Masonry Perimeter Wall (2.4m incl. foundation & coping)', metrics.perimeterWallM, 'm', UNIT_RATES_USD.perimeterWallPerM);
    addLine('Perimeter & Security', 'Perimeter Fence (Posts & Mesh/Steel)', metrics.fenceM, 'm', UNIT_RATES_USD.fencePerM);
    addLine('Perimeter & Security', 'Main Vehicular Steel Gate & Pillars', metrics.mainGates, 'no.', UNIT_RATES_USD.mainGateEach);
    addLine('Perimeter & Security', 'Pedestrian Access Gate', metrics.pedGates, 'no.', UNIT_RATES_USD.pedGateEach);
    addLine('Perimeter & Security', 'Security Guard House', metrics.guardHouses, 'no.', UNIT_RATES_USD.guardHouseEach);

    /* Section C: Hardscape & Landscaping */
    addLine('Yard & Hardscape', 'Cabro / Block Paving & Kerbs', metrics.pavingSqm, 'm²', UNIT_RATES_USD.pavingPerSqm);
    addLine('Yard & Hardscape', 'Parking Bay Reinforced Surfacing', metrics.parkingBaySqm, 'm²', UNIT_RATES_USD.parkingBayPerSqm);
    addLine('Yard & Hardscape', 'Grass Lawn / Turfing & Topsoil', metrics.lawnSqm, 'm²', UNIT_RATES_USD.lawnPerSqm);
    addLine('Yard & Hardscape', 'Garden Beds & Edging', metrics.gardenBedSqm, 'm²', UNIT_RATES_USD.gardenBedPerSqm);
    addLine('Yard & Hardscape', 'Trimmed Perimeter Hedge', metrics.hedgeM, 'm', UNIT_RATES_USD.hedgePerM);
    addLine('Yard & Hardscape', 'Ornamental / Fruit Trees', metrics.trees, 'no.', UNIT_RATES_USD.treeEach);
    addLine('Yard & Hardscape', 'Ornamental Palm Trees', metrics.palms, 'no.', UNIT_RATES_USD.palmEach);

    /* Section D: Outdoor Structures & Amenities */
    addLine('Outdoor Amenities', 'Porch / Patio Tiled Deck Slab', metrics.porchPatioSqm, 'm²', UNIT_RATES_USD.porchPatioPerSqm);
    addLine('Outdoor Amenities', 'Steel Canopy Carport', metrics.carports, 'no.', UNIT_RATES_USD.carportEach);
    addLine('Outdoor Amenities', 'Enclosed Garage Structure', metrics.garages, 'no.', UNIT_RATES_USD.garageEach);
    addLine('Outdoor Amenities', 'Swimming Pool & Filtration Plant', metrics.poolSqm, 'm²', UNIT_RATES_USD.poolPerSqm);
    addLine('Outdoor Amenities', 'Outdoor Jacuzzi / Spa', metrics.jacuzzis, 'no.', UNIT_RATES_USD.jacuzziEach);
    addLine('Outdoor Amenities', 'Garden Gazebo / Pergola', metrics.gazebos, 'no.', UNIT_RATES_USD.gazeboEach);
    addLine('Outdoor Amenities', 'Built-In Outdoor BBQ Station', metrics.bbqs, 'no.', UNIT_RATES_USD.bbqEach);
    addLine('Outdoor Amenities', 'Children’s Playground Pad & Kit', metrics.playgrounds, 'no.', UNIT_RATES_USD.playgroundEach);

    /* Section E: MEP & Utilities */
    addLine('MEP & Utilities', 'Solar PV Panels & Inverter Allocation', metrics.solarPanels, 'no.', UNIT_RATES_USD.solarPanelEach);
    addLine('MEP & Utilities', 'Elevated Water Tank & Stand', metrics.waterTanks, 'no.', UNIT_RATES_USD.waterTankEach);
    addLine('MEP & Utilities', 'Standby Generator & Plinth', metrics.generators, 'no.', UNIT_RATES_USD.generatorEach);
    addLine('MEP & Utilities', 'Split-Unit Air Conditioning', metrics.acUnits, 'no.', UNIT_RATES_USD.acUnitEach);
    addLine('MEP & Utilities', 'Septic Tank / Biodigester System', metrics.septicTanks, 'no.', UNIT_RATES_USD.septicTankEach);

    const subtotalsByCategory = {};
    let directCostUsd = 0;
    let compoundOnlyUsd = 0;

    lines.forEach((line) => {
      directCostUsd += line.amountUsd;
      if (line.category !== 'Main Building') {
        compoundOnlyUsd += line.amountUsd;
      }
      subtotalsByCategory[line.category] = (subtotalsByCategory[line.category] || 0) + line.amountUsd;
    });

    const houseOnlyUsd = subtotalsByCategory['Main Building'] || 0;
    const contingencyUsd = directCostUsd * (contingencyPct / 100);
    const profFeeUsd = directCostUsd * (profFeePct / 100);
    const grandTotalUsd = directCostUsd + contingencyUsd + profFeeUsd;

    return {
      generatedAt: new Date().toISOString(),
      currency,
      tier: tierKey,
      tierLabel: tier.label,
      floors,
      totalGfaSqm: totalGfa,
      contingencyPct,
      profFeePct,
      metrics,
      lines,
      subtotalsByCategory,
      houseOnlyUsd,
      compoundOnlyUsd,
      directCostUsd,
      contingencyUsd,
      profFeeUsd,
      grandTotalUsd
    };
  }

  function escapeCsv(val) {
    const str = String(val == null ? '' : val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  function exportCsv(result) {
    if (!result || !Array.isArray(result.lines)) return '';
    const curr = result.currency || getActiveCurrency();
    const currs = getCurrencies();
    const rate = Number((currs[curr] || FALLBACK_CURRENCIES.USD).rate || 1);

    const rows = [
      ['Category', 'Item Description', 'Quantity', 'Unit', `Unit Rate (${curr})`, `Amount (${curr})`]
    ];

    result.lines.forEach((line) => {
      rows.push([
        line.category,
        line.item,
        line.qty,
        line.unit,
        Math.round(line.rateUsd * rate),
        Math.round(line.amountUsd * rate)
      ]);
    });

    rows.push([]);
    rows.push(['Summary', 'Main Building Subtotal', '', '', '', Math.round(result.houseOnlyUsd * rate)]);
    rows.push(['Summary', 'Compound, Yard & Utilities Subtotal', '', '', '', Math.round(result.compoundOnlyUsd * rate)]);
    rows.push(['Summary', `Contingency (${result.contingencyPct}%)`, '', '', '', Math.round(result.contingencyUsd * rate)]);
    rows.push(['Summary', `Professional Fees (${result.profFeePct}%)`, '', '', '', Math.round(result.profFeeUsd * rate)]);
    rows.push(['TOTAL', 'Estimated Grand Total', '', '', '', Math.round(result.grandTotalUsd * rate)]);

    return rows.map((row) => row.map(escapeCsv).join(',')).join('\r\n');
  }

  function escapeHtml(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderSummaryHtml(result) {
    if (!result) {
      return '<div class="upg-note-box">No CAD design found. Draw a floorplan or load the <strong>Full Gated Compound &amp; Yard</strong> template in CAD Studio first.</div>';
    }
    const curr = result.currency || getActiveCurrency();
    const rowsHtml = result.lines.map((line) => `
      <tr>
        <td>${escapeHtml(line.category)}</td>
        <td>${escapeHtml(line.item)}</td>
        <td class="is-num">${line.qty.toLocaleString('en-US')}</td>
        <td>${escapeHtml(line.unit)}</td>
        <td class="is-num">${escapeHtml(formatMoney(line.rateUsd, curr))}</td>
        <td class="is-num"><strong>${escapeHtml(formatMoney(line.amountUsd, curr))}</strong></td>
      </tr>
    `).join('');

    return `
      <div class="upg-grid-4" style="margin-bottom:16px;">
        <div class="upg-kpi-card">
          <div class="upg-kpi-label">House Floor Area</div>
          <div class="upg-kpi-value">${result.totalGfaSqm.toLocaleString('en-US')} m²</div>
          <div class="upg-kpi-sub">${result.floors} storey(s) &bull; ${result.metrics.roomCount} rooms</div>
        </div>
        <div class="upg-kpi-card">
          <div class="upg-kpi-label">Main Building</div>
          <div class="upg-kpi-value">${escapeHtml(formatMoney(result.houseOnlyUsd, curr))}</div>
          <div class="upg-kpi-sub">${escapeHtml(result.tierLabel)}</div>
        </div>
        <div class="upg-kpi-card">
          <div class="upg-kpi-label">Compound &amp; Yard</div>
          <div class="upg-kpi-value">${escapeHtml(formatMoney(result.compoundOnlyUsd, curr))}</div>
          <div class="upg-kpi-sub">Wall ${result.metrics.perimeterWallM}m &bull; Lawn ${result.metrics.lawnSqm}m² &bull; Paving ${result.metrics.pavingSqm}m²</div>
        </div>
        <div class="upg-kpi-card is-accent">
          <div class="upg-kpi-label">Grand Total (Est.)</div>
          <div class="upg-kpi-value">${escapeHtml(formatMoney(result.grandTotalUsd, curr))}</div>
          <div class="upg-kpi-sub">Incl. ${result.contingencyPct}% cont. + ${result.profFeePct}% fees</div>
        </div>
      </div>
      <div class="upg-table-wrap">
        <table class="upg-table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Item Description</th>
              <th class="is-num">Qty</th>
              <th>Unit</th>
              <th class="is-num">Rate</th>
              <th class="is-num">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml || '<tr><td colspan="6">No billable elements detected in this CAD layout yet.</td></tr>'}
            <tr class="is-subtotal">
              <td colspan="5">Contingency Reserve (${result.contingencyPct}%)</td>
              <td class="is-num">${escapeHtml(formatMoney(result.contingencyUsd, curr))}</td>
            </tr>
            <tr class="is-subtotal">
              <td colspan="5">Professional Fees &amp; Approvals (${result.profFeePct}%)</td>
              <td class="is-num">${escapeHtml(formatMoney(result.profFeeUsd, curr))}</td>
            </tr>
            <tr class="is-total">
              <td colspan="5">ESTIMATED GRAND TOTAL (HOUSE + COMPOUND)</td>
              <td class="is-num">${escapeHtml(formatMoney(result.grandTotalUsd, curr))}</td>
            </tr>
          </tbody>
        </table>
      </div>
    `;
  }

  global.ApexCompoundBoq = {
    PPM,
    TIER_MULTIPLIERS,
    UNIT_RATES_USD,
    getActiveCurrency,
    formatMoney,
    readAutosave,
    analyzeDesign,
    estimateHouseAndCompound,
    exportCsv,
    renderSummaryHtml
  };
})(window);