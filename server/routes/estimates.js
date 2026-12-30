/* ==========================================================================
   ApexStruct Studio — BOQ Estimate Snapshots Routes
   ========================================================================== */

const express = require("express");
const { readDb, writeDb, generateId } = require("../db");

const router = express.Router();

// GET /api/estimates — Return latest 30 saved estimates
router.get("/", (_req, res) => {
  const db = readDb();
  const estimates = (db.estimates || []).slice(0, 30);
  res.json({ count: estimates.length, estimates });
});

// GET /api/estimates/:id
router.get("/:id", (req, res) => {
  const db = readDb();
  const estimate = (db.estimates || []).find((e) => e.id === req.params.id || e.ref === req.params.id);
  if (!estimate) {
    return res.status(404).json({ error: "Estimate snapshot not found." });
  }
  return res.json({ estimate });
});

// POST /api/estimates — Save a new BOQ snapshot
router.post("/", (req, res) => {
  const body = req.body || {};
  const areaSqm = Number(body.areaSqm);
  const totalUSD = Number(body.totalUSD);

  if (!Number.isFinite(areaSqm) || areaSqm <= 0) {
    return res.status(400).json({ error: "Valid floor area (m²) is required." });
  }
  if (!Number.isFinite(totalUSD) || totalUSD <= 0) {
    return res.status(400).json({ error: "Valid total estimate amount is required." });
  }

  const db = readDb();
  const seq = 210 + db.estimates.length + 1;
  const estimate = {
    id: generateId("est"),
    ref: `BOQ-${new Date().getFullYear()}-${seq}`,
    projectName: String(body.projectName || "Concept Design Estimate").trim().slice(0, 140),
    buildingType: String(body.buildingType || "residential").trim().slice(0, 40),
    finishTier: String(body.finishTier || "standard").trim().slice(0, 40),
    areaSqm: Math.round(areaSqm),
    floors: Math.max(1, Math.min(80, Number(body.floors) || 1)),
    totalUSD: Math.round(totalUSD),
    currency: String(body.currency || "USD").trim().slice(0, 8),
    snapshot: body.snapshot && typeof body.snapshot === "object" ? body.snapshot : {},
    createdAt: new Date().toISOString()
  };

  db.estimates.unshift(estimate);
  writeDb(db);

  return res.status(201).json({ ok: true, estimate });
});

module.exports = router;