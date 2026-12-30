/* ==========================================================================
   ApexStruct Studio — Protected Admin CRM & CMS Management Routes
   Requires valid Administrator Bearer Token
   ========================================================================== */

const express = require("express");
const { readDb, writeDb, createBackup, generateId } = require("../db");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

// Protect every route in this router
router.use(requireAdmin);

const ALLOWED_INQUIRY_STATUSES = ["New", "In Review", "Proposal Sent", "Won", "Archived"];

// GET /api/admin/summary
router.get("/summary", (_req, res) => {
  const db = readDb();
  const inquiries = db.inquiries || [];
  const projects = db.projects || [];
  const estimates = db.estimates || [];
  const pipelineUSD = inquiries.reduce((sum, item) => sum + (Number(item.budget) || 0), 0);

  res.json({
    totalProjects: projects.length,
    totalInquiries: inquiries.length,
    newLeads: inquiries.filter((i) => i.status === "New").length,
    totalEstimates: estimates.length,
    newsletterCount: (db.newsletter || []).length,
    pipelineUSD,
    inquiries,
    projects,
    estimates
  });
});

// GET /api/admin/inquiries
router.get("/inquiries", (_req, res) => {
  const db = readDb();
  res.json({ count: db.inquiries.length, inquiries: db.inquiries });
});

// PATCH /api/admin/inquiries/:id
router.patch("/inquiries/:id", (req, res) => {
  const status = String(req.body?.status || "").trim();
  if (!ALLOWED_INQUIRY_STATUSES.includes(status)) {
    return res.status(400).json({ error: "Invalid inquiry status." });
  }
  const db = readDb();
  const item = (db.inquiries || []).find((i) => i.id === req.params.id);
  if (!item) {
    return res.status(404).json({ error: "Inquiry not found." });
  }
  item.status = status;
  item.updatedAt = new Date().toISOString();
  writeDb(db);
  return res.json({ ok: true, inquiry: item });
});

// DELETE /api/admin/inquiries/:id
router.delete("/inquiries/:id", (req, res) => {
  const db = readDb();
  const before = db.inquiries.length;
  db.inquiries = db.inquiries.filter((i) => i.id !== req.params.id);
  if (db.inquiries.length === before) {
    return res.status(404).json({ error: "Inquiry not found." });
  }
  writeDb(db);
  return res.json({ ok: true });
});

// POST /api/admin/projects
router.post("/projects", (req, res) => {
  const b = req.body || {};
  const title = String(b.title || "").trim();
  const location = String(b.location || "").trim();

  if (!title || !location) {
    return res.status(400).json({ error: "Project title and location are required." });
  }

  const db = readDb();
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 48);

  const project = {
    id: `${slug || "project"}-${generateId("p").slice(-4)}`,
    code: String(b.code || `AS-${new Date().getFullYear()}-${Math.floor(150 + Math.random() * 800)}`),
    title: title.slice(0, 140),
    category: String(b.category || "commercial"),
    categoryLabel: String(b.categoryLabel || "Commercial"),
    status: String(b.status || "In Construction"),
    year: Number(b.year) || new Date().getFullYear(),
    location: location.slice(0, 140),
    client: String(b.client || "Private Client").slice(0, 120),
    areaSqm: Math.max(20, Number(b.areaSqm) || 500),
    floors: Math.max(1, Number(b.floors) || 2),
    durationMonths: Math.max(1, Number(b.durationMonths) || 12),
    costUSD: Math.max(10000, Number(b.costUSD) || 600000),
    sustainability: String(b.sustainability || "EDGE Target"),
    structuralSystem: String(b.structuralSystem || "Reinforced Concrete Frame"),
    featured: Boolean(b.featured),
    palette: b.palette || { sky: "#0c2235", accent: "#f59e0b", wall: "#1e3a52", line: "#7dd3fc" },
    elevationType: b.elevationType || "campus",
    summary: String(b.summary || "Custom ApexStruct design-build commission.").slice(0, 1200),
    challenge: String(b.challenge || "Optimizing structure and spatial daylight.").slice(0, 800),
    solution: String(b.solution || "BIM-coordinated value-engineered frame.").slice(0, 800),
    highlights: Array.isArray(b.highlights) ? b.highlights : ["Custom engineered specification"],
    deliverables: Array.isArray(b.deliverables) ? b.deliverables : ["Architecture", "Structural Engineering"],
    costSplit: b.costSplit || { substructure: 16, superstructure: 28, envelope: 18, finishes: 20, mep: 18 },
    createdAt: new Date().toISOString()
  };

  db.projects.unshift(project);
  writeDb(db);
  return res.status(201).json({ ok: true, project });
});

// PATCH /api/admin/projects/:id
router.patch("/projects/:id", (req, res) => {
  const db = readDb();
  const proj = db.projects.find((p) => p.id === req.params.id);
  if (!proj) {
    return res.status(404).json({ error: "Project not found." });
  }
  const editable = ["title", "status", "location", "costUSD", "areaSqm", "floors", "summary", "featured"];
  editable.forEach((field) => {
    if (req.body[field] !== undefined) proj[field] = req.body[field];
  });
  proj.updatedAt = new Date().toISOString();
  writeDb(db);
  return res.json({ ok: true, project: proj });
});

// DELETE /api/admin/projects/:id
router.delete("/projects/:id", (req, res) => {
  const db = readDb();
  const before = db.projects.length;
  db.projects = db.projects.filter((p) => p.id !== req.params.id);
  if (db.projects.length === before) {
    return res.status(404).json({ error: "Project not found." });
  }
  writeDb(db);
  return res.json({ ok: true });
});

// POST /api/admin/backup — Trigger manual database backup
router.post("/backup", (_req, res) => {
  const file = createBackup();
  return res.json({ ok: true, file });
});

module.exports = router;