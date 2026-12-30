/* ==========================================================================
   ApexStruct Studio — Persistent JSON Database Engine
   Atomic file writes, auto-seeding, backup rotation & helper collections
   ========================================================================== */

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const DATA_DIR = path.resolve(process.cwd(), process.env.DATA_DIR || "./server/data");
const BACKUP_DIR = path.join(DATA_DIR, "backups");
const DB_FILE = path.join(DATA_DIR, "apexstruct-db.json");

function hashPassword(plain) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(String(plain), salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function generateId(prefix = "id") {
  return `${prefix}-${Date.now().toString(36)}-${crypto.randomBytes(3).toString("hex")}`;
}

function ensureDirs() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(BACKUP_DIR)) fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

function buildSeedData() {
  const adminEmail = (process.env.DEFAULT_ADMIN_EMAIL || "admin@apexstruct.com").toLowerCase();
  const adminPass = process.env.DEFAULT_ADMIN_PASSWORD || "ApexAdmin!2026";
  const clientEmail = (process.env.DEFAULT_CLIENT_EMAIL || "client@apexstruct.com").toLowerCase();
  const clientPass = process.env.DEFAULT_CLIENT_PASSWORD || "ClientDemo!2026";

  return {
    meta: {
      app: "ApexStruct Studio",
      schemaVersion: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    users: [
      {
        id: "u-admin-001",
        name: "Arch. David Mwangi",
        email: adminEmail,
        role: "admin",
        title: "Managing Principal",
        passwordHash: hashPassword(adminPass),
        createdAt: new Date().toISOString()
      },
      {
        id: "u-client-001",
        name: "Kestrel Demo Client",
        email: clientEmail,
        role: "client",
        title: "Project Owner",
        projectCode: "PRJ-2026-031",
        passwordHash: hashPassword(clientPass),
        createdAt: new Date().toISOString()
      }
    ],
    projects: [
      {
        id: "solstice-ridge-villa",
        code: "AS-2026-014",
        title: "Solstice Ridge Cantilever Villa",
        category: "residential",
        categoryLabel: "Residential",
        status: "Completed",
        year: 2026,
        location: "Westlands Ridge, Nairobi",
        client: "Private Family Estate",
        areaSqm: 680,
        floors: 3,
        durationMonths: 14,
        costUSD: 1180000,
        sustainability: "EDGE Zero Carbon",
        structuralSystem: "Post-Tensioned RC Slab & Steel Cantilever",
        featured: true,
        palette: { sky: "#0c2235", accent: "#f59e0b", wall: "#1e3a52", line: "#7dd3fc" },
        elevationType: "cantilever",
        summary:
          "A dramatic three-level hillside residence featuring an 8.4-meter floating concrete cantilever, passive cross-ventilation corridors, and floor-to-ceiling low-E solar glazing.",
        challenge:
          "Steep 26-degree basalt slope with variable overburden required deep anchorage while maintaining an uninterrupted column-free entertainment deck.",
        solution:
          "Engineered 14 micro-piled rock anchors tied into a concealed shear-wall spine supporting twin post-tensioned box beams.",
        highlights: [
          "8.4m column-free infinity deck cantilever",
          "18 kWp solar roof array + 40 kWh LFP storage",
          "45,000L subterranean rainwater harvesting cistern"
        ],
        deliverables: ["Architecture", "BIM LOD 350", "MEP & Solar", "Turnkey Build"],
        costSplit: { substructure: 18, superstructure: 31, envelope: 16, finishes: 20, mep: 15 }
      },
      {
        id: "meridian-commerce-tower",
        code: "AS-2025-089",
        title: "Meridian Commerce Tower",
        category: "commercial",
        categoryLabel: "Commercial",
        status: "Completed",
        year: 2025,
        location: "Upper Hill District",
        client: "Meridian Holdings PLC",
        areaSqm: 18400,
        floors: 16,
        durationMonths: 28,
        costUSD: 24600000,
        sustainability: "LEED Gold Certified",
        structuralSystem: "RC Core-and-Outrigger Moment Frame",
        featured: true,
        palette: { sky: "#071b2e", accent: "#38bdf8", wall: "#16354f", line: "#bae6fd" },
        elevationType: "tower",
        summary:
          "Grade-A corporate office tower engineered around double-height sky gardens and an automated sun-tracking terracotta louver facade.",
        challenge:
          "Delivering flexible 1,100 m² column-free trading floors on a tight urban lot with two basement decks below the water table.",
        solution:
          "Top-down secant-pile basement diaphragm wall paired with flat post-tensioned slabs and a C45 central core.",
        highlights: [
          "38% lower HVAC cooling load via external louvers",
          "Four double-height landscaped sky atriums",
          "Full seismic base-shear optimization"
        ],
        deliverables: ["Masterplanning", "Seismic Structural", "Facade Engineering", "Supervision"],
        costSplit: { substructure: 16, superstructure: 29, envelope: 22, finishes: 14, mep: 19 }
      },
      {
        id: "kestrel-mixed-use-quarter",
        code: "AS-2026-031",
        title: "Kestrel Urban Courtyard Quarter",
        category: "mixed-use",
        categoryLabel: "Mixed-Use",
        status: "In Construction",
        year: 2026,
        location: "Kilimani Boulevard",
        client: "Kestrel Urban Developments",
        areaSqm: 12650,
        floors: 9,
        durationMonths: 24,
        costUSD: 15200000,
        sustainability: "EDGE Advanced",
        structuralSystem: "Hybrid Precast RC Frame & Composite Decks",
        featured: true,
        palette: { sky: "#0f2027", accent: "#d97706", wall: "#203a43", line: "#fde68a" },
        elevationType: "courtyard",
        summary:
          "Vibrant pedestrian-first urban block weaving ground-floor artisan retail, coworking studios, and 64 duplex residences around a central plaza.",
        challenge:
          "Transferring wide retail spans on levels 1–2 into narrower residential partition grids above without inflating concrete tonnage.",
        solution:
          "Designed precast transfer girders over strategic podium bays and modularized 70% of residential slab and staircase elements.",
        highlights: [
          "1,800 m² shaded public courtyard",
          "Greywater recycling serving 100% of irrigation",
          "Integrated EV-ready underground mobility hub"
        ],
        deliverables: ["Feasibility", "Architecture", "Precast Drawings", "BOQ Control"],
        costSplit: { substructure: 14, superstructure: 28, envelope: 18, finishes: 22, mep: 18 }
      },
      {
        id: "vanguard-logistics-hub",
        code: "AS-2025-052",
        title: "Vanguard Cold-Chain Logistics Hub",
        category: "industrial",
        categoryLabel: "Industrial",
        status: "Completed",
        year: 2025,
        location: "Tatu Industrial Corridor",
        client: "Vanguard Freight Systems",
        areaSqm: 15200,
        floors: 2,
        durationMonths: 13,
        costUSD: 9400000,
        sustainability: "Solar Net-Positive Roof",
        structuralSystem: "Long-Span Steel Portal Frame (42m clear)",
        featured: false,
        palette: { sky: "#0a1926", accent: "#10b981", wall: "#1a3346", line: "#6ee7b7" },
        elevationType: "warehouse",
        summary:
          "High-bay automated distribution facility with sub-zero cold storage chambers, 24 dock levelers, and a 1.4 MWp solar roof.",
        challenge:
          "Achieving super-flat FM2 industrial floors capable of 14m-high VNA turret forklifts without cracking under heavy point loads.",
        solution:
          "Steel-fiber reinforced jointless slabs cast over a geogrid-stabilized sub-base with sub-floor frost-heave heating coils.",
        highlights: [
          "42m clear-span steel truss portal frames",
          "1.4 MWp rooftop photovoltaic array",
          "ESFR automated sprinkler grid"
        ],
        deliverables: ["Logistics Plan", "PEB Steel Engineering", "Cold Envelope", "Turnkey EPC"],
        costSplit: { substructure: 20, superstructure: 32, envelope: 17, finishes: 9, mep: 22 }
      },
      {
        id: "acacia-cliff-resort",
        code: "AS-2024-118",
        title: "Acacia Cliff Eco-Resort & Spa",
        category: "hospitality",
        categoryLabel: "Hospitality",
        status: "Completed",
        year: 2024,
        location: "Naivasha Escarpment",
        client: "Savanna Hospitality Group",
        areaSqm: 4850,
        floors: 2,
        durationMonths: 19,
        costUSD: 6750000,
        sustainability: "LEED Silver Certified",
        structuralSystem: "Cross-Laminated Timber & Local Volcanic Stone",
        featured: true,
        palette: { sky: "#10232f", accent: "#c2410c", wall: "#2b3d47", line: "#fdba74" },
        elevationType: "pavilion",
        summary:
          "28-key boutique escarpment sanctuary crafted from locally quarried volcanic masonry and sustainably harvested engineered timber trusses.",
        challenge:
          "Minimal site disturbance policy prohibited heavy cranes on sensitive escarpment flora while demanding suite acoustic privacy.",
        solution:
          "Prefabricated bolt-together glulam roof cassettes assembled off-site and hand-rigged onto stone load-bearing walls.",
        highlights: [
          "62% embodied carbon reduction vs. steel/RC",
          "Zero-discharge constructed wetland sewage system",
          "Infinity thermal lap pool over ridge"
        ],
        deliverables: ["Eco-Masterplan", "Timber Design", "Hospitality Interiors", "Off-Grid MEP"],
        costSplit: { substructure: 15, superstructure: 25, envelope: 19, finishes: 26, mep: 15 }
      },
      {
        id: "horizon-diagnostic-center",
        code: "AS-2025-097",
        title: "Horizon Outpatient & Imaging Center",
        category: "civic",
        categoryLabel: "Civic & Health",
        status: "Completed",
        year: 2025,
        location: "Parklands Medical Hub",
        client: "Horizon Health Trust",
        areaSqm: 6200,
        floors: 5,
        durationMonths: 20,
        costUSD: 11400000,
        sustainability: "EDGE Certified",
        structuralSystem: "Isolated RC Frame w/ Radiation Shielding Cores",
        featured: false,
        palette: { sky: "#091c2e", accent: "#0ea5e9", wall: "#17344d", line: "#bae6fd" },
        elevationType: "campus",
        summary:
          "Patient-centered ambulatory care hospital featuring MRI/CT suites, day-surgery theaters, and healing daylight courtyards.",
        challenge:
          "Strict vibration tolerances for 3-Tesla MRI equipment and uninterrupted ISO-6 positive-pressure air handling.",
        solution:
          "Isolated diagnostic foundations on elastomeric pads with 900mm high-density baryte shield walls and N+1 medical gas plants.",
        highlights: [
          "Vibration-isolated 3T MRI diagnostic suite",
          "ISO-6 laminar airflow operating theaters",
          "Dual-redundant UPS & medical gas backbone"
        ],
        deliverables: ["Clinical Flow", "Shielding Structural", "Cleanroom MEP", "Commissioning"],
        costSplit: { substructure: 14, superstructure: 24, envelope: 14, finishes: 18, mep: 30 }
      }
    ],
    inquiries: [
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
        floors: 2,
        budget: "650000",
        status: "In Review",
        notes: "Seeking contemporary 5-bedroom courtyard home with solar backup and guest wing.",
        attachments: [],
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
        floors: 1,
        budget: "2200000",
        status: "Proposal Sent",
        notes: "Peer review and steel portal frame optimization for high-bay distribution unit.",
        attachments: [],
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
        floors: 2,
        budget: "1950000",
        status: "New",
        notes: "12-villa boutique eco-resort concept with marine-grade concrete specification.",
        attachments: [],
        createdAt: new Date(Date.now() - 86400000 * 1).toISOString()
      }
    ],
    estimates: [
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
    ],
    portalProject: {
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
          notes: "Joint site measurement completed with client representative. Steel tonnage reconciled within 1.4% tolerance."
        },
        {
          date: "2026-12-12",
          author: "Eng. Kevin Ochieng",
          title: "Electrical & Solar Riser Sleeves Verified",
          weather: "Clear, 25°C",
          crew: 29,
          notes: "All vertical plumbing shafts, greywater stacks, and PV conduit sleeves inspected prior to decking sign-off."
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
    },
    rfis: [
      {
        id: "rfi-1",
        code: "RFI-014",
        subject: "Kitchen Island Marble Slab Selection",
        author: "Kestrel Demo Client",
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
    ],
    newsletter: []
  };
}

let memoryDb = null;

function readDb() {
  ensureDirs();
  if (memoryDb) return memoryDb;
  if (!fs.existsSync(DB_FILE)) {
    memoryDb = buildSeedData();
    writeDb(memoryDb);
    return memoryDb;
  }
  try {
    memoryDb = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
    return memoryDb;
  } catch (err) {
    console.error("Failed to parse DB file, re-seeding backup:", err.message);
    memoryDb = buildSeedData();
    writeDb(memoryDb);
    return memoryDb;
  }
}

function writeDb(data) {
  ensureDirs();
  data.meta = data.meta || {};
  data.meta.updatedAt = new Date().toISOString();
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmpFile, DB_FILE);
  memoryDb = data;
}

function createBackup() {
  ensureDirs();
  if (!fs.existsSync(DB_FILE)) return null;
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const target = path.join(BACKUP_DIR, `apexstruct-backup-${stamp}.json`);
  fs.copyFileSync(DB_FILE, target);

  // Keep latest 10 backups
  const files = fs
    .readdirSync(BACKUP_DIR)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .reverse();
  files.slice(10).forEach((old) => {
    try {
      fs.unlinkSync(path.join(BACKUP_DIR, old));
    } catch {
      // Ignore cleanup error
    }
  });
  return target;
}

function seedForce() {
  ensureDirs();
  const data = buildSeedData();
  writeDb(data);
  console.log(`ApexStruct DB seeded cleanly at ${DB_FILE}`);
  return data;
}

// Support CLI execution: `npm run seed`
if (require.main === module && process.argv.includes("--seed")) {
  require("dotenv").config();
  seedForce();
}

module.exports = {
  DB_FILE,
  BACKUP_DIR,
  generateId,
  hashPassword,
  readDb,
  writeDb,
  createBackup,
  seedForce
};