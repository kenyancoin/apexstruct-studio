/* ==========================================================================
   ApexStruct Studio — Multi-Step RFQ & Consultation Booking Wizard
   4-step guided intake, drag-and-drop file previews, deep-link pre-fill
   from BOQ/Portfolio & live submission to backend or offline CRM store
   ========================================================================== */

import { Api } from "../core/api.js";
import { escapeHtml, formatMoney, showToast } from "../core/ui.js";

let currentStep = 1;
const totalSteps = 4;
let attachedFiles = [];

function updateStepperUI() {
  document.querySelectorAll("[data-wizard-step]").forEach((el) => {
    const s = Number(el.dataset.wizardStep);
    el.classList.toggle("is-active", s === currentStep);
    el.classList.toggle("is-complete", s < currentStep);
  });

  document.querySelectorAll("[data-wizard-panel]").forEach((panel) => {
    const s = Number(panel.dataset.wizardPanel);
    panel.classList.toggle("hidden", s !== currentStep);
  });

  const prevBtn = document.getElementById("wizard-prev");
  const nextBtn = document.getElementById("wizard-next");
  const submitBtn = document.getElementById("wizard-submit");

  if (prevBtn) prevBtn.classList.toggle("hidden", currentStep === 1);
  if (nextBtn) nextBtn.classList.toggle("hidden", currentStep === totalSteps);
  if (submitBtn) submitBtn.classList.toggle("hidden", currentStep !== totalSteps);

  if (currentStep === totalSteps) renderSummaryPreview();
}

function validateStep(step) {
  const panel = document.querySelector(`[data-wizard-panel="${step}"]`);
  if (!panel) return true;
  let valid = true;
  panel.querySelectorAll("[required]").forEach((input) => {
    const empty = !String(input.value || "").trim();
    const badEmail = input.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
    const invalid = empty || badEmail;
    input.classList.toggle("is-invalid", invalid);
    if (invalid) valid = false;
  });
  if (!valid) {
    showToast("Missing Details", "Please complete the highlighted required fields to continue.", "warning");
  }
  return valid;
}

function readFormData() {
  const val = (id) => document.getElementById(id)?.value?.trim() || "";
  return {
    service: val("rfq-service"),
    projectType: val("rfq-project-type"),
    areaSqm: Number(val("rfq-area")) || 0,
    floors: Number(val("rfq-floors")) || 1,
    location: val("rfq-location"),
    budget: val("rfq-budget"),
    timeline: val("rfq-timeline"),
    hasLand: val("rfq-land-status"),
    notes: val("rfq-notes"),
    consultDate: val("rfq-date"),
    consultMode: val("rfq-mode"),
    fullName: val("rfq-name"),
    company: val("rfq-company"),
    email: val("rfq-email"),
    phone: val("rfq-phone"),
    attachments: attachedFiles.map((f) => ({ name: f.name, sizeKB: Math.round(f.size / 1024) }))
  };
}

function renderSummaryPreview() {
  const box = document.getElementById("rfq-summary-box");
  if (!box) return;
  const d = readFormData();
  box.innerHTML = `
    <div class="grid grid-2 gap-3 text-xs">
      <div><span class="text-muted">Service:</span><br/><strong>${escapeHtml(d.service || "—")}</strong></div>
      <div><span class="text-muted">Building Type:</span><br/><strong class="uppercase">${escapeHtml(d.projectType || "—")}</strong></div>
      <div><span class="text-muted">Floor Area:</span><br/><strong>${d.areaSqm ? `${d.areaSqm.toLocaleString()} m² (${d.floors}F)` : "TBD"}</strong></div>
      <div><span class="text-muted">Target Budget:</span><br/><strong>${d.budget ? formatMoney(Number(d.budget)) : "Flexible / TBD"}</strong></div>
      <div><span class="text-muted">Site Location:</span><br/><strong>${escapeHtml(d.location || "—")}</strong></div>
      <div><span class="text-muted">Attachments:</span><br/><strong>${attachedFiles.length} file(s)</strong></div>
    </div>
  `;
}

