/* ==========================================================================
   ApexStruct Studio — Unified REST API Client with Offline Local Fallback
   Works seamlessly against Node/Express (/api/*) AND standalone Live Server
   ========================================================================== */

import { PROJECTS_DATA } from "../data/projects.js";

const STORAGE_KEYS = {
  token: "apex_auth_token",
  user: "apex_auth_user",
  inquiries: "apex_offline_inquiries",
  estimates: "apex_offline_estimates",
  projects: "apex_offline_projects",
  rfis: "apex_offline_rfis",
  newsletter: "apex_offline_newsletter",
  bookmarks: "apex_portfolio_bookmarks"
};

const API_BASE = (() => {
  if (typeof window === "undefined") return "/api";
  if (window.APEX_API_BASE) return window.APEX_API_BASE;
  return "/api";
})();

function readStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn("Storage write failed:", err);
  }
}

function generateId(prefix = "id") {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/* Seed local fallback data once when running without backend */
function ensureSeeded() {
  if (!localStorage.getItem(STORAGE_KEYS.projects)) {
    writeStore(STORAGE_KEYS.projects, PROJECTS_DATA);
  }

  if (!localStorage.getItem(STORAGE_KEYS.inquiries)) {
    writeStore(STORAGE_KEYS.inquiries, [
      {
        id: "inq-seed-1",
        ref: "RFQ-2026-104",
        fullName: "Grace Wanjiku",
        email: "grace@savannahomes.co.ke",
        phone: "+254 712 400 812",
        company: "Savanna Homes Ltd",
        service: "Turnkey Design-Build Construction",
        projectType: "residential",
        location: "Karen, Nairobi",
        areaSqm: 540,
        budget: "650000",
        status: "In Review",
        notes: "Seeking contemporary 5-bedroom courtyard home with solar backup and guest wing.",
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString()
      },
      {
        id: "inq-seed-2",
        ref: "RFQ-2026-108",
        fullName: "Daniel Brooks",
        email: "d.brooks@crestline.io",
        phone: "+44 7700 900412",
        company: "Crestline Logistics",
        service: "Structural & Civil Engineering",
        projectType: "industrial",
        location: "Tatu City",
        areaSqm: 4200,
        budget: "2200000",
        status: "Proposal Sent",
        notes: "Need peer review and steel portal frame optimization for high-bay distribution unit.",
        createdAt: new Date(Date.now() - 86400000 * 6).toISOString()
      },
      {
        id: "inq-seed-3",
        ref: "RFQ-2026-112",
        fullName: "Aisha Mohammed",
        email: "aisha@coastretreats.com",
        phone: "+254 722 889 102",
        company: "Coast Retreats",
        service: "Architectural Design & Masterplanning",
        projectType: "hospitality",
        location: "Diani Beach",
        areaSqm: 1850,
        budget: "1950000",
        status: "New",
        notes: "12-villa boutique eco-resort concept with marine-grade concrete and makuti-inspired roofs.",
        createdAt: new Date(Date.now() - 86400000 * 1).toISOString()
      }
    ]);
  }

  if (!localStorage.getItem(STORAGE_KEYS.estimates)) {
    writeStore(STORAGE_KEYS.estimates, [
      {
        id: "est-seed-1",
        ref: "BOQ-2026-201",
        projectName: "Karen Residence Feasibility",
        buildingType: "residential",
        finishTier: "premium",
        areaSqm: 480,
        floors: 2,
        totalUSD: 412500,
        currency: "USD",
        createdAt: new Date(Date.now() - 86400000 * 4).toISOString()
      },
      {
        id: "est-seed-2",
        ref: "BOQ-2026-205",
        projectName: "Kilimani Office Annex",
        buildingType: "commercial",
        finishTier: "standard",
        areaSqm: 1450,
        floors: 4,
        totalUSD: 1418000,
        currency: "USD",
        createdAt: new Date(Date.now() - 86400000 * 9).toISOString()
      }
    ]);
  }

  if (!localStorage.getItem(STORAGE_KEYS.rfis)) {
    writeStore(STORAGE_KEYS.rfis, [
      {
        id: "rfi-1",
        code: "RFI-014",
        subject: "Kitchen Island Marble Slab Selection",
        author: "Client Portal",
        status: "Open",
        message: "Confirming whether Calacatta Viola honed slab is within the approved provisional sum.",
        reply: "Awaiting supplier quote update from Mombasa marble yard by Friday.",
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
      },
      {
        id: "rfi-2",
        code: "RFI-011",
        subject: "Roof Solar Inverter Wall Clearance",
        author: "Eng. Kevin Ochieng",
        status: "Resolved",
        message: "Moved twin hybrid inverters 350mm east inside plant room for improved airflow clearance.",
        reply: "Approved and updated in drawing sheet MEP-E-204 Rev B.",
        createdAt: new Date(Date.now() - 86400000 * 8).toISOString()
      }
    ]);
  }
}

/* Core HTTP wrapper */
async function request(path, options = {}) {
  const token = localStorage.getItem(STORAGE_KEYS.token);
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      signal: controller.signal
    });
    clearTimeout(timeout);

    if (!response.ok) {
      let errMsg = `Request failed (${response.status})`;
      try {
        const body = await response.json();
        errMsg = body.error || body.message || errMsg;
      } catch {
        // Ignore parse error
      }
      const error = new Error(errMsg);
      error.status = response.status;
      throw error;
    }

    return await response.json();
  } catch (err) {
    clearTimeout(timeout);
    if (err.status && err.status >= 400 && err.status < 500 && err.status !== 404) {
      throw err;
    }
    const offlineErr = new Error("API_OFFLINE");
    offlineErr.isOffline = true;
    throw offlineErr;
  }
}

