/* ==========================================================================
   ApexStruct Studio — Admin Console & CMS Controller
   Lead CRM pipeline, live analytics charts, portfolio CRUD, BOQ log & backups
   ========================================================================== */

import { Api } from "../core/api.js";
import { renderBarChart, renderLineChart } from "../core/charts.js";
import { downloadFile, escapeHtml, formatDate, formatMoney, showToast } from "../core/ui.js";

let adminSummary = null;

function setAdminAuthUI(isAuthed) {
  document.getElementById("admin-login-gate")?.classList.toggle("hidden", isAuthed);
  document.getElementById("admin-app-shell")?.classList.toggle("hidden", !isAuthed);
}

function bindAdminSidebar() {
  document.querySelectorAll("[data-admin-panel]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.adminPanel;
      document.querySelectorAll("[data-admin-panel]").forEach((b) => b.classList.toggle("is-active", b === btn));
      document.querySelectorAll(".app-panel").forEach((p) => p.classList.toggle("is-active", p.id === target));
      if (target === "admin-panel-overview" && adminSummary) renderCharts(adminSummary);
    });
  });
}

function renderCharts(summary) {
  const sectors = ["residential", "commercial", "mixed-use", "industrial", "hospitality", "civic"];
  const counts = sectors.map((sec) => summary.projects.filter((p) => p.category === sec).length);
  renderBarChart(
    document.getElementById("admin-sector-chart"),
    ["Res.", "Comm.", "Mixed", "Ind.", "Hosp.", "Civic"],
    counts,
    { color: "#d97706", height: 230 }
  );

  const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const base = Math.max(4, summary.totalInquiries);
  const trend = [base - 2, base, base + 2, base + 1, base + 4, base + 6].map((n) => Math.max(1, n));
  renderLineChart(document.getElementById("admin-leads-chart"), months, trend, {
    color: "#0284c7",
    height: 230
  });
}

function renderInquiriesTable(inquiries = []) {
  const tbody = document.getElementById("admin-inquiries-body");
  if (!tbody) return;
  if (!inquiries.length) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted p-6">No inquiries match your filter.</td></tr>`;
    return;
  }

  const statuses = ["New", "In Review", "Proposal Sent", "Won", "Archived"];
  tbody.innerHTML = inquiries
    .map(
      (inq) => `
      <tr>
        <td class="mono text-xs text-brand">${escapeHtml(inq.ref || inq.id)}</td>
        <td>
          <strong>${escapeHtml(inq.fullName)}</strong>
          <div class="text-xs text-muted">${escapeHtml(inq.email)}</div>
        </td>
        <td>
          <span class="text-xs">${escapeHtml(inq.service || inq.projectType)}</span>
          <div class="text-xs text-muted">${escapeHtml(inq.location || "—")}</div>
        </td>
        <td class="num">${inq.budget ? formatMoney(Number(inq.budget), undefined, true) : "TBD"}</td>
        <td>
          <select class="form-select" style="padding:4px 8px;font-size:12px;" data-status-id="${escapeHtml(inq.id)}">
            ${statuses.map((st) => `<option value="${st}" ${inq.status === st ? "selected" : ""}>${st}</option>`).join("")}
          </select>
        </td>
        <td class="text-xs text-muted">${escapeHtml(formatDate(inq.createdAt))}</td>
        <td class="num">
          <button type="button" class="btn btn-ghost btn-xs text-danger" data-del-inq="${escapeHtml(inq.id)}">Delete</button>
        </td>
      </tr>`
    )
    .join("");

  tbody.querySelectorAll("[data-status-id]").forEach((sel) => {
    sel.addEventListener("change", async () => {
      await Api.updateInquiryStatus(sel.dataset.statusId, sel.value);
      showToast("Status Updated", `Lead moved to "${sel.value}".`, "success", 2000);
      refreshAdmin();
    });
  });

  tbody.querySelectorAll("[data-del-inq]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("Delete this inquiry record?")) return;
      await Api.deleteInquiry(btn.dataset.delInq);
      showToast("Deleted", "Inquiry removed.", "info");
      refreshAdmin();
    });
  });
}

function renderProjectsTable(projects = []) {
  const tbody = document.getElementById("admin-projects-body");
  if (!tbody) return;
  tbody.innerHTML = projects
    .map(
      (p) => `
      <tr>
        <td class="mono text-xs text-brand">${escapeHtml(p.code)}</td>
        <td>
          <strong>${escapeHtml(p.title)}</strong>
          <div class="text-xs text-muted">${escapeHtml(p.location)}</div>
        </td>
        <td><span class="badge">${escapeHtml(p.categoryLabel || p.category)}</span></td>
        <td class="num">${Number(p.areaSqm).toLocaleString()} m²</td>
        <td class="num">${formatMoney(p.costUSD, undefined, true)}</td>
        <td><span class="badge ${p.status === "Completed" ? "badge-success" : "badge-warning"}">${escapeHtml(p.status)}</span></td>
        <td class="num">
          <button type="button" class="btn btn-ghost btn-xs text-danger" data-del-prj="${escapeHtml(p.id)}">Delete</button>
        </td>
      </tr>`
    )
    .join("");

  tbody.querySelectorAll("[data-del-prj]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("Remove this project from the portfolio?")) return;
      await Api.deleteProject(btn.dataset.delPrj);
      showToast("Removed", "Project deleted from portfolio catalog.", "info");
      refreshAdmin();
    });
  });
}

