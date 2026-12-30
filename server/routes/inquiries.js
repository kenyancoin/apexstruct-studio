/* ==========================================================================
   ApexStruct Studio — Public RFQ / Consultation & Newsletter Routes
   ========================================================================== */

const express = require("express");
const { readDb, writeDb, generateId } = require("../db");

const router = express.Router();

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

// POST /api/inquiries — Submit new RFQ / Consultation request
router.post("/", (req, res) => {
  const body = req.body || {};
  const fullName = String(body.fullName || "").trim();
  const email = String(body.email || "").trim().toLowerCase();

  if (!fullName || fullName.length < 2) {
    return res.status(400).json({ error: "Please provide your full name." });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: "Please provide a valid email address." });
  }

  const db = readDb();
  const seq = 120 + db.inquiries.length + 1;
  const inquiry = {
    id: generateId("inq"),
    ref: `RFQ-${new Date().getFullYear()}-${seq}`,
    fullName: fullName.slice(0, 120),
    email,
    phone: String(body.phone || "").trim().slice(0, 40),
    company: String(body.company || "").trim().slice(0, 120),
    service: String(body.service || "Architectural Design").trim().slice(0, 120),
    projectType: String(body.projectType || "residential").trim().slice(0, 60),
    location: String(body.location || "").trim().slice(0, 160),
    areaSqm: Math.max(0, Number(body.areaSqm) || 0),
    floors: Math.max(1, Math.min(80, Number(body.floors) || 1)),
    budget: String(body.budget || "").trim().slice(0, 40),
    timeline: String(body.timeline || "").trim().slice(0, 60),
    hasLand: String(body.hasLand || "").trim().slice(0, 60),
    consultDate: String(body.consultDate || "").trim().slice(0, 40),
    consultMode: String(body.consultMode || "Video Call").trim().slice(0, 40),
    notes: String(body.notes || "").trim().slice(0, 2500),
    attachments: Array.isArray(body.attachments)
      ? body.attachments.slice(0, 6).map((f) => ({
          name: String(f?.name || "attachment").slice(0, 160),
          sizeKB: Math.max(0, Number(f?.sizeKB) || 0)
        }))
      : [],
    status: "New",
    createdAt: new Date().toISOString()
  };

  db.inquiries.unshift(inquiry);
  writeDb(db);

  return res.status(201).json({
    ok: true,
    message: "Your project inquiry has been received.",
    inquiry
  });
});

// POST /api/inquiries/newsletter — Subscribe to engineering dispatch
router.post("/newsletter", (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: "Please provide a valid email address." });
  }

  const db = readDb();
  db.newsletter = db.newsletter || [];
  if (!db.newsletter.some((entry) => entry.email === email)) {
    db.newsletter.push({
      id: generateId("nl"),
      email,
      subscribedAt: new Date().toISOString()
    });
    writeDb(db);
  }

  return res.status(201).json({ ok: true, message: "Subscribed to Engineering Dispatch." });
});

module.exports = router;