/* Demo Portal Dataset for offline/demo experience */
const DEMO_PORTAL_PROJECT = {
  code: "PRJ-2026-031",
  title: "Kestrel Urban Courtyard Residence — Phase 1",
  clientName: "Kestrel Demo Client",
  location: "Kilimani Boulevard, Nairobi",
  siteEngineer: "Eng. Sarah Lindqvist",
  architect: "Arch. David Mwangi",
  contractValueUSD: 1480000,
  certifiedPaidUSD: 842000,
  overallProgress: 62,
  targetHandover: "2027-04-18",
  safetyDaysZeroLTI: 214,
  tasks: [
    { name: "Site Clearing & Excavation", startMonth: 0, durationMonths: 1.5, progress: 100, status: "complete" },
    { name: "Foundations & Substructure", startMonth: 1, durationMonths: 2.2, progress: 100, status: "complete" },
    { name: "Ground–Level 3 RC Frame", startMonth: 2.8, durationMonths: 3.1, progress: 100, status: "complete" },
    { name: "Upper Floors & Roof Slab", startMonth: 5.5, durationMonths: 2.8, progress: 55, status: "active" },
    { name: "Masonry & Internal Partitions", startMonth: 6.2, durationMonths: 2.6, progress: 40, status: "active" },
    { name: "MEP First-Fix & Solar Conduits", startMonth: 7.0, durationMonths: 2.4, progress: 20, status: "active" },
    { name: "Glazing, Facade & Louvers", startMonth: 8.6, durationMonths: 2.0, progress: 0, status: "planned" },
    { name: "Finishes, Testing & Handover", startMonth: 9.8, durationMonths: 2.2, progress: 0, status: "planned" }
  ],
  siteLogs: [
    {
      date: "2026-12-28",
      author: "Eng. Sarah Lindqvist",
      title: "Level 4 Slab Concrete Pour Completed",
      weather: "Clear, 24°C",
      crew: 38,
      notes: "146 m³ of C30 ready-mix placed and vibrated. 18 test cubes cast for 7-day and 28-day crushing verification."
    },
    {
      date: "2026-12-21",
      author: "QS Amina Njoroge",
      title: "Valuation Certificate #06 Issued",
      weather: "Partly Cloudy, 22°C",
      crew: 34,
      notes: "Completed joint site measurement with client representative. Steel reinforcement tonnage reconciled within 1.4% tolerance."
    },
    {
      date: "2026-12-12",
      author: "Eng. Kevin Ochieng",
      title: "Electrical & Solar Riser Sleeves Verified",
      weather: "Clear, 25°C",
      crew: 29,
      notes: "All vertical plumbing shafts, greywater stacks, and PV conduit sleeves inspected prior to formwork decking sign-off."
    }
  ],
  documents: [
    { name: "A-101_Architectural_Permit_Set_RevC.pdf", type: "Architecture", size: "14.2 MB", updated: "2026-11-18" },
    { name: "S-204_Post_Tension_Slab_Schedule.pdf", type: "Structural", size: "8.7 MB", updated: "2026-12-09" },
    { name: "MEP-301_Solar_Hybrid_SingleLine.pdf", type: "MEP", size: "5.4 MB", updated: "2026-12-14" },
    { name: "BOQ_Interim_Valuation_Cert_06.xlsx", type: "Finance", size: "2.1 MB", updated: "2026-12-21" },
    { name: "QA-Cube_Test_Report_Batch_11.pdf", type: "Lab QA/QC", size: "1.3 MB", updated: "2026-12-26" }
  ],
  invoices: [
    { id: "INV-2026-004", milestone: "Substructure & Ground Slab", amountUSD: 285000, due: "2026-07-15", status: "Paid" },
    { id: "INV-2026-005", milestone: "Superstructure Levels 1–3", amountUSD: 342000, due: "2026-10-05", status: "Paid" },
    { id: "INV-2026-006", milestone: "Level 4 Frame & First-Fix MEP", amountUSD: 215000, due: "2026-12-20", status: "Paid" },
    { id: "INV-2027-001", milestone: "Roofing, Facade & Windows", amountUSD: 298000, due: "2027-02-10", status: "Scheduled" }
  ]
};

