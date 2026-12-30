/* ==========================================================================
   ApexStruct Studio — Shared UI Chrome, Theme, Currency, Modals & Interactions
   Automatically renders Header, Topbar, Mobile Drawer, Footer, Toasts & Utilities
   ========================================================================== */

import { CURRENCIES } from "../data/materials.js";
import { Api } from "./api.js";

const PREFS = {
  theme: "apex_theme",
  accent: "apex_accent",
  currency: "apex_currency"
};

/* Crisp inline icon set (Lucide-inspired paths) */
export const ICONS = {
  logo: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-6h6v6"/><path d="M9 10h.01"/><path d="M15 10h.01"/></svg>`,
  chevron: `<svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m6 9 6 6 6-6"/></svg>`,
  sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
  moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
  phone: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
  mail: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
  compass: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`,
  layers: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
  calc: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><path d="M16 10h.01M12 10h.01M8 10h.01M16 14h.01M12 14h.01M8 14h.01M16 18h.01M12 18h.01M8 18h.01"/></svg>`,
  draft: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
  shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M20 6 9 17l-5-5"/></svg>`,
  x: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M18 6 6 18M6 6l12 12"/></svg>`,
  arrowUp: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m18 15-6-6-6 6"/></svg>`,
  arrowRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12h14m-7-7 7 7-7 7"/></svg>`,
  building: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/></svg>`,
  bolt: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  leaf: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`
};

/* Safe HTML escape utility */
export function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/* Currency & Number Formatting */
export function getCurrency() {
  const saved = localStorage.getItem(PREFS.currency) || "USD";
  return CURRENCIES[saved] ? saved : "USD";
}

export function setCurrency(code) {
  if (!CURRENCIES[code]) return;
  localStorage.setItem(PREFS.currency, code);
  document.querySelectorAll("[data-currency-select]").forEach((el) => {
    el.value = code;
  });
  window.dispatchEvent(new CustomEvent("apex:currency", { detail: { code, ...CURRENCIES[code] } }));
}

export function formatMoney(amountUSD, code = getCurrency(), compact = false) {
  const curr = CURRENCIES[code] || CURRENCIES.USD;
  const converted = Number(amountUSD || 0) * curr.rate;
  if (compact) {
    if (converted >= 1_000_000_000) return `${curr.symbol}${(converted / 1_000_000_000).toFixed(2)}B`;
    if (converted >= 1_000_000) return `${curr.symbol}${(converted / 1_000_000).toFixed(2)}M`;
    if (converted >= 1_000) return `${curr.symbol}${(converted / 1_000).toFixed(0)}K`;
  }
  return `${curr.symbol}${Math.round(converted).toLocaleString("en-US")}`;
}

export function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  } catch {
    return String(iso || "");
  }
}

/* Theme & Accent Controls */
export function getTheme() {
  return localStorage.getItem(PREFS.theme) || "light";
}

export function applyTheme(theme) {
  const next = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem(PREFS.theme, next);
  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.innerHTML = next === "dark" ? ICONS.sun : ICONS.moon;
    btn.setAttribute("aria-label", next === "dark" ? "Switch to light mode" : "Switch to dark blueprint mode");
  });
  window.dispatchEvent(new CustomEvent("apex:theme", { detail: { theme: next } }));
}

export function applyAccent(accent) {
  const valid = ["amber", "blueprint", "emerald", "copper"];
  const next = valid.includes(accent) ? accent : "amber";
  document.documentElement.setAttribute("data-accent", next);
  localStorage.setItem(PREFS.accent, next);
}

/* Determine current page slug */
function currentPage() {
  const raw = window.location.pathname.split("/").pop() || "index.html";
  return raw === "" ? "index.html" : raw;
}