function renderEstimatesTable(estimates = []) {
  const tbody = document.getElementById("admin-estimates-body");
  if (!tbody) return;
  if (!estimates.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted p-6">No BOQ snapshots saved yet.</td></tr>`;
    return;
  }
  tbody.innerHTML = estimates
    .map(
      (e) => `
      <tr>
        <td class="mono text-xs text-brand">${escapeHtml(e.ref || e.id)}</td>
        <td><strong>${escapeHtml(e.projectName)}</strong></td>
        <td class="text-xs uppercase">${escapeHtml(e.buildingType)} • ${escapeHtml(e.finishTier)}</td>
        <td class="num">${Number(e.areaSqm).toLocaleString()} m²</td>
        <td class="num"><strong>${formatMoney(e.totalUSD)}</strong></td>
      </tr>`
    )
    .join("");
}

async function refreshAdmin() {
  const summary = await Api.getAdminSummary();
  adminSummary = summary;

  const set = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };
  set("admin-kpi-projects", String(summary.totalProjects));
  set("admin-kpi-inquiries", String(summary.totalInquiries));
  set("admin-kpi-new-leads", String(summary.newLeads));
  set("admin-kpi-pipeline", formatMoney(summary.pipelineUSD, undefined, true));
  set("admin-kpi-estimates", String(summary.totalEstimates));
  set("admin-badge-new", String(summary.newLeads));

  renderCharts(summary);
  renderInquiriesTable(summary.inquiries);
  renderProjectsTable(summary.projects);
  renderEstimatesTable(summary.estimates);
}

function initAdmin() {
  if (!document.getElementById("admin-login-gate")) return;
  bindAdminSidebar();

  const user = Api.getUser();
  if (user && user.role === "admin" && Api.getToken()) {
    setAdminAuthUI(true);
    refreshAdmin();
  } else {
    setAdminAuthUI(false);
  }

  document.getElementById("admin-login-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("admin-email").value.trim();
    const password = document.getElementById("admin-password").value;
    const btn = e.target.querySelector("button[type='submit']");
    btn?.classList.add("is-loading");
    try {
      const res = await Api.login(email, password, "admin");
      if (res.user?.role !== "admin") {
        Api.logout();
        throw new Error("Admin privileges are required for this console.");
      }
      setAdminAuthUI(true);
      await refreshAdmin();
      showToast("Admin Access Granted", "Studio console loaded.", "success");
    } catch (err) {
      showToast("Access Denied", err.message, "danger");
    } finally {
      btn?.classList.remove("is-loading");
    }
  });

  document.getElementById("admin-demo-fill")?.addEventListener("click", () => {
    document.getElementById("admin-email").value = "admin@apexstruct.com";
    document.getElementById("admin-password").value = "ApexAdmin!2026";
  });

  document.getElementById("admin-logout-btn")?.addEventListener("click", () => {
    Api.logout();
    setAdminAuthUI(false);
    showToast("Signed Out", "Admin session ended.", "info");
  });

  document.getElementById("admin-add-project-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const val = (id) => document.getElementById(id)?.value?.trim() || "";
    const category = val("new-prj-category");
    const catLabelMap = {
      residential: "Residential",
      commercial: "Commercial",
      "mixed-use": "Mixed-Use",
      industrial: "Industrial",
      hospitality: "Hospitality",
      civic: "Civic & Health"
    };
    const payload = {
      title: val("new-prj-title"),
      category,
      categoryLabel: catLabelMap[category] || "Commercial",
      location: val("new-prj-location"),
      client: val("new-prj-client") || "Private Client",
      areaSqm: Number(val("new-prj-area")) || 500,
      floors: Number(val("new-prj-floors")) || 2,
      durationMonths: Number(val("new-prj-duration")) || 12,
      costUSD: Number(val("new-prj-cost")) || 600000,
      year: new Date().getFullYear(),
      status: val("new-prj-status") || "In Construction",
      sustainability: val("new-prj-sust") || "EDGE Target",
      structuralSystem: val("new-prj-struct") || "Reinforced Concrete Frame",
      summary: val("new-prj-summary") || "Newly added ApexStruct architectural commission.",
      challenge: "Site optimization and passive thermal integration.",
      solution: "BIM-coordinated value-engineered structural system."
    };

    if (!payload.title || !payload.location) {
      showToast("Missing Fields", "Please enter a project title and location.", "warning");
      return;
    }

    await Api.createProject(payload);
    e.target.reset();
    showToast("Project Published", `"${payload.title}" added to Portfolio.`, "success");
    refreshAdmin();
  });

  document.getElementById("admin-export-json")?.addEventListener("click", () => {
    if (!adminSummary) return;
    downloadFile(
      `apexstruct-backup-${Date.now()}.json`,
      JSON.stringify(adminSummary, null, 2),
      "application/json"
    );
    showToast("Backup Downloaded", "Full CRM, projects, and BOQ JSON backup exported.", "success");
  });

  document.getElementById("admin-export-leads-csv")?.addEventListener("click", () => {
    if (!adminSummary?.inquiries?.length) return;
    const rows = [
      ["Ref", "Name", "Email", "Phone", "Service", "Location", "BudgetUSD", "Status", "CreatedAt"],
      ...adminSummary.inquiries.map((i) => [
        i.ref, i.fullName, i.email, i.phone, i.service, i.location, i.budget, i.status, i.createdAt
      ])
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c ?? "").replaceAll('"', '""')}"`).join(",")).join("\n");
    downloadFile(`apexstruct-leads-${Date.now()}.csv`, csv, "text/csv;charset=utf-8");
    showToast("CSV Exported", "Inquiry pipeline downloaded.", "success");
  });

  window.addEventListener("apex:currency", () => adminSummary && refreshAdmin());
  window.addEventListener("apex:theme", () => adminSummary && renderCharts(adminSummary));
  window.addEventListener("resize", () => adminSummary && renderCharts(adminSummary));
}

document.addEventListener("DOMContentLoaded", initAdmin);