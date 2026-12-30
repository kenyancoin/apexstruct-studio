/* ==========================================================================
   ApexStruct Studio — Shared UI Chrome, Theme, Currency, Modals &
   Floating WhatsApp Chat + Quick Feedback Widget
   ========================================================================== */

import { CURRENCIES } from "../data/materials.js";
import { Api } from "./api.js";

export const CONTACT = {
  phoneDisplay: "+254 745 453 169",
  phoneLocal: "0745 453 169",
  phoneTel: "+254745453169",
  whatsapp: "254745453169",
  email: "cointechke@gmail.com"
};

const PREFS = {
  theme: "apex_theme",
  accent: "apex_accent",
  currency: "apex_currency"
};

export const ICONS = {
  logo: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-6h6v6"/><path d="M9 10h.01"/><path d="M15 10h.01"/></svg>`,
  chevron: `<svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m6 9 6 6 6-6"/></svg>`,
  sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
  moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
  phone: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
  mail: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
  whatsapp: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.46 0 .1 5.36.1 11.96c0 2.11.55 4.17 1.6 5.99L0 24l6.2-1.63a11.9 11.9 0 0 0 5.86 1.5h.01c6.6 0 11.96-5.36 11.96-11.96 0-3.19-1.24-6.2-3.51-8.43Zm-8.46 18.37h-.01a9.9 9.9 0 0 1-5.05-1.38l-.36-.22-3.68.97.98-3.59-.24-.37a9.9 9.9 0 0 1-1.52-5.3c0-5.47 4.45-9.92 9.93-9.92a9.86 9.86 0 0 1 7.01 2.91 9.87 9.87 0 0 1 2.9 7.02c0 5.47-4.45 9.88-9.96 9.88Zm5.44-7.43c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.08 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z"/></svg>`,
  compass: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`,
  layers: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
  calc: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><path d="M16 10h.01M12 10h.01M8 10h.01M16 14h.01M12 14h.01M8 14h.01M16 18h.01M12 18h.01M8 18h.01"/></svg>`,
  x: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M18 6 6 18M6 6l12 12"/></svg>`,
  arrowUp: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m18 15-6-6-6 6"/></svg>`,
  arrowRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12h14m-7-7 7 7-7 7"/></svg>`,
  bolt: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`
};

export function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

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

function currentPage() {
  const raw = window.location.pathname.split("/").pop() || "index.html";
  return raw === "" ? "index.html" : raw;
}

function buildWhatsAppUrl(message) {
  return `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`;
}

/* Header, Topbar & Mobile Drawer */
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
          <span class="topbar-item">${ICONS.phone} <a href="tel:${CONTACT.phoneTel}">${CONTACT.phoneDisplay}</a></span>
          <span class="topbar-item">${ICONS.mail} <a href="mailto:${CONTACT.email}">${CONTACT.email}</a></span>
          <span class="topbar-item"><span class="live-dot"></span> <a href="${buildWhatsAppUrl("Hello ApexStruct Studio, I would like to discuss a project.")}" target="_blank" rel="noopener noreferrer">WhatsApp Desk Online</a></span>
        </div>
        <div class="topbar-right">
          <label class="topbar-item" for="topbar-currency">
            Currency:
            <select id="topbar-currency" class="topbar-select" data-currency-select aria-label="Display currency">${currencyOptions}</select>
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
          <div class="nav-item"><a href="index.html" class="nav-link ${isActive("index.html")}">Home</a></div>
          <div class="nav-item">
            <a href="services.html" class="nav-link ${isActive("services.html")}">Services ${ICONS.chevron}</a>
            <div class="nav-dropdown nav-dropdown-wide">
              <a href="services.html#architectural-design" class="dropdown-link">
                <span class="dropdown-icon">${ICONS.compass}</span>
                <div><strong>Architectural Design</strong><span>Concept, BIM &amp; permit sets</span></div>
              </a>
              <a href="services.html#structural-engineering" class="dropdown-link">
                <span class="dropdown-icon">${ICONS.layers}</span>
                <div><strong>Structural Engineering</strong><span>RC, steel &amp; mass-timber frames</span></div>
              </a>
              <a href="services.html#mep-engineering" class="dropdown-link">
                <span class="dropdown-icon">${ICONS.bolt}</span>
                <div><strong>MEP &amp; Smart Systems</strong><span>Solar, HVAC &amp; BMS controls</span></div>
              </a>
              <a href="services.html#quantity-surveying" class="dropdown-link">
                <span class="dropdown-icon">${ICONS.calc}</span>
                <div><strong>Quantity Surveying</strong><span>Granular BOQ &amp; cost audits</span></div>
              </a>
            </div>
          </div>
          <div class="nav-item"><a href="portfolio.html" class="nav-link ${isActive("portfolio.html")}">Portfolio</a></div>
          <div class="nav-item"><a href="studio.html" class="nav-link ${isActive("studio.html")}">CAD Studio</a></div>
          <div class="nav-item"><a href="calculator.html" class="nav-link ${isActive("calculator.html")}">BOQ Estimator</a></div>
          <div class="nav-item"><a href="portal.html" class="nav-link ${isActive("portal.html")}">Client Portal</a></div>
          <div class="nav-item"><a href="about.html" class="nav-link ${isActive("about.html")}">About</a></div>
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
        <a href="services.html" class="mobile-nav-link ${isActive("services.html")}">Services &amp; Disciplines</a>
        <a href="portfolio.html" class="mobile-nav-link ${isActive("portfolio.html")}">Project Portfolio</a>
        <a href="studio.html" class="mobile-nav-link ${isActive("studio.html")}">2D Floor Plan Studio</a>
        <a href="calculator.html" class="mobile-nav-link ${isActive("calculator.html")}">BOQ Cost Estimator</a>
        <a href="portal.html" class="mobile-nav-link ${isActive("portal.html")}">Client Portal</a>
        <a href="about.html" class="mobile-nav-link ${isActive("about.html")}">About &amp; Careers</a>
        <a href="contact.html" class="mobile-nav-link ${isActive("contact.html")}">Contact / RFQ</a>
        <a href="admin.html" class="mobile-nav-link ${isActive("admin.html")}">Admin Console</a>
        <div class="form-group mt-6">
          <label class="form-label text-xs" for="mobile-currency">Display Currency</label>
          <select id="mobile-currency" class="form-select" data-currency-select>${currencyOptions}</select>
        </div>
      </div>
      <div class="mobile-drawer-footer">
        <a href="${buildWhatsAppUrl("Hello ApexStruct Studio, I would like to discuss a project.")}" target="_blank" rel="noopener noreferrer" class="btn btn-success btn-block">Chat on WhatsApp</a>
        <a href="contact.html" class="btn btn-primary btn-block">Start Your Project</a>
      </div>
    </aside>
  `;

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
    btn.addEventListener("click", () => applyTheme(getTheme() === "dark" ? "light" : "dark"));
  });

  const header = document.getElementById("site-header");
  const onScroll = () => header?.classList.toggle("is-scrolled", window.scrollY > 12);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