/* Render Header, Topbar & Mobile Navigation Drawer */
export function renderHeader() {
  const mount = document.getElementById("site-header-mount");
  if (!mount) return;

  const page = currentPage();
  const isActive = (href) => (page === href ? "is-active" : "");
  const curr = getCurrency();

  const currencyOptions = Object.values(CURRENCIES)
    .map((c) => `<option value="${c.code}" ${c.code === curr ? "selected" : ""}>${c.label}</option>`)
    .join("");

  mount.innerHTML = `
    <a href="#main-content" class="skip-link">Skip to main content</a>
    <div class="topbar">
      <div class="container-wide topbar-inner">
        <div class="topbar-left">
          <span class="topbar-item">${ICONS.phone} <a href="tel:+254205550194">+254 20 555 0194</a></span>
          <span class="topbar-item">${ICONS.mail} <a href="mailto:studio@apexstruct.com">studio@apexstruct.com</a></span>
          <span class="topbar-item"><span class="live-dot"></span> Accepting Q1/Q2 2027 Commissions</span>
        </div>
        <div class="topbar-right">
          <label class="topbar-item" for="topbar-currency">
            Currency:
            <select id="topbar-currency" class="topbar-select" data-currency-select aria-label="Display currency">
              ${currencyOptions}
            </select>
          </label>
          <span class="topbar-item"><a href="admin.html">Admin Console</a></span>
        </div>
      </div>
    </div>

    <header class="site-header" id="site-header">
      <div class="container-wide header-inner">
        <a href="index.html" class="brand" aria-label="ApexStruct Studio Home">
          <span class="brand-mark">${ICONS.logo}</span>
          <span class="brand-text">
            <span class="brand-name">Apex<span>Struct</span></span>
            <span class="brand-tagline">Design • Engineer • Build</span>
          </span>
        </a>

        <nav class="nav-desktop" aria-label="Primary Navigation">
          <div class="nav-item">
            <a href="index.html" class="nav-link ${isActive("index.html")}">Home</a>
          </div>
          <div class="nav-item">
            <a href="services.html" class="nav-link ${isActive("services.html")}">Services ${ICONS.chevron}</a>
            <div class="nav-dropdown nav-dropdown-wide">
              <a href="services.html#architectural-design" class="dropdown-link">
                <span class="dropdown-icon">${ICONS.compass}</span>
                <div><strong>Architectural Design</strong><span>Concept, BIM & permit sets</span></div>
              </a>
              <a href="services.html#structural-engineering" class="dropdown-link">
                <span class="dropdown-icon">${ICONS.layers}</span>
                <div><strong>Structural Engineering</strong><span>RC, steel & mass-timber frames</span></div>
              </a>
              <a href="services.html#mep-engineering" class="dropdown-link">
                <span class="dropdown-icon">${ICONS.bolt}</span>
                <div><strong>MEP & Smart Systems</strong><span>Solar, HVAC & BMS controls</span></div>
              </a>
              <a href="services.html#quantity-surveying" class="dropdown-link">
                <span class="dropdown-icon">${ICONS.calc}</span>
                <div><strong>Quantity Surveying</strong><span>Granular BOQ & cost audits</span></div>
              </a>
            </div>
          </div>
          <div class="nav-item">
            <a href="portfolio.html" class="nav-link ${isActive("portfolio.html")}">Portfolio</a>
          </div>
          <div class="nav-item">
            <a href="studio.html" class="nav-link ${isActive("studio.html")}">CAD Studio</a>
          </div>
          <div class="nav-item">
            <a href="calculator.html" class="nav-link ${isActive("calculator.html")}">BOQ Estimator</a>
          </div>
          <div class="nav-item">
            <a href="portal.html" class="nav-link ${isActive("portal.html")}">Client Portal</a>
          </div>
          <div class="nav-item">
            <a href="about.html" class="nav-link ${isActive("about.html")}">About</a>
          </div>
        </nav>

        <div class="header-actions">
          <button type="button" class="theme-toggle" data-theme-toggle aria-label="Toggle theme"></button>
          <a href="contact.html" class="btn btn-primary btn-sm btn-hide-mobile">Request Quote ${ICONS.arrowRight}</a>
          <button type="button" class="hamburger" id="mobile-menu-open" aria-label="Open navigation menu" aria-expanded="false">
            <span></span><span></span><span></span>
          </button>
        </div>
      </div>
    </header>

    <div class="mobile-backdrop" id="mobile-backdrop"></div>
    <aside class="mobile-drawer" id="mobile-drawer" aria-label="Mobile Navigation">
      <div class="mobile-drawer-header">
        <a href="index.html" class="brand">
          <span class="brand-mark">${ICONS.logo}</span>
          <span class="brand-text"><span class="brand-name">Apex<span>Struct</span></span></span>
        </a>
        <button type="button" class="modal-close" id="mobile-menu-close" aria-label="Close menu">${ICONS.x}</button>
      </div>
      <div class="mobile-drawer-body">
        <a href="index.html" class="mobile-nav-link ${isActive("index.html")}">Home</a>
        <a href="services.html" class="mobile-nav-link ${isActive("services.html")}">Services & Disciplines</a>
        <a href="portfolio.html" class="mobile-nav-link ${isActive("portfolio.html")}">Project Portfolio</a>
        <a href="studio.html" class="mobile-nav-link ${isActive("studio.html")}">2D Floor Plan Studio</a>
        <a href="calculator.html" class="mobile-nav-link ${isActive("calculator.html")}">BOQ Cost Estimator</a>
        <a href="portal.html" class="mobile-nav-link ${isActive("portal.html")}">Client Portal</a>
        <a href="about.html" class="mobile-nav-link ${isActive("about.html")}">About & Careers</a>
        <a href="contact.html" class="mobile-nav-link ${isActive("contact.html")}">Contact / RFQ</a>
        <a href="admin.html" class="mobile-nav-link ${isActive("admin.html")}">Admin Console</a>
        <div class="form-group mt-6">
          <label class="form-label text-xs" for="mobile-currency">Display Currency</label>
          <select id="mobile-currency" class="form-select" data-currency-select>${currencyOptions}</select>
        </div>
      </div>
      <div class="mobile-drawer-footer">
        <a href="contact.html" class="btn btn-primary btn-block">Start Your Project</a>
        <a href="calculator.html" class="btn btn-outline btn-block">Estimate Build Cost</a>
      </div>
    </aside>
  `;

  // Wire header controls
  const openBtn = document.getElementById("mobile-menu-open");
  const closeBtn = document.getElementById("mobile-menu-close");
  const drawer = document.getElementById("mobile-drawer");
  const backdrop = document.getElementById("mobile-backdrop");

  const setDrawer = (open) => {
    drawer?.classList.toggle("is-open", open);
    backdrop?.classList.toggle("is-open", open);
    openBtn?.classList.toggle("is-open", open);
    openBtn?.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  };

  openBtn?.addEventListener("click", () => setDrawer(!drawer.classList.contains("is-open")));
  closeBtn?.addEventListener("click", () => setDrawer(false));
  backdrop?.addEventListener("click", () => setDrawer(false));

  document.querySelectorAll("[data-currency-select]").forEach((sel) => {
    sel.addEventListener("change", (e) => {
      setCurrency(e.target.value);
      showToast("Currency Updated", `All figures now display in ${e.target.value}.`, "info");
    });
  });

  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyTheme(getTheme() === "dark" ? "light" : "dark");
    });
  });

  // Sticky shadow
  const header = document.getElementById("site-header");
  const onScroll = () => header?.classList.toggle("is-scrolled", window.scrollY > 12);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

