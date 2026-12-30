/* ==========================================================================
   ApexStruct Studio — Pure HTML5 Canvas 3D Orbit & Elevation Viewer (Pro v3)
   Renders ALL 50+ Yard, Perimeter Wall, Gate, Guard House, Porch, Garage,
   Carport, Pool, Vehicles, Trees, Gazebo & Full Household Objects in 3D!
   Includes strict layered sorting (slab -> yard -> rooms/pool -> 3D solids
   -> roof), subdivided walls/perimeter, back-face culling, 360° orbit,
   live colour pickers, 5 palette presets, PNG & .OBJ mesh export.
   ========================================================================== */

import { downloadFile, escapeHtml, showToast } from "../core/ui.js";

const PPM = 40; // Matches studio.js scale (1 meter = 40 world pixels)
const STORAGE_KEY = "apex_cad_autosave_v1";

const PALETTE_PRESETS = {
  concrete: { label: "Modern Concrete", wall: "#e2e8f0", roof: "#475569", slab: "#94a3b8", accent: "#d97706" },
  terracotta: { label: "Terracotta Villa", wall: "#f5ebe0", roof: "#9a3412", slab: "#a8a29e", accent: "#c2410c" },
  coastal: { label: "Coastal Blue", wall: "#f1f5f9", roof: "#0369a1", slab: "#cbd5e1", accent: "#0ea5e9" },
  timber: { label: "Nordic Timber", wall: "#efe5d5", roof: "#334155", slab: "#78716c", accent: "#b47b44" },
  midnight: { label: "Midnight Slate", wall: "#64748b", roof: "#1e293b", slab: "#334155", accent: "#f59e0b" }
};

/* Exterior / site items that only sit on Ground Floor when stacking multiple storeys */
const GROUND_ONLY_KINDS = new Set([
  "lawn", "paving", "parkingBay", "gardenBed", "playground", "patio",
  "perimeterWall", "fence", "gate", "pedGate", "guardHouse",
  "porch", "steps", "pool", "jacuzzi", "lounger",
  "carport", "garage", "car", "sedan", "pickup", "motorcycle",
  "tree", "palmTree", "hedge", "gazebo", "bbq",
  "waterTank", "generator", "septicTank", "dryingRack"
]);

/* Default Full Gated Compound & Yard Template */
function defaultCompoundPlan() {
  const m = (v) => v * PPM;
  return [
    { id: "cp-lawn", type: "furniture", kind: "lawn", label: "Yard", x: m(-7.5), y: m(-6.0), w: m(27.0), h: m(22.0), color: "#22c55e" },
    { id: "cp-drive", type: "furniture", kind: "paving", label: "Driveway", x: m(-6.0), y: m(-5.6), w: m(6.2), h: m(21.2), color: "#64748b" },
    { id: "cp-walk", type: "furniture", kind: "paving", label: "Walkway", x: m(0.2), y: m(-1.2), w: m(5.5), h: m(1.2), color: "#94a3b8" },
    { id: "cp-patio", type: "furniture", kind: "patio", label: "Deck", x: m(11.6), y: m(0.5), w: m(6.8), h: m(6.5), color: "#b47b44" },
    { id: "cp-bed1", type: "furniture", kind: "gardenBed", label: "Flowers", x: m(6.4), y: m(-2.2), w: m(4.6), h: m(1.2), color: "#15803d" },

    { id: "cp-pw-t1", type: "furniture", kind: "perimeterWall", label: "North", x: m(-7.5), y: m(-6.0), w: m(27.0), h: m(0.32), color: "#cbd5e1" },
    { id: "cp-pw-l", type: "furniture", kind: "perimeterWall", label: "West", x: m(-7.5), y: m(-6.0), w: m(0.32), h: m(22.0), color: "#cbd5e1" },
    { id: "cp-pw-r", type: "furniture", kind: "perimeterWall", label: "East", x: m(19.2), y: m(-6.0), w: m(0.32), h: m(22.0), color: "#cbd5e1" },
    { id: "cp-pw-b1", type: "furniture", kind: "perimeterWall", label: "South", x: m(-7.5), y: m(15.7), w: m(2.2), h: m(0.32), color: "#cbd5e1" },
    { id: "cp-gate", type: "furniture", kind: "gate", label: "Gate", x: m(-5.3), y: m(15.65), w: m(4.4), h: m(0.42), color: "#1e293b" },
    { id: "cp-pw-b2", type: "furniture", kind: "perimeterWall", label: "South", x: m(-0.9), y: m(15.7), w: m(1.2), h: m(0.32), color: "#cbd5e1" },
    { id: "cp-pgate", type: "furniture", kind: "pedGate", label: "Walk Gate", x: m(0.3), y: m(15.68), w: m(1.3), h: m(0.36), color: "#334155" },
    { id: "cp-pw-b3", type: "furniture", kind: "perimeterWall", label: "South", x: m(1.6), y: m(15.7), w: m(17.9), h: m(0.32), color: "#cbd5e1" },
    { id: "cp-guard", type: "furniture", kind: "guardHouse", label: "Guard", x: m(1.8), y: m(13.1), w: m(2.3), h: m(2.3), color: "#e2e8f0" },

    { id: "cp-garage", type: "furniture", kind: "garage", label: "Garage", x: m(-6.0), y: m(-0.4), w: m(5.8), h: m(5.6), color: "#e2e8f0" },
    { id: "cp-carport", type: "furniture", kind: "carport", label: "Carport", x: m(-5.8), y: m(6.2), w: m(5.6), h: m(3.2), color: "#334155" },
    { id: "cp-park", type: "furniture", kind: "parkingBay", label: "Parking", x: m(-5.6), y: m(10.5), w: m(5.0), h: m(2.6), color: "#475569" },
    { id: "cp-suv", type: "furniture", kind: "car", label: "SUV", x: m(-5.2), y: m(6.85), w: m(4.5), h: m(1.9), color: "#dc2626" },
    { id: "cp-pick", type: "furniture", kind: "pickup", label: "Pickup", x: m(-5.6), y: m(10.82), w: m(4.9), h: m(1.95), color: "#334155" },

    { id: "cp-pool", type: "furniture", kind: "pool", label: "Pool", x: m(12.2), y: m(1.2), w: m(5.6), h: m(3.2), color: "#06b6d4" },
    { id: "cp-lng1", type: "furniture", kind: "lounger", label: "Lounger", x: m(12.4), y: m(5.2), w: m(2.0), h: m(0.75), color: "#f1f5f9" },
    { id: "cp-lng2", type: "furniture", kind: "lounger", label: "Lounger", x: m(15.2), y: m(5.2), w: m(2.0), h: m(0.75), color: "#f1f5f9" },
    { id: "cp-gazebo", type: "furniture", kind: "gazebo", label: "Gazebo", x: m(13.6), y: m(9.8), w: m(3.8), h: m(3.8), color: "#b47b44" },
    { id: "cp-bbq", type: "furniture", kind: "bbq", label: "BBQ", x: m(9.2), y: m(11.6), w: m(2.6), h: m(2.0), color: "#475569" },
    { id: "cp-palm1", type: "furniture", kind: "palmTree", label: "Palm", x: m(16.2), y: m(-3.8), w: m(2.0), h: m(2.0), color: "#16a34a" },
    { id: "cp-tree1", type: "furniture", kind: "tree", label: "Tree", x: m(2.5), y: m(-4.6), w: m(2.4), h: m(2.4), color: "#22c55e" },
    { id: "cp-tree2", type: "furniture", kind: "tree", label: "Tree", x: m(10.0), y: m(-4.8), w: m(2.4), h: m(2.4), color: "#16a34a" },
    { id: "cp-tree3", type: "furniture", kind: "tree", label: "Tree", x: m(15.8), y: m(6.8), w: m(2.4), h: m(2.4), color: "#15803d" },
    { id: "cp-tank", type: "furniture", kind: "waterTank", label: "Tank", x: m(-5.4), y: m(-4.5), w: m(1.9), h: m(1.9), color: "#0f766e" },
    { id: "cp-gen", type: "furniture", kind: "generator", label: "Gen", x: m(-2.6), y: m(-4.2), w: m(1.6), h: m(0.95), color: "#d97706" },

    { id: "cp-porch", type: "furniture", kind: "porch", label: "Porch", x: m(1.8), y: m(-2.2), w: m(4.2), h: m(2.2), color: "#d6b89c" },
    { id: "cp-steps", type: "furniture", kind: "steps", label: "Steps", x: m(2.7), y: m(-3.2), w: m(2.4), h: m(1.0), color: "#cbd5e1" },

    { id: "cp-rm1", type: "room", x: m(0), y: m(0), w: m(6.5), h: m(5.5), label: "Living & Lounge", color: "#38bdf8" },
    { id: "cp-rm2", type: "room", x: m(6.5), y: m(0), w: m(5.0), h: m(5.5), label: "Kitchen & Dining", color: "#f59e0b" },
    { id: "cp-rm3", type: "room", x: m(0), y: m(5.5), w: m(4.5), h: m(4.5), label: "Master Suite", color: "#10b981" },
    { id: "cp-rm4", type: "room", x: m(4.5), y: m(5.5), w: m(3.0), h: m(4.5), label: "Bath & Laundry", color: "#94a3b8" },
    { id: "cp-rm5", type: "room", x: m(7.5), y: m(5.5), w: m(4.0), h: m(4.5), label: "Bedroom 2", color: "#a855f7" },

    { id: "cp-w1", type: "wall", x1: m(0), y1: m(0), x2: m(11.5), y2: m(0), thickness: 0.25, color: "#f1f5f9" },
    { id: "cp-w2", type: "wall", x1: m(11.5), y1: m(0), x2: m(11.5), y2: m(10), thickness: 0.25, color: "#f1f5f9" },
    { id: "cp-w3", type: "wall", x1: m(11.5), y1: m(10), x2: m(0), y2: m(10), thickness: 0.25, color: "#f1f5f9" },
    { id: "cp-w4", type: "wall", x1: m(0), y1: m(10), x2: m(0), y2: m(0), thickness: 0.25, color: "#f1f5f9" },
    { id: "cp-w5", type: "wall", x1: m(0), y1: m(5.5), x2: m(11.5), y2: m(5.5), thickness: 0.15, color: "#e2e8f0" },
    { id: "cp-w6", type: "wall", x1: m(6.5), y1: m(0), x2: m(6.5), y2: m(5.5), thickness: 0.15, color: "#e2e8f0" },
    { id: "cp-w7", type: "wall", x1: m(4.5), y1: m(5.5), x2: m(4.5), y2: m(10), thickness: 0.15, color: "#e2e8f0" },
    { id: "cp-w8", type: "wall", x1: m(7.5), y1: m(5.5), x2: m(7.5), y2: m(10), thickness: 0.15, color: "#e2e8f0" },

    { id: "cp-c1", type: "column", x: m(0), y: m(0), size: 0.35, color: "#d97706" },
    { id: "cp-c2", type: "column", x: m(6.5), y: m(0), size: 0.35, color: "#d97706" },
    { id: "cp-c3", type: "column", x: m(11.5), y: m(0), size: 0.35, color: "#d97706" },
    { id: "cp-c4", type: "column", x: m(0), y: m(5.5), size: 0.35, color: "#d97706" },
    { id: "cp-c5", type: "column", x: m(11.5), y: m(5.5), size: 0.35, color: "#d97706" },
    { id: "cp-c6", type: "column", x: m(0), y: m(10), size: 0.35, color: "#d97706" },
    { id: "cp-c7", type: "column", x: m(11.5), y: m(10), size: 0.35, color: "#d97706" },

    { id: "cp-d1", type: "door", x: m(3.8), y: m(0), width: 1.1, rotation: 0, color: "#b45309" },
    { id: "cp-d2", type: "door", x: m(3.5), y: m(5.5), width: 0.9, rotation: 0, color: "#b45309" },
    { id: "cp-d3", type: "door", x: m(8.5), y: m(5.5), width: 0.9, rotation: 0, color: "#b45309" },
    { id: "cp-d4", type: "door", x: m(11.5), y: m(3.2), width: 1.2, rotation: 90, color: "#b45309" },
    { id: "cp-win1", type: "window", x: m(1.6), y: m(0), width: 1.8, rotation: 0, color: "#0ea5e9" },
    { id: "cp-win2", type: "window", x: m(9.0), y: m(0), width: 2.0, rotation: 0, color: "#0ea5e9" },
    { id: "cp-win3", type: "window", x: m(2.2), y: m(10), width: 2.0, rotation: 0, color: "#0ea5e9" },
    { id: "cp-win4", type: "window", x: m(9.5), y: m(10), width: 1.8, rotation: 0, color: "#0ea5e9" },

    { id: "cp-rug", type: "furniture", kind: "rug", label: "Rug", x: m(1.0), y: m(1.6), w: m(3.6), h: m(2.4), color: "#d6b89c" },
    { id: "cp-lsofa", type: "furniture", kind: "lSofa", label: "L-Sofa", x: m(1.0), y: m(1.6), w: m(2.8), h: m(2.1), color: "#335c7d" },
    { id: "cp-ct", type: "furniture", kind: "coffeeTable", label: "Table", x: m(2.3), y: m(2.7), w: m(1.2), h: m(0.65), color: "#9a6b3e" },
    { id: "cp-tv", type: "furniture", kind: "tvUnit", label: "TV", x: m(1.8), y: m(4.8), w: m(2.0), h: m(0.45), color: "#1e293b" },
    { id: "cp-dt", type: "furniture", kind: "table", label: "Dining", x: m(7.6), y: m(2.8), w: m(2.0), h: m(1.0), color: "#b47b44" },
    { id: "cp-isl", type: "furniture", kind: "island", label: "Island", x: m(7.5), y: m(0.9), w: m(2.4), h: m(0.85), color: "#f1f5f9" },
    { id: "cp-fr", type: "furniture", kind: "fridge", label: "Fridge", x: m(10.35), y: m(0.4), w: m(0.9), h: m(0.75), color: "#94a3b8" },
    { id: "cp-st", type: "furniture", kind: "stove", label: "Stove", x: m(10.5), y: m(1.5), w: m(0.75), h: m(0.65), color: "#334155" },
    { id: "cp-kbed", type: "furniture", kind: "kingBed", label: "King", x: m(1.1), y: m(6.9), w: m(2.0), h: m(2.1), color: "#e2e8f0" },
    { id: "cp-ward", type: "furniture", kind: "wardrobe", label: "Wardrobe", x: m(0.3), y: m(5.75), w: m(2.0), h: m(0.65), color: "#8c6239" },
    { id: "cp-wc", type: "furniture", kind: "toilet", label: "WC", x: m(6.7), y: m(5.8), w: m(0.45), h: m(0.7), color: "#f8fafc" },
    { id: "cp-wash", type: "furniture", kind: "washer", label: "Washer", x: m(4.8), y: m(8.9), w: m(0.65), h: m(0.65), color: "#f1f5f9" },
    { id: "cp-sh", type: "furniture", kind: "shower", label: "Shower", x: m(6.2), y: m(8.7), w: m(1.0), h: m(1.0), color: "#bae6fd" },
    { id: "cp-qbed", type: "furniture", kind: "bed", label: "Queen", x: m(8.6), y: m(6.9), w: m(1.8), h: m(2.0), color: "#e2e8f0" }
  ];
}