export const Api = {
  /* Auth helpers */
  getUser() {
    return readStore(STORAGE_KEYS.user, null);
  },

  getToken() {
    return localStorage.getItem(STORAGE_KEYS.token);
  },

  logout() {
    localStorage.removeItem(STORAGE_KEYS.token);
    localStorage.removeItem(STORAGE_KEYS.user);
  },

  async login(email, password, roleHint = "client") {
    ensureSeeded();
    try {
      const res = await request("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
      });
      localStorage.setItem(STORAGE_KEYS.token, res.token);
      writeStore(STORAGE_KEYS.user, res.user);
      return { ...res, mode: "live" };
    } catch (err) {
      if (!err.isOffline) throw err;
      // Offline demo mode authentication
      const normalized = String(email || "").trim().toLowerCase();
      const isAdmin = normalized === "admin@apexstruct.com" && password === "ApexAdmin!2026";
      const isClient = normalized === "client@apexstruct.com" && password === "ClientDemo!2026";

      if (roleHint === "admin" && isAdmin) {
        const user = { id: "u-admin", name: "Arch. David Mwangi", email: normalized, role: "admin" };
        localStorage.setItem(STORAGE_KEYS.token, "offline-admin-token");
        writeStore(STORAGE_KEYS.user, user);
        return { user, token: "offline-admin-token", mode: "offline" };
      }

      if (isClient || isAdmin) {
        const user = {
          id: isAdmin ? "u-admin" : "u-client",
          name: isAdmin ? "Arch. David Mwangi" : "Kestrel Demo Client",
          email: normalized,
          role: isAdmin ? "admin" : "client"
        };
        localStorage.setItem(STORAGE_KEYS.token, "offline-demo-token");
        writeStore(STORAGE_KEYS.user, user);
        return { user, token: "offline-demo-token", mode: "offline" };
      }

      throw new Error("Invalid credentials. Use the demo login shown below the form.");
    }
  },

  /* Portfolio Projects */
  async getProjects(filters = {}) {
    ensureSeeded();
    try {
      const params = new URLSearchParams(filters).toString();
      const res = await request(`/projects${params ? `?${params}` : ""}`);
      return res.projects || res;
    } catch {
      let list = readStore(STORAGE_KEYS.projects, PROJECTS_DATA);
      if (filters.category && filters.category !== "all") {
        list = list.filter((p) => p.category === filters.category);
      }
      if (filters.q) {
        const q = filters.q.toLowerCase();
        list = list.filter(
          (p) =>
            p.title.toLowerCase().includes(q) ||
            p.location.toLowerCase().includes(q) ||
            p.structuralSystem.toLowerCase().includes(q)
        );
      }
      return list;
    }
  },

  async createProject(payload) {
    ensureSeeded();
    try {
      return await request("/admin/projects", {
        method: "POST",
        body: JSON.stringify(payload)
      });
    } catch (err) {
      if (!err.isOffline) throw err;
      const list = readStore(STORAGE_KEYS.projects, PROJECTS_DATA);
      const record = {
        ...payload,
        id: payload.id || generateId("prj"),
        code: payload.code || `AS-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 899)}`,
        palette: payload.palette || { sky: "#0c2235", accent: "#f59e0b", wall: "#1e3a52", line: "#7dd3fc" },
        elevationType: payload.elevationType || "campus",
        highlights: payload.highlights || ["Custom engineered specification"],
        deliverables: payload.deliverables || ["Architecture", "Structural Engineering"],
        costSplit: payload.costSplit || { substructure: 16, superstructure: 28, envelope: 18, finishes: 20, mep: 18 }
      };
      list.unshift(record);
      writeStore(STORAGE_KEYS.projects, list);
      return { project: record, mode: "offline" };
    }
  },

  async deleteProject(id) {
    ensureSeeded();
    try {
      return await request(`/admin/projects/${encodeURIComponent(id)}`, { method: "DELETE" });
    } catch (err) {
      if (!err.isOffline) throw err;
      const list = readStore(STORAGE_KEYS.projects, PROJECTS_DATA).filter((p) => p.id !== id);
      writeStore(STORAGE_KEYS.projects, list);
      return { ok: true, mode: "offline" };
    }
  },

  /* Inquiries / RFQs */
  async submitInquiry(payload) {
    ensureSeeded();
    try {
      return await request("/inquiries", {
        method: "POST",
        body: JSON.stringify(payload)
      });
    } catch (err) {
      if (!err.isOffline) throw err;
      const list = readStore(STORAGE_KEYS.inquiries, []);
      const inquiry = {
        id: generateId("inq"),
        ref: `RFQ-${new Date().getFullYear()}-${Math.floor(200 + Math.random() * 799)}`,
        status: "New",
        createdAt: new Date().toISOString(),
        ...payload
      };
      list.unshift(inquiry);
      writeStore(STORAGE_KEYS.inquiries, list);
      return { inquiry, mode: "offline" };
    }
  },

  async getInquiries() {
    ensureSeeded();
    try {
      const res = await request("/admin/inquiries");
      return res.inquiries || res;
    } catch {
      return readStore(STORAGE_KEYS.inquiries, []);
    }
  },

  async updateInquiryStatus(id, status) {
    ensureSeeded();
    try {
      return await request(`/admin/inquiries/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify({ status })
      });
    } catch (err) {
      if (!err.isOffline) throw err;
      const list = readStore(STORAGE_KEYS.inquiries, []).map((item) =>
        item.id === id ? { ...item, status } : item
      );
      writeStore(STORAGE_KEYS.inquiries, list);
      return { ok: true, mode: "offline" };
    }
  },

  async deleteInquiry(id) {
    ensureSeeded();
    try {
      return await request(`/admin/inquiries/${encodeURIComponent(id)}`, { method: "DELETE" });
    } catch (err) {
      if (!err.isOffline) throw err;
      const list = readStore(STORAGE_KEYS.inquiries, []).filter((item) => item.id !== id);
      writeStore(STORAGE_KEYS.inquiries, list);
      return { ok: true, mode: "offline" };
    }
  },

  /* BOQ Estimates */
  async saveEstimate(payload) {
    ensureSeeded();
    try {
      return await request("/estimates", {
        method: "POST",
        body: JSON.stringify(payload)
      });
    } catch (err) {
      if (!err.isOffline) throw err;
      const list = readStore(STORAGE_KEYS.estimates, []);
      const estimate = {
        id: generateId("est"),
        ref: `BOQ-${new Date().getFullYear()}-${Math.floor(300 + Math.random() * 699)}`,
        createdAt: new Date().toISOString(),
        ...payload
      };
      list.unshift(estimate);
      writeStore(STORAGE_KEYS.estimates, list);
      return { estimate, mode: "offline" };
    }
  },

  async getEstimates() {
    ensureSeeded();
    try {
      const res = await request("/estimates");
      return res.estimates || res;
    } catch {
      return readStore(STORAGE_KEYS.estimates, []);
    }
  },

  /* Client Portal */
  async getPortalData() {
    ensureSeeded();
    try {
      return await request("/portal/dashboard");
    } catch {
      return {
        project: DEMO_PORTAL_PROJECT,
        rfis: readStore(STORAGE_KEYS.rfis, []),
        mode: "offline"
      };
    }
  },

  async submitRfi(payload) {
    ensureSeeded();
    try {
      return await request("/portal/rfi", {
        method: "POST",
        body: JSON.stringify(payload)
      });
    } catch (err) {
      if (!err.isOffline) throw err;
      const list = readStore(STORAGE_KEYS.rfis, []);
      const rfi = {
        id: generateId("rfi"),
        code: `RFI-${String(15 + list.length).padStart(3, "0")}`,
        status: "Open",
        reply: "Assigned to Lead Engineer for review within 24 hours.",
        createdAt: new Date().toISOString(),
        ...payload
      };
      list.unshift(rfi);
      writeStore(STORAGE_KEYS.rfis, list);
      return { rfi, mode: "offline" };
    }
  },

  /* Newsletter */
  async subscribeNewsletter(email) {
    ensureSeeded();
    try {
      return await request("/inquiries/newsletter", {
        method: "POST",
        body: JSON.stringify({ email })
      });
    } catch (err) {
      if (!err.isOffline) throw err;
      const list = readStore(STORAGE_KEYS.newsletter, []);
      if (!list.includes(email)) list.push(email);
      writeStore(STORAGE_KEYS.newsletter, list);
      return { ok: true, mode: "offline" };
    }
  },

  /* Admin Stats */
  async getAdminSummary() {
    ensureSeeded();
    try {
      return await request("/admin/summary");
    } catch {
      const inquiries = readStore(STORAGE_KEYS.inquiries, []);
      const projects = readStore(STORAGE_KEYS.projects, PROJECTS_DATA);
      const estimates = readStore(STORAGE_KEYS.estimates, []);
      const pipelineUSD = inquiries.reduce((sum, i) => sum + (Number(i.budget) || 0), 0);
      return {
        totalProjects: projects.length,
        totalInquiries: inquiries.length,
        newLeads: inquiries.filter((i) => i.status === "New").length,
        totalEstimates: estimates.length,
        pipelineUSD,
        inquiries,
        projects,
        estimates,
        mode: "offline"
      };
    }
  },

  /* Portfolio Bookmarks */
  getBookmarks() {
    return readStore(STORAGE_KEYS.bookmarks, []);
  },

  toggleBookmark(projectId) {
    const list = readStore(STORAGE_KEYS.bookmarks, []);
    const exists = list.includes(projectId);
    const updated = exists ? list.filter((id) => id !== projectId) : [...list, projectId];
    writeStore(STORAGE_KEYS.bookmarks, updated);
    return { bookmarked: !exists, list: updated };
  }
};