/* Render Global Footer */
export function renderFooter() {
  const mount = document.getElementById("site-footer-mount");
  if (!mount) return;

  mount.innerHTML = `
    <footer class="site-footer">
      <div class="container-wide">
        <div class="footer-main">
          <div class="footer-brand">
            <a href="index.html" class="brand">
              <span class="brand-mark">${ICONS.logo}</span>
              <span class="brand-text">
                <span class="brand-name">Apex<span>Struct</span></span>
                <span class="brand-tagline">Design • Engineer • Build</span>
              </span>
            </a>
            <p>Multidisciplinary architecture, structural engineering, quantity surveying, and turnkey design-build delivery across residential, commercial, and industrial landmarks.</p>
            <div class="flex gap-2 mt-4">
              <button type="button" class="badge badge-dark" data-accent-btn="amber" title="Amber accent">Amber</button>
              <button type="button" class="badge badge-dark" data-accent-btn="blueprint" title="Blueprint accent">Cyan</button>
              <button type="button" class="badge badge-dark" data-accent-btn="emerald" title="Emerald accent">Green</button>
              <button type="button" class="badge badge-dark" data-accent-btn="copper" title="Copper accent">Copper</button>
            </div>
          </div>

          <div>
            <h4 class="footer-heading">Platform</h4>
            <ul class="footer-links">
              <li><a href="index.html">Home Showcase</a></li>
              <li><a href="portfolio.html">Project Portfolio</a></li>
              <li><a href="studio.html">2D CAD Floor Plan Studio</a></li>
              <li><a href="calculator.html">BOQ & Cost Estimator</a></li>
              <li><a href="portal.html">Client Project Portal</a></li>
            </ul>
          </div>

          <div>
            <h4 class="footer-heading">Disciplines</h4>
            <ul class="footer-links">
              <li><a href="services.html#architectural-design">Architectural Design</a></li>
              <li><a href="services.html#structural-engineering">Structural Engineering</a></li>
              <li><a href="services.html#mep-engineering">MEP & Solar Systems</a></li>
              <li><a href="services.html#quantity-surveying">Quantity Surveying</a></li>
              <li><a href="services.html#turnkey-construction">Turnkey Design-Build</a></li>
            </ul>
          </div>

          <div>
            <h4 class="footer-heading">Studio</h4>
            <ul class="footer-links">
              <li><a href="about.html">Leadership & Story</a></li>
              <li><a href="about.html#careers">Open Careers</a></li>
              <li><a href="contact.html">Book Consultation</a></li>
              <li><a href="admin.html">Admin Console</a></li>
            </ul>
          </div>

          <div>
            <h4 class="footer-heading">Engineering Dispatch</h4>
            <p class="text-xs" style="color:#94a3b8;">Quarterly material cost indices, structural notes & completed build case studies.</p>
            <form class="footer-newsletter-form" id="newsletter-form" novalidate>
              <input type="email" id="newsletter-email" placeholder="you@company.com" required aria-label="Email address" />
              <button type="submit" class="btn btn-primary btn-sm">Join</button>
            </form>
            <p class="text-xs mt-3" style="color:#64748b;">Zero spam. Unsubscribe anytime.</p>
          </div>
        </div>

        <div class="footer-bottom">
          <p>&copy; ${new Date().getFullYear()} ApexStruct Studio Ltd. All rights reserved.</p>
          <div class="footer-certs">
            <span class="badge badge-dark">ISO 9001:2015</span>
            <span class="badge badge-dark">EDGE Certified</span>
            <span class="badge badge-dark">LEED Member</span>
            <span class="badge badge-dark">BIM LOD 400</span>
          </div>
        </div>
      </div>
    </footer>

    <button type="button" class="back-to-top" id="back-to-top" aria-label="Back to top">${ICONS.arrowUp}</button>
    <div class="toast-container" id="toast-container" aria-live="polite" aria-atomic="true"></div>
  `;

  // Accent swatches
  mount.querySelectorAll("[data-accent-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyAccent(btn.dataset.accentBtn);
      showToast("Accent Applied", `Studio accent switched to ${btn.textContent}.`, "success");
    });
  });

  // Newsletter
  const nlForm = document.getElementById("newsletter-form");
  nlForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const input = document.getElementById("newsletter-email");
    const email = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast("Invalid Email", "Please enter a valid work or personal email address.", "warning");
      return;
    }
    await Api.subscribeNewsletter(email);
    input.value = "";
    showToast("Subscribed", "You are now on the ApexStruct quarterly engineering dispatch.", "success");
  });

  // Back-to-top button
  const btt = document.getElementById("back-to-top");
  window.addEventListener(
    "scroll",
    () => btt?.classList.toggle("is-visible", window.scrollY > 420),
    { passive: true }
  );
  btt?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}

