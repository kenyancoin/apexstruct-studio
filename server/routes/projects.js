/* ==========================================================================
   ApexStruct Studio — Public Portfolio Projects Routes
   ========================================================================== */

const express = require("express");
const { readDb } = require("../db");

const router = express.Router();

// GET /api/projects?category=commercial&q=tower&sort=cost-desc
router.get("/", (req, res) => {
  const db = readDb();
  let projects = [...(db.projects || [])];

  const category = String(req.query.category || "all").toLowerCase();
  const q = String(req.query.q || "").trim().toLowerCase();
  const sort = String(req.query.sort || "featured").toLowerCase();

  if (category && category !== "all") {
    projects = projects.filter((p) => String(p.category).toLowerCase() === category);
  }

  if (q) {
    projects = projects.filter(
      (p) =>
        String(p.title || "").toLowerCase().includes(q) ||
        String(p.location || "").toLowerCase().includes(q) ||
        String(p.structuralSystem || "").toLowerCase().includes(q) ||
        String(p.code || "").toLowerCase().includes(q)
    );
  }

  if (sort === "cost-desc") {
    projects.sort((a, b) => Number(b.costUSD || 0) - Number(a.costUSD || 0));
  } else if (sort === "area-desc") {
    projects.sort((a, b) => Number(b.areaSqm || 0) - Number(a.areaSqm || 0));
  } else if (sort === "year-desc") {
    projects.sort((a, b) => Number(b.year || 0) - Number(a.year || 0));
  } else {
    projects.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }

  res.json({ count: projects.length, projects });
});

// GET /api/projects/:id
router.get("/:id", (req, res) => {
  const db = readDb();
  const project = (db.projects || []).find((p) => p.id === req.params.id || p.code === req.params.id);
  if (!project) {
    return res.status(404).json({ error: "Project not found." });
  }
  return res.json({ project });
});

module.exports = router;