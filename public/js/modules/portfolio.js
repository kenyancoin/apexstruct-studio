/* ==========================================================================
   ApexStruct Studio — Portfolio Gallery, Shortlist & Side-by-Side Compare
   Restored cleanly to match public/portfolio.html, data/projects.js,
   core/api.js, and core/ui.js.
   ========================================================================== */

import { PROJECTS_DATA, PROJECT_CATEGORIES, buildProjectSvg } from "../data/projects.js";
import { Api } from "../core/api.js";
import {
  escapeHtml,
  formatMoney,
  getCurrency,
  openModal,
  showToast
} from "../core/ui.js";

const BOOKMARKS_KEY = "apex_portfolio_bookmarks_v1";
const MAX_COMPARE = 3;

const state = {
  projects: Array.isArray(PROJECTS_DATA) ? [...PROJECTS_DATA] : [],
  category: "all",
  query: "",
  sort: "featured",
  bookmarksOnly: false,
  bookmarks: new Set(),
  compareIds: []
};

function byId(id) {
  return document.getElementById(id);
}

/* --------------------------------------------------------------------------
   Defensive Field Readers (safe across seed/API variations)
   -------------------------------------------------------------------------- */
function getProjectId(p) {
  return String(p.id || p.code || p.slug || p.title || "");
}

function getArea(p) {
  return Number(p.areaSqm != null ? p.areaSqm : (p.area != null ? p.area : (p.grossArea || 0)));
}

function getBudgetUSD(p) {
  return Number(
    p.budgetUSD != null
      ? p.budgetUSD
      : (p.costUSD != null ? p.costUSD : (p.estimatedCostUSD != null ? p.estimatedCostUSD : (p.budget || 0)))
  );
}

function getDuration(p) {
  if (p.durationLabel) return String(p.durationLabel);
  const m = Number(p.durationMonths != null ? p.durationMonths : (p.duration || 0));
  return m > 0 ? `${m} months` : "—";
}

function getCategoryValue(cat) {
  if (typeof cat === "string") return cat;
  return String(cat.id || cat.slug || cat.value || cat.key || cat.label || "all");
}

function getCategoryLabel(cat) {
  if (typeof cat === "string") {
    if (cat.toLowerCase() === "all") return "All Projects";
    return cat.charAt(0).toUpperCase() + cat.slice(1);
  }
  return String(cat.label || cat.name || cat.id || "All");
}

function getProjectCategoryKey(p) {
  return String(p.category || p.sector || p.type || "").toLowerCase();
}

function getCostSplit(p) {
  const split = p.costSplit || p.breakdown || p.costBreakdown || null;
  if (split && Array.isArray(split) && split.length) {
    return split.map((item) => ({
      label: String(item.label || item.name || item.section || "Item"),
      pct: Number(item.pct != null ? item.pct : (item.percent != null ? item.percent : item.value || 0))
    }));
  }
  if (split && typeof split === "object") {
    return Object.keys(split).map((key) => ({
      label: key.charAt(0).toUpperCase() + key.slice(1),
      pct: Number(split[key] || 0)
    }));
  }
  /* Sensible architectural benchmark fallback if project omits explicit split */
  return [
    { label: "Substructure & Frame", pct: 38 },
    { label: "Masonry & Envelope", pct: 22 },
    { label: "MEP & Services", pct: 18 },
    { label: "Finishes & Joinery", pct: 16 },
    { label: "Preliminaries & Site", pct: 6 }
  ];
}

function safeRenderSvg(project) {
  try {
    if (typeof buildProjectSvg === "function") {
      return buildProjectSvg(project);
    }
  } catch (_err) {
    // Fall through to clean minimal fallback SVG.
  }
  return `
    <svg viewBox="0 0 400 220" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeHtml(project.title || "Project elevation")}">
      <rect width="400" height="220" fill="#0f172a"/>
      <rect x="60" y="70" width="280" height="110" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
      <rect x="90" y="95" width="50" height="35" fill="#38bdf8" fill-opacity="0.35"/>
      <rect x="175" y="95" width="50" height="35" fill="#38bdf8" fill-opacity="0.35"/>
      <rect x="260" y="95" width="50" height="35" fill="#38bdf8" fill-opacity="0.35"/>
      <rect x="180" y="140" width="40" height="40" fill="#d97706"/>
      <text x="200" y="46" fill="#cbd5e1" font-size="13" font-family="monospace" text-anchor="middle">${escapeHtml(project.code || "APEXSTRUCT")}</text>
    </svg>
  `;
}