function renderFileList() {
  const list = document.getElementById("rfq-file-list");
  if (!list) return;
  list.innerHTML = attachedFiles
    .map(
      (f, idx) => `
      <div class="file-item">
        <span><strong>${escapeHtml(f.name)}</strong> <span class="text-muted">(${Math.max(1, Math.round(f.size / 1024))} KB)</span></span>
        <button type="button" class="btn btn-ghost btn-xs" data-remove-file="${idx}">Remove</button>
      </div>`
    )
    .join("");
  list.querySelectorAll("[data-remove-file]").forEach((btn) => {
    btn.addEventListener("click", () => {
      attachedFiles.splice(Number(btn.dataset.removeFile), 1);
      renderFileList();
    });
  });
}

function addFiles(fileList) {
  Array.from(fileList || []).forEach((f) => {
    if (attachedFiles.length >= 6) {
      showToast("Limit Reached", "Maximum 6 files can be attached to an RFQ.", "warning");
      return;
    }
    attachedFiles.push(f);
  });
  renderFileList();
}

function initContactWizard() {
  const form = document.getElementById("rfq-wizard-form");
  if (!form) return;

  // Deep-link pre-fill from BOQ Estimator or Portfolio
  const params = new URLSearchParams(window.location.search);
  if (params.get("area")) document.getElementById("rfq-area").value = params.get("area");
  if (params.get("type")) {
    const t = params.get("type");
    const sel = document.getElementById("rfq-project-type");
    if (sel && Array.from(sel.options).some((o) => o.value === t)) sel.value = t;
  }
  if (params.get("budget")) document.getElementById("rfq-budget").value = params.get("budget");

  // Minimum consultation date = tomorrow
  const dateInput = document.getElementById("rfq-date");
  if (dateInput) {
    const d = new Date(Date.now() + 86400000);
    dateInput.min = d.toISOString().split("T")[0];
    dateInput.value = d.toISOString().split("T")[0];
  }

  document.getElementById("wizard-next")?.addEventListener("click", () => {
    if (!validateStep(currentStep)) return;
    currentStep = Math.min(totalSteps, currentStep + 1);
    updateStepperUI();
  });

  document.getElementById("wizard-prev")?.addEventListener("click", () => {
    currentStep = Math.max(1, currentStep - 1);
    updateStepperUI();
  });

  // Dropzone
  const dz = document.getElementById("rfq-dropzone");
  const fileInput = document.getElementById("rfq-file-input");
  dz?.addEventListener("click", () => fileInput?.click());
  fileInput?.addEventListener("change", (e) => addFiles(e.target.files));
  dz?.addEventListener("dragover", (e) => {
    e.preventDefault();
    dz.classList.add("is-dragover");
  });
  dz?.addEventListener("dragleave", () => dz.classList.remove("is-dragover"));
  dz?.addEventListener("drop", (e) => {
    e.preventDefault();
    dz.classList.remove("is-dragover");
    addFiles(e.dataTransfer.files);
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validateStep(currentStep)) return;
    const submitBtn = document.getElementById("wizard-submit");
    submitBtn?.classList.add("is-loading");
    try {
      const payload = readFormData();
      const res = await Api.submitInquiry(payload);
      const ref = res.inquiry?.ref || "RFQ-RECEIVED";
      document.getElementById("rfq-wizard-card")?.classList.add("hidden");
      const success = document.getElementById("rfq-success-card");
      if (success) {
        success.classList.remove("hidden");
        document.getElementById("rfq-ref-code").textContent = ref;
      }
      showToast("Inquiry Submitted", `Reference ${ref} logged with our studio desk.`, "success");
    } catch (err) {
      showToast("Submission Failed", err.message, "danger");
    } finally {
      submitBtn?.classList.remove("is-loading");
    }
  });

  updateStepperUI();
}

document.addEventListener("DOMContentLoaded", initContactWizard);