/* ==========================================================================
   ApexStruct Studio — Authenticated Client Project Portal Routes
   ========================================================================== */

const express = require("express");
const { readDb, writeDb, generateId } = require("../db");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

// GET /api/portal/dashboard
router.get("/dashboard", requireAuth, (req, res) => {
  const db = readDb();
  return res.json({
    ok: true,
    user: {
      id: req.user.sub,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role
    },
    project: db.portalProject,
    rfis: db.rfis || []
  });
});

// POST /api/portal/rfi — Submit new Request for Information
router.post("/rfi", requireAuth, (req, res) => {
  const subject = String(req.body?.subject || "").trim();
  const message = String(req.body?.message || "").trim();

  if (!subject || !message) {
    return res.status(400).json({ error: "Both RFI subject and message are required." });
  }

  const db = readDb();
  db.rfis = db.rfis || [];
  const codeNum = 15 + db.rfis.length;
  const rfi = {
    id: generateId("rfi"),
    code: `RFI-${String(codeNum).padStart(3, "0")}`,
    subject: subject.slice(0, 140),
    message: message.slice(0, 2000),
    author: req.user.name || String(req.body?.author || "Client"),
    status: "Open",
    reply: "Assigned to Lead Engineer. Target response within 24 business hours.",
    createdAt: new Date().toISOString()
  };

  db.rfis.unshift(rfi);
  writeDb(db);

  return res.status(201).json({ ok: true, rfi });
});

// PATCH /api/portal/rfi/:id — Admin update / respond to RFI
router.patch("/rfi/:id", requireAdmin, (req, res) => {
  const db = readDb();
  const target = (db.rfis || []).find((r) => r.id === req.params.id);
  if (!target) {
    return res.status(404).json({ error: "RFI record not found." });
  }

  if (req.body?.status) {
    const allowed = ["Open", "In Review", "Resolved"];
    if (!allowed.includes(req.body.status)) {
      return res.status(400).json({ error: "Invalid RFI status." });
    }
    target.status = req.body.status;
  }
  if (typeof req.body?.reply === "string") {
    target.reply = req.body.reply.trim().slice(0, 2000);
  }
  target.updatedAt = new Date().toISOString();
  writeDb(db);

  return res.json({ ok: true, rfi: target });
});

module.exports = router;