/* Global Footer + Floating WhatsApp Chat & Quick Feedback Widget */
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
            <div class="footer-contact-list">
              <span>Tel / WhatsApp: <a href="tel:${CONTACT.phoneTel}">${CONTACT.phoneDisplay}</a></span>
              <span>Email: <a href="mailto:${CONTACT.email}">${CONTACT.email}</a></span>
            </div>
            <div class="flex gap-2 mt-4">
              <button type="button" class="badge badge-dark" data-accent-btn="amber">Amber</button>
              <button type="button" class="badge badge-dark" data-accent-btn="blueprint">Cyan</button>
              <button type="button" class="badge badge-dark" data-accent-btn="emerald">Green</button>
              <button type="button" class="badge badge-dark" data-accent-btn="copper">Copper</button>
            </div>
          </div>

          <div>
            <h4 class="footer-heading">Platform</h4>
            <ul class="footer-links">
              <li><a href="index.html">Home Showcase</a></li>
              <li><a href="portfolio.html">Project Portfolio</a></li>
              <li><a href="studio.html">2D CAD Floor Plan Studio</a></li>
              <li><a href="calculator.html">BOQ &amp; Cost Estimator</a></li>
              <li><a href="portal.html">Client Project Portal</a></li>
            </ul>
          </div>

          <div>
            <h4 class="footer-heading">Disciplines</h4>
            <ul class="footer-links">
              <li><a href="services.html#architectural-design">Architectural Design</a></li>
              <li><a href="services.html#structural-engineering">Structural Engineering</a></li>
              <li><a href="services.html#mep-engineering">MEP &amp; Solar Systems</a></li>
              <li><a href="services.html#quantity-surveying">Quantity Surveying</a></li>
              <li><a href="services.html#turnkey-construction">Turnkey Design-Build</a></li>
            </ul>
          </div>

          <div>
            <h4 class="footer-heading">Studio</h4>
            <ul class="footer-links">
              <li><a href="about.html">Leadership &amp; Story</a></li>
              <li><a href="about.html#careers">Open Careers</a></li>
              <li><a href="contact.html">Book Consultation</a></li>
              <li><a href="${buildWhatsAppUrl("Hello ApexStruct Studio, I would like to chat about a project.")}" target="_blank" rel="noopener noreferrer">WhatsApp Support</a></li>
              <li><a href="admin.html">Admin Console</a></li>
            </ul>
          </div>

          <div>
            <h4 class="footer-heading">Engineering Dispatch</h4>
            <p class="text-xs" style="color:#94a3b8;">Quarterly material cost indices, structural notes &amp; completed build case studies.</p>
            <form class="footer-newsletter-form" id="newsletter-form" novalidate>
              <input type="email" id="newsletter-email" placeholder="you@company.com" required aria-label="Email address" />
              <button type="submit" class="btn btn-primary btn-sm">Join</button>
            </form>
            <p class="text-xs mt-3" style="color:#64748b;">Zero spam. Unsubscribe anytime.</p>
          </div>
        </div>

        <div class="footer-bottom">
          <p>&copy; ${new Date().getFullYear()} ApexStruct Studio. All rights reserved.</p>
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

    <!-- Floating WhatsApp Chat & Quick Feedback Widget -->
    <div class="floating-chat-wrap" id="floating-chat-wrap">
      <div class="wa-popover" id="wa-popover" role="dialog" aria-label="WhatsApp Chat and Feedback">
        <div class="wa-popover-header">
          <div>
            <strong>ApexStruct Studio Desk</strong>
            <span>● Online • ${CONTACT.phoneDisplay}</span>
          </div>
          <button type="button" class="toast-close" style="color:#ffffff;" id="wa-close-btn" aria-label="Close chat widget">${ICONS.x}</button>
        </div>

        <div class="wa-popover-tabs">
          <button type="button" class="wa-tab-btn is-active" data-wa-tab="wa-panel-chat">WhatsApp Chat</button>
          <button type="button" class="wa-tab-btn" data-wa-tab="wa-panel-feedback">Send Feedback</button>
        </div>

        <!-- WhatsApp Tab -->
        <div class="wa-popover-body" id="wa-panel-chat">
          <p class="text-xs text-muted mb-3">Tap a quick topic or type a custom message to start chatting directly on WhatsApp.</p>
          <div class="wa-quick-grid">
            <button type="button" class="wa-quick-chip" data-wa-preset="Hello! I would like to request a quote for a construction project.">Request Quote</button>
            <button type="button" class="wa-quick-chip" data-wa-preset="Hi ApexStruct, I need help designing a floor plan.">Floor Plan Help</button>
            <button type="button" class="wa-quick-chip" data-wa-preset="Hello, can you review my BOQ cost estimate?">BOQ Review</button>
            <button type="button" class="wa-quick-chip" data-wa-preset="Hi, I would like to book a site visit consultation.">Site Visit</button>
          </div>
          <textarea id="wa-custom-msg" class="form-textarea" style="min-height:76px;font-size:0.8rem;" placeholder="Write your message for WhatsApp..."></textarea>
          <button type="button" class="btn btn-success btn-block btn-sm mt-3" id="wa-send-btn">
            ${ICONS.whatsapp} Open WhatsApp Chat
          </button>
          <div class="flex justify-between text-xs mt-3" style="color:var(--text-muted);">
            <a href="tel:${CONTACT.phoneTel}">Call ${CONTACT.phoneLocal}</a>
            <a href="mailto:${CONTACT.email}">Email Desk</a>
          </div>
        </div>

        <!-- Feedback Tab -->
        <div class="wa-popover-body hidden" id="wa-panel-feedback">
          <p class="text-xs text-muted mb-2">Rate your experience or suggest an improvement:</p>
          <div class="star-rating" id="wa-star-rating" aria-label="Star rating">
            <button type="button" class="star-btn is-lit" data-star="1" aria-label="1 star">★</button>
            <button type="button" class="star-btn is-lit" data-star="2" aria-label="2 stars">★</button>
            <button type="button" class="star-btn is-lit" data-star="3" aria-label="3 stars">★</button>
            <button type="button" class="star-btn is-lit" data-star="4" aria-label="4 stars">★</button>
            <button type="button" class="star-btn is-lit" data-star="5" aria-label="5 stars">★</button>
          </div>
          <form id="wa-feedback-form" class="flex flex-col gap-2">
            <input type="text" id="fb-name" class="form-control" style="padding:0.5rem 0.7rem;font-size:0.8rem;" placeholder="Your name (optional)" />
            <textarea id="fb-message" class="form-textarea" style="min-height:72px;font-size:0.8rem;" placeholder="Share your feedback or question..." required></textarea>
            <div class="grid grid-2 gap-2 mt-1">
              <button type="submit" class="btn btn-primary btn-sm">Send Feedback</button>
              <button type="button" class="btn btn-outline btn-sm" id="fb-email-btn">Via Email</button>
            </div>
          </form>
        </div>
      </div>

      <button type="button" class="wa-fab" id="wa-toggle-btn" aria-label="Open WhatsApp chat and feedback" aria-expanded="false">
        <span class="wa-fab-pulse" aria-hidden="true"></span>
        ${ICONS.whatsapp}
        <span class="wa-fab-label">Chat / Feedback</span>
      </button>
    </div>
  `;

  // Accent swatches
  mount.querySelectorAll("[data-accent-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyAccent(btn.dataset.accentBtn);
      showToast("Accent Applied", `Studio accent switched to ${btn.textContent}.`, "success");
    });
  });

  // Newsletter
  document.getElementById("newsletter-form")?.addEventListener("submit", async (e) => {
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

  // Back-to-top
  const btt = document.getElementById("back-to-top");
  window.addEventListener("scroll", () => btt?.classList.toggle("is-visible", window.scrollY > 420), { passive: true });
  btt?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  // Floating WhatsApp + Feedback Widget Logic
  initFloatingWidget();
}

function initFloatingWidget() {
  const toggleBtn = document.getElementById("wa-toggle-btn");
  const closeBtn = document.getElementById("wa-close-btn");
  const popover = document.getElementById("wa-popover");
  const msgInput = document.getElementById("wa-custom-msg");
  const sendBtn = document.getElementById("wa-send-btn");

  const setOpen = (open) => {
    popover?.classList.toggle("is-open", open);
    toggleBtn?.setAttribute("aria-expanded", String(open));
  };

  toggleBtn?.addEventListener("click", () => setOpen(!popover.classList.contains("is-open")));
  closeBtn?.addEventListener("click", () => setOpen(false));

  // Tab toggle
  document.querySelectorAll("[data-wa-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-wa-tab]").forEach((b) => b.classList.toggle("is-active", b === btn));
      const target = btn.dataset.waTab;
      document.getElementById("wa-panel-chat")?.classList.toggle("hidden", target !== "wa-panel-chat");
      document.getElementById("wa-panel-feedback")?.classList.toggle("hidden", target !== "wa-panel-feedback");
    });
  });

  // Quick WhatsApp preset chips
  document.querySelectorAll("[data-wa-preset]").forEach((chip) => {
    chip.addEventListener("click", () => {
      if (msgInput) msgInput.value = chip.dataset.waPreset;
    });
  });

  // Open WhatsApp with typed message
  sendBtn?.addEventListener("click", () => {
    const text = msgInput?.value.trim() || "Hello ApexStruct Studio, I would like to inquire about your construction design services.";
    window.open(buildWhatsAppUrl(text), "_blank", "noopener,noreferrer");
  });

  // Star rating state
  let rating = 5;
  const paintStars = (val) => {
    document.querySelectorAll("#wa-star-rating .star-btn").forEach((b) => {
      b.classList.toggle("is-lit", Number(b.dataset.star) <= val);
    });
  };
  document.querySelectorAll("#wa-star-rating .star-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      rating = Number(btn.dataset.star) || 5;
      paintStars(rating);
    });
  });

  // Feedback submit -> save + offer WhatsApp notice
  document.getElementById("wa-feedback-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("fb-name")?.value.trim() || "Website Visitor";
    const message = document.getElementById("fb-message")?.value.trim();
    if (!message) {
      showToast("Feedback Required", "Please write a short note before sending.", "warning");
      return;
    }
    try {
      await Api.submitInquiry({
        fullName: name,
        email: CONTACT.email,
        phone: CONTACT.phoneDisplay,
        service: `Website Feedback (${rating}/5 ★)`,
        projectType: "feedback",
        location: currentPage(),
        notes: message
      });
      e.target.reset();
      rating = 5;
      paintStars(5);
      setOpen(false);
      showToast("Thank You!", "Your feedback has been recorded.", "success");
    } catch {
      window.open(buildWhatsAppUrl(`Website Feedback (${rating}/5 ★) from ${name}: ${message}`), "_blank", "noopener,noreferrer");
    }
  });

  // Direct email feedback option
  document.getElementById("fb-email-btn")?.addEventListener("click", () => {
    const name = document.getElementById("fb-name")?.value.trim() || "Website Visitor";
    const message = document.getElementById("fb-message")?.value.trim() || "";
    const subject = encodeURIComponent(`ApexStruct Feedback (${rating}/5 Stars) — ${name}`);
    const body = encodeURIComponent(message || "Hi ApexStruct Studio, here is my feedback:");
    window.location.href = `mailto:${CONTACT.email}?subject=${subject}&body=${body}`;
  });
}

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

export function initTabs(root = document) {
  root.querySelectorAll("[data-tabs]").forEach((group) => {
    group.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-tab-target]");
      if (!btn) return;
      const targetId = btn.dataset.tabTarget;
      group.querySelectorAll("[data-tab-target]").forEach((b) => b.classList.toggle("is-active", b === btn));
      const scope = group.closest("[data-tab-scope]") || document;
      scope.querySelectorAll(".tab-panel").forEach((panel) => panel.classList.toggle("is-active", panel.id === targetId));
      window.dispatchEvent(new CustomEvent("apex:tabchange", { detail: { targetId } }));
    });
  });
}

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

export function initCounters() {
  const els = document.querySelectorAll("[data-count-to]");
  if (!els.length) return;
  const run = (el) => {
    const target = Number(el.dataset.countTo || 0);
    const suffix = el.dataset.countSuffix || "";
    const prefix = el.dataset.countPrefix || "";
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / 1200);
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