/* --------------------------------------------------------------------------
   Bookmarks Persistence (Api + safe localStorage sync)
   -------------------------------------------------------------------------- */
function loadBookmarks() {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) {
        state.bookmarks = new Set(arr.map(String));
      }
    }
  } catch (_err) {
    state.bookmarks = new Set();
  }

  if (Api && typeof Api.getBookmarks === "function") {
    try {
      const remote = Api.getBookmarks();
      if (Array.isArray(remote) && remote.length) {
        remote.forEach((id) => state.bookmarks.add(String(id)));
      }
    } catch (_err) {
      // Ignore sync error cleanly.
    }
  }
}

function saveBookmarks() {
  const arr = Array.from(state.bookmarks);
  try {
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(arr));
  } catch (_err) {
    // Ignore quota errors.
  }
}

function toggleBookmark(id) {
  const key = String(id);
  if (state.bookmarks.has(key)) {
    state.bookmarks.delete(key);
    showToast("Removed from Shortlist", "Project removed from your saved shortlist.", "info", 2000);
  } else {
    state.bookmarks.add(key);
    showToast("Saved to Shortlist", "Project bookmarked for quick comparison.", "success", 2000);
  }
  saveBookmarks();

  if (Api && typeof Api.toggleBookmark === "function") {
    try {
      Api.toggleBookmark(key);
    } catch (_err) {
      // Local bookmark already updated.
    }
  }

  renderProjects();
}

/* --------------------------------------------------------------------------
   Fetch Live Projects (API overrides seed if available)
   -------------------------------------------------------------------------- */
async function loadProjects() {
  if (Api && typeof Api.getProjects === "function") {
    try {
      const res = await Api.getProjects();
      const list = Array.isArray(res)
        ? res
        : (res && Array.isArray(res.projects) ? res.projects : null);
      if (list && list.length) {
        state.projects = list;
      }
    } catch (_err) {
      // Keep bundled PROJECTS_DATA fallback seamlessly.
    }
  }
}

/* --------------------------------------------------------------------------
   Filter & Sort
   -------------------------------------------------------------------------- */
