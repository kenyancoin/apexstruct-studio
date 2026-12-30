/* ==========================================================================
   ApexStruct Studio — Express Full-Stack Web Server
   Serves REST API endpoints + static frontend from /public
   ========================================================================== */

require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");
const { readDb, writeDb, createBackup, generateId, hashPassword } = require("./db");
const { verifyPassword, signToken, requireAuth } = require("./middleware/auth");

const projectsRoutes = require("./routes/projects");
const inquiriesRoutes = require("./routes/inquiries");
const estimatesRoutes = require("./routes/estimates");
const portalRoutes = require("./routes/portal");
const adminRoutes = require("./routes/admin");

const app = express();
const PORT = Number(process.env.PORT) || 4000;
const HOST = process.env.HOST || "0.0.0.0";
const PUBLIC_DIR = path.resolve(process.cwd(), "public");

// Initialize DB on boot
readDb();

// Security & Basic Middleware
app.disable("x-powered-by");
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  next();
});

app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));

// Compact API request logging in development
if (process.env.NODE_ENV !== "production") {
  app.use("/api", (req, res, next) => {
    const start = Date.now();
    res.on("finish", () => {
      console.log(`[API] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - start}ms)`);
    });
    next();
  });
}

// Health Check Endpoint
app.get("/api/health", (_req, res) => {
  const db = readDb();
  res.json({
    ok: true,
    service: "ApexStruct Studio API",
    uptimeSec: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    stats: {
      projects: db.projects.length,
      inquiries: db.inquiries.length,
      estimates: db.estimates.length
    }
  });
});

// Authentication Endpoints
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }
  const db = readDb();
  const normalized = String(email).trim().toLowerCase();
  const user = db.users.find((u) => u.email.toLowerCase() === normalized);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: "Invalid email or password." });
  }
  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    title: user.title || ""
  };
  const token = signToken(safeUser);
  return res.json({ token, user: safeUser });
});

app.post("/api/auth/register", (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password || String(password).length < 8) {
    return res.status(400).json({ error: "Provide name, valid email, and password (8+ characters)." });
  }
  const db = readDb();
  const normalized = String(email).trim().toLowerCase();
  if (db.users.some((u) => u.email.toLowerCase() === normalized)) {
    return res.status(409).json({ error: "An account with this email already exists." });
  }
  const newUser = {
    id: generateId("u"),
    name: String(name).trim().slice(0, 80),
    email: normalized,
    role: "client",
    title: "Client Member",
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString()
  };
  db.users.push(newUser);
  writeDb(db);

  const safeUser = { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role };
  return res.status(201).json({ token: signToken(safeUser), user: safeUser });
});

app.get("/api/auth/me", requireAuth, (req, res) => {
  return res.json({ user: req.user });
});

// Mount Feature API Routers
app.use("/api/projects", projectsRoutes);
app.use("/api/inquiries", inquiriesRoutes);
app.use("/api/estimates", estimatesRoutes);
app.use("/api/portal", portalRoutes);
app.use("/api/admin", adminRoutes);

// Catch unknown /api routes cleanly
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "API endpoint not found." });
});

// Serve static frontend files
app.use(express.static(PUBLIC_DIR, { extensions: ["html"] }));

// Default root -> index.html
app.get("/", (_req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, "index.html"));
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error("[SERVER ERROR]", err);
  res.status(500).json({ error: "Internal server error." });
});

// Optional Scheduled Auto-Backup
let backupTimer = null;
if (String(process.env.ENABLE_AUTO_BACKUP || "true") === "true") {
  const intervalMin = Math.max(10, Number(process.env.BACKUP_INTERVAL_MINUTES) || 60);
  backupTimer = setInterval(() => {
    const file = createBackup();
    if (file) console.log(`[BACKUP] Snapshot saved -> ${path.basename(file)}`);
  }, intervalMin * 60 * 1000);
  backupTimer.unref();
}

const server = app.listen(PORT, HOST, () => {
  console.log("");
  console.log("  ====================================================");
  console.log("   ApexStruct Studio Server Running");
  console.log(`   URL:    http://localhost:${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/api/health`);
  console.log("  ====================================================");
  console.log("");
});

function shutdown(signal) {
  console.log(`\nReceived ${signal}. Closing server...`);
  if (backupTimer) clearInterval(backupTimer);
  server.close(() => process.exit(0));
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));