function defaultVillaPlan() {
  const m = (v) => v * PPM;
  return [
    { id: "rm-1", type: "room", x: m(0), y: m(0), w: m(6.5), h: m(5.5), label: "Living & Lounge", color: "#38bdf8" },
    { id: "rm-2", type: "room", x: m(6.5), y: m(0), w: m(5.0), h: m(5.5), label: "Kitchen & Dining", color: "#f59e0b" },
    { id: "rm-3", type: "room", x: m(0), y: m(5.5), w: m(4.5), h: m(4.5), label: "Master Suite", color: "#10b981" },
    { id: "rm-4", type: "room", x: m(4.5), y: m(5.5), w: m(3.0), h: m(4.5), label: "Bath & WIC", color: "#94a3b8" },
    { id: "rm-5", type: "room", x: m(7.5), y: m(5.5), w: m(4.0), h: m(4.5), label: "Bedroom 2", color: "#a855f7" },
    { id: "w-1", type: "wall", x1: m(0), y1: m(0), x2: m(11.5), y2: m(0), thickness: 0.25, color: "#e2e8f0" },
    { id: "w-2", type: "wall", x1: m(11.5), y1: m(0), x2: m(11.5), y2: m(10), thickness: 0.25, color: "#e2e8f0" },
    { id: "w-3", type: "wall", x1: m(11.5), y1: m(10), x2: m(0), y2: m(10), thickness: 0.25, color: "#e2e8f0" },
    { id: "w-4", type: "wall", x1: m(0), y1: m(10), x2: m(0), y2: m(0), thickness: 0.25, color: "#e2e8f0" },
    { id: "w-5", type: "wall", x1: m(0), y1: m(5.5), x2: m(11.5), y2: m(5.5), thickness: 0.15, color: "#cbd5e1" },
    { id: "w-6", type: "wall", x1: m(6.5), y1: m(0), x2: m(6.5), y2: m(5.5), thickness: 0.15, color: "#cbd5e1" },
    { id: "w-7", type: "wall", x1: m(4.5), y1: m(5.5), x2: m(4.5), y2: m(10), thickness: 0.15, color: "#cbd5e1" },
    { id: "w-8", type: "wall", x1: m(7.5), y1: m(5.5), x2: m(7.5), y2: m(10), thickness: 0.15, color: "#cbd5e1" },
    { id: "c-1", type: "column", x: m(0), y: m(0), size: 0.35, color: "#d97706" },
    { id: "c-2", type: "column", x: m(11.5), y: m(0), size: 0.35, color: "#d97706" },
    { id: "c-3", type: "column", x: m(0), y: m(10), size: 0.35, color: "#d97706" },
    { id: "c-4", type: "column", x: m(11.5), y: m(10), size: 0.35, color: "#d97706" },
    { id: "d-1", type: "door", x: m(3.2), y: m(0), width: 1.1, rotation: 0, color: "#b45309" },
    { id: "win-1", type: "window", x: m(1.6), y: m(0), width: 1.8, rotation: 0, color: "#0ea5e9" },
    { id: "win-2", type: "window", x: m(9.0), y: m(0), width: 2.0, rotation: 0, color: "#0ea5e9" },
    { id: "f-1", type: "furniture", kind: "sofa", label: "Sofa", x: m(1.2), y: m(1.8), w: m(2.6), h: m(1.0), color: "#335c7d" },
    { id: "f-2", type: "furniture", kind: "table", label: "Dining", x: m(7.6), y: m(2.8), w: m(2.0), h: m(1.0), color: "#b47b44" },
    { id: "f-4", type: "furniture", kind: "kingBed", label: "King", x: m(1.1), y: m(6.9), w: m(2.0), h: m(2.1), color: "#e2e8f0" },
    { id: "ex-pool", type: "furniture", kind: "pool", label: "Pool", x: m(12.6), y: m(1.5), w: m(4.8), h: m(3.0), color: "#06b6d4" },
    { id: "ex-car", type: "furniture", kind: "car", label: "SUV", x: m(-5.4), y: m(6.2), w: m(4.5), h: m(1.9), color: "#dc2626" }
  ];
}

