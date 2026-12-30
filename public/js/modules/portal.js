/* ==========================================================================
   ApexStruct Studio — Client Project Portal Controller
   Auth gate, live KPIs, Gantt schedule, site logs, document vault,
   invoice milestones & interactive RFI messaging thread
   ========================================================================== */

import { Api } from "../core/api.js";
import { renderGanttChart } from "../core/charts.js";
import { downloadFile, escapeHtml, formatDate, formatMoney, showToast } from "../core/ui.js";

let portalCache = null;

function setViewState(authenticated) {
  document.getElementById("portal-login-gate")?.classList.toggle("hidden", authenticated);
  document.getElementById("portal-app-shell")?.classList.toggle("hidden", !authenticated);
}

function bindSidebarTabs() {
  document.querySelectorAll("[data-portal-panel]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.portalPanel;
      document.querySelectorAll("[data-portal-panel]").forEach((b) => b.classList.toggle("is-active", b === btn));
      document.querySelectorAll(".app-panel").forEach((panel) => {
        panel.classList.toggle("is-active", panel.id === target);
      });
    });
  });
}

function renderPortalDashboard(data) {
  portalCache = data;
  const { project, rfis = [] } = data;
  const user = Api.getUser();

  const set = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  set("portal-user-name", user?.name || project.clientName);
  set("portal-project-code", project.code);
  set("portal-project-title", project.title);
  set("portal-project-location", project.location);
  set("portal-lead-engineer", project.siteEngineer);
  set("portal-lead-architect", project.architect);
  set("portal-kpi-progress", `${project.overallProgress}%`);
  set("portal-kpi-contract", formatMoney(project.contractValueUSD, undefined, true));
  set("portal-kpi-paid", formatMoney(project.certifiedPaidUSD, undefined, true));
  set("portal-kpi-balance", formatMoney(project.contractValueUSD - project.certifiedPaidUSD, undefined, true));
  set("portal-kpi-safety", `${project.safetyDaysZeroLTI} days`);
  set("portal-handover-date", formatDate(project.targetHandover));

  const mainProg = document.getElementById("portal-progress-bar");
  if (mainProg) mainProg.style.width = `${project.overallProgress}%`;

  // Render Gantt chart timeline
  renderGanttChart(document.getElementById("portal-gantt-mount"), project.tasks);

  // Render Site Logs
  const logsEl = document.getElementById("portal-site-logs");
  if (logsEl) {
    logsEl.innerHTML = (project.siteLogs || [])
      .map(
        (log, i) => `
        <div class="timeline-item">
          <span class="timeline-dot ${i === 0 ? "" : "is-complete"}"></span>
          <div class="timeline-card">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
              <strong>${escapeHtml(log.title)}</strong>
              <span class="badge badge-brand">${escapeHtml(formatDate(log.date))}</span>
            </div>
            <p class="text-sm mb-3">${escapeHtml(log.notes)}</p>
            <div class="flex flex-wrap gap-4 text-xs mono text-muted">
              <span>By: ${escapeHtml(log.author)}</span>
              <span>Weather: ${escapeHtml(log.weather)}</span>
              <span>Crew on site: ${escapeHtml(log.crew)}</span>
            </div>
          </div>
        </div>`
      )
      .join("");
  }

  // Render Document Vault
  const docsEl = document.getElementById("portal-docs-body");
  if (docsEl) {
    docsEl.innerHTML = (project.documents || [])
      .map(
        (doc) => `
        <tr>
          <td><strong>${escapeHtml(doc.name)}</strong></td>
          <td><span class="badge">${escapeHtml(doc.type)}</span></td>
          <td class="mono text-xs">${escapeHtml(doc.size)}</td>
          <td class="text-xs text-muted">${escapeHtml(formatDate(doc.updated))}</td>
          <td class="num">
            <button type="button" class="btn btn-outline btn-xs" data-download-doc="${escapeHtml(doc.name)}">Download</button>
          </td>
        </tr>`
      )
      .join("");

    docsEl.querySelectorAll("[data-download-doc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const name = btn.dataset.downloadDoc;
        const summary = [
          "APEXSTRUCT STUDIO — DOCUMENT VAULT RECEIPT",
          `Project: ${project.title} (${project.code})`,
          `Document: ${name}`,
          `Exported: ${new Date().toISOString()}`,
          "Note: Full CAD/BIM binary attachments are hosted in the live server vault."
        ].join("\n");
        downloadFile(`${name}.txt`, summary, "text/plain;charset=utf-8");
        showToast("Document Downloaded", `Saved summary copy of ${name}.`, "success");
      });
    });
  }

  // Render Invoices
  const invEl = document.getElementById("portal-invoices-body");
  if (invEl) {
    invEl.innerHTML = (project.invoices || [])
      .map((inv) => {
        const badgeCls = inv.status === "Paid" ? "badge-success" : "badge-warning";
        return `
          <tr>
            <td class="mono text-xs text-brand">${escapeHtml(inv.id)}</td>
            <td><strong>${escapeHtml(inv.milestone)}</strong></td>
            <td class="num"><strong>${formatMoney(inv.amountUSD)}</strong></td>
            <td class="text-xs text-muted">${escapeHtml(formatDate(inv.due))}</td>
            <td><span class="badge ${badgeCls}">${escapeHtml(inv.status)}</span></td>
          </tr>`;
      })
      .join("");
  }

  // Render RFI Thread
  renderRfis(rfis);
}