/* Toast Notification Engine */
export function showToast(title, message = "", type = "info", duration = 4200) {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = `toast is-${type}`;
  toast.innerHTML = `
    <div class="toast-body">
      <div class="toast-title">${escapeHtml(title)}</div>
      ${message ? `<div class="toast-message">${escapeHtml(message)}</div>` : ""}
    </div>
    <button type="button" class="toast-close" aria-label="Dismiss notification">${ICONS.x}</button>
  `;

  const remove = () => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(20px)";
    toast.style.transition = "all 200ms ease";
    setTimeout(() => toast.remove(), 220);
  };

  toast.querySelector(".toast-close")?.addEventListener("click", remove);
  container.appendChild(toast);
  if (duration > 0) setTimeout(remove, duration);
}

/* Reusable Dynamic Modal */
export function openModal({ title = "", subtitle = "", bodyHtml = "", footerHtml = "", size = "" }) {
  closeModal();
  const backdrop = document.createElement("div");
  backdrop.className = "modal-backdrop is-open";
  backdrop.id = "apex-active-modal";
  backdrop.innerHTML = `
    <div class="modal ${size ? `modal-${size}` : ""}" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}">
      <div class="modal-header">
        <div>
          <h3>${escapeHtml(title)}</h3>
          ${subtitle ? `<p class="text-xs text-muted mt-1">${escapeHtml(subtitle)}</p>` : ""}
        </div>
        <button type="button" class="modal-close" data-modal-close aria-label="Close dialog">${ICONS.x}</button>
      </div>
      <div class="modal-body">${bodyHtml}</div>
      ${footerHtml ? `<div class="modal-footer">${footerHtml}</div>` : ""}
    </div>
  `;

  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop || e.target.closest("[data-modal-close]")) closeModal();
  });

  const onEsc = (e) => {
    if (e.key === "Escape") {
      closeModal();
      document.removeEventListener("keydown", onEsc);
    }
  };
  document.addEventListener("keydown", onEsc);

  document.body.appendChild(backdrop);
  document.body.style.overflow = "hidden";
  return backdrop;
}