function officeTemplatePlan() {
  const m = (v) => v * PPM;
  return [
    { id: "o-rm1", type: "room", x: m(0), y: m(0), w: m(8), h: m(6), label: "Workspace", color: "#38bdf8" },
    { id: "o-rm2", type: "room", x: m(8), y: m(0), w: m(5), h: m(6), label: "Boardroom", color: "#f59e0b" },
    { id: "o-rm3", type: "room", x: m(0), y: m(6), w: m(13), h: m(3.5), label: "Reception & Suite", color: "#10b981" },
    { id: "o-w1", type: "wall", x1: m(0), y1: m(0), x2: m(13), y2: m(0), thickness: 0.25, color: "#e2e8f0" },
    { id: "o-w2", type: "wall", x1: m(13), y1: m(0), x2: m(13), y2: m(9.5), thickness: 0.25, color: "#e2e8f0" },
    { id: "o-w3", type: "wall", x1: m(13), y1: m(9.5), x2: m(0), y2: m(9.5), thickness: 0.25, color: "#e2e8f0" },
    { id: "o-w4", type: "wall", x1: m(0), y1: m(9.5), x2: m(0), y2: m(0), thickness: 0.25, color: "#e2e8f0" },
    { id: "o-d1", type: "door", x: m(2), y: m(9.5), width: 1.4, rotation: 0, color: "#b45309" },
    { id: "o-f1", type: "furniture", kind: "confTable", label: "Conf", x: m(9.0), y: m(2.2), w: m(3.2), h: m(1.4), color: "#7c5332" },
    { id: "o-rec", type: "furniture", kind: "reception", label: "Reception", x: m(0.8), y: m(7.2), w: m(2.4), h: m(0.75), color: "#335c7d" },
    { id: "o-car1", type: "furniture", kind: "car", label: "Car", x: m(1.0), y: m(11.0), w: m(4.5), h: m(1.9), color: "#334155" }
  ];
}

const CAMERA_PRESETS = {
  iso: { label: "Isometric", yaw: 34, pitch: 30, ortho: false },
  top: { label: "Top Plan", yaw: 0, pitch: 87, ortho: true },
  front: { label: "Front Elevation", yaw: 0, pitch: 3, ortho: true },
  back: { label: "Back Elevation", yaw: 180, pitch: 3, ortho: true },
  left: { label: "Left Side", yaw: -90, pitch: 3, ortho: true },
  right: { label: "Right Side", yaw: 90, pitch: 3, ortho: true },
  birds: { label: "Bird's-Eye", yaw: 132, pitch: 52, ortho: false }
};

