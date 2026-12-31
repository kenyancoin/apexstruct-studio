/* ==========================================================================
   ApexStruct Studio — BOQ & Construction Cost Estimator Engine (ES Module)
   Rebuilt cleanly to match public/js/data/materials.js, core/ui.js,
   core/charts.js, core/api.js + Upgrade #2 Compound & Yard -> BOQ tab
   + Automatic #tab-... URL hash tab activation (e.g. #tab-compound-boq).
   ========================================================================== */

import {
  BUILDING_TYPES,
  CONCRETE_MIXES,
  CURRENCIES,
  FINISH_TIERS,
  MASONRY_TYPES,
  MATERIAL_CATALOG,
  REGION_MULTIPLIERS,
  ROOFING_SYSTEMS,
  SOIL_CONDITIONS,
  UNIT_RATES_USD
} from "../data/materials.js";
import { Api } from "../core/api.js";
import { renderDonutChart } from "../core/charts.js";
import {
  downloadFile,
  escapeHtml,
  formatDate,
  formatMoney,
  getCurrency,
  showToast
} from "../core/ui.js";

const SNAPSHOTS_KEY = "apex_saved_estimates_local_v1";
const FEE_RATE = 0.085;

const SECTION_COLORS = {
  Substructure: "#0284c7",
  Superstructure: "#0f172a",
  Masonry: "#d97706",
  Roofing: "#b45309",
  Envelope: "#6366f1",
  Finishes: "#10b981",
  MEP: "#14b8a6",
  Upgrades: "#8b5cf6",
  Labor: "#64748b"
};

let lastCalcResult = null;
let lastCompoundResult = null;

function byId(id) {
  return document.getElementById(id);
}

function getNum(id, fallback = 0) {
  const el = byId(id);
  if (!el) return fallback;
  const val = parseFloat(el.value);
  return Number.isFinite(val) ? val : fallback;
}

function getVal(id, fallback = "") {
  const el = byId(id);
  return el ? el.value : fallback;
}

function getChecked(id) {
  const el = byId(id);
  return Boolean(el && el.checked);
}

function round(val, dec = 1) {
  const factor = Math.pow(10, dec);
  return Math.round(val * factor) / factor;
}

function populateSelect(id, mapObj, defaultKey) {
  const el = byId(id);
  if (!el || !mapObj) return;
  const keys = Object.keys(mapObj);
  el.innerHTML = keys
    .map((key) => {
      const entry = mapObj[key];
      const label = entry.label || key;
      return `<option value="${escapeHtml(key)}">${escapeHtml(label)}</option>`;
    })
    .join("");
  if (defaultKey && mapObj[defaultKey]) {
    el.value = defaultKey;
  }
}

function applyUrlDeepLink() {
  const params = new URLSearchParams(window.location.search);
  const areaParam = parseFloat(params.get("area"));
  if (Number.isFinite(areaParam) && areaParam >= 20) {
    const areaInput = byId("calc-area");
    const areaRange = byId("calc-area-range");
    if (areaInput) areaInput.value = String(Math.round(areaParam));
    if (areaRange) areaRange.value = String(Math.min(5000, Math.max(40, Math.round(areaParam))));
  }

  const floorsParam = parseInt(params.get("floors"), 10);
  if (Number.isFinite(floorsParam) && floorsParam >= 1 && floorsParam <= 40) {
    const floorsInput = byId("calc-floors");
    if (floorsInput) floorsInput.value = String(floorsParam);
  }

  const typeParam = params.get("type");
  if (typeParam && BUILDING_TYPES[typeParam] && byId("calc-building-type")) {
    byId("calc-building-type").value = typeParam;
  }

  const tierParam = params.get("tier");
  if (tierParam && FINISH_TIERS[tierParam] && byId("calc-finish-tier")) {
    byId("calc-finish-tier").value = tierParam;
  }

  const nameParam = params.get("name");
  if (nameParam && byId("calc-project-name")) {
    byId("calc-project-name").value = nameParam;
  }
}

/* --------------------------------------------------------------------------
   Hash-Based Tab Activation (e.g. calculator.html#tab-compound-boq)
   -------------------------------------------------------------------------- */