export function closeModal() {
  const existing = document.getElementById("apex-active-modal");
  if (existing) {
    existing.remove();
    document.body.style.overflow = "";
  }
}

/* Initialize Accordions */
export function initAccordions(root = document) {
  root.querySelectorAll(".accordion").forEach((acc) => {
    acc.addEventListener("click", (e) => {
      const trigger = e.target.closest(".accordion-trigger");
      if (!trigger) return;
      const item = trigger.closest(".accordion-item");
      const content = item.querySelector(".accordion-content");
      const isOpen = item.classList.contains("is-open");

      acc.querySelectorAll(".accordion-item.is-open").forEach((openItem) => {
        if (openItem !== item) {
          openItem.classList.remove("is-open");
          openItem.querySelector(".accordion-content").style.maxHeight = "0px";
        }
      });

      item.classList.toggle("is-open", !isOpen);
      content.style.maxHeight = !isOpen ? `${content.scrollHeight}px` : "0px";
    });
  });
}

/* Initialize Tabs */
export function initTabs(root = document) {
  root.querySelectorAll("[data-tabs]").forEach((group) => {
    group.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-tab-target]");
      if (!btn) return;
      const targetId = btn.dataset.tabTarget;
      group.querySelectorAll("[data-tab-target]").forEach((b) => b.classList.toggle("is-active", b === btn));
      const scope = group.closest("[data-tab-scope]") || document;
      scope.querySelectorAll(".tab-panel").forEach((panel) => {
        panel.classList.toggle("is-active", panel.id === targetId);
      });
      window.dispatchEvent(new CustomEvent("apex:tabchange", { detail: { targetId } }));
    });
  });
}

/* Scroll Reveal Observer */
export function initScrollReveal() {
  const nodes = document.querySelectorAll(".reveal");
  if (!nodes.length) return;
  if (!("IntersectionObserver" in window)) {
    nodes.forEach((n) => n.classList.add("is-visible"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  nodes.forEach((n) => io.observe(n));
}

/* Animated KPI Number Counter */
export function initCounters() {
  const els = document.querySelectorAll("[data-count-to]");
  if (!els.length) return;
  const run = (el) => {
    const target = Number(el.dataset.countTo || 0);
    const suffix = el.dataset.countSuffix || "";
    const prefix = el.dataset.countPrefix || "";
    const duration = 1200;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = `${prefix}${Math.round(target * eased).toLocaleString("en-US")}${suffix}`;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if (!("IntersectionObserver" in window)) {
    els.forEach(run);
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          run(entry.target);
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.25 }
  );
  els.forEach((el) => io.observe(el));
}

/* Download helper for CSV / JSON exports */
export function downloadFile(filename, content, mimeType = "text/plain;charset=utf-8") {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/* Master bootstrap executed automatically on every page */
export function bootApp() {
  applyAccent(localStorage.getItem(PREFS.accent) || "amber");
  renderHeader();
  renderFooter();
  applyTheme(getTheme());
  initAccordions();
  initTabs();
  initScrollReveal();
  initCounters();
}

document.addEventListener("DOMContentLoaded", bootApp);