function vSub(a, b) { return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }; }
function vDot(a, b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
function vCross(a, b) { return { x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x }; }
function vNorm(v) { const l = Math.hypot(v.x, v.y, v.z) || 1; return { x: v.x / l, y: v.y / l, z: v.z / l }; }
function safeHex(input, fallback = "#cbd5e1") { return typeof input === "string" && /^#[0-9a-fA-F]{3,6}$/.test(input.trim()) ? input.trim() : fallback; }
function hexToRgb(hex) {
  const c = safeHex(hex).replace("#", "");
  const f = c.length === 3 ? c.split("").map((x) => x + x).join("") : c;
  const n = parseInt(f, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
function shadeColor(rgb, b, a = 1) {
  const cl = (n) => Math.max(0, Math.min(255, Math.round(n)));
  return `rgba(${cl(rgb.r * b)}, ${cl(rgb.g * b)}, ${cl(rgb.b * b)}, ${a})`;
}

function makeBoxFaces(cx, y0, cz, length, height, depth, rotY, colorHex, strokeHex, tag = "wall", alpha = 1, sortLayer = 3, opts = {}) {
  const hx = length / 2, hz = depth / 2, y1 = y0 + height;
  const cos = Math.cos(rotY), sin = Math.sin(rotY);
  const corner = (lx, y, lz) => ({ x: cx + lx * cos - lz * sin, y, z: cz + lx * sin + lz * cos });
  const v = [
    corner(-hx, y0, -hz), corner(hx, y0, -hz), corner(hx, y0, hz), corner(-hx, y0, hz),
    corner(-hx, y1, -hz), corner(hx, y1, -hz), corner(hx, y1, hz), corner(-hx, y1, hz)
  ];
  const rgb = hexToRgb(colorHex);
  const defs = [
    { key: "bottom", idx: [0, 3, 2, 1], n: { x: 0, y: -1, z: 0 } },
    { key: "top", idx: [4, 5, 6, 7], n: { x: 0, y: 1, z: 0 } },
    { key: "front", idx: [3, 7, 6, 2], n: { x: -sin, y: 0, z: cos } },
    { key: "back", idx: [1, 5, 4, 0], n: { x: sin, y: 0, z: -cos } },
    { key: "right", idx: [2, 6, 5, 1], n: { x: cos, y: 0, z: sin } },
    { key: "left", idx: [0, 4, 7, 3], n: { x: -cos, y: 0, z: -sin } }
  ];
  const faces = [];
  defs.forEach((d) => {
    if (opts.skipLeft && d.key === "left") return;
    if (opts.skipRight && d.key === "right") return;
    const pts = d.idx.map((i) => v[i]);
    const center = {
      x: (pts[0].x + pts[1].x + pts[2].x + pts[3].x) / 4,
      y: (pts[0].y + pts[1].y + pts[2].y + pts[3].y) / 4,
      z: (pts[0].z + pts[1].z + pts[2].z + pts[3].z) / 4
    };
    faces.push({
      pts, center, normal: vNorm(d.n), rgb,
      stroke: opts.hideSeamStroke ? null : strokeHex,
      alpha, tag, sortLayer,
      depthBias: Number(opts.depthBias || 0),
      noCull: Boolean(opts.noCull)
    });
  });
  return faces;
}

function makeSubdividedWallFaces(x1, z1, x2, z2, baseY, height, thickness, colorHex, strokeHex, sortLayer, chunkSize = 1.1) {
  const dx = x2 - x1, dz = z2 - z1;
  const totalLen = Math.hypot(dx, dz);
  if (totalLen < 0.05) return [];
  const rotY = Math.atan2(dz, dx);
  const segCount = Math.max(1, Math.ceil(totalLen / chunkSize));
  const segLen = totalLen / segCount;
  const faces = [];
  for (let i = 0; i < segCount; i++) {
    const t = (i + 0.5) / segCount;
    faces.push(...makeBoxFaces(x1 + dx * t, baseY, z1 + dz * t, segLen + 0.005, height, thickness, rotY, colorHex, strokeHex, "wall", 1, sortLayer, {
      skipLeft: i > 0, skipRight: i < segCount - 1, hideSeamStroke: segCount > 1
    }));
  }
  return faces;
}

function makeTiledSlabFaces(cx, y0, cz, width, height, depth, colorHex, strokeHex, tag, alpha, sortLayer) {
  const faces = [];
  const tileSize = 3.0;
  const nx = Math.max(1, Math.ceil(width / tileSize));
  const nz = Math.max(1, Math.ceil(depth / tileSize));
  const tw = width / nx, td = depth / nz;
  for (let ix = 0; ix < nx; ix++) {
    for (let iz = 0; iz < nz; iz++) {
      faces.push(...makeBoxFaces(
        cx - width / 2 + (ix + 0.5) * tw, y0, cz - depth / 2 + (iz + 0.5) * td,
        tw + 0.006, height, td + 0.006, 0, colorHex, strokeHex, tag, alpha, sortLayer, { hideSeamStroke: true }
      ));
    }
  }
  if (strokeHex) {
    const hx = width / 2, hz = depth / 2, ty = y0 + height + 0.004;
    faces.push({
      pts: [
        { x: cx - hx, y: ty, z: cz - hz }, { x: cx + hx, y: ty, z: cz - hz },
        { x: cx + hx, y: ty, z: cz + hz }, { x: cx - hx, y: ty, z: cz + hz }
      ],
      center: { x: cx, y: ty, z: cz }, normal: { x: 0, y: 1, z: 0 },
      rgb: hexToRgb(colorHex), stroke: strokeHex, alpha: 0, outlineOnly: true,
      tag, sortLayer, depthBias: -0.02, noCull: true
    });
  }
  return faces;
}

/* Complete Multi-Part 3D Builders for ALL 50+ Yard, Gate, Garage & Household Objects */
function buildObject3D(f, cx0, cz0, baseY, wallHeight, layerBase) {
  const fw = Math.max(0.18, f.w / PPM);
  const fd = Math.max(0.18, f.h / PPM);
  const fx = f.x / PPM + fw / 2 - cx0;
  const fz = f.y / PPM + fd / 2 - cz0;
  const c = safeHex(f.color, "#38bdf8");
  const yardLayer = layerBase + 1;
  const flatLayer = layerBase + 2;
  const solidLayer = layerBase + 3;
  const out = [];

  switch (f.kind) {
    // Yard Ground Layers
    case "lawn":
    case "paving":
    case "parkingBay":
    case "playground": {
      const stroke = f.kind === "parkingBay" ? "#facc15" : f.kind === "lawn" ? "#15803d" : "#334155";
      out.push(...makeTiledSlabFaces(fx, baseY + 0.002, fz, fw, 0.025, fd, c, stroke, "room", f.kind === "lawn" ? 0.92 : 0.96, yardLayer));
      break;
    }
    case "gardenBed": {
      out.push(...makeTiledSlabFaces(fx, baseY + 0.01, fz, fw, 0.14, fd, "#78350f", "#451a03", "slab", 1, yardLayer));
      out.push(...makeTiledSlabFaces(fx, baseY + 0.15, fz, Math.max(0.3, fw - 0.2), 0.18, Math.max(0.3, fd - 0.2), c, "#14532d", "furniture", 1, solidLayer));
      break;
    }
    case "patio":
    case "rug": {
      out.push(...makeTiledSlabFaces(fx, baseY + 0.045, fz, fw, 0.035, fd, c, "#475569", "room", f.kind === "rug" ? 0.9 : 0.98, flatLayer));
      break;
    }

    // Perimeter Boundary Walls, Fence, Gates & Guard House
    case "perimeterWall": {
      const hP = 2.1;
      if (fw >= fd) {
        out.push(...makeSubdividedWallFaces(fx - fw / 2, fz, fx + fw / 2, fz, baseY, hP, fd, c, "#475569", solidLayer, 2.0));
        out.push(...makeSubdividedWallFaces(fx - fw / 2, fz, fx + fw / 2, fz, baseY + hP, 0.12, fd + 0.1, "#475569", "#1e293b", solidLayer, 2.5));
      } else {
        out.push(...makeSubdividedWallFaces(fx, fz - fd / 2, fx, fz + fd / 2, baseY, hP, fw, c, "#475569", solidLayer, 2.0));
        out.push(...makeSubdividedWallFaces(fx, fz - fd / 2, fx, fz + fd / 2, baseY + hP, 0.12, fw + 0.1, "#475569", "#1e293b", solidLayer, 2.5));
      }
      break;
    }
    case "fence": {
      const hF = 1.65;
      if (fw >= fd) {
        out.push(...makeSubdividedWallFaces(fx - fw / 2, fz, fx + fw / 2, fz, baseY + 0.25, hF - 0.25, fd, c, "#451a03", solidLayer, 1.5));
      } else {
        out.push(...makeSubdividedWallFaces(fx, fz - fd / 2, fx, fz + fd / 2, baseY + 0.25, hF - 0.25, fw, c, "#451a03", solidLayer, 1.5));
      }
      break;
    }
    case "gate":
    case "pedGate": {
      const hG = 2.15;
      const pilSz = f.kind === "gate" ? 0.52 : 0.38;
      if (fw >= fd) {
        out.push(...makeBoxFaces(fx - fw / 2 + pilSz / 2, baseY, fz, pilSz, hG + 0.35, pilSz, 0, "#cbd5e1", "#334155", "column", 1, solidLayer, { depthBias: -0.15 }));
        out.push(...makeBoxFaces(fx + fw / 2 - pilSz / 2, baseY, fz, pilSz, hG + 0.35, pilSz, 0, "#cbd5e1", "#334155", "column", 1, solidLayer, { depthBias: -0.15 }));
        out.push(...makeBoxFaces(fx, baseY + 0.1, fz, Math.max(0.4, fw - pilSz * 1.6), hG, 0.14, 0, c, "#fbbf24", "door", 1, solidLayer, { depthBias: -0.1 }));
      } else {
        out.push(...makeBoxFaces(fx, baseY, fz - fd / 2 + pilSz / 2, pilSz, hG + 0.35, pilSz, 0, "#cbd5e1", "#334155", "column", 1, solidLayer, { depthBias: -0.15 }));
        out.push(...makeBoxFaces(fx, baseY, fz + fd / 2 - pilSz / 2, pilSz, hG + 0.35, pilSz, 0, "#cbd5e1", "#334155", "column", 1, solidLayer, { depthBias: -0.15 }));
        out.push(...makeBoxFaces(fx, baseY + 0.1, fz, 0.14, hG, Math.max(0.4, fd - pilSz * 1.6), 0, c, "#fbbf24", "door", 1, solidLayer, { depthBias: -0.1 }));
      }
      break;
    }
    case "guardHouse": {
      const gh = 2.45;
      out.push(...makeBoxFaces(fx, baseY, fz, fw, gh, fd, 0, c, "#334155", "wall", 1, solidLayer));
      out.push(...makeBoxFaces(fx, baseY + 1.05, fz, fw + 0.08, 0.8, fd + 0.08, 0, "#0ea5e9", "#bae6fd", "window", 0.82, solidLayer, { depthBias: -0.12 }));
      out.push(...makeBoxFaces(fx, baseY + gh, fz, fw + 0.55, 0.2, fd + 0.55, 0, "#475569", "#0f172a", "roof", 1, solidLayer + 1));
      break;
    }

    // Porch, Steps, Carport & Enclosed Garage
    case "porch": {
      out.push(...makeTiledSlabFaces(fx, baseY, fz, fw, 0.28, fd, c, "#475569", "slab", 1, flatLayer));
      const pxOff = fw / 2 - 0.18, pzOff = fd / 2 - 0.18;
      [[-pxOff, -pzOff], [pxOff, -pzOff], [-pxOff, pzOff], [pxOff, pzOff]].forEach(([dx, dz]) => {
        out.push(...makeBoxFaces(fx + dx, baseY + 0.28, fz + dz, 0.22, wallHeight - 0.28, 0.22, 0, "#d97706", "#78350f", "column", 1, solidLayer));
      });
      out.push(...makeBoxFaces(fx, baseY + wallHeight, fz, fw + 0.45, 0.2, fd + 0.45, 0, "#475569", "#0f172a", "roof", 0.96, solidLayer + 1));
      break;
    }
    case "steps": {
      for (let s = 0; s < 3; s++) {
        out.push(...makeBoxFaces(fx, baseY, fz + (s - 1) * (fd / 3), fw, 0.1 + s * 0.1, fd / 3 + 0.01, 0, c, "#334155", "slab", 1, flatLayer));
      }
      break;
    }
    case "carport": {
      const ch = 2.65;
      const pxOff = fw / 2 - 0.18, pzOff = fd / 2 - 0.18;
      [[-pxOff, -pzOff], [pxOff, -pzOff], [-pxOff, pzOff], [pxOff, pzOff]].forEach(([dx, dz]) => {
        out.push(...makeBoxFaces(fx + dx, baseY, fz + dz, 0.16, ch, 0.16, 0, "#0f172a", "#475569", "column", 1, solidLayer));
      });
      out.push(...makeBoxFaces(fx, baseY + ch, fz, fw + 0.35, 0.14, fd + 0.35, 0, c, "#f59e0b", "roof", 0.88, solidLayer + 1));
      break;
    }
    case "garage": {
      const gh = 2.8;
      out.push(...makeBoxFaces(fx, baseY, fz, fw, gh, fd, 0, c, "#334155", "wall", 1, solidLayer));
      out.push(...makeBoxFaces(fx, baseY + gh, fz, fw + 0.4, 0.22, fd + 0.4, 0, "#475569", "#0f172a", "roof", 1, solidLayer + 1));
      // Overhead ribbed roller door
      out.push(...makeBoxFaces(fx, baseY + 0.02, fz + fd / 2 + 0.05, fw * 0.78, 2.25, 0.1, 0, "#334155", "#f59e0b", "door", 1, solidLayer, { depthBias: -0.15 }));
      break;
    }

    // Yard Gazebo, BBQ, Trees, Palms & Hedges
    case "gazebo": {
      const gzH = 2.7;
      out.push(...makeTiledSlabFaces(fx, baseY, fz, fw, 0.16, fd, "#d6b89c", "#78350f", "slab", 1, flatLayer));
      const ox = fw / 2 - 0.18, oz = fd / 2 - 0.18;
      [[-ox, -oz], [ox, -oz], [-ox, oz], [ox, oz]].forEach(([dx, dz]) => {
        out.push(...makeBoxFaces(fx + dx, baseY + 0.16, fz + dz, 0.16, gzH - 0.16, 0.16, 0, "#78350f", "#451a03", "column", 1, solidLayer));
      });
      out.push(...makeBoxFaces(fx, baseY + gzH, fz, fw + 0.45, 0.16, fd + 0.45, 0, c, "#451a03", "roof", 0.96, solidLayer + 1));
      out.push(...makeBoxFaces(fx, baseY + gzH + 0.16, fz, fw * 0.55, 0.36, fd * 0.55, 0.35, c, "#451a03", "roof", 0.98, solidLayer + 1));
      break;
    }
    case "bbq": {
      out.push(...makeTiledSlabFaces(fx, baseY, fz, fw, 0.08, fd, "#94a3b8", "#334155", "slab", 1, flatLayer));
      out.push(...makeBoxFaces(fx - fw * 0.2, baseY + 0.08, fz, fw * 0.48, 0.95, fd * 0.5, 0, c, "#0f172a", "furniture", 1, solidLayer));
      out.push(...makeBoxFaces(fx - fw * 0.2, baseY + 1.03, fz, fw * 0.44, 0.12, fd * 0.44, 0, "#020617", "#f59e0b", "furniture", 1, solidLayer));
      break;
    }
    case "tree": {
      const trW = Math.min(fw, fd) * 0.2;
      const trunkH = wallHeight * 0.56;
      out.push(...makeBoxFaces(fx, baseY, fz, trW, trunkH, trW, 0, "#78350f", "#451a03", "furniture", 1, solidLayer));
      out.push(...makeBoxFaces(fx, baseY + trunkH, fz, fw * 0.95, wallHeight * 0.45, fd * 0.95, 0.2, c, "#14532d", "furniture", 1, solidLayer));
      out.push(...makeBoxFaces(fx, baseY + trunkH + wallHeight * 0.42, fz, fw * 0.62, wallHeight * 0.36, fd * 0.62, 0.65, c, "#166534", "furniture", 1, solidLayer));
      break;
    }
    case "palmTree": {
      const hT = wallHeight * 1.35;
      out.push(...makeBoxFaces(fx, baseY, fz, 0.24, hT, 0.24, 0, "#78350f", "#451a03", "furniture", 1, solidLayer));
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI) / 3;
        out.push(...makeBoxFaces(
          fx + Math.cos(ang) * (fw * 0.35), baseY + hT - 0.12, fz + Math.sin(ang) * (fd * 0.35),
          fw * 0.72, 0.14, 0.28, -ang, c, "#14532d", "furniture", 0.98, solidLayer
        ));
      }
      break;
    }
    case "hedge": {
      out.push(...makeBoxFaces(fx, baseY, fz, fw, 0.35, fd, 0, "#78716c", "#44403c", "furniture", 1, solidLayer));
      out.push(...makeBoxFaces(fx, baseY + 0.35, fz, fw * 0.9, 0.78, fd * 0.85, 0, c, "#14532d", "furniture", 1, solidLayer));
      break;
    }

    // Pool, Jacuzzi & Sun Lounger
    case "pool": {
      out.push(...makeTiledSlabFaces(fx, baseY + 0.02, fz, fw + 0.55, 0.08, fd + 0.55, "#e2e8f0", "#64748b", "slab", 1, flatLayer));
      out.push(...makeTiledSlabFaces(fx, baseY + 0.08, fz, fw, 0.06, fd, c, "#0891b2", "window", 0.92, flatLayer));
      break;
    }
    case "jacuzzi": {
      out.push(...makeBoxFaces(fx, baseY, fz, fw, 0.78, fd, 0, "#e2e8f0", "#475569", "slab", 1, solidLayer));
      out.push(...makeBoxFaces(fx, baseY + 0.78, fz, fw * 0.84, 0.08, fd * 0.84, 0, c, "#0284c7", "window", 0.9, solidLayer));
      break;
    }
    case "lounger": {
      out.push(...makeBoxFaces(fx, baseY + 0.12, fz, fw, 0.24, fd, 0, c, "#475569", "furniture", 1, solidLayer));
      out.push(...makeBoxFaces(fx - fw * 0.3, baseY + 0.36, fz, fw * 0.36, 0.28, fd * 0.94, 0, c, "#475569", "furniture", 1, solidLayer));
      break;
    }

    // Vehicles: SUV, Sedan, Pickup & Motorcycle
    case "car":
    case "sedan":
    case "pickup": {
      const bodyH = f.kind === "sedan" ? 0.5 : 0.62;
      out.push(...makeBoxFaces(fx, baseY + 0.22, fz, fw, bodyH, fd, 0, c, "#0f172a", "furniture", 1, solidLayer));
      if (f.kind === "pickup") {
        out.push(...makeBoxFaces(fx + fw * 0.12, baseY + 0.22 + bodyH, fz, fw * 0.38, 0.58, fd * 0.86, 0, "#0ea5e9", "#0f172a", "window", 0.85, solidLayer));
        out.push(...makeBoxFaces(fx - fw * 0.26, baseY + 0.22 + bodyH - 0.02, fz, fw * 0.38, 0.08, fd * 0.86, 0, "#0f172a", "#475569", "furniture", 1, solidLayer));
      } else {
        out.push(...makeBoxFaces(fx - fw * 0.04, baseY + 0.22 + bodyH, fz, fw * 0.54, f.kind === "sedan" ? 0.48 : 0.58, fd * 0.84, 0, "#0ea5e9", "#0f172a", "window", 0.85, solidLayer));
      }
      const wxOff = fw * 0.32, wzOff = fd * 0.48;
      [[-wxOff, -wzOff], [wxOff, -wzOff], [-wxOff, wzOff], [wxOff, wzOff]].forEach(([dx, dz]) => {
        out.push(...makeBoxFaces(fx + dx, baseY, fz + dz, 0.62, 0.46, 0.26, 0, "#1e293b", "#020617", "furniture", 1, solidLayer));
      });
      break;
    }
    case "motorcycle": {
      out.push(...makeBoxFaces(fx, baseY + 0.24, fz, fw * 0.72, 0.58, 0.32, 0, c, "#0f172a", "furniture", 1, solidLayer));
      out.push(...makeBoxFaces(fx - fw * 0.32, baseY, fz, 0.55, 0.52, 0.2, 0, "#1e293b", "#020617", "furniture", 1, solidLayer));
      out.push(...makeBoxFaces(fx + fw * 0.32, baseY, fz, 0.55, 0.52, 0.2, 0, "#1e293b", "#020617", "furniture", 1, solidLayer));
      break;
    }

    // Household Living, Bedroom, Kitchen, Bath & Laundry
    case "lSofa": {
      out.push(...makeBoxFaces(fx, baseY + 0.05, fz - fd * 0.28, fw, 0.44, fd * 0.44, 0, c, "#0f172a", "furniture", 1, solidLayer));
      out.push(...makeBoxFaces(fx - fw * 0.32, baseY + 0.05, fz + fd * 0.22, fw * 0.36, 0.44, fd * 0.56, 0, c, "#0f172a", "furniture", 1, solidLayer));
      out.push(...makeBoxFaces(fx, baseY + 0.49, fz - fd * 0.42, fw, 0.38, 0.2, 0, c, "#0f172a", "furniture", 1, solidLayer));
      break;
    }
    case "sofa":
    case "armchair": {
      out.push(...makeBoxFaces(fx, baseY + 0.05, fz, fw, 0.42, fd, 0, c, "#0f172a", "furniture", 1, solidLayer));
      out.push(...makeBoxFaces(fx, baseY + 0.47, fz - fd * 0.35, fw, 0.42, fd * 0.28, 0, c, "#0f172a", "furniture", 1, solidLayer));
      break;
    }
    case "bed":
    case "kingBed":
    case "singleBed": {
      out.push(...makeBoxFaces(fx, baseY + 0.05, fz, fw, 0.46, fd, 0, c, "#475569", "furniture", 1, solidLayer));
      out.push(...makeBoxFaces(fx, baseY + 0.05, fz - fd * 0.46, fw, 1.05, 0.14, 0, "#475569", "#0f172a", "furniture", 1, solidLayer));
      if (f.kind === "singleBed") {
        out.push(...makeBoxFaces(fx, baseY + 0.51, fz - fd * 0.26, fw * 0.72, 0.14, fd * 0.22, 0, "#ffffff", "#94a3b8", "furniture", 1, solidLayer));
      } else {
        out.push(...makeBoxFaces(fx - fw * 0.24, baseY + 0.51, fz - fd * 0.26, fw * 0.36, 0.14, fd * 0.22, 0, "#ffffff", "#94a3b8", "furniture", 1, solidLayer));
        out.push(...makeBoxFaces(fx + fw * 0.24, baseY + 0.51, fz - fd * 0.26, fw * 0.36, 0.14, fd * 0.22, 0, "#ffffff", "#94a3b8", "furniture", 1, solidLayer));
      }
      break;
    }
    case "table":
    case "roundTable":
    case "confTable":
    case "desk":
    case "coffeeTable": {
      const th = f.kind === "coffeeTable" ? 0.45 : 0.78;
      const topT = 0.08;
      out.push(...makeBoxFaces(fx, baseY + th - topT, fz, fw, topT, fd, f.kind === "roundTable" ? 0.4 : 0, c, "#334155", "furniture", 1, solidLayer));
      const lx = fw * 0.42, lz = fd * 0.4;
      [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([dx, dz]) => {
        out.push(...makeBoxFaces(fx + dx, baseY + 0.05, fz + dz, 0.09, th - topT, 0.09, 0, "#475569", "#0f172a", "furniture", 1, solidLayer));
      });
      break;
    }
    case "tvUnit": {
      out.push(...makeBoxFaces(fx, baseY + 0.05, fz, fw, 0.52, fd, 0, c, "#0f172a", "furniture", 1, solidLayer));
      out.push(...makeBoxFaces(fx, baseY + 0.62, fz, fw * 0.78, 0.78, 0.08, 0, "#020617", "#38bdf8", "furniture", 1, solidLayer));
      break;
    }
    case "wardrobe":
    case "bookshelf": {
      out.push(...makeBoxFaces(fx, baseY + 0.05, fz, fw, Math.min(2.15, wallHeight * 0.78), fd, 0, c, "#334155", "furniture", 1, solidLayer));
      break;
    }
    case "fridge": {
      out.push(...makeBoxFaces(fx, baseY + 0.05, fz, fw, 1.85, fd, 0, c, "#334155", "furniture", 1, solidLayer));
      break;
    }
    case "stove": {
      out.push(...makeBoxFaces(fx, baseY + 0.05, fz, fw, 0.88, fd, 0, c, "#0f172a", "furniture", 1, solidLayer));
      out.push(...makeBoxFaces(fx, baseY + 0.93, fz, fw * 0.88, 0.04, fd * 0.84, 0, "#020617", "#f59e0b", "furniture", 1, solidLayer));
      break;
    }
    case "washer":
    case "dishwasher": {
      out.push(...makeBoxFaces(fx, baseY + 0.05, fz, fw, 0.88, fd, 0, c, "#475569", "furniture", 1, solidLayer));
      break;
    }
    case "toilet": {
      out.push(...makeBoxFaces(fx, baseY + 0.05, fz - fd * 0.28, fw, 0.82, fd * 0.34, 0, c, "#64748b", "furniture", 1, solidLayer));
      out.push(...makeBoxFaces(fx, baseY + 0.05, fz + fd * 0.16, fw * 0.82, 0.44, fd * 0.58, 0, c, "#64748b", "furniture", 1, solidLayer));
      break;
    }
    case "shower": {
      out.push(...makeTiledSlabFaces(fx, baseY + 0.04, fz, fw, 0.06, fd, "#e2e8f0", "#64748b", "slab", 1, flatLayer));
      out.push(...makeBoxFaces(fx, baseY + 0.1, fz + fd * 0.46, fw, Math.min(2.0, wallHeight * 0.72), 0.05, 0, c, "#0ea5e9", "window", 0.42, solidLayer, { noCull: true }));
      break;
    }
    case "solar": {
      out.push(...makeBoxFaces(fx, baseY, fz, fw * 0.82, 0.35, fd * 0.72, 0, "#475569", "#1e293b", "furniture", 1, solidLayer));
      out.push(...makeBoxFaces(fx, baseY + 0.35, fz, fw, 0.12, fd, 0, c, "#93c5fd", "window", 0.98, solidLayer));
      break;
    }
    case "waterTank": {
      out.push(...makeBoxFaces(fx, baseY, fz, fw * 0.95, 0.35, fd * 0.95, 0, "#64748b", "#334155", "slab", 1, solidLayer));
      out.push(...makeBoxFaces(fx, baseY + 0.35, fz, fw * 0.86, 1.9, fd * 0.86, 0.4, c, "#0f172a", "furniture", 1, solidLayer));
      out.push(...makeBoxFaces(fx, baseY + 2.25, fz, fw * 0.4, 0.2, fd * 0.4, 0.4, "#0f172a", "#38bdf8", "furniture", 1, solidLayer));
      break;
    }
    case "generator": {
      out.push(...makeBoxFaces(fx, baseY, fz, fw, 1.05, fd, 0, c, "#0f172a", "furniture", 1, solidLayer));
      break;
    }
    case "septicTank": {
      out.push(...makeTiledSlabFaces(fx, baseY + 0.01, fz, fw, 0.1, fd, c, "#0f172a", "slab", 1, flatLayer));
      break;
    }
    case "dryingRack": {
      out.push(...makeBoxFaces(fx - fw * 0.45, baseY, fz, 0.08, 1.65, 0.08, 0, "#475569", "#0f172a", "column", 1, solidLayer));
      out.push(...makeBoxFaces(fx + fw * 0.45, baseY, fz, 0.08, 1.65, 0.08, 0, "#475569", "#0f172a", "column", 1, solidLayer));
      out.push(...makeBoxFaces(fx, baseY + 1.55, fz, fw * 0.92, 0.05, fd * 0.6, 0, "#e2e8f0", "#64748b", "furniture", 0.5, solidLayer));
      break;
    }
    default: {
      const h = f.kind === "bath" || f.kind === "nightstand" ? 0.6 : f.kind === "microwave" ? 0.38 : 0.92;
      out.push(...makeBoxFaces(fx, baseY + 0.05, fz, fw, h, fd, 0, c, "#475569", "furniture", 1, solidLayer));
      break;
    }
  }
  return out;
}

class Viewer3DEngine {
  constructor() {
    this.canvas = document.getElementById("v3d-canvas");
    if (!this.canvas) return;
    this.stage = document.getElementById("v3d-stage");
    this.ctx = this.canvas.getContext("2d");

    this.yawDeg = 34;
    this.pitchDeg = 30;
    this.distance = 36;
    this.ortho = false;
    this.autoSpin = false;

    this.wallHeight = 3.0;
    this.floors = 1;
    this.renderMode = "solid";
    this.showRoof = false;
    this.showFurniture = true;
    this.showGrid = true;
    this.sunAzimuthDeg = 48;
    this.lightBg = false;

    this.overrideColors = false;
    this.themeColors = { wall: "#e2e8f0", roof: "#475569", slab: "#94a3b8", accent: "#d97706" };

    this.items = [];
    this.center = { x: 0, z: 0 };
    this.bounds = { minX: 0, maxX: 12, minZ: 0, maxZ: 10 };
    this.faces = [];
    this.sourceLabel = "CAD Autosave";

    this.dragging = false;
    this.lastPtr = { x: 0, y: 0 };

    this.injectCompoundTemplateOption();
    this.loadPlan();
    this.bindUI();
    this.bindPointer();
    this.resize();
    this.startLoop();
  }

  injectCompoundTemplateOption() {
    const sel = document.getElementById("v3d-template-select");
    if (!sel) return;
    if (!Array.from(sel.options).some((o) => o.value === "compound")) {
      const opt = document.createElement("option");
      opt.value = "compound";
      opt.textContent = "Full Gated Compound & Yard (NEW)";
      sel.insertBefore(opt, sel.options[1] || null);
    }
  }

  loadPlan(customItems = null, label = null) {
    if (Array.isArray(customItems) && customItems.length > 0) {
      this.items = customItems;
      this.sourceLabel = label || "Imported JSON";
    } else {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            this.items = parsed;
            this.sourceLabel = "Your 2D CAD Studio Plan";
          } else {
            this.items = defaultCompoundPlan();
            this.sourceLabel = "Gated Compound & Yard";
          }
        } else {
          this.items = defaultCompoundPlan();
          this.sourceLabel = "Gated Compound & Yard";
        }
      } catch {
        this.items = defaultCompoundPlan();
        this.sourceLabel = "Gated Compound & Yard";
      }
    }
    this.computeBounds();
    this.rebuildGeometry();
    this.updateInfoPanel();
  }

  computeBounds() {
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    this.items.forEach((it) => {
      if (it.type === "wall") {
        minX = Math.min(minX, it.x1 / PPM, it.x2 / PPM); maxX = Math.max(maxX, it.x1 / PPM, it.x2 / PPM);
        minZ = Math.min(minZ, it.y1 / PPM, it.y2 / PPM); maxZ = Math.max(maxZ, it.y1 / PPM, it.y2 / PPM);
      } else if (it.type === "room" || it.type === "furniture" || it.type === "stairs") {
        minX = Math.min(minX, it.x / PPM); maxX = Math.max(maxX, (it.x + it.w) / PPM);
        minZ = Math.min(minZ, it.y / PPM); maxZ = Math.max(maxZ, (it.y + it.h) / PPM);
      } else if (it.type === "column") {
        minX = Math.min(minX, it.x / PPM); maxX = Math.max(maxX, it.x / PPM);
        minZ = Math.min(minZ, it.y / PPM); maxZ = Math.max(maxZ, it.y / PPM);
      }
    });
    if (!Number.isFinite(minX)) { minX = 0; maxX = 12; minZ = 0; maxZ = 10; }
    this.bounds = { minX, maxX, minZ, maxZ };
    this.center = { x: (minX + maxX) / 2, z: (minZ + maxZ) / 2 };
    const span = Math.max(maxX - minX, maxZ - minZ, this.floors * this.wallHeight);
    this.distance = Math.max(16, span * 1.48);
  }

  rebuildGeometry() {
    const faces = [];
    const cx0 = this.center.x, cz0 = this.center.z;
    const slabThick = 0.22, h = this.wallHeight, tc = this.themeColors;

    // Ground site pad (Layer 0 -> strictly under everything!)
    faces.push(...makeTiledSlabFaces(0, -slabThick, 0, this.bounds.maxX - this.bounds.minX + 1.6, slabThick, this.bounds.maxZ - this.bounds.minZ + 1.6, tc.slab, "#475569", "slab", 1, 0));

    const rooms = this.items.filter((i) => i.type === "room");
    let bMinX = Infinity, bMaxX = -Infinity, bMinZ = Infinity, bMaxZ = -Infinity;
    (rooms.length ? rooms : this.items.filter((i) => i.type === "wall")).forEach((it) => {
      if (it.type === "room") {
        bMinX = Math.min(bMinX, it.x / PPM); bMaxX = Math.max(bMaxX, (it.x + it.w) / PPM);
        bMinZ = Math.min(bMinZ, it.y / PPM); bMaxZ = Math.max(bMaxZ, (it.y + it.h) / PPM);
      } else {
        bMinX = Math.min(bMinX, it.x1 / PPM, it.x2 / PPM); bMaxX = Math.max(bMaxX, it.x1 / PPM, it.x2 / PPM);
        bMinZ = Math.min(bMinZ, it.y1 / PPM, it.y2 / PPM); bMaxZ = Math.max(bMaxZ, it.y1 / PPM, it.y2 / PPM);
      }
    });
    if (!Number.isFinite(bMinX)) {
      bMinX = this.bounds.minX; bMaxX = this.bounds.maxX;
      bMinZ = this.bounds.minZ; bMaxZ = this.bounds.maxZ;
    }

    for (let fl = 0; fl < this.floors; fl++) {
      const baseY = fl * (h + slabThick);
      const layerBase = fl * 10;
      const solidLayer = layerBase + 3;

      if (fl > 0) {
        faces.push(...makeTiledSlabFaces((bMinX + bMaxX) / 2 - cx0, baseY - slabThick, (bMinZ + bMaxZ) / 2 - cz0, bMaxX - bMinX + 0.35, slabThick, bMaxZ - bMinZ + 0.35, tc.slab, "#475569", "slab", 1, layerBase));
      }

      // Rooms (Layer +2 -> strictly above yard lawns/driveways!)
      rooms.forEach((rm) => {
        const w = Math.abs(rm.w) / PPM, d = Math.abs(rm.h) / PPM;
        faces.push(...makeTiledSlabFaces((rm.x + rm.w / 2) / PPM - cx0, baseY + 0.032, (rm.y + rm.h / 2) / PPM - cz0, w, 0.035, d, safeHex(rm.color, "#38bdf8"), "#334155", "room", 0.78, layerBase + 2));
      });

      // Subdivided 1m Walls
      this.items.filter((it) => it.type === "wall").forEach((w) => {
        const col = this.overrideColors ? tc.wall : safeHex(w.color, tc.wall);
        faces.push(...makeSubdividedWallFaces(w.x1 / PPM - cx0, w.y1 / PPM - cz0, w.x2 / PPM - cx0, w.y2 / PPM - cz0, baseY, h, Math.max(0.14, w.thickness || 0.2), col, "#475569", solidLayer));
      });

      // Structural Columns
      this.items.filter((it) => it.type === "column").forEach((col) => {
        const sz = Math.max(0.32, (col.size || 0.35) + 0.06);
        faces.push(...makeBoxFaces(col.x / PPM - cx0, baseY, col.y / PPM - cz0, sz, h + 0.08, sz, 0, this.overrideColors ? tc.accent : safeHex(col.color, tc.accent), "#78350f", "column", 1, solidLayer, { depthBias: -0.14 }));
      });

      // Doors & Windows (proud + negative depth bias)
      this.items.filter((it) => it.type === "door").forEach((dr) => {
        faces.push(...makeBoxFaces(dr.x / PPM - cx0, baseY, dr.y / PPM - cz0, Math.max(0.8, dr.width || 0.9), Math.min(2.15, h * 0.78), 0.38, ((dr.rotation || 0) * Math.PI) / 180, this.overrideColors ? tc.accent : safeHex(dr.color, "#b45309"), "#451a03", "door", 1, solidLayer, { depthBias: -0.18 }));
      });
      this.items.filter((it) => it.type === "window").forEach((win) => {
        faces.push(...makeBoxFaces(win.x / PPM - cx0, baseY + h * 0.34, win.y / PPM - cz0, Math.max(0.9, win.width || 1.5), Math.min(1.35, h * 0.45), 0.38, ((win.rotation || 0) * Math.PI) / 180, safeHex(win.color, "#0ea5e9"), "#bae6fd", "window", 0.86, solidLayer, { depthBias: -0.18 }));
      });

      // Staircases
      this.items.filter((it) => it.type === "stairs").forEach((st) => {
        const sw = Math.max(0.8, st.w / PPM), sd = Math.max(1.2, st.h / PPM), sx = st.x / PPM + sw / 2 - cx0;
        for (let s = 0; s < 8; s++) {
          faces.push(...makeBoxFaces(sx, baseY, st.y / PPM + (s + 0.5) * (sd / 8) - cz0, sw, ((s + 1) / 8) * h, sd / 8, 0, safeHex(st.color, tc.accent), "#334155", "stairs", 1, solidLayer));
        }
      });

      // All 50+ Yard, Perimeter, Garage, Vehicle, Pool & Household Objects
      if (this.showFurniture) {
        this.items.filter((it) => it.type === "furniture").forEach((f) => {
          if (GROUND_ONLY_KINDS.has(f.kind) && fl > 0) return;
          if (f.kind === "solar" && fl < this.floors - 1) return;
          const objY = f.kind === "solar" && this.showRoof ? this.floors * (h + slabThick) + 0.08 : baseY;
          const objBaseLayer = f.kind === "solar" && this.showRoof ? this.floors * 10 + 1 : layerBase;
          faces.push(...buildObject3D(f, cx0, cz0, objY, h, objBaseLayer));
        });
      }
    }

    if (this.showRoof) {
      const topY = this.floors * (h + slabThick) - slabThick;
      const roofLayer = this.floors * 10;
      const rw = bMaxX - bMinX + 0.85, rd = bMaxZ - bMinZ + 0.85;
      const rcx = (bMinX + bMaxX) / 2 - cx0, rcz = (bMinZ + bMaxZ) / 2 - cz0;
      faces.push(...makeTiledSlabFaces(rcx, topY, rcz, rw, 0.26, rd, tc.roof, "#0f172a", "roof", 0.96, roofLayer));
      faces.push(...makeBoxFaces(rcx, topY + 0.26, rcz - rd / 2 + 0.14, rw, 0.42, 0.28, 0, tc.accent, "#0f172a", "roof", 1, roofLayer + 1));
      faces.push(...makeBoxFaces(rcx, topY + 0.26, rcz + rd / 2 - 0.14, rw, 0.42, 0.28, 0, tc.accent, "#0f172a", "roof", 1, roofLayer + 1));
    }

    this.faces = faces;
  }

  getCameraBasis() {
    const yaw = (this.yawDeg * Math.PI) / 180;
    const pitch = (this.pitchDeg * Math.PI) / 180;
    const targetY = (this.floors * this.wallHeight) * 0.35;
    const camPos = {
      x: this.distance * Math.cos(pitch) * Math.sin(yaw),
      y: targetY + this.distance * Math.sin(pitch),
      z: this.distance * Math.cos(pitch) * Math.cos(yaw)
    };
    const target = { x: 0, y: targetY, z: 0 };
    const forward = vNorm(vSub(target, camPos));
    const worldUp = Math.abs(forward.y) > 0.985 ? { x: 0, y: 0, z: -1 } : { x: 0, y: 1, z: 0 };
    const right = vNorm(vCross(forward, worldUp));
    const up = vCross(right, forward);
    return { camPos, forward, right, up };
  }

  project(pt, basis) {
    const v = vSub(pt, basis.camPos);
    const vx = vDot(v, basis.right), vy = vDot(v, basis.up), vz = vDot(v, basis.forward);
    const minDim = Math.min(this.viewW, this.viewH);
    if (this.ortho) {
      const scale = (minDim * 0.68) / Math.max(8, this.distance * 0.72);
      return { x: this.viewW / 2 + vx * scale, y: this.viewH / 2 - vy * scale, z: vz };
    }
    const fov = minDim * 0.94;
    const safeZ = Math.max(0.6, vz);
    return { x: this.viewW / 2 + (vx * fov) / safeZ, y: this.viewH / 2 - (vy * fov) / safeZ, z: vz };
  }

  render() {
    const ctx = this.ctx;
    if (!ctx || !this.viewW) return;
    const bg = ctx.createLinearGradient(0, 0, 0, this.viewH);
    bg.addColorStop(0, this.lightBg ? "#dbeafe" : "#061524");
    bg.addColorStop(1, this.lightBg ? "#f8fafc" : "#0d253d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    const basis = this.getCameraBasis();

    if (this.showGrid) {
      ctx.save();
      ctx.strokeStyle = this.lightBg ? "rgba(15,59,92,0.12)" : "rgba(56,189,248,0.12)";
      ctx.lineWidth = 1;
      for (let i = -20; i <= 20; i += 2) {
        const a = this.project({ x: i, y: -0.22, z: -20 }, basis);
        const b = this.project({ x: i, y: -0.22, z: 20 }, basis);
        const c = this.project({ x: -20, y: -0.22, z: i }, basis);
        const d = this.project({ x: 20, y: -0.22, z: i }, basis);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.stroke();
      }
      ctx.restore();
    }

    const sunAz = (this.sunAzimuthDeg * Math.PI) / 180;
    const sunDir = vNorm({ x: Math.cos(sunAz), y: 0.72, z: Math.sin(sunAz) });
    const allowCull = this.renderMode === "solid";

    const visible = [];
    for (let i = 0; i < this.faces.length; i++) {
      const f = this.faces[i];
      if (allowCull && !f.noCull && !f.outlineOnly) {
        const toCam = this.ortho ? { x: -basis.forward.x, y: -basis.forward.y, z: -basis.forward.z } : vSub(basis.camPos, f.center);
        if (vDot(f.normal, toCam) <= 0) continue;
      }
      const sp = f.pts.map((pt) => this.project(pt, basis));
      const avgZ = (sp[0].z + sp[1].z + sp[2].z + sp[3].z) / 4;
      if (avgZ <= 0.4) continue;
      visible.push({ f, sp, sortZ: avgZ + f.depthBias });
    }

    visible.sort((a, b) => (a.f.sortLayer !== b.f.sortLayer ? a.f.sortLayer - b.f.sortLayer : b.sortZ - a.sortZ));

    for (let i = 0; i < visible.length; i++) {
      const { f, sp } = visible[i];
      ctx.beginPath();
      ctx.moveTo(sp[0].x, sp[0].y); ctx.lineTo(sp[1].x, sp[1].y); ctx.lineTo(sp[2].x, sp[2].y); ctx.lineTo(sp[3].x, sp[3].y);
      ctx.closePath();

      if (f.outlineOnly) {
        if (this.renderMode !== "wireframe" && f.stroke) { ctx.strokeStyle = f.stroke; ctx.lineWidth = 1.05; ctx.stroke(); }
        continue;
      }
      if (this.renderMode === "wireframe") {
        ctx.strokeStyle = f.tag === "column" || f.tag === "door" ? "#f59e0b" : this.lightBg ? "#0f3b5c" : "#38bdf8";
        ctx.lineWidth = f.tag === "room" ? 0.5 : 0.9;
        ctx.stroke();
      } else {
        const diff = Math.max(0, vDot(f.normal, sunDir));
        ctx.fillStyle = shadeColor(f.rgb, 0.52 + diff * 0.54, this.renderMode === "xray" ? Math.min(0.28, f.alpha * 0.34) : f.alpha);
        ctx.fill();
        if (f.stroke) { ctx.strokeStyle = f.stroke; ctx.lineWidth = this.renderMode === "xray" ? 0.7 : 0.6; ctx.stroke(); }
      }
    }

    const hud = document.getElementById("v3d-hud-angles");
    if (hud) hud.textContent = `YAW: ${((Math.round(this.yawDeg) % 360) + 360) % 360}° • PITCH: ${Math.round(this.pitchDeg)}° • ${this.ortho ? "ORTHO" : "PERSP"}`;
  }

  startLoop() {
    const tick = () => {
      if (this.autoSpin && !this.dragging) this.yawDeg = (this.yawDeg + 0.35) % 360;
      this.render();
      requestAnimationFrame(tick);
    };
    tick();
  }

  resize() {
    if (!this.stage) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.stage.getBoundingClientRect();
    this.viewW = Math.max(300, Math.floor(rect.width));
    this.viewH = Math.max(360, Math.floor(rect.height));
    this.canvas.width = this.viewW * dpr;
    this.canvas.height = this.viewH * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.render();
  }

  setPreset(key) {
    const p = CAMERA_PRESETS[key];
    if (!p) return;
    this.autoSpin = false; this.yawDeg = p.yaw; this.pitchDeg = p.pitch; this.ortho = p.ortho;
    const projToggle = document.getElementById("v3d-ortho-toggle");
    if (projToggle) projToggle.checked = this.ortho;
    document.getElementById("v3d-spin-btn")?.classList.remove("is-active");
    document.querySelectorAll("[data-v3d-preset]").forEach((b) => b.classList.toggle("is-active", b.dataset.v3dPreset === key));
    this.render();
  }

  applyPalette(key) {
    const pal = PALETTE_PRESETS[key];
    if (!pal) return;
    this.themeColors = { wall: pal.wall, roof: pal.roof, slab: pal.slab, accent: pal.accent };
    this.overrideColors = true;
    const chk = document.getElementById("v3d-override-colors"); if (chk) chk.checked = true;
    ["wall", "roof", "slab", "accent"].forEach((k) => { const el = document.getElementById(`v3d-color-${k}`); if (el) el.value = pal[k]; });
    this.rebuildGeometry();
    showToast("Palette Applied", `Switched 3D materials to ${pal.label}.`, "success", 1800);
  }

  updateInfoPanel() {
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    const w = (this.bounds.maxX - this.bounds.minX).toFixed(1);
    const d = (this.bounds.maxZ - this.bounds.minZ).toFixed(1);
    const floorArea = this.items.filter((i) => i.type === "room").reduce((s, r) => s + Math.abs((r.w / PPM) * (r.h / PPM)), 0) * this.floors;
    set("v3d-stat-source", this.sourceLabel);
    set("v3d-stat-footprint", `${w}m × ${d}m`);
    set("v3d-stat-height", `${(this.floors * this.wallHeight).toFixed(1)} m (${this.floors}F)`);
    set("v3d-stat-area", `${floorArea.toFixed(1)} m²`);
    set("v3d-stat-faces", `${this.faces.length} faces`);
  }

  bindPointer() {
    const start = (x, y) => { this.dragging = true; this.lastPtr = { x, y }; this.stage.style.cursor = "grabbing"; };
    const move = (x, y) => {
      if (!this.dragging) return;
      this.yawDeg -= (x - this.lastPtr.x) * 0.48;
      this.pitchDeg = Math.max(1, Math.min(88, this.pitchDeg + (y - this.lastPtr.y) * 0.42));
      this.lastPtr = { x, y };
      document.querySelectorAll("[data-v3d-preset]").forEach((b) => b.classList.remove("is-active"));
    };
    const end = () => { this.dragging = false; this.stage.style.cursor = "grab"; };
    this.canvas.addEventListener("mousedown", (e) => start(e.clientX, e.clientY));
    window.addEventListener("mousemove", (e) => move(e.clientX, e.clientY));
    window.addEventListener("mouseup", end);
    this.canvas.addEventListener("touchstart", (e) => { if (e.touches.length === 1) start(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    this.canvas.addEventListener("touchmove", (e) => { if (e.touches.length === 1 && this.dragging) { e.preventDefault(); move(e.touches[0].clientX, e.touches[0].clientY); } }, { passive: false });
    window.addEventListener("touchend", end);
    this.canvas.addEventListener("wheel", (e) => { e.preventDefault(); this.distance = Math.max(7, Math.min(90, this.distance * (e.deltaY > 0 ? 1.09 : 0.92))); }, { passive: false });
    this.stage.style.cursor = "grab";
  }

  bindUI() {
    document.querySelectorAll("[data-v3d-preset]").forEach((b) => b.addEventListener("click", () => this.setPreset(b.dataset.v3dPreset)));
    document.querySelectorAll("[data-v3d-palette]").forEach((b) => b.addEventListener("click", () => this.applyPalette(b.dataset.v3dPalette)));
    document.getElementById("v3d-override-colors")?.addEventListener("change", (e) => { this.overrideColors = e.target.checked; this.rebuildGeometry(); });
    [["v3d-color-wall", "wall"], ["v3d-color-roof", "roof"], ["v3d-color-slab", "slab"], ["v3d-color-accent", "accent"]].forEach(([id, key]) => {
      document.getElementById(id)?.addEventListener("input", (e) => {
        this.themeColors[key] = e.target.value;
        if (key === "wall" || key === "accent") { this.overrideColors = true; const chk = document.getElementById("v3d-override-colors"); if (chk) chk.checked = true; }
        this.rebuildGeometry();
      });
    });
    document.getElementById("v3d-spin-btn")?.addEventListener("click", (e) => { this.autoSpin = !this.autoSpin; e.currentTarget.classList.toggle("is-active", this.autoSpin); });
    document.getElementById("v3d-render-mode")?.addEventListener("change", (e) => { this.renderMode = e.target.value; });
    document.getElementById("v3d-wall-height")?.addEventListener("input", (e) => {
      this.wallHeight = Number(e.target.value) || 3.0;
      const lbl = document.getElementById("v3d-wall-height-val"); if (lbl) lbl.textContent = `${this.wallHeight.toFixed(1)} m`;
      this.rebuildGeometry(); this.updateInfoPanel();
    });
    document.getElementById("v3d-floors")?.addEventListener("input", (e) => {
      this.floors = Math.max(1, Math.min(8, Math.round(Number(e.target.value) || 1)));
      const lbl = document.getElementById("v3d-floors-val"); if (lbl) lbl.textContent = `${this.floors} ${this.floors === 1 ? "Storey" : "Storeys"}`;
      this.computeBounds(); this.rebuildGeometry(); this.updateInfoPanel();
    });
    document.getElementById("v3d-sun-angle")?.addEventListener("input", (e) => {
      this.sunAzimuthDeg = Number(e.target.value) || 48;
      const lbl = document.getElementById("v3d-sun-val"); if (lbl) lbl.textContent = `${this.sunAzimuthDeg}°`;
    });
    document.getElementById("v3d-roof-toggle")?.addEventListener("change", (e) => { this.showRoof = e.target.checked; this.rebuildGeometry(); this.updateInfoPanel(); });
    document.getElementById("v3d-furn-toggle")?.addEventListener("change", (e) => { this.showFurniture = e.target.checked; this.rebuildGeometry(); this.updateInfoPanel(); });
    document.getElementById("v3d-grid-toggle")?.addEventListener("change", (e) => { this.showGrid = e.target.checked; });
    document.getElementById("v3d-ortho-toggle")?.addEventListener("change", (e) => { this.ortho = e.target.checked; });
    document.getElementById("v3d-bg-toggle")?.addEventListener("click", () => { this.lightBg = !this.lightBg; });
    document.getElementById("v3d-reload-studio")?.addEventListener("click", () => { this.loadPlan(); showToast("Synced with CAD Studio", "Loaded your latest yard, compound & house plan.", "success"); });
    document.getElementById("v3d-template-select")?.addEventListener("change", (e) => {
      const val = e.target.value;
      if (val === "compound") this.loadPlan(defaultCompoundPlan(), "Gated Compound & Yard");
      else if (val === "villa") this.loadPlan(defaultVillaPlan(), "Sample Courtyard Villa");
      else if (val === "office") this.loadPlan(officeTemplatePlan(), "Sample Office Suite");
      e.target.value = "";
    });
    document.getElementById("v3d-import-json")?.addEventListener("change", (e) => {
      const file = e.target.files?.[0]; if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(String(reader.result));
          if (Array.isArray(data.items)) { this.loadPlan(data.items, escapeHtml(file.name)); showToast("3D Model Loaded", `Imported ${data.items.length} elements.`, "success"); }
        } catch { showToast("Invalid File", "Please upload an ApexStruct JSON floor-plan export.", "danger"); }
      };
      reader.readAsText(file);
    });
    document.getElementById("v3d-export-png")?.addEventListener("click", () => {
      const link = document.createElement("a");
      link.download = `apexstruct-3d-view-${Math.round(this.yawDeg)}deg.png`;
      link.href = this.canvas.toDataURL("image/png");
      link.click();
      showToast("3D Snapshot Saved", "Current camera angle exported as PNG.", "success");
    });
    document.getElementById("v3d-export-obj")?.addEventListener("click", () => {
      const lines = ["# ApexStruct Studio 3D Compound & Floor Plan (.OBJ)"];
      let vIdx = 1;
      this.faces.forEach((f) => {
        if (f.tag === "room" || f.outlineOnly) return;
        f.pts.forEach((pt) => lines.push(`v ${pt.x.toFixed(3)} ${pt.y.toFixed(3)} ${pt.z.toFixed(3)}`));
        lines.push(`f ${vIdx} ${vIdx + 1} ${vIdx + 2} ${vIdx + 3}`);
        vIdx += 4;
      });
      downloadFile(`apexstruct-3d-compound-${Date.now()}.obj`, lines.join("\n"), "text/plain;charset=utf-8");
      showToast("3D .OBJ Exported", "Open this mesh in Blender, SketchUp, or AutoCAD!", "success");
    });
    document.getElementById("v3d-zoom-in")?.addEventListener("click", () => { this.distance = Math.max(7, this.distance * 0.84); });
    document.getElementById("v3d-zoom-out")?.addEventListener("click", () => { this.distance = Math.min(90, this.distance * 1.18); });
    window.addEventListener("resize", () => this.resize());
  }
}

document.addEventListener("DOMContentLoaded", () => new Viewer3DEngine());