function renderRfis(rfis = []) {
  const el = document.getElementById("portal-rfi-list");
  if (!el) return;
  if (!rfis.length) {
    el.innerHTML = `<div class="empty-state"><p class="text-sm text-muted">No RFIs logged yet.</p></div>`;
    return;
  }
  el.innerHTML = rfis
    .map(
      (r) => `
      <div class="card mb-4">
        <div class="card-body">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div class="flex items-center gap-2">
              <span class="mono text-xs text-brand">${escapeHtml(r.code)}</span>
              <strong>${escapeHtml(r.subject)}</strong>
            </div>
            <span class="badge ${r.status === "Resolved" ? "badge-success" : "badge-warning"}">${escapeHtml(r.status)}</span>
          </div>
          <p class="text-sm mb-3">${escapeHtml(r.message)}</p>
          <div class="alert alert-info">
            <div>
              <strong class="text-xs uppercase mono">Engineering Response</strong>
              <p class="text-xs mt-1">${escapeHtml(r.reply || "Under review by site engineer.")}</p>
            </div>
          </div>
          <p class="text-xs text-muted mt-3">Logged ${escapeHtml(formatDate(r.createdAt))}</p>
        </div>
      </div>`
    )
    .join("");
}

async function loadPortal() {
  const data = await Api.getPortalData();
  renderPortalDashboard(data);
  if (data.mode === "offline") {
    const modeTag = document.getElementById("portal-mode-badge");
    if (modeTag) modeTag.textContent = "Demo / Local Mode";
  }
}

function initPortal() {
  if (!document.getElementById("portal-login-gate")) return;
  bindSidebarTabs();

  const existing = Api.getUser();
  if (existing && Api.getToken()) {
    setViewState(true);
    loadPortal();
  } else {
    setViewState(false);
  }

  document.getElementById("portal-login-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("portal-email").value.trim();
    const password = document.getElementById("portal-password").value;
    const btn = e.target.querySelector("button[type='submit']");
    btn?.classList.add("is-loading");
    try {
      await Api.login(email, password, "client");
      setViewState(true);
      await loadPortal();
      showToast("Welcome Back", "Client project portal loaded.", "success");
    } catch (err) {
      showToast("Sign-In Failed", err.message, "danger");
    } finally {
      btn?.classList.remove("is-loading");
    }
  });

  document.getElementById("portal-demo-fill")?.addEventListener("click", () => {
    document.getElementById("portal-email").value = "client@apexstruct.com";
    document.getElementById("portal-password").value = "ClientDemo!2026";
  });

  document.getElementById("portal-logout-btn")?.addEventListener("click", () => {
    Api.logout();
    setViewState(false);
    showToast("Signed Out", "You have logged out of the client portal.", "info");
  });

  document.getElementById("portal-rfi-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const subject = document.getElementById("rfi-subject").value.trim();
    const message = document.getElementById("rfi-message").value.trim();
    if (!subject || !message) {
      showToast("Incomplete RFI", "Please enter both a subject and question details.", "warning");
      return;
    }
    try {
      const res = await Api.submitRfi({
        subject,
        message,
        author: Api.getUser()?.name || "Client"
      });
      e.target.reset();
      showToast("RFI Logged", `${res.rfi?.code || "RFI"} assigned to project engineer.`, "success");
      const fresh = await Api.getPortalData();
      renderRfis(fresh.rfis);
    } catch (err) {
      showToast("Error", err.message, "danger");
    }
  });

  window.addEventListener("apex:currency", () => {
    if (portalCache) renderPortalDashboard(portalCache);
  });
}

document.addEventListener("DOMContentLoaded", initPortal);