function getFilteredProjects() {
  const q = state.query.trim().toLowerCase();
  const cat = state.category.toLowerCase();

  let list = state.projects.filter((p) => {
    const id = getProjectId(p);
    if (state.bookmarksOnly && !state.bookmarks.has(id)) {
      return false;
    }
    if (cat && cat !== "all" && getProjectCategoryKey(p) !== cat) {
      return false;
    }
    if (q) {
      const hay = [
        p.title,
        p.code,
        p.location,
        p.category,
        p.sector,
        p.client,
        p.summary,
        p.description
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  switch (state.sort) {
    case "year-desc":
      list = [...list].sort((a, b) => Number(b.year || 0) - Number(a.year || 0));
      break;
    case "cost-desc":
      list = [...list].sort((a, b) => getBudgetUSD(b) - getBudgetUSD(a));
      break;
    case "area-desc":
      list = [...list].sort((a, b) => getArea(b) - getArea(a));
      break;
    case "featured":
    default:
      list = [...list].sort((a, b) => {
        const fa = a.featured ? 1 : 0;
        const fb = b.featured ? 1 : 0;
        if (fb !== fa) return fb - fa;
        return Number(b.year || 0) - Number(a.year || 0);
      });
      break;
  }

  return list;
}

/* --------------------------------------------------------------------------
   Render Category Filter Chips
   -------------------------------------------------------------------------- */
function renderCategoryChips() {
  const mount = byId("portfolio-category-chips");
  if (!mount) return;

  const rawCats = Array.isArray(PROJECT_CATEGORIES) && PROJECT_CATEGORIES.length
    ? PROJECT_CATEGORIES
    : ["all", "residential", "commercial", "mixed-use", "industrial", "hospitality", "civic"];

  const hasAll = rawCats.some((c) => getCategoryValue(c).toLowerCase() === "all");
  const categories = hasAll ? rawCats : ["all", ...rawCats];

  mount.innerHTML = categories
    .map((cat) => {
      const val = getCategoryValue(cat);
      const label = getCategoryLabel(cat);
      const active = val.toLowerCase() === state.category.toLowerCase();
      return `
        <button type="button" class="filter-chip ${active ? "is-active" : ""}" data-cat="${escapeHtml(val)}">
          ${escapeHtml(label)}
        </button>
      `;
    })
    .join("");

  mount.querySelectorAll("[data-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.category = btn.getAttribute("data-cat") || "all";
      renderCategoryChips();
      renderProjects();
    });
  });
}

/* --------------------------------------------------------------------------
   Render Project Cards Grid
   -------------------------------------------------------------------------- */
function renderProjects() {
  const grid = byId("portfolio-grid");
  const countEl = byId("portfolio-count");
  if (!grid) return;

  const curr = getCurrency();
  const list = getFilteredProjects();

  if (countEl) {
    countEl.textContent = `Showing ${list.length} of ${state.projects.length} projects${state.bookmarksOnly ? " (Shortlist)" : ""}`;
  }

  if (!list.length) {
    grid.innerHTML = `
      <div class="card" style="grid-column:1 / -1;">
        <div class="card-body text-center" style="padding:2.5rem 1rem;">
          <h4>No matching projects found</h4>
          <p class="text-sm text-muted mt-2">Try clearing your search query, choosing "All Projects", or turning off Shortlist Only.</p>
        </div>
      </div>
    `;
    return;
  }

  grid.innerHTML = list
    .map((p) => {
      const id = getProjectId(p);
      const isBookmarked = state.bookmarks.has(id);
      const isCompared = state.compareIds.includes(id);
      const area = getArea(p);
      const budget = getBudgetUSD(p);
      const status = p.status || "Completed";
      const statusClass = /progress|construction|active/i.test(status) ? "badge-warning" : "badge-success";

      return `
        <article class="card project-card" data-project-id="${escapeHtml(id)}" style="display:flex;flex-direction:column;overflow:hidden;">
          <div class="project-card-media" style="position:relative;aspect-ratio:16/10;background:#0b1929;overflow:hidden;cursor:pointer;" data-open-case="${escapeHtml(id)}">
            ${safeRenderSvg(p)}
            <div style="position:absolute;top:10px;left:10px;display:flex;gap:6px;flex-wrap:wrap;">
              <span class="badge badge-brand">${escapeHtml(p.code || "APX")}</span>
              <span class="badge ${statusClass}">${escapeHtml(status)}</span>
            </div>
            <button type="button"
              class="btn btn-xs ${isBookmarked ? "btn-primary" : "btn-outline-light"}"
              data-bookmark-id="${escapeHtml(id)}"
              title="${isBookmarked ? "Remove from shortlist" : "Save to shortlist"}"
              style="position:absolute;top:10px;right:10px;">
              ${isBookmarked ? "★ Saved" : "☆ Save"}
            </button>
          </div>

          <div class="card-body" style="display:flex;flex-direction:column;flex:1;gap:10px;">
            <div>
              <div class="text-xs mono text-muted uppercase">${escapeHtml(p.category || p.sector || "Architecture")} &bull; ${escapeHtml(p.location || "Kenya")} &bull; ${escapeHtml(p.year || "")}</div>
              <h3 class="mt-1" style="font-size:1.1rem;cursor:pointer;" data-open-case="${escapeHtml(id)}">${escapeHtml(p.title || "Untitled Project")}</h3>
              <p class="text-sm text-muted mt-1" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">
                ${escapeHtml(p.summary || p.description || "Structural engineering and architectural design-build commission.")}
              </p>
            </div>

            <div class="grid grid-3 gap-2" style="margin-top:auto;padding-top:10px;border-top:1px solid var(--border-default, rgba(148,163,184,0.22));font-size:0.78rem;">
              <div>
                <div class="text-muted">Area</div>
                <strong class="mono">${area > 0 ? `${area.toLocaleString("en-US")} m²` : "—"}</strong>
              </div>
              <div>
                <div class="text-muted">Budget</div>
                <strong class="mono">${budget > 0 ? escapeHtml(formatMoney(budget, curr, true)) : "—"}</strong>
              </div>
              <div>
                <div class="text-muted">Duration</div>
                <strong class="mono">${escapeHtml(getDuration(p))}</strong>
              </div>
            </div>

            <div class="flex items-center justify-between gap-2 pt-2">
              <button type="button" class="btn btn-primary btn-sm" data-open-case="${escapeHtml(id)}">Case Study</button>
              <label class="check-label text-xs" style="cursor:pointer;">
                <input type="checkbox" data-compare-id="${escapeHtml(id)}" ${isCompared ? "checked" : ""} />
                <span>Compare</span>
              </label>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  /* Bind Card Events */
  grid.querySelectorAll("[data-open-case]").forEach((el) => {
    el.addEventListener("click", () => {
      const id = el.getAttribute("data-open-case");
      const proj = state.projects.find((p) => getProjectId(p) === id);
      if (proj) openCaseStudyModal(proj);
    });
  });

  grid.querySelectorAll("[data-bookmark-id]").forEach((btn) => {
    btn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      toggleBookmark(btn.getAttribute("data-bookmark-id"));
    });
  });

  grid.querySelectorAll("[data-compare-id]").forEach((cb) => {
    cb.addEventListener("change", () => {
      const id = cb.getAttribute("data-compare-id");
      if (cb.checked) {
        if (state.compareIds.length >= MAX_COMPARE) {
          cb.checked = false;
          showToast("Limit Reached", `You can compare up to ${MAX_COMPARE} projects side by side.`, "warning");
          return;
        }
        if (!state.compareIds.includes(id)) state.compareIds.push(id);
      } else {
        state.compareIds = state.compareIds.filter((cid) => cid !== id);
      }
      renderCompareTray();
    });
  });
}

/* --------------------------------------------------------------------------
   Case Study Modal (w/ Cost Split Allocation Bars)
   -------------------------------------------------------------------------- */
function openCaseStudyModal(project) {
  const curr = getCurrency();
  const area = getArea(project);
  const budget = getBudgetUSD(project);
  const ratePerSqm = area > 0 && budget > 0 ? budget / area : 0;
  const split = getCostSplit(project);
  const barColors = ["#0284c7", "#d97706", "#10b981", "#6366f1", "#64748b"];

  const highlights = Array.isArray(project.highlights || project.features || project.scope)
    ? (project.highlights || project.features || project.scope)
    : [];

  const splitHtml = split
    .map((item, idx) => {
      const pct = Math.max(0, Math.min(100, Number(item.pct || 0)));
      return `
        <div style="margin-bottom:8px;">
          <div class="flex justify-between text-xs mb-1">
            <span>${escapeHtml(item.label)}</span>
            <strong class="mono">${pct}%${budget > 0 ? ` (${escapeHtml(formatMoney(budget * (pct / 100), curr, true))})` : ""}</strong>
          </div>
          <div style="height:8px;border-radius:999px;background:rgba(148,163,184,0.2);overflow:hidden;">
            <div style="height:100%;width:${pct}%;border-radius:999px;background:${barColors[idx % barColors.length]};"></div>
          </div>
        </div>
      `;
    })
    .join("");

  const highlightsHtml = highlights.length
    ? `<ul style="padding-left:1.2rem;margin:0.5rem 0 0;font-size:0.88rem;line-height:1.6;">
        ${highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}
       </ul>`
    : "";

  const boqParams = new URLSearchParams({
    area: String(Math.round(area || 240)),
    type: /comm|office/i.test(getProjectCategoryKey(project)) ? "commercial" : (/ind/i.test(getProjectCategoryKey(project)) ? "industrial" : "residential"),
    name: `${project.title || "Similar Build"} Concept`
  });

  const rfqParams = new URLSearchParams({
    area: String(Math.round(area || 240)),
    budget: String(Math.round(budget || 0)),
    type: getProjectCategoryKey(project) || "residential"
  });

  openModal({
    size: "lg",
    title: project.title || "Project Case Study",
    subtitle: `${project.code || "APX"} • ${project.location || "Kenya"} • ${project.year || ""}`,
    bodyHtml: `
      <div style="border-radius:10px;overflow:hidden;background:#0b1929;margin-bottom:16px;">
        ${safeRenderSvg(project)}
      </div>

      <div class="grid grid-4 gap-3 mb-4">
        <div class="kpi-card"><div class="kpi-label">Built Area</div><div class="kpi-value text-lg">${area > 0 ? `${area.toLocaleString("en-US")} m²` : "—"}</div></div>
        <div class="kpi-card"><div class="kpi-label">Est. Budget</div><div class="kpi-value text-lg">${budget > 0 ? escapeHtml(formatMoney(budget, curr, true)) : "—"}</div></div>
        <div class="kpi-card"><div class="kpi-label">Rate / m²</div><div class="kpi-value text-lg">${ratePerSqm > 0 ? escapeHtml(formatMoney(ratePerSqm, curr)) : "—"}</div></div>
        <div class="kpi-card"><div class="kpi-label">Schedule</div><div class="kpi-value text-lg">${escapeHtml(getDuration(project))}</div></div>
      </div>

      <p class="text-sm" style="line-height:1.65;margin-bottom:14px;">
        ${escapeHtml(project.summary || project.description || "")}
      </p>

      <div class="grid grid-2 gap-4">
        <div>
          <h5 class="mb-2">Cost Allocation Split</h5>
          ${splitHtml}
        </div>
        <div>
          <h5 class="mb-2">Project Facts</h5>
          <div class="text-xs flex flex-col gap-1">
            <div><span class="text-muted">Client:</span> <strong>${escapeHtml(project.client || "Confidential Developer")}</strong></div>
            <div><span class="text-muted">Sector:</span> <strong>${escapeHtml(project.category || project.sector || "—")}</strong></div>
            <div><span class="text-muted">Floors:</span> <strong>${escapeHtml(project.floors || project.storeys || "—")}</strong></div>
            <div><span class="text-muted">Status:</span> <strong>${escapeHtml(project.status || "Completed")}</strong></div>
            ${project.structuralSystem ? `<div><span class="text-muted">Structure:</span> <strong>${escapeHtml(project.structuralSystem)}</strong></div>` : ""}
          </div>
          ${highlightsHtml ? `<h5 class="mt-4 mb-1">Key Engineering Highlights</h5>${highlightsHtml}` : ""}
        </div>
      </div>
    `,
    footerHtml: `
      <a href="calculator.html?${boqParams.toString()}" class="btn btn-secondary btn-sm">Estimate Similar BOQ</a>
      <a href="contact.html?${rfqParams.toString()}" class="btn btn-primary btn-sm">Request Similar Quote &rarr;</a>
    `
  });
}

/* --------------------------------------------------------------------------
   Floating Comparison Tray & Side-by-Side Modal
   -------------------------------------------------------------------------- */
function renderCompareTray() {
  const tray = byId("compare-tray");
  const itemsWrap = byId("compare-items");
  if (!tray || !itemsWrap) return;

  const selected = state.compareIds
    .map((id) => state.projects.find((p) => getProjectId(p) === id))
    .filter(Boolean);

  if (selected.length === 0) {
    tray.classList.remove("is-visible", "is-open", "is-active");
    itemsWrap.innerHTML = "";
    return;
  }

  tray.classList.add("is-visible", "is-open", "is-active");
  itemsWrap.innerHTML = selected
    .map((p) => {
      const id = getProjectId(p);
      return `
        <span class="badge badge-brand" style="display:inline-flex;align-items:center;gap:6px;">
          ${escapeHtml(p.code || p.title)}
          <button type="button" data-remove-compare="${escapeHtml(id)}" aria-label="Remove from compare" style="background:none;border:0;color:inherit;cursor:pointer;font-weight:700;padding:0;">&times;</button>
        </span>
      `;
    })
    .join("");

  itemsWrap.querySelectorAll("[data-remove-compare]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-remove-compare");
      state.compareIds = state.compareIds.filter((cid) => cid !== id);
      renderCompareTray();
      renderProjects();
    });
  });
}

function openCompareModal() {
  const selected = state.compareIds
    .map((id) => state.projects.find((p) => getProjectId(p) === id))
    .filter(Boolean);

  if (selected.length < 2) {
    showToast("Select 2–3 Projects", "Check at least 2 projects to compare side by side.", "info");
    return;
  }

  const curr = getCurrency();
  const headers = selected.map((p) => `<th>${escapeHtml(p.title || p.code)}</th>`).join("");

  function row(label, fn) {
    return `<tr><td><strong>${escapeHtml(label)}</strong></td>${selected.map((p) => `<td>${fn(p)}</td>`).join("")}</tr>`;
  }

  openModal({
    size: "xl",
    title: "Side-by-Side Project Comparison",
    subtitle: `Comparing ${selected.length} architectural commissions in ${curr}`,
    bodyHtml: `
      <div class="table-wrap">
        <table class="table table-striped">
          <thead><tr><th>Metric</th>${headers}</tr></thead>
          <tbody>
            ${row("Code", (p) => `<span class="mono">${escapeHtml(p.code || "—")}</span>`)}
            ${row("Sector", (p) => escapeHtml(p.category || p.sector || "—"))}
            ${row("Location", (p) => escapeHtml(p.location || "—"))}
            ${row("Year", (p) => escapeHtml(p.year || "—"))}
            ${row("Status", (p) => escapeHtml(p.status || "Completed"))}
            ${row("Gross Built Area", (p) => `<span class="mono">${getArea(p).toLocaleString("en-US")} m²</span>`)}
            ${row("Total Budget", (p) => `<strong class="mono">${escapeHtml(formatMoney(getBudgetUSD(p), curr))}</strong>`)}
            ${row("Cost per m²", (p) => {
              const a = getArea(p);
              const b = getBudgetUSD(p);
              return `<span class="mono">${a > 0 && b > 0 ? escapeHtml(formatMoney(b / a, curr)) : "—"}</span>`;
            })}
            ${row("Floors / Storeys", (p) => escapeHtml(p.floors || p.storeys || "—"))}
            ${row("Duration", (p) => escapeHtml(getDuration(p)))}
          </tbody>
        </table>
      </div>
    `,
    footerHtml: `<a href="contact.html" class="btn btn-primary btn-sm">Request Consultation on These Builds &rarr;</a>`
  });
}

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", async () => {
  loadBookmarks();
  renderCategoryChips();
  await loadProjects();
  renderProjects();
  renderCompareTray();

  const searchInput = byId("portfolio-search");
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      state.query = searchInput.value;
      renderProjects();
    });
  }

  const sortSel = byId("portfolio-sort");
  if (sortSel) {
    sortSel.addEventListener("change", () => {
      state.sort = sortSel.value;
      renderProjects();
    });
  }

  const bmOnly = byId("portfolio-bookmarks-only");
  if (bmOnly) {
    bmOnly.addEventListener("change", () => {
      state.bookmarksOnly = bmOnly.checked;
      renderProjects();
    });
  }

  const compareOpen = byId("compare-open-btn");
  if (compareOpen) compareOpen.addEventListener("click", openCompareModal);

  const compareClear = byId("compare-clear-btn");
  if (compareClear) {
    compareClear.addEventListener("click", () => {
      state.compareIds = [];
      renderCompareTray();
      renderProjects();
    });
  }

  window.addEventListener("apex:currency", () => {
    renderProjects();
    renderCompareTray();
  });
});