function activateTabById(targetId, shouldScroll = true) {
  if (!targetId) return false;
  const tabBtn = document.querySelector(`[data-tab-target="${targetId}"]`);
  const panel = byId(targetId);
  if (!tabBtn || !panel) return false;

  const group = tabBtn.closest("[data-tabs]");
  if (group) {
    group.querySelectorAll("[data-tab-target]").forEach((btn) => {
      btn.classList.toggle("is-active", btn === tabBtn);
    });
  }

  const scope = tabBtn.closest("[data-tab-scope]") || document;
  scope.querySelectorAll(".tab-panel").forEach((item) => {
    item.classList.toggle("is-active", item.id === targetId);
  });

  if (targetId === "tab-compound-boq") {
    renderCompoundBoqTab();
  }

  window.dispatchEvent(new CustomEvent("apex:tabchange", { detail: { targetId } }));

  if (shouldScroll) {
    const scrollAnchor = group || panel;
    scrollAnchor.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  return true;
}

function activateTabFromHash() {
  const rawHash = (window.location.hash || "").replace(/^#/, "").trim();
  if (!rawHash) return;

  const allowedTabs = new Set([
    "tab-boq-lines",
    "tab-material-qty",
    "tab-rate-catalog",
    "tab-saved-snapshots",
    "tab-compound-boq"
  ]);

  if (allowedTabs.has(rawHash)) {
    activateTabById(rawHash, true);
  }
}

/* --------------------------------------------------------------------------
   Core BOQ Computation
   -------------------------------------------------------------------------- */
function computeBoq() {
  const projectName = (getVal("calc-project-name") || "Concept Design Feasibility").trim();
  const typeKey = BUILDING_TYPES[getVal("calc-building-type")] ? getVal("calc-building-type") : "residential";
  const tierKey = FINISH_TIERS[getVal("calc-finish-tier")] ? getVal("calc-finish-tier") : "standard";
  const regionKey = REGION_MULTIPLIERS[getVal("calc-region")] ? getVal("calc-region") : "suburban";
  const soilKey = SOIL_CONDITIONS[getVal("calc-soil")] ? getVal("calc-soil") : "normal";
  const mixKey = CONCRETE_MIXES[getVal("calc-concrete-mix")] ? getVal("calc-concrete-mix") : "C25";
  const masonryKey = MASONRY_TYPES[getVal("calc-masonry-type")] ? getVal("calc-masonry-type") : "machineStone200";
  const roofKey = ROOFING_SYSTEMS[getVal("calc-roof-system")] ? getVal("calc-roof-system") : "boxProfile";

  const bType = BUILDING_TYPES[typeKey];
  const tier = FINISH_TIERS[tierKey];
  const region = REGION_MULTIPLIERS[regionKey];
  const soil = SOIL_CONDITIONS[soilKey];
  const mix = CONCRETE_MIXES[mixKey];
  const masonry = MASONRY_TYPES[masonryKey];
  const roof = ROOFING_SYSTEMS[roofKey];

  const areaSqm = Math.max(20, Math.min(50000, getNum("calc-area", 280)));
  const floors = Math.max(1, Math.min(40, Math.round(getNum("calc-floors", 2))));
  const wastePct = Math.max(0, Math.min(25, getNum("calc-waste", 7)));
  const contingencyPct = Math.max(0, Math.min(30, getNum("calc-contingency", 10)));
  const solarKwp = Math.max(0, Math.min(500, getNum("calc-solar-kwp", 0)));
  const cisternKl = Math.max(0, Math.min(500, getNum("calc-cistern-kl", 0)));
  const elevatorStops = Math.max(0, Math.min(40, Math.round(getNum("calc-elevator-stops", 0))));
  const includeSmartHome = getChecked("calc-smart-home");
  const includeFees = getChecked("calc-include-fees");

  const wasteMult = 1 + wastePct / 100;
  const specMult = tier.multiplier * region.multiplier;
  const footprintSqm = areaSqm / floors;

  /* Structural Quantities */
  const concreteM3 = areaSqm * bType.concreteFactor * wasteMult * (1 + (soil.foundationMult - 1) * 0.25);
  const cementBags = Math.ceil(concreteM3 * mix.cementBagsPerM3);
  const sandTons = concreteM3 * mix.sandTonPerM3;
  const ballastTons = concreteM3 * mix.ballastTonPerM3;
  const rebarKg = areaSqm * bType.steelFactorKg * wasteMult * (1 + (floors - 1) * 0.025);
  const rebarTons = rebarKg / 1000;

  const wallAreaSqm = areaSqm * bType.masonryFactorSqm * wasteMult;
  const wallUnits = Math.ceil(wallAreaSqm * masonry.unitsPerSqm);
  const roofAreaSqm = footprintSqm * Math.max(bType.roofAreaMultiplier, 0.35) * roof.wasteFactor;
  const glazingSqm = areaSqm * 0.16;
  const excavationM3 = footprintSqm * 0.85 * soil.foundationMult;
  const hardcoreM3 = footprintSqm * 0.3 * wasteMult;
  const formworkSqm = concreteM3 * 5.2;

  /* Line Items */
  const lines = [];
  function pushLine(section, description, qty, unit, unitRateUSD) {
    if (qty <= 0 || unitRateUSD <= 0) return;
    const cleanQty = round(qty, qty >= 100 ? 0 : 1);
    const amountUSD = cleanQty * unitRateUSD;
    lines.push({ section, description, qty: cleanQty, unit, unitRateUSD, amountUSD });
  }

  /* Substructure */
  pushLine("Substructure", `Excavation & Earthworks (${soil.label})`, excavationM3, "m³", UNIT_RATES_USD.excavationPerM3 * region.multiplier * soil.foundationMult);
  pushLine("Substructure", "Hardcore Filling & Compaction", hardcoreM3, "m³", UNIT_RATES_USD.hardcorePerM3 * region.multiplier);
  pushLine("Substructure", "DPM / Waterproofing Membrane", footprintSqm * 1.15, "m²", UNIT_RATES_USD.dpmPerSqm * region.multiplier);

  /* Superstructure */
  pushLine("Superstructure", `Reinforced Concrete (${mix.label})`, concreteM3, "m³", mix.unitRateUSD * region.multiplier);
  pushLine("Superstructure", "High-Yield Deformed Rebar (Y8–Y25)", rebarKg, "kg", UNIT_RATES_USD.rebarPerKg * region.multiplier);
  pushLine("Superstructure", "Structural Formwork & Propping", formworkSqm, "m²", UNIT_RATES_USD.formworkPerSqm * region.multiplier);

  /* Masonry & Walling */
  pushLine("Masonry", `${masonry.label} incl. Mortar`, wallAreaSqm, "m²", masonry.installedRateUSD * region.multiplier);

  /* Roofing */
  pushLine("Roofing", roof.label, roofAreaSqm, "m²", roof.ratePerSqmUSD * specMult);

  /* Envelope / Glazing */
  pushLine("Envelope", "Windows, External Doors & Curtain Glazing", glazingSqm, "m²", UNIT_RATES_USD.glazingPerSqm * specMult);

  /* Finishes */
  pushLine("Finishes", "Internal & External Plastering / Render", wallAreaSqm * 1.85, "m²", UNIT_RATES_USD.plasterPerSqm * specMult);
  pushLine("Finishes", "Primer & Multi-Coat Painting", wallAreaSqm * 1.9, "m²", UNIT_RATES_USD.paintPerSqm * specMult);
  pushLine("Finishes", "Porcelain / Floor Finishes & Joinery", areaSqm * wasteMult, "m²", UNIT_RATES_USD.porcelainTilePerSqm * specMult);

  /* MEP & Services */
  const mepAllowanceUSD = areaSqm * bType.baseRatePerSqmUSD * bType.mepRatio * specMult;
  pushLine("MEP", "Plumbing, Drainage, Electrical & Fire Services", areaSqm, "m²", mepAllowanceUSD / areaSqm);

  /* Optional Upgrades */
  if (solarKwp > 0) {
    pushLine("Upgrades", `Hybrid Solar PV Array & Inverter (${solarKwp} kWp)`, solarKwp, "kWp", UNIT_RATES_USD.solarPerKwP * region.multiplier);
  }
  if (cisternKl > 0) {
    pushLine("Upgrades", `Rainwater Harvesting Cistern (${cisternKl * 1000} L)`, cisternKl, "1000L", UNIT_RATES_USD.rainwaterCisternPer1000L * region.multiplier);
  }
  if (elevatorStops > 0) {
    pushLine("Upgrades", `Passenger Elevator Supply & Commissioning (${elevatorStops} stops)`, elevatorStops, "stop", UNIT_RATES_USD.elevatorPerStop * region.multiplier);
  }
  if (includeSmartHome) {
    pushLine("Upgrades", "Smart Lighting, Security & KNX/BMS Hub", 1, "lot", UNIT_RATES_USD.smartHomeBasePackage * tier.multiplier * region.multiplier);
  }

  /* Contractor Preliminaries, Labor & Supervision */
  const materialsSubtotalUSD = lines.reduce((sum, l) => sum + l.amountUSD, 0);
  const laborAllowanceUSD = materialsSubtotalUSD * bType.laborRatio;
  pushLine("Labor", "Preliminaries, Site Supervision, Labor & Plant", 1, "lot", laborAllowanceUSD);

  /* Totals */
  const subtotalUSD = lines.reduce((sum, l) => sum + l.amountUSD, 0);
  const contingencyUSD = subtotalUSD * (contingencyPct / 100);
  const feesUSD = includeFees ? subtotalUSD * FEE_RATE : 0;
  const grandTotalUSD = subtotalUSD + contingencyUSD + feesUSD;
  const ratePerSqmUSD = grandTotalUSD / areaSqm;
  const durationMonths = Math.max(4, Math.round(bType.typicalMonthsBase * Math.pow(areaSqm / 250, 0.28) + (floors - 1) * 0.9));

  /* Group by Section for Donut Chart */
  const sectionTotals = {};
  lines.forEach((line) => {
    sectionTotals[line.section] = (sectionTotals[line.section] || 0) + line.amountUSD;
  });

  const segments = Object.keys(sectionTotals).map((sec) => ({
    label: sec,
    value: sectionTotals[sec],
    color: SECTION_COLORS[sec] || "#64748b"
  }));

  /* Also store summary in Project Store bridge if loaded */
  const result = {
    projectName,
    typeKey,
    typeLabel: bType.label,
    tierKey,
    tierLabel: tier.label,
    regionKey,
    soilKey,
    mixKey,
    masonryKey,
    roofKey,
    areaSqm,
    floors,
    wastePct,
    contingencyPct,
    includeFees,
    subtotalUSD,
    contingencyUSD,
    feesUSD,
    grandTotalUSD,
    ratePerSqmUSD,
    durationMonths,
    lines,
    segments,
    quantities: {
      concreteM3,
      cementBags,
      rebarTons,
      sandTons,
      ballastTons,
      wallUnits,
      roofAreaSqm,
      glazingSqm
    },
    createdAt: new Date().toISOString()
  };

  lastCalcResult = result;
  if (window.ApexProjectStore && typeof window.ApexProjectStore.saveLatestBoq === "function") {
    window.ApexProjectStore.saveLatestBoq(result);
  }
  return result;
}

/* --------------------------------------------------------------------------
   Render Functions
   -------------------------------------------------------------------------- */
function renderBoqUI(res) {
  const curr = getCurrency();

  /* Right summary banner */
  byId("boq-grand-total").textContent = formatMoney(res.grandTotalUSD, curr);
  byId("boq-rate-sqm").textContent = `${formatMoney(res.ratePerSqmUSD, curr)} / m²`;
  byId("boq-duration").textContent = `~${res.durationMonths} months`;
  byId("boq-subtotal").textContent = formatMoney(res.subtotalUSD, curr);
  byId("boq-contingency-lbl").textContent = `Contingency (${res.contingencyPct}%)`;
  byId("boq-contingency-val").textContent = formatMoney(res.contingencyUSD, curr);
  byId("boq-fees-val").textContent = res.includeFees ? formatMoney(res.feesUSD, curr) : "Excluded";

  /* BOQ Table */
  const tbody = byId("boq-table-body");
  const tfoot = byId("boq-table-foot");
  if (tbody) {
    tbody.innerHTML = res.lines
      .map((line) => `
        <tr>
          <td><span class="badge">${escapeHtml(line.section)}</span></td>
          <td>${escapeHtml(line.description)}</td>
          <td class="num mono">${line.qty.toLocaleString("en-US")}</td>
          <td>${escapeHtml(line.unit)}</td>
          <td class="num mono">${escapeHtml(formatMoney(line.unitRateUSD, curr))}</td>
          <td class="num mono"><strong>${escapeHtml(formatMoney(line.amountUSD, curr))}</strong></td>
        </tr>
      `)
      .join("");
  }

  if (tfoot) {
    tfoot.innerHTML = `
      <tr>
        <td colspan="5"><strong>Direct Construction Subtotal</strong></td>
        <td class="num mono"><strong>${escapeHtml(formatMoney(res.subtotalUSD, curr))}</strong></td>
      </tr>
      <tr>
        <td colspan="5">Contingency Reserve (${res.contingencyPct}%)</td>
        <td class="num mono">${escapeHtml(formatMoney(res.contingencyUSD, curr))}</td>
      </tr>
      <tr>
        <td colspan="5">Design, Structural &amp; QS Fees (${res.includeFees ? "8.5%" : "Excluded"})</td>
        <td class="num mono">${escapeHtml(res.includeFees ? formatMoney(res.feesUSD, curr) : "—")}</td>
      </tr>
      <tr>
        <td colspan="5"><strong>ESTIMATED TURNKEY TOTAL</strong></td>
        <td class="num mono"><strong>${escapeHtml(formatMoney(res.grandTotalUSD, curr))}</strong></td>
      </tr>
    `;
  }

  /* Material Take-Off Tab */
  const q = res.quantities;
  byId("qty-concrete").textContent = `${round(q.concreteM3, 1).toLocaleString("en-US")} m³`;
  byId("qty-cement").textContent = `${q.cementBags.toLocaleString("en-US")} bags`;
  byId("qty-rebar").textContent = `${round(q.rebarTons, 2).toLocaleString("en-US")} tons`;
  byId("qty-sand").textContent = `${round(q.sandTons, 1).toLocaleString("en-US")} tons`;
  byId("qty-ballast").textContent = `${round(q.ballastTons, 1).toLocaleString("en-US")} tons`;
  byId("qty-blocks").textContent = `${q.wallUnits.toLocaleString("en-US")} units`;
  byId("qty-roof").textContent = `${round(q.roofAreaSqm, 0).toLocaleString("en-US")} m²`;
  byId("qty-glazing").textContent = `${round(q.glazingSqm, 0).toLocaleString("en-US")} m²`;

  /* Donut Chart & Legend */
  const canvas = byId("boq-donut-canvas");
  if (canvas) {
    renderDonutChart(canvas, res.segments, {
      height: 220,
      centerLabel: "DIRECT COST",
      centerValue: formatMoney(res.subtotalUSD, curr, true)
    });
  }

  const legend = byId("boq-chart-legend");
  if (legend) {
    const total = res.subtotalUSD || 1;
    legend.innerHTML = res.segments
      .map((seg) => {
        const pct = Math.round((seg.value / total) * 100);
        return `
          <div class="flex justify-between items-center text-xs" style="padding:4px 0;">
            <span class="flex items-center gap-2">
              <span style="width:10px;height:10px;border-radius:3px;background:${seg.color};display:inline-block;"></span>
              <span>${escapeHtml(seg.label)}</span>
            </span>
            <span class="mono fw-medium">${pct}% (${escapeHtml(formatMoney(seg.value, curr, true))})</span>
          </div>
        `;
      })
      .join("");
  }
}

function renderCatalog(filterText = "") {
  const tbody = byId("material-catalog-body");
  if (!tbody) return;
  const curr = getCurrency();
  const q = filterText.trim().toLowerCase();

  const rows = MATERIAL_CATALOG.filter((item) => {
    if (!q) return true;
    return (
      item.code.toLowerCase().includes(q) ||
      item.name.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.spec.toLowerCase().includes(q)
    );
  });

  tbody.innerHTML = rows.length
    ? rows
        .map((item) => `
          <tr>
            <td class="mono fw-medium">${escapeHtml(item.code)}</td>
            <td><strong>${escapeHtml(item.name)}</strong></td>
            <td><span class="badge">${escapeHtml(item.category)}</span></td>
            <td class="text-xs text-muted">${escapeHtml(item.spec)}</td>
            <td>${escapeHtml(item.unit)}</td>
            <td class="num mono">${escapeHtml(formatMoney(item.rateUSD, curr))}</td>
          </tr>
        `)
        .join("")
    : `<tr><td colspan="6" class="text-muted text-center">No materials matched "${escapeHtml(filterText)}".</td></tr>`;
}

/* --------------------------------------------------------------------------
   Saved Snapshots (Api with safe localStorage fallback)
   -------------------------------------------------------------------------- */
function readLocalSnapshots() {
  try {
    const raw = localStorage.getItem(SNAPSHOTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (_err) {
    return [];
  }
}

function writeLocalSnapshots(list) {
  try {
    localStorage.setItem(SNAPSHOTS_KEY, JSON.stringify(list));
  } catch (_err) {
    // Ignore quota errors gracefully.
  }
}

async function fetchSnapshots() {
  if (Api && typeof Api.getEstimates === "function") {
    try {
      const remote = await Api.getEstimates();
      if (Array.isArray(remote) && remote.length) return remote;
    } catch (_err) {
      // Fall through to local snapshot storage.
    }
  }
  return readLocalSnapshots();
}

async function saveCurrentSnapshot() {
  if (!lastCalcResult) return;
  const ref = `BOQ-${Date.now().toString(36).toUpperCase().slice(-6)}`;
  const payload = {
    id: ref,
    reference: ref,
    ref,
    projectName: lastCalcResult.projectName,
    buildingType: lastCalcResult.typeLabel,
    finishTier: lastCalcResult.tierLabel,
    areaSqm: lastCalcResult.areaSqm,
    floors: lastCalcResult.floors,
    totalUSD: Math.round(lastCalcResult.grandTotalUSD),
    createdAt: new Date().toISOString()
  };

  let savedRemotely = false;
  if (Api && typeof Api.saveEstimate === "function") {
    try {
      await Api.saveEstimate(payload);
      savedRemotely = true;
    } catch (_err) {
      savedRemotely = false;
    }
  }

  if (!savedRemotely) {
    const local = readLocalSnapshots();
    local.unshift(payload);
    writeLocalSnapshots(local.slice(0, 40));
  }

  showToast("Snapshot Saved", `${payload.projectName} (${payload.reference}) saved.`, "success");
  await renderSavedSnapshots();
}

async function renderSavedSnapshots() {
  const tbody = byId("saved-estimates-body");
  if (!tbody) return;
  const curr = getCurrency();
  const rows = await fetchSnapshots();

  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-muted text-center">No saved snapshots yet. Click <strong>Save Estimate Snapshot</strong> in the sidebar to record one.</td></tr>`;
    return;
  }

  tbody.innerHTML = rows
    .map((item) => {
      const ref = item.reference || item.ref || item.id || "—";
      const name = item.projectName || item.title || "Untitled Estimate";
      const spec = item.finishTier || item.tier || item.buildingType || "Standard";
      const area = Number(item.areaSqm || item.area || 0);
      const totalUSD = Number(item.totalUSD || item.grandTotalUSD || item.estimatedCostUSD || 0);
      const dateStr = item.createdAt ? formatDate(item.createdAt) : "—";
      return `
        <tr>
          <td class="mono fw-medium">${escapeHtml(ref)}</td>
          <td><strong>${escapeHtml(name)}</strong></td>
          <td>${escapeHtml(spec)}</td>
          <td class="num mono">${area.toLocaleString("en-US")} m²</td>
          <td class="num mono"><strong>${escapeHtml(formatMoney(totalUSD, curr))}</strong></td>
          <td class="text-xs text-muted">${escapeHtml(dateStr)}</td>
        </tr>
      `;
    })
    .join("");
}

/* --------------------------------------------------------------------------
   Upgrade #2: Smart "Compound & Yard -> BOQ" Tab Integration
   -------------------------------------------------------------------------- */
function renderCompoundBoqTab() {
  const mount = byId("compound-boq-mount");
  if (!mount) return;

  if (!window.ApexCompoundBoq) {
    mount.innerHTML = `<div class="alert alert-info">Compound BOQ module not loaded. Verify <code>js/modules/compound-boq.js</code> is present.</div>`;
    return;
  }

  const design = window.ApexCompoundBoq.readAutosave();
  if (!design) {
    lastCompoundResult = null;
    mount.innerHTML = `
      <div class="alert alert-info">
        <div>
          <strong>No Active CAD Design Detected:</strong> Open <a href="studio.html">2D CAD Studio</a>, load the <strong>Full Gated Compound &amp; Yard</strong> template (or draw your own rooms, perimeter walls, lawn, paving &amp; pool), then come back and click <strong>Pull From CAD Studio</strong>.
        </div>
      </div>
    `;
    return;
  }

  const tierRaw = getVal("calc-finish-tier", "standard");
  const mappedTier = tierRaw === "premium" ? "executive" : (window.ApexCompoundBoq.TIER_MULTIPLIERS[tierRaw] ? tierRaw : "standard");
  const floors = Math.max(1, Math.min(8, Math.round(getNum("calc-floors", 1))));
  const contingencyPct = Math.max(0, Math.min(30, getNum("calc-contingency", 10)));
  const profFeePct = getChecked("calc-include-fees") ? 8.5 : 0;

  lastCompoundResult = window.ApexCompoundBoq.estimateHouseAndCompound(design, {
    tier: mappedTier,
    floors,
    currency: getCurrency(),
    contingencyPct,
    profFeePct
  });

  mount.innerHTML = window.ApexCompoundBoq.renderSummaryHtml(lastCompoundResult);
}

/* --------------------------------------------------------------------------
   Export CSV
   -------------------------------------------------------------------------- */
function exportMainBoqCsv() {
  if (!lastCalcResult) return;
  const curr = getCurrency();
  const rate = (CURRENCIES[curr] && CURRENCIES[curr].rate) ? CURRENCIES[curr].rate : 1;

  const esc = (v) => {
    const s = String(v == null ? "" : v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };

  const rows = [
    ["Project", lastCalcResult.projectName, "Currency", curr, "Area (m2)", lastCalcResult.areaSqm],
    [],
    ["Section", "Work Description", "Qty", "Unit", `Unit Rate (${curr})`, `Amount (${curr})`]
  ];

  lastCalcResult.lines.forEach((line) => {
    rows.push([
      line.section,
      line.description,
      line.qty,
      line.unit,
      Math.round(line.unitRateUSD * rate),
      Math.round(line.amountUSD * rate)
    ]);
  });

  rows.push([]);
  rows.push(["Summary", "Direct Construction Subtotal", "", "", "", Math.round(lastCalcResult.subtotalUSD * rate)]);
  rows.push(["Summary", `Contingency (${lastCalcResult.contingencyPct}%)`, "", "", "", Math.round(lastCalcResult.contingencyUSD * rate)]);
  rows.push(["Summary", "Design & Engineering Fees", "", "", "", Math.round(lastCalcResult.feesUSD * rate)]);
  rows.push(["TOTAL", "Estimated Turnkey Cost", "", "", "", Math.round(lastCalcResult.grandTotalUSD * rate)]);

  const csv = rows.map((r) => r.map(esc).join(",")).join("\r\n");
  const slug = lastCalcResult.projectName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "apexstruct-boq";
  downloadFile(`${slug}-${new Date().toISOString().slice(0, 10)}.csv`, csv, "text/csv;charset=utf-8");
  showToast("CSV Exported", "BOQ spreadsheet downloaded.", "success");
}

function recalculateAll() {
  const result = computeBoq();
  renderBoqUI(result);
  renderCatalog(getVal("catalog-search"));
  renderCompoundBoqTab();
}

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  populateSelect("calc-building-type", BUILDING_TYPES, "residential");
  populateSelect("calc-finish-tier", FINISH_TIERS, "standard");
  populateSelect("calc-region", REGION_MULTIPLIERS, "suburban");
  populateSelect("calc-soil", SOIL_CONDITIONS, "normal");
  populateSelect("calc-concrete-mix", CONCRETE_MIXES, "C25");
  populateSelect("calc-masonry-type", MASONRY_TYPES, "machineStone200");
  populateSelect("calc-roof-system", ROOFING_SYSTEMS, "boxProfile");

  applyUrlDeepLink();

  /* Sync numeric area input & range slider */
  const areaInput = byId("calc-area");
  const areaRange = byId("calc-area-range");
  if (areaInput && areaRange) {
    areaInput.addEventListener("input", () => {
      const num = parseFloat(areaInput.value) || 40;
      areaRange.value = String(Math.min(5000, Math.max(40, num)));
    });
    areaRange.addEventListener("input", () => {
      areaInput.value = areaRange.value;
      recalculateAll();
    });
  }

  document.querySelectorAll("[data-calc-input]").forEach((el) => {
    el.addEventListener("input", recalculateAll);
    el.addEventListener("change", recalculateAll);
  });

  const searchInput = byId("catalog-search");
  if (searchInput) {
    searchInput.addEventListener("input", () => renderCatalog(searchInput.value));
  }

  const saveBtn = byId("calc-save-btn");
  if (saveBtn) saveBtn.addEventListener("click", saveCurrentSnapshot);

  const csvBtn = byId("calc-export-csv");
  if (csvBtn) csvBtn.addEventListener("click", exportMainBoqCsv);

  const printBtn = byId("calc-print");
  if (printBtn) printBtn.addEventListener("click", () => window.print());

  const rfqBtn = byId("calc-send-rfq");
  if (rfqBtn) {
    rfqBtn.addEventListener("click", () => {
      if (!lastCalcResult) return;
      const params = new URLSearchParams({
        area: String(Math.round(lastCalcResult.areaSqm)),
        type: lastCalcResult.typeKey,
        budget: String(Math.round(lastCalcResult.grandTotalUSD))
      });
      window.location.href = `contact.html?${params.toString()}`;
    });
  }

  const compRefresh = byId("compound-boq-refresh");
  if (compRefresh) {
    compRefresh.addEventListener("click", () => {
      renderCompoundBoqTab();
      showToast("Compound BOQ Updated", "Pulled latest layout from CAD Studio autosave.", "info");
    });
  }

  const compCsv = byId("compound-boq-csv");
  if (compCsv) {
    compCsv.addEventListener("click", () => {
      if (!lastCompoundResult || !window.ApexCompoundBoq) {
        showToast("No CAD Layout", "Save or load a design in CAD Studio first.", "warning");
        return;
      }
      const csv = window.ApexCompoundBoq.exportCsv(lastCompoundResult);
      downloadFile(`apexstruct-compound-boq-${new Date().toISOString().slice(0, 10)}.csv`, csv, "text/csv;charset=utf-8");
      showToast("Compound CSV Exported", "House + Compound BOQ downloaded.", "success");
    });
  }

  /* Keep URL hash in sync when user clicks tabs manually */
  window.addEventListener("apex:tabchange", (ev) => {
    const id = ev.detail && ev.detail.targetId;
    if (id && window.history && window.history.replaceState) {
      window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}#${id}`);
    }
    if (id === "tab-compound-boq") {
      renderCompoundBoqTab();
    }
  });

  window.addEventListener("hashchange", activateTabFromHash);

  window.addEventListener("apex:currency", () => {
    recalculateAll();
    renderSavedSnapshots();
  });

  recalculateAll();
  renderSavedSnapshots();

  /* Defer slightly so ui.js finishes bootApp() / initTabs() first */
  setTimeout(activateTabFromHash, 80);
});