/* ==========================================================================
   ApexStruct Studio — Interactive 2D CAD & Floor Plan Canvas Engine (Pro v3)
   Scale: 1 meter = 40 world pixels
   Includes: Full Per-Element Colouring & Swatches, 50+ Categorized Yard,
   Perimeter, Gate, Garage, Porch, Pool, Vehicle & Household Objects with
   Custom 2D Symbols, Ground-vs-Solid Z-Ordering, Duplicate (Ctrl+D),
   Undo/Redo, Layers, Snap, Pan/Zoom, Full Gated Compound Template,
   Blueprint/Paper Themes, Auto Area/Wall Calc, JSON/PNG Export & 3D Sync
   ========================================================================== */

import { downloadFile, escapeHtml, formatMoney, showToast } from "../core/ui.js";

const PPM = 40; // World pixels per meter
const STORAGE_KEY = "apex_cad_autosave_v1";
const MAX_HISTORY = 60;

/* Architectural Paint & Material Swatches (synced directly to 3D Viewer) */
export const ARCH_SWATCHES = [
  { name: "Concrete", hex: "#cbd5e1" },
  { name: "Marble White", hex: "#f1f5f9" },
  { name: "Warm Timber", hex: "#b47b44" },
  { name: "Terracotta", hex: "#c2410c" },
  { name: "Slate Blue", hex: "#335c7d" },
  { name: "Ocean Glass", hex: "#0ea5e9" },
  { name: "Sage Green", hex: "#4d7c5f" },
  { name: "Lawn Green", hex: "#22c55e" },
  { name: "Pool Aqua", hex: "#06b6d4" },
  { name: "Driveway Grey", hex: "#64748b" },
  { name: "Gold Accent", hex: "#d97706" },
  { name: "Charcoal", hex: "#334155" },
  { name: "Blush Sand", hex: "#d6b89c" },
  { name: "Crimson Red", hex: "#dc2626" }
];

/* Flat ground objects render BELOW cars, trees, pools, walls & furniture */
const GROUND_KINDS = new Set(["lawn", "paving", "parkingBay", "patio", "rug", "gardenBed", "playground"]);

/* 50+ Categorized Architectural, Yard, Perimeter, Parking & Household Objects */
export const OBJECT_PRESETS = {
  // Perimeter, Boundary & Gates
  perimeterWall: { label: "Perimeter Wall", category: "Perimeter & Gate", w: 6.0, h: 0.3, color: "#cbd5e1" },
  fence: { label: "Palisade / Wood Fence", category: "Perimeter & Gate", w: 4.0, h: 0.18, color: "#78350f" },
  gate: { label: "Main Sliding Gate", category: "Perimeter & Gate", w: 4.2, h: 0.35, color: "#1e293b" },
  pedGate: { label: "Pedestrian Gate", category: "Perimeter & Gate", w: 1.2, h: 0.3, color: "#334155" },
  guardHouse: { label: "Security Guard House", category: "Perimeter & Gate", w: 2.2, h: 2.2, color: "#e2e8f0" },

  // Yard & Landscaping
  lawn: { label: "Grass Lawn / Yard", category: "Yard & Garden", w: 8.0, h: 6.0, color: "#22c55e" },
  paving: { label: "Cabro / Paved Driveway", category: "Yard & Garden", w: 6.0, h: 3.5, color: "#64748b" },
  gardenBed: { label: "Flower Garden Bed", category: "Yard & Garden", w: 3.2, h: 1.2, color: "#15803d" },
  tree: { label: "Shade Tree (Canopy)", category: "Yard & Garden", w: 2.4, h: 2.4, color: "#22c55e" },
  palmTree: { label: "Palm Tree", category: "Yard & Garden", w: 2.0, h: 2.0, color: "#16a34a" },
  hedge: { label: "Hedge / Planter Box", category: "Yard & Garden", w: 2.8, h: 0.7, color: "#15803d" },
  gazebo: { label: "Garden Gazebo / Pergola", category: "Yard & Garden", w: 3.6, h: 3.6, color: "#b47b44" },
  bbq: { label: "BBQ / Firepit Deck", category: "Yard & Garden", w: 2.6, h: 2.0, color: "#475569" },
  playground: { label: "Kids Play / Swing Zone", category: "Yard & Garden", w: 3.5, h: 2.8, color: "#f59e0b" },

  // Porch, Verandah & Pool
  porch: { label: "Covered Front Porch", category: "Porch & Pool", w: 4.5, h: 2.2, color: "#d6b89c" },
  patio: { label: "Timber Patio Deck", category: "Porch & Pool", w: 4.5, h: 3.0, color: "#b47b44" },
  steps: { label: "Entrance Steps", category: "Porch & Pool", w: 2.4, h: 1.0, color: "#cbd5e1" },
  pool: { label: "Swimming Pool", category: "Porch & Pool", w: 6.0, h: 3.2, color: "#06b6d4" },
  jacuzzi: { label: "Hot Tub / Jacuzzi", category: "Porch & Pool", w: 2.2, h: 2.2, color: "#0ea5e9" },
  lounger: { label: "Pool Sun Lounger", category: "Porch & Pool", w: 2.0, h: 0.75, color: "#f1f5f9" },

  // Parking, Garage & Vehicles
  parkingBay: { label: "Parking Bay (Open)", category: "Parking & Vehicles", w: 5.2, h: 2.6, color: "#475569" },
  carport: { label: "Covered Carport", category: "Parking & Vehicles", w: 5.6, h: 3.4, color: "#334155" },
  garage: { label: "Enclosed Garage", category: "Parking & Vehicles", w: 6.0, h: 3.6, color: "#e2e8f0" },
  car: { label: "SUV / 4x4 Car", category: "Parking & Vehicles", w: 4.6, h: 1.9, color: "#dc2626" },
  sedan: { label: "Sedan Car", category: "Parking & Vehicles", w: 4.4, h: 1.8, color: "#0ea5e9" },
  pickup: { label: "Double-Cab Pickup", category: "Parking & Vehicles", w: 5.2, h: 1.95, color: "#334155" },
  motorcycle: { label: "Motorcycle / Bike", category: "Parking & Vehicles", w: 2.1, h: 0.8, color: "#d97706" },

  // Living & Lounge
  lSofa: { label: "Corner L-Sofa", category: "Living Room", w: 2.8, h: 2.1, color: "#335c7d" },
  sofa: { label: "3-Seater Sofa", category: "Living Room", w: 2.3, h: 0.95, color: "#475569" },
  armchair: { label: "Armchair", category: "Living Room", w: 0.9, h: 0.9, color: "#64748b" },
  coffeeTable: { label: "Coffee Table", category: "Living Room", w: 1.2, h: 0.65, color: "#9a6b3e" },
  tvUnit: { label: "TV Console", category: "Living Room", w: 2.0, h: 0.45, color: "#1e293b" },
  bookshelf: { label: "Bookshelf / Display", category: "Living Room", w: 1.6, h: 0.4, color: "#7c5332" },
  rug: { label: "Area Rug", category: "Living Room", w: 3.2, h: 2.2, color: "#d6b89c" },

  // Bedroom
  kingBed: { label: "King Bed", category: "Bedroom", w: 2.0, h: 2.1, color: "#e2e8f0" },
  bed: { label: "Queen Bed", category: "Bedroom", w: 1.8, h: 2.0, color: "#e2e8f0" },
  singleBed: { label: "Single Bed", category: "Bedroom", w: 1.0, h: 1.95, color: "#e2e8f0" },
  wardrobe: { label: "Wardrobe Closet", category: "Bedroom", w: 2.0, h: 0.65, color: "#8c6239" },
  nightstand: { label: "Nightstand", category: "Bedroom", w: 0.55, h: 0.45, color: "#9a6b3e" },
  dresser: { label: "Dresser / Vanity", category: "Bedroom", w: 1.2, h: 0.5, color: "#9a6b3e" },

  // Kitchen & Dining
  table: { label: "Dining Table 6p", category: "Kitchen & Dining", w: 2.0, h: 1.0, color: "#9a6b3e" },
  roundTable: { label: "Round Dining Table", category: "Kitchen & Dining", w: 1.4, h: 1.4, color: "#b47b44" },
  island: { label: "Kitchen Island", category: "Kitchen & Dining", w: 2.4, h: 0.85, color: "#f1f5f9" },
  kitchenCounter: { label: "Kitchen Countertop", category: "Kitchen & Dining", w: 2.8, h: 0.65, color: "#cbd5e1" },
  fridge: { label: "Double Fridge", category: "Kitchen & Dining", w: 0.9, h: 0.75, color: "#94a3b8" },
  stove: { label: "4-Burner Stove", category: "Kitchen & Dining", w: 0.75, h: 0.65, color: "#334155" },
  sink: { label: "Kitchen Sink", category: "Kitchen & Dining", w: 1.0, h: 0.6, color: "#cbd5e1" },
  microwave: { label: "Microwave Unit", category: "Kitchen & Dining", w: 0.6, h: 0.45, color: "#475569" },
  dishwasher: { label: "Dishwasher", category: "Kitchen & Dining", w: 0.6, h: 0.6, color: "#94a3b8" },

  // Bathroom & Laundry
  toilet: { label: "Toilet (WC)", category: "Bath & Laundry", w: 0.45, h: 0.7, color: "#f8fafc" },
  shower: { label: "Shower Stall", category: "Bath & Laundry", w: 1.0, h: 1.0, color: "#bae6fd" },
  bath: { label: "Bathtub", category: "Bath & Laundry", w: 1.7, h: 0.8, color: "#f1f5f9" },
  vanity: { label: "Vanity Sink", category: "Bath & Laundry", w: 1.0, h: 0.55, color: "#cbd5e1" },
  washer: { label: "Washing Machine", category: "Bath & Laundry", w: 0.65, h: 0.65, color: "#f1f5f9" },
  laundrySink: { label: "Laundry Tub", category: "Bath & Laundry", w: 0.8, h: 0.6, color: "#cbd5e1" },
  dryingRack: { label: "Clothesline / Rack", category: "Bath & Laundry", w: 2.8, h: 1.2, color: "#94a3b8" },

  // Office & Study
  desk: { label: "Work / Study Desk", category: "Office & Study", w: 1.6, h: 0.8, color: "#9a6b3e" },
  officeChair: { label: "Office Chair", category: "Office & Study", w: 0.65, h: 0.65, color: "#1e293b" },
  confTable: { label: "Conference Table", category: "Office & Study", w: 3.2, h: 1.4, color: "#7c5332" },
  reception: { label: "Reception Counter", category: "Office & Study", w: 2.4, h: 0.75, color: "#335c7d" },

  // Utilities, MEP & Roof
  solar: { label: "Solar Panel Array", category: "MEP & Utilities", w: 3.2, h: 1.8, color: "#1d4ed8" },
  waterTank: { label: "Water Tank (10kL)", category: "MEP & Utilities", w: 1.8, h: 1.8, color: "#0f766e" },
  generator: { label: "Backup Generator", category: "MEP & Utilities", w: 1.6, h: 0.9, color: "#d97706" },
  acUnit: { label: "Outdoor AC Unit", category: "MEP & Utilities", w: 0.9, h: 0.45, color: "#cbd5e1" },
  septicTank: { label: "Septic / Biodigester", category: "MEP & Utilities", w: 2.4, h: 1.6, color: "#475569" }
};

function hexToRgba(hex, alpha = 1) {
  if (!hex || typeof hex !== "string") return `rgba(56,189,248,${alpha})`;
  if (hex.startsWith("rgb")) return hex;
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  if (full.length !== 6) return `rgba(56,189,248,${alpha})`;
  const n = parseInt(full, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

/* NEW: Complete Gated Compound, Yard, Porch, Pool, Garage & Furnished House */
function createCompoundTemplate() {
  const m = (v) => v * PPM;
  return [
    // Yard Ground Surfaces (auto-drawn underneath everything)
    { id: "cp-lawn", type: "furniture", layer: "furniture", kind: "lawn", label: "Front & Side Yard", x: m(-7.5), y: m(-6.0), w: m(27.0), h: m(22.0), color: "#22c55e" },
    { id: "cp-drive", type: "furniture", layer: "furniture", kind: "paving", label: "Cabro Driveway", x: m(-6.0), y: m(-5.6), w: m(6.2), h: m(21.2), color: "#64748b" },
    { id: "cp-walk", type: "furniture", layer: "furniture", kind: "paving", label: "Walkway", x: m(0.2), y: m(-1.2), w: m(5.5), h: m(1.2), color: "#94a3b8" },
    { id: "cp-patio", type: "furniture", layer: "furniture", kind: "patio", label: "Timber Deck", x: m(11.6), y: m(0.5), w: m(6.8), h: m(6.5), color: "#b47b44" },
    { id: "cp-bed1", type: "furniture", layer: "furniture", kind: "gardenBed", label: "Flowers", x: m(6.4), y: m(-2.2), w: m(4.6), h: m(1.2), color: "#15803d" },

    // Perimeter Boundary Walls + Main Sliding Gate + Pedestrian Gate + Guard House
    { id: "cp-pw-t1", type: "furniture", layer: "furniture", kind: "perimeterWall", label: "North Wall", x: m(-7.5), y: m(-6.0), w: m(27.0), h: m(0.32), color: "#cbd5e1" },
    { id: "cp-pw-l", type: "furniture", layer: "furniture", kind: "perimeterWall", label: "West Wall", x: m(-7.5), y: m(-6.0), w: m(0.32), h: m(22.0), color: "#cbd5e1" },
    { id: "cp-pw-r", type: "furniture", layer: "furniture", kind: "perimeterWall", label: "East Wall", x: m(19.2), y: m(-6.0), w: m(0.32), h: m(22.0), color: "#cbd5e1" },
    { id: "cp-pw-b1", type: "furniture", layer: "furniture", kind: "perimeterWall", label: "South Wall", x: m(-7.5), y: m(15.7), w: m(2.2), h: m(0.32), color: "#cbd5e1" },
    { id: "cp-gate", type: "furniture", layer: "furniture", kind: "gate", label: "Main Gate", x: m(-5.3), y: m(15.65), w: m(4.4), h: m(0.42), color: "#1e293b" },
    { id: "cp-pw-b2", type: "furniture", layer: "furniture", kind: "perimeterWall", label: "South Wall", x: m(-0.9), y: m(15.7), w: m(1.2), h: m(0.32), color: "#cbd5e1" },
    { id: "cp-pgate", type: "furniture", layer: "furniture", kind: "pedGate", label: "Walk Gate", x: m(0.3), y: m(15.68), w: m(1.3), h: m(0.36), color: "#334155" },
    { id: "cp-pw-b3", type: "furniture", layer: "furniture", kind: "perimeterWall", label: "South Wall", x: m(1.6), y: m(15.7), w: m(17.9), h: m(0.32), color: "#cbd5e1" },
    { id: "cp-guard", type: "furniture", layer: "furniture", kind: "guardHouse", label: "Guard House", x: m(1.8), y: m(13.1), w: m(2.3), h: m(2.3), color: "#e2e8f0" },

    // Garage / Carport + Parking Bay + Vehicles
    { id: "cp-garage", type: "furniture", layer: "furniture", kind: "garage", label: "Double Garage", x: m(-6.0), y: m(-0.4), w: m(5.8), h: m(5.6), color: "#e2e8f0" },
    { id: "cp-carport", type: "furniture", layer: "furniture", kind: "carport", label: "Carport", x: m(-5.8), y: m(6.2), w: m(5.6), h: m(3.2), color: "#334155" },
    { id: "cp-park", type: "furniture", layer: "furniture", kind: "parkingBay", label: "Guest Parking", x: m(-5.6), y: m(10.5), w: m(5.0), h: m(2.6), color: "#475569" },
    { id: "cp-suv", type: "furniture", layer: "furniture", kind: "car", label: "SUV", x: m(-5.2), y: m(6.85), w: m(4.5), h: m(1.9), color: "#dc2626" },
    { id: "cp-pick", type: "furniture", layer: "furniture", kind: "pickup", label: "Pickup", x: m(-5.6), y: m(10.82), w: m(4.9), h: m(1.95), color: "#334155" },

    // Pool, Loungers, Gazebo, BBQ & Landscaping
    { id: "cp-pool", type: "furniture", layer: "furniture", kind: "pool", label: "Swimming Pool", x: m(12.2), y: m(1.2), w: m(5.6), h: m(3.2), color: "#06b6d4" },
    { id: "cp-lng1", type: "furniture", layer: "furniture", kind: "lounger", label: "Lounger", x: m(12.4), y: m(5.2), w: m(2.0), h: m(0.75), color: "#f1f5f9" },
    { id: "cp-lng2", type: "furniture", layer: "furniture", kind: "lounger", label: "Lounger", x: m(15.2), y: m(5.2), w: m(2.0), h: m(0.75), color: "#f1f5f9" },
    { id: "cp-gazebo", type: "furniture", layer: "furniture", kind: "gazebo", label: "Gazebo", x: m(13.6), y: m(9.8), w: m(3.8), h: m(3.8), color: "#b47b44" },
    { id: "cp-bbq", type: "furniture", layer: "furniture", kind: "bbq", label: "BBQ Area", x: m(9.2), y: m(11.6), w: m(2.6), h: m(2.0), color: "#475569" },
    { id: "cp-palm1", type: "furniture", layer: "furniture", kind: "palmTree", label: "Palm", x: m(16.2), y: m(-3.8), w: m(2.0), h: m(2.0), color: "#16a34a" },
    { id: "cp-tree1", type: "furniture", layer: "furniture", kind: "tree", label: "Tree", x: m(2.5), y: m(-4.6), w: m(2.4), h: m(2.4), color: "#22c55e" },
    { id: "cp-tree2", type: "furniture", layer: "furniture", kind: "tree", x: m(10.0), y: m(-4.8), w: m(2.4), h: m(2.4), color: "#16a34a" },
    { id: "cp-tree3", type: "furniture", layer: "furniture", kind: "tree", x: m(15.8), y: m(6.8), w: m(2.4), h: m(2.4), color: "#15803d" },
    { id: "cp-tank", type: "furniture", layer: "furniture", kind: "waterTank", label: "10kL Tank", x: m(-5.4), y: m(-4.5), w: m(1.9), h: m(1.9), color: "#0f766e" },
    { id: "cp-gen", type: "furniture", layer: "furniture", kind: "generator", label: "Generator", x: m(-2.6), y: m(-4.2), w: m(1.6), h: m(0.95), color: "#d97706" },

    // Porch & Steps
    { id: "cp-porch", type: "furniture", layer: "furniture", kind: "porch", label: "Front Porch", x: m(1.8), y: m(-2.2), w: m(4.2), h: m(2.2), color: "#d6b89c" },
    { id: "cp-steps", type: "furniture", layer: "furniture", kind: "steps", label: "Steps", x: m(2.7), y: m(-3.2), w: m(2.4), h: m(1.0), color: "#cbd5e1" },

    // Main House Rooms
    { id: "cp-rm1", type: "room", layer: "rooms", x: m(0), y: m(0), w: m(6.5), h: m(5.5), label: "Living & Lounge", color: "#38bdf8" },
    { id: "cp-rm2", type: "room", layer: "rooms", x: m(6.5), y: m(0), w: m(5.0), h: m(5.5), label: "Kitchen & Dining", color: "#f59e0b" },
    { id: "cp-rm3", type: "room", layer: "rooms", x: m(0), y: m(5.5), w: m(4.5), h: m(4.5), label: "Master Suite", color: "#10b981" },
    { id: "cp-rm4", type: "room", layer: "rooms", x: m(4.5), y: m(5.5), w: m(3.0), h: m(4.5), label: "Bath & Laundry", color: "#94a3b8" },
    { id: "cp-rm5", type: "room", layer: "rooms", x: m(7.5), y: m(5.5), w: m(4.0), h: m(4.5), label: "Bedroom 2", color: "#a855f7" },

    // Main House Walls
    { id: "cp-w1", type: "wall", layer: "walls", x1: m(0), y1: m(0), x2: m(11.5), y2: m(0), thickness: 0.25, color: "#f1f5f9" },
    { id: "cp-w2", type: "wall", layer: "walls", x1: m(11.5), y1: m(0), x2: m(11.5), y2: m(10), thickness: 0.25, color: "#f1f5f9" },
    { id: "cp-w3", type: "wall", layer: "walls", x1: m(11.5), y1: m(10), x2: m(0), y2: m(10), thickness: 0.25, color: "#f1f5f9" },
    { id: "cp-w4", type: "wall", layer: "walls", x1: m(0), y1: m(10), x2: m(0), y2: m(0), thickness: 0.25, color: "#f1f5f9" },
    { id: "cp-w5", type: "wall", layer: "walls", x1: m(0), y1: m(5.5), x2: m(11.5), y2: m(5.5), thickness: 0.15, color: "#e2e8f0" },
    { id: "cp-w6", type: "wall", layer: "walls", x1: m(6.5), y1: m(0), x2: m(6.5), y2: m(5.5), thickness: 0.15, color: "#e2e8f0" },
    { id: "cp-w7", type: "wall", layer: "walls", x1: m(4.5), y1: m(5.5), x2: m(4.5), y2: m(10), thickness: 0.15, color: "#e2e8f0" },
    { id: "cp-w8", type: "wall", layer: "walls", x1: m(7.5), y1: m(5.5), x2: m(7.5), y2: m(10), thickness: 0.15, color: "#e2e8f0" },

    // Structural Columns
    { id: "cp-c1", type: "column", layer: "structure", x: m(0), y: m(0), size: 0.35, color: "#d97706" },
    { id: "cp-c2", type: "column", layer: "structure", x: m(6.5), y: m(0), size: 0.35, color: "#d97706" },
    { id: "cp-c3", type: "column", layer: "structure", x: m(11.5), y: m(0), size: 0.35, color: "#d97706" },
    { id: "cp-c4", type: "column", layer: "structure", x: m(0), y: m(5.5), size: 0.35, color: "#d97706" },
    { id: "cp-c5", type: "column", layer: "structure", x: m(11.5), y: m(5.5), size: 0.35, color: "#d97706" },
    { id: "cp-c6", type: "column", layer: "structure", x: m(0), y: m(10), size: 0.35, color: "#d97706" },
    { id: "cp-c7", type: "column", layer: "structure", x: m(11.5), y: m(10), size: 0.35, color: "#d97706" },

    // Doors & Windows
    { id: "cp-d1", type: "door", layer: "openings", x: m(3.8), y: m(0), width: 1.1, rotation: 0, color: "#b45309" },
    { id: "cp-d2", type: "door", layer: "openings", x: m(3.5), y: m(5.5), width: 0.9, rotation: 0, color: "#b45309" },
    { id: "cp-d3", type: "door", layer: "openings", x: m(8.5), y: m(5.5), width: 0.9, rotation: 0, color: "#b45309" },
    { id: "cp-d4", type: "door", layer: "openings", x: m(11.5), y: m(3.2), width: 1.2, rotation: 90, color: "#b45309" },
    { id: "cp-win1", type: "window", layer: "openings", x: m(1.6), y: m(0), width: 1.8, rotation: 0, color: "#0ea5e9" },
    { id: "cp-win2", type: "window", x: m(9.0), y: m(0), layer: "openings", width: 2.0, rotation: 0, color: "#0ea5e9" },
    { id: "cp-win3", type: "window", layer: "openings", x: m(2.2), y: m(10), width: 2.0, rotation: 0, color: "#0ea5e9" },
    { id: "cp-win4", type: "window", layer: "openings", x: m(9.5), y: m(10), width: 1.8, rotation: 0, color: "#0ea5e9" },

    // Complete Household Interior
    { id: "cp-rug", type: "furniture", layer: "furniture", kind: "rug", label: "Rug", x: m(1.0), y: m(1.6), w: m(3.6), h: m(2.4), color: "#d6b89c" },
    { id: "cp-lsofa", type: "furniture", layer: "furniture", kind: "lSofa", label: "L-Sofa", x: m(1.0), y: m(1.6), w: m(2.8), h: m(2.1), color: "#335c7d" },
    { id: "cp-ct", type: "furniture", layer: "furniture", kind: "coffeeTable", label: "Table", x: m(2.3), y: m(2.7), w: m(1.2), h: m(0.65), color: "#9a6b3e" },
    { id: "cp-tv", type: "furniture", layer: "furniture", kind: "tvUnit", label: "TV", x: m(1.8), y: m(4.8), w: m(2.0), h: m(0.45), color: "#1e293b" },
    { id: "cp-dt", type: "furniture", layer: "furniture", kind: "table", label: "Dining 6p", x: m(7.6), y: m(2.8), w: m(2.0), h: m(1.0), color: "#b47b44" },
    { id: "cp-isl", type: "furniture", layer: "furniture", kind: "island", label: "Island", x: m(7.5), y: m(0.9), w: m(2.4), h: m(0.85), color: "#f1f5f9" },
    { id: "cp-fr", type: "furniture", layer: "furniture", kind: "fridge", label: "Fridge", x: m(10.35), y: m(0.4), w: m(0.9), h: m(0.75), color: "#94a3b8" },
    { id: "cp-st", type: "furniture", layer: "furniture", kind: "stove", label: "Stove", x: m(10.5), y: m(1.5), w: m(0.75), h: m(0.65), color: "#334155" },
    { id: "cp-kbed", type: "furniture", layer: "furniture", kind: "kingBed", label: "King Bed", x: m(1.1), y: m(6.9), w: m(2.0), h: m(2.1), color: "#e2e8f0" },
    { id: "cp-ward", type: "furniture", layer: "furniture", kind: "wardrobe", label: "Wardrobe", x: m(0.3), y: m(5.75), w: m(2.0), h: m(0.65), color: "#8c6239" },
    { id: "cp-wc", type: "furniture", layer: "furniture", kind: "toilet", label: "WC", x: m(6.7), y: m(5.8), w: m(0.45), h: m(0.7), color: "#f8fafc" },
    { id: "cp-wash", type: "furniture", layer: "furniture", kind: "washer", label: "Washer", x: m(4.8), y: m(8.9), w: m(0.65), h: m(0.65), color: "#f1f5f9" },
    { id: "cp-sh", type: "furniture", layer: "furniture", kind: "shower", label: "Shower", x: m(6.2), y: m(8.7), w: m(1.0), h: m(1.0), color: "#bae6fd" },
    { id: "cp-qbed", type: "furniture", layer: "furniture", kind: "bed", label: "Queen Bed", x: m(8.6), y: m(6.9), w: m(1.8), h: m(2.0), color: "#e2e8f0" },
    { id: "cp-dim1", type: "dimension", layer: "dimensions", x1: m(-7.5), y1: m(-7.1), x2: m(19.5), y2: m(-7.1), color: "#fbbf24" },
    { id: "cp-dim2", type: "dimension", layer: "dimensions", x1: m(-8.6), y1: m(-6.0), x2: m(-8.6), y2: m(16.0), color: "#fbbf24" }
  ];
}

function createVillaTemplate() {
  const m = (v) => v * PPM;
  return [
    { id: "rm-1", type: "room", layer: "rooms", x: m(0), y: m(0), w: m(6.5), h: m(5.5), label: "Living & Lounge", color: "#38bdf8" },
    { id: "rm-2", type: "room", layer: "rooms", x: m(6.5), y: m(0), w: m(5.0), h: m(5.5), label: "Kitchen & Dining", color: "#f59e0b" },
    { id: "rm-3", type: "room", layer: "rooms", x: m(0), y: m(5.5), w: m(4.5), h: m(4.5), label: "Master Suite", color: "#10b981" },
    { id: "rm-4", type: "room", layer: "rooms", x: m(4.5), y: m(5.5), w: m(3.0), h: m(4.5), label: "Master Bath & WIC", color: "#94a3b8" },
    { id: "rm-5", type: "room", layer: "rooms", x: m(7.5), y: m(5.5), w: m(4.0), h: m(4.5), label: "Bedroom 2", color: "#a855f7" },
    { id: "w-1", type: "wall", layer: "walls", x1: m(0), y1: m(0), x2: m(11.5), y2: m(0), thickness: 0.25, color: "#e2e8f0" },
    { id: "w-2", type: "wall", layer: "walls", x1: m(11.5), y1: m(0), x2: m(11.5), y2: m(10), thickness: 0.25, color: "#e2e8f0" },
    { id: "w-3", type: "wall", layer: "walls", x1: m(11.5), y1: m(10), x2: m(0), y2: m(10), thickness: 0.25, color: "#e2e8f0" },
    { id: "w-4", type: "wall", layer: "walls", x1: m(0), y1: m(10), x2: m(0), y2: m(0), thickness: 0.25, color: "#e2e8f0" },
    { id: "w-5", type: "wall", layer: "walls", x1: m(0), y1: m(5.5), x2: m(11.5), y2: m(5.5), thickness: 0.15, color: "#cbd5e1" },
    { id: "w-6", type: "wall", layer: "walls", x1: m(6.5), y1: m(0), x2: m(6.5), y2: m(5.5), thickness: 0.15, color: "#cbd5e1" },
    { id: "w-7", type: "wall", layer: "walls", x1: m(4.5), y1: m(5.5), x2: m(4.5), y2: m(10), thickness: 0.15, color: "#cbd5e1" },
    { id: "w-8", type: "wall", layer: "walls", x1: m(7.5), y1: m(5.5), x2: m(7.5), y2: m(10), thickness: 0.15, color: "#cbd5e1" },
    { id: "c-1", type: "column", layer: "structure", x: m(0), y: m(0), size: 0.35, color: "#d97706" },
    { id: "c-2", type: "column", layer: "structure", x: m(6.5), y: m(0), size: 0.35, color: "#d97706" },
    { id: "c-3", type: "column", layer: "structure", x: m(11.5), y: m(0), size: 0.35, color: "#d97706" },
    { id: "c-4", type: "column", layer: "structure", x: m(0), y: m(5.5), size: 0.35, color: "#d97706" },
    { id: "c-5", type: "column", layer: "structure", x: m(11.5), y: m(5.5), size: 0.35, color: "#d97706" },
    { id: "c-6", type: "column", layer: "structure", x: m(0), y: m(10), size: 0.35, color: "#d97706" },
    { id: "c-7", type: "column", layer: "structure", x: m(11.5), y: m(10), size: 0.35, color: "#d97706" },
    { id: "d-1", type: "door", layer: "openings", x: m(3.2), y: m(0), width: 1.1, rotation: 0, color: "#b45309" },
    { id: "d-2", type: "door", layer: "openings", x: m(3.5), y: m(5.5), width: 0.9, rotation: 0, color: "#b45309" },
    { id: "d-3", type: "door", layer: "openings", x: m(8.5), y: m(5.5), width: 0.9, rotation: 0, color: "#b45309" },
    { id: "win-1", type: "window", layer: "openings", x: m(1.6), y: m(0), width: 1.8, rotation: 0, color: "#0ea5e9" },
    { id: "win-2", type: "window", layer: "openings", x: m(9.0), y: m(0), width: 2.0, rotation: 0, color: "#0ea5e9" },
    { id: "win-3", type: "window", layer: "openings", x: m(11.5), y: m(2.8), width: 2.2, rotation: 90, color: "#0ea5e9" },
    { id: "win-4", type: "window", layer: "openings", x: m(2.2), y: m(10), width: 2.0, rotation: 0, color: "#0ea5e9" },
    { id: "win-5", type: "window", layer: "openings", x: m(9.5), y: m(10), width: 1.8, rotation: 0, color: "#0ea5e9" },
    { id: "f-rug", type: "furniture", layer: "furniture", kind: "rug", label: "Rug", x: m(1.0), y: m(1.6), w: m(3.6), h: m(2.4), color: "#d6b89c" },
    { id: "f-1", type: "furniture", layer: "furniture", kind: "sofa", label: "Sofa", x: m(1.2), y: m(1.8), w: m(2.6), h: m(1.0), color: "#335c7d" },
    { id: "f-2", type: "furniture", layer: "furniture", kind: "table", label: "Dining 6p", x: m(7.6), y: m(2.8), w: m(2.0), h: m(1.0), color: "#b47b44" },
    { id: "f-3", type: "furniture", layer: "furniture", kind: "island", label: "Island", x: m(7.6), y: m(0.9), w: m(2.4), h: m(0.85), color: "#f1f5f9" },
    { id: "f-4", type: "furniture", layer: "furniture", kind: "kingBed", label: "King Bed", x: m(1.1), y: m(6.9), w: m(2.0), h: m(2.1), color: "#e2e8f0" },
    { id: "f-5", type: "furniture", layer: "furniture", kind: "bed", label: "Queen Bed", x: m(8.6), y: m(6.9), w: m(1.8), h: m(2.0), color: "#e2e8f0" },
    { id: "ex-pool", type: "furniture", layer: "furniture", kind: "pool", label: "Pool", x: m(12.6), y: m(1.5), w: m(4.8), h: m(3.0), color: "#06b6d4" },
    { id: "ex-tree1", type: "furniture", layer: "furniture", kind: "tree", label: "Tree", x: m(13.0), y: m(6.8), w: m(2.2), h: m(2.2), color: "#22c55e" },
    { id: "ex-car", type: "furniture", layer: "furniture", kind: "car", label: "SUV", x: m(-5.4), y: m(6.2), w: m(4.5), h: m(1.9), color: "#dc2626" },
    { id: "dim-1", type: "dimension", layer: "dimensions", x1: m(0), y1: m(-1.1), x2: m(11.5), y2: m(-1.1), color: "#fbbf24" }
  ];
}

function createOfficeTemplate() {
  const m = (v) => v * PPM;
  return [
    { id: "o-rm1", type: "room", layer: "rooms", x: m(0), y: m(0), w: m(8), h: m(6), label: "Open Workspace", color: "#38bdf8" },
    { id: "o-rm2", type: "room", layer: "rooms", x: m(8), y: m(0), w: m(5), h: m(6), label: "Boardroom 12p", color: "#f59e0b" },
    { id: "o-rm3", type: "room", layer: "rooms", x: m(0), y: m(6), w: m(4), h: m(3.5), label: "Reception", color: "#10b981" },
    { id: "o-rm4", type: "room", layer: "rooms", x: m(4), y: m(6), w: m(4), h: m(3.5), label: "Server & Print", color: "#94a3b8" },
    { id: "o-rm5", type: "room", layer: "rooms", x: m(8), y: m(6), w: m(5), h: m(3.5), label: "Director Suite", color: "#a855f7" },
    { id: "o-w1", type: "wall", layer: "walls", x1: m(0), y1: m(0), x2: m(13), y2: m(0), thickness: 0.25, color: "#e2e8f0" },
    { id: "o-w2", type: "wall", layer: "walls", x1: m(13), y1: m(0), x2: m(13), y2: m(9.5), thickness: 0.25, color: "#e2e8f0" },
    { id: "o-w3", type: "wall", layer: "walls", x1: m(13), y1: m(9.5), x2: m(0), y2: m(9.5), thickness: 0.25, color: "#e2e8f0" },
    { id: "o-w4", type: "wall", layer: "walls", x1: m(0), y1: m(9.5), x2: m(0), y2: m(0), thickness: 0.25, color: "#e2e8f0" },
    { id: "o-w5", type: "wall", layer: "walls", x1: m(0), y1: m(6), x2: m(13), y2: m(6), thickness: 0.15, color: "#cbd5e1" },
    { id: "o-w6", type: "wall", layer: "walls", x1: m(8), y1: m(0), x2: m(8), y2: m(9.5), thickness: 0.15, color: "#cbd5e1" },
    { id: "o-w7", type: "wall", layer: "walls", x1: m(4), y1: m(6), x2: m(4), y2: m(9.5), thickness: 0.15, color: "#cbd5e1" },
    { id: "o-d1", type: "door", layer: "openings", x: m(2), y: m(9.5), width: 1.4, rotation: 0, color: "#b45309" },
    { id: "o-f1", type: "furniture", layer: "furniture", kind: "confTable", label: "Conf Table", x: m(9.0), y: m(2.2), w: m(3.2), h: m(1.4), color: "#7c5332" },
    { id: "o-f2", type: "furniture", layer: "furniture", kind: "desk", label: "Pod A", x: m(1.2), y: m(1.2), w: m(2.4), h: m(1.2), color: "#9a6b3e" },
    { id: "o-rec", type: "furniture", layer: "furniture", kind: "reception", label: "Reception", x: m(0.8), y: m(7.2), w: m(2.4), h: m(0.75), color: "#335c7d" },
    { id: "o-car1", type: "furniture", layer: "furniture", kind: "car", label: "Car 1", x: m(1.0), y: m(11.0), w: m(4.5), h: m(1.9), color: "#334155" },
    { id: "o-tree1", type: "furniture", layer: "furniture", kind: "tree", label: "Tree", x: m(10.2), y: m(10.6), w: m(2.2), h: m(2.2), color: "#22c55e" }
  ];
}

function createStudioAptTemplate() {
  const m = (v) => v * PPM;
  return [
    { id: "s-rm1", type: "room", layer: "rooms", x: m(0), y: m(0), w: m(6), h: m(5), label: "Living / Sleeping", color: "#38bdf8" },
    { id: "s-rm2", type: "room", layer: "rooms", x: m(6), y: m(0), w: m(2.5), h: m(3), label: "Kitchenette", color: "#f59e0b" },
    { id: "s-rm3", type: "room", layer: "rooms", x: m(6), y: m(3), w: m(2.5), h: m(2), label: "Bath", color: "#94a3b8" },
    { id: "s-w1", type: "wall", layer: "walls", x1: m(0), y1: m(0), x2: m(8.5), y2: m(0), thickness: 0.2, color: "#e2e8f0" },
    { id: "s-w2", type: "wall", layer: "walls", x1: m(8.5), y1: m(0), x2: m(8.5), y2: m(5), thickness: 0.2, color: "#e2e8f0" },
    { id: "s-w3", type: "wall", layer: "walls", x1: m(8.5), y1: m(5), x2: m(0), y2: m(5), thickness: 0.2, color: "#e2e8f0" },
    { id: "s-w4", type: "wall", layer: "walls", x1: m(0), y1: m(5), x2: m(0), y2: m(0), thickness: 0.2, color: "#e2e8f0" },
    { id: "s-w5", type: "wall", layer: "walls", x1: m(6), y1: m(0), x2: m(6), y2: m(5), thickness: 0.12, color: "#cbd5e1" },
    { id: "s-w6", type: "wall", layer: "walls", x1: m(6), y1: m(3), x2: m(8.5), y2: m(3), thickness: 0.12, color: "#cbd5e1" },
    { id: "s-d1", type: "door", layer: "openings", x: m(4.4), y: m(5), width: 0.9, rotation: 0, color: "#b45309" },
    { id: "s-win1", type: "window", layer: "openings", x: m(2.8), y: m(0), width: 2.2, rotation: 0, color: "#0ea5e9" },
    { id: "s-f1", type: "furniture", layer: "furniture", kind: "bed", label: "Queen Bed", x: m(0.8), y: m(0.9), w: m(1.8), h: m(2.0), color: "#e2e8f0" },
    { id: "s-f2", type: "furniture", layer: "furniture", kind: "sofa", label: "Sofa", x: m(3.3), y: m(3.0), w: m(2.0), h: m(0.9), color: "#335c7d" },
    { id: "s-wc", type: "furniture", layer: "furniture", kind: "toilet", label: "WC", x: m(7.6), y: m(3.3), w: m(0.45), h: m(0.7), color: "#f8fafc" },
    { id: "s-sh", type: "furniture", layer: "furniture", kind: "shower", label: "Shower", x: m(6.3), y: m(3.8), w: m(1.0), h: m(1.0), color: "#bae6fd" }
  ];
}

class CadStudioEngine {
  constructor() {
    this.canvas = document.getElementById("cad-canvas");
    if (!this.canvas) return;
    this.stage = document.getElementById("cad-stage");
    this.ctx = this.canvas.getContext("2d");

    this.zoom = 1.0;
    this.panX = 140;
    this.panY = 110;
    this.snapMeters = 0.5;
    this.snapEnabled = true;
    this.lightSheet = false;
    this.tool = "select";
    this.furnitureKind = "lawn";
    this.placementRotation = 0;
    this.activeColor = "#22c55e";

    this.layers = {
      grid: true,
      rooms: true,
      walls: true,
      openings: true,
      structure: true,
      furniture: true,
      dimensions: true,
      labels: true
    };

    this.items = [];
    this.selectedId = null;
    this.history = [];
    this.historyIdx = -1;

    this.isPanning = false;
    this.isDraggingItem = false;
    this.dragOffset = { x: 0, y: 0 };
    this.panStart = { x: 0, y: 0 };
    this.drawStart = null;
    this.pointerWorld = { x: 0, y: 0 };
    this.spaceDown = false;

    this.injectCompoundTemplateOption();
    this.loadInitial();
    this.renderSwatches();
    this.populateObjectSelect();
    this.bindControls();
    this.bindCanvasEvents();
    this.resize();
    this.fitToView();
    this.renderLayersPanel();
    this.renderInspector();
    this.updateStats();
  }

  injectCompoundTemplateOption() {
    const sel = document.getElementById("cad-template");
    if (!sel) return;
    if (!Array.from(sel.options).some((o) => o.value === "compound")) {
      const opt = document.createElement("option");
      opt.value = "compound";
      opt.textContent = "Full Gated Compound & Yard (NEW)";
      sel.insertBefore(opt, sel.options[1] || null);
    }
  }

  loadInitial() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.items = parsed;
          this.pushHistory();
          return;
        }
      }
    } catch {
      // Ignore corrupt autosave
    }
    this.items = createCompoundTemplate();
    this.pushHistory();
  }

  autosave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items));
    } catch {
      // Ignore quota errors
    }
  }

  pushHistory() {
    const snap = JSON.stringify(this.items);
    if (this.historyIdx < this.history.length - 1) {
      this.history = this.history.slice(0, this.historyIdx + 1);
    }
    if (this.history[this.history.length - 1] !== snap) {
      this.history.push(snap);
      if (this.history.length > MAX_HISTORY) this.history.shift();
      this.historyIdx = this.history.length - 1;
    }
    this.autosave();
    this.updateStats();
  }

  undo() {
    if (this.historyIdx <= 0) return;
    this.historyIdx--;
    this.items = JSON.parse(this.history[this.historyIdx]);
    this.selectedId = null;
    this.autosave();
    this.renderInspector();
    this.updateStats();
    this.render();
  }

  redo() {
    if (this.historyIdx >= this.history.length - 1) return;
    this.historyIdx++;
    this.items = JSON.parse(this.history[this.historyIdx]);
    this.selectedId = null;
    this.autosave();
    this.renderInspector();
    this.updateStats();
    this.render();
  }

  populateObjectSelect() {
    const sel = document.getElementById("cad-furniture-kind");
    if (!sel) return;
    const groups = {};
    Object.entries(OBJECT_PRESETS).forEach(([key, preset]) => {
      if (!groups[preset.category]) groups[preset.category] = [];
      groups[preset.category].push({ key, ...preset });
    });
    sel.innerHTML = Object.entries(groups)
      .map(
        ([cat, list]) =>
          `<optgroup label="${escapeHtml(cat)}">${list
            .map(
              (o) =>
                `<option value="${escapeHtml(o.key)}" ${o.key === this.furnitureKind ? "selected" : ""}>${escapeHtml(o.label)} (${o.w}×${o.h}m)</option>`
            )
            .join("")}</optgroup>`
      )
      .join("");
  }

  renderSwatches() {
    const mount = document.getElementById("cad-color-swatches");
    if (!mount) return;
    mount.innerHTML = ARCH_SWATCHES.map(
      (sw) => `
        <button
          type="button"
          data-swatch-hex="${sw.hex}"
          title="${escapeHtml(sw.name)} (${sw.hex})"
          style="width:24px;height:24px;border-radius:4px;background:${sw.hex};border:2px solid ${this.activeColor.toLowerCase() === sw.hex.toLowerCase() ? "#fbbf24" : "rgba(148,163,184,0.45)"};cursor:pointer;"
          aria-label="Paint color ${escapeHtml(sw.name)}"
        ></button>`
    ).join("");

    mount.querySelectorAll("[data-swatch-hex]").forEach((btn) => {
      btn.addEventListener("click", () => this.applyColor(btn.dataset.swatchHex));
    });
  }

  applyColor(hex) {
    this.activeColor = hex;
    const input = document.getElementById("cad-active-color");
    if (input) input.value = hex;
    this.renderSwatches();

    const selected = this.items.find((i) => i.id === this.selectedId);
    if (selected) {
      selected.color = hex;
      if (selected.type === "room") selected.fill = hexToRgba(hex, 0.22);
      this.pushHistory();
      this.renderInspector();
      this.render();
      showToast("Color Applied", `Updated ${selected.label || selected.type} paint to ${hex}.`, "success", 1600);
    }
  }

  themeColors() {
    if (this.lightSheet) {
      return {
        bg: "#fafaf6",
        gridMinor: "rgba(15,59,92,0.06)",
        gridMajor: "rgba(15,59,92,0.14)",
        wall: "#1e293b",
        wallStroke: "#0f172a",
        roomText: "#0f172a",
        dim: "#b45309",
        opening: "#0284c7",
        column: "#334155",
        furnitureStroke: "#475569",
        selection: "#d97706"
      };
    }
    return {
      bg: "#071929",
      gridMinor: "rgba(56,189,248,0.07)",
      gridMajor: "rgba(56,189,248,0.18)",
      wall: "#e0f2fe",
      wallStroke: "#7dd3fc",
      roomText: "#f0f9ff",
      dim: "#fbbf24",
      opening: "#38bdf8",
      column: "#f59e0b",
      furnitureStroke: "#93c5fd",
      selection: "#f59e0b"
    };
  }

  resize() {
    if (!this.stage) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.stage.getBoundingClientRect();
    const w = Math.max(300, Math.floor(rect.width));
    const h = Math.max(300, Math.floor(rect.height));
    this.canvas.width = w * dpr;
    this.canvas.height = h * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.viewW = w;
    this.viewH = h;
    this.render();
  }

  screenToWorld(sx, sy) {
    return { x: (sx - this.panX) / this.zoom, y: (sy - this.panY) / this.zoom };
  }

  snap(val) {
    if (!this.snapEnabled) return val;
    const step = this.snapMeters * PPM;
    return Math.round(val / step) * step;
  }

  pointerFromEvent(e) {
    const rect = this.canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const raw = this.screenToWorld(sx, sy);
    return { sx, sy, wx: this.snap(raw.x), wy: this.snap(raw.y), rawX: raw.x, rawY: raw.y };
  }

  fitToView() {
    if (!this.items.length) {
      this.zoom = 1;
      this.panX = this.viewW * 0.25;
      this.panY = this.viewH * 0.25;
      this.render();
      return;
    }
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    this.items.forEach((it) => {
      if (it.type === "wall" || it.type === "dimension") {
        minX = Math.min(minX, it.x1, it.x2); minY = Math.min(minY, it.y1, it.y2);
        maxX = Math.max(maxX, it.x1, it.x2); maxY = Math.max(maxY, it.y1, it.y2);
      } else if (it.w && it.h) {
        minX = Math.min(minX, it.x); minY = Math.min(minY, it.y);
        maxX = Math.max(maxX, it.x + it.w); maxY = Math.max(maxY, it.y + it.h);
      } else {
        minX = Math.min(minX, it.x - 20); minY = Math.min(minY, it.y - 20);
        maxX = Math.max(maxX, it.x + 20); maxY = Math.max(maxY, it.y + 20);
      }
    });
    const bw = Math.max(200, maxX - minX + 120);
    const bh = Math.max(200, maxY - minY + 120);
    this.zoom = Math.max(0.28, Math.min(1.5, Math.min(this.viewW / bw, this.viewH / bh)));
    this.panX = (this.viewW - (maxX - minX) * this.zoom) / 2 - minX * this.zoom;
    this.panY = (this.viewH - (maxY - minY) * this.zoom) / 2 - minY * this.zoom;
    this.updateZoomLabel();
    this.render();
  }

  updateZoomLabel() {
    const lbl = document.getElementById("cad-zoom-label");
    if (lbl) lbl.textContent = `${Math.round(this.zoom * 100)}%`;
  }

  /* Prioritized hit-testing: openings & columns -> solid objects -> walls -> rooms -> flat ground */
  hitTest(x, y) {
    const checkList = (predicate) => {
      for (let i = this.items.length - 1; i >= 0; i--) {
        const it = this.items[i];
        if (!this.layers[it.layer] || !predicate(it)) continue;
        if (it.type === "column") {
          const half = ((it.size || 0.35) * PPM) / 2 + 6;
          if (Math.abs(x - it.x) <= half && Math.abs(y - it.y) <= half) return it;
        } else if (it.type === "door" || it.type === "window") {
          const r = Math.max(22, ((it.width || 1) * PPM) / 2);
          if (Math.hypot(x - it.x, y - it.y) <= r) return it;
        } else if (it.type === "furniture" || it.type === "stairs" || it.type === "room") {
          if (x >= it.x && x <= it.x + it.w && y >= it.y && y <= it.y + it.h) return it;
        } else if (it.type === "wall" || it.type === "dimension") {
          if (pointToSegmentDistance(x, y, it.x1, it.y1, it.x2, it.y2) <= 10) return it;
        }
      }
      return null;
    };

    return (
      checkList((it) => ["column", "door", "window"].includes(it.type)) ||
      checkList((it) => it.type === "furniture" && !GROUND_KINDS.has(it.kind)) ||
      checkList((it) => it.type === "wall" || it.type === "stairs" || it.type === "dimension") ||
      checkList((it) => it.type === "room") ||
      checkList((it) => it.type === "furniture" && GROUND_KINDS.has(it.kind))
    );
  }

  render() {
    const ctx = this.ctx;
    const c = this.themeColors();
    ctx.save();
    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    ctx.translate(this.panX, this.panY);
    ctx.scale(this.zoom, this.zoom);

    if (this.layers.grid) this.drawGrid(ctx, c);

    // 1. Flat ground compound layers (lawn, paving, parking, patio, gardenBed, rug)
    if (this.layers.furniture) {
      this.items
        .filter((it) => it.type === "furniture" && GROUND_KINDS.has(it.kind))
        .forEach((it) => this.drawItem(ctx, it, c, it.id === this.selectedId));
    }

    // 2. Room zones
    if (this.layers.rooms) {
      this.items
        .filter((it) => it.type === "room")
        .forEach((it) => this.drawItem(ctx, it, c, it.id === this.selectedId));
    }

    // 3. Solid objects (cars, pools, trees, gates, perimeter walls, porches, garages, household)
    if (this.layers.furniture) {
      this.items
        .filter((it) => it.type === "furniture" && !GROUND_KINDS.has(it.kind))
        .forEach((it) => this.drawItem(ctx, it, c, it.id === this.selectedId));
    }

    // 4. Walls, Structure, Openings & Dimensions
    ["walls", "structure", "openings", "dimensions"].forEach((layerName) => {
      if (!this.layers[layerName]) return;
      this.items
        .filter((it) => it.layer === layerName)
        .forEach((it) => this.drawItem(ctx, it, c, it.id === this.selectedId));
    });

    if (this.drawStart) this.drawPreview(ctx, c);
    ctx.restore();
  }

  drawGrid(ctx, c) {
    const minor = PPM * 0.5;
    const major = PPM * 2.0;
    const startX = Math.floor((-this.panX / this.zoom - 240) / minor) * minor;
    const startY = Math.floor((-this.panY / this.zoom - 240) / minor) * minor;
    const endX = startX + this.viewW / this.zoom + 480;
    const endY = startY + this.viewH / this.zoom + 480;

    ctx.beginPath();
    ctx.strokeStyle = c.gridMinor;
    ctx.lineWidth = 1 / this.zoom;
    for (let x = startX; x <= endX; x += minor) { ctx.moveTo(x, startY); ctx.lineTo(x, endY); }
    for (let y = startY; y <= endY; y += minor) { ctx.moveTo(startX, y); ctx.lineTo(endX, y); }
    ctx.stroke();

    const majStartX = Math.floor(startX / major) * major;
    const majStartY = Math.floor(startY / major) * major;
    ctx.beginPath();
    ctx.strokeStyle = c.gridMajor;
    ctx.lineWidth = 1.2 / this.zoom;
    for (let x = majStartX; x <= endX; x += major) { ctx.moveTo(x, startY); ctx.lineTo(x, endY); }
    for (let y = majStartY; y <= endY; y += major) { ctx.moveTo(startX, y); ctx.lineTo(endX, y); }
    ctx.stroke();
  }

  drawObjectSymbol(ctx, it, c, selected) {
    const baseHex = it.color || OBJECT_PRESETS[it.kind]?.color || "#38bdf8";
    const stroke = selected ? c.selection : "#0f172a";
    ctx.lineWidth = selected ? 2.8 : 1.3;

    switch (it.kind) {
      case "lawn": {
        ctx.fillStyle = hexToRgba(baseHex, 0.28);
        ctx.fillRect(it.x, it.y, it.w, it.h);
        ctx.strokeStyle = selected ? c.selection : hexToRgba(baseHex, 0.72);
        ctx.setLineDash([8, 6]);
        ctx.strokeRect(it.x, it.y, it.w, it.h);
        ctx.setLineDash([]);
        break;
      }
      case "paving": {
        ctx.fillStyle = hexToRgba(baseHex, 0.56);
        ctx.fillRect(it.x, it.y, it.w, it.h);
        ctx.strokeStyle = selected ? c.selection : "#334155";
        ctx.strokeRect(it.x, it.y, it.w, it.h);
        ctx.strokeStyle = "rgba(255,255,255,0.16)";
        ctx.lineWidth = 0.8;
        for (let px = it.x + 20; px < it.x + it.w; px += 20) {
          ctx.beginPath(); ctx.moveTo(px, it.y); ctx.lineTo(px, it.y + it.h); ctx.stroke();
        }
        for (let py = it.y + 20; py < it.y + it.h; py += 20) {
          ctx.beginPath(); ctx.moveTo(it.x, py); ctx.lineTo(it.x + it.w, py); ctx.stroke();
        }
        break;
      }
      case "parkingBay": {
        ctx.fillStyle = hexToRgba(baseHex, 0.65);
        ctx.fillRect(it.x, it.y, it.w, it.h);
        ctx.strokeStyle = selected ? c.selection : "#facc15";
        ctx.lineWidth = selected ? 2.8 : 2;
        ctx.setLineDash([10, 6]);
        ctx.strokeRect(it.x + 3, it.y + 3, it.w - 6, it.h - 6);
        ctx.setLineDash([]);
        ctx.fillStyle = "rgba(250,204,21,0.75)";
        ctx.font = "800 26px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("P", it.x + it.w / 2, it.y + it.h / 2);
        return;
      }
      case "gardenBed": {
        ctx.fillStyle = hexToRgba(baseHex, 0.55);
        ctx.fillRect(it.x, it.y, it.w, it.h);
        ctx.strokeStyle = selected ? c.selection : "#78350f";
        ctx.lineWidth = 2.4;
        ctx.strokeRect(it.x, it.y, it.w, it.h);
        const dots = ["#f43f5e", "#facc15", "#c084fc", "#fb923c", "#f43f5e"];
        for (let i = 0; i < 6; i++) {
          ctx.fillStyle = dots[i % dots.length];
          ctx.beginPath();
          ctx.arc(it.x + ((i + 0.6) * it.w) / 6.2, it.y + it.h * (i % 2 === 0 ? 0.38 : 0.64), 6, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case "perimeterWall": {
        ctx.fillStyle = hexToRgba(baseHex, 0.94);
        ctx.fillRect(it.x, it.y, it.w, it.h);
        ctx.strokeStyle = selected ? c.selection : "#1e293b";
        ctx.strokeRect(it.x, it.y, it.w, it.h);
        return;
      }
      case "fence": {
        ctx.fillStyle = hexToRgba(baseHex, 0.85);
        ctx.fillRect(it.x, it.y, it.w, it.h);
        ctx.strokeStyle = selected ? c.selection : "#451a03";
        ctx.strokeRect(it.x, it.y, it.w, it.h);
        return;
      }
      case "gate": {
        // Side pillars + double steel gate tracks
        ctx.fillStyle = "#cbd5e1";
        ctx.fillRect(it.x - 10, it.y - 6, 16, it.h + 12);
        ctx.fillRect(it.x + it.w - 6, it.y - 6, 16, it.h + 12);
        ctx.fillStyle = hexToRgba(baseHex, 0.96);
        ctx.fillRect(it.x + 6, it.y + 3, it.w - 12, it.h - 6);
        ctx.strokeStyle = selected ? c.selection : "#fbbf24";
        ctx.lineWidth = 2;
        ctx.strokeRect(it.x + 6, it.y + 3, it.w - 12, it.h - 6);
        break;
      }
      case "pedGate": {
        ctx.fillStyle = "#cbd5e1";
        ctx.fillRect(it.x - 6, it.y - 4, 10, it.h + 8);
        ctx.fillRect(it.x + it.w - 4, it.y - 4, 10, it.h + 8);
        ctx.strokeStyle = selected ? c.selection : "#fbbf24";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(it.x + 4, it.y + it.h / 2);
        ctx.lineTo(it.x + it.w - 4, it.y + it.h / 2);
        ctx.stroke();
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.arc(it.x + 4, it.y + it.h / 2, Math.max(18, it.w - 10), -Math.PI / 2, 0);
        ctx.stroke();
        ctx.setLineDash([]);
        break;
      }
      case "guardHouse": {
        ctx.fillStyle = hexToRgba(baseHex, 0.9);
        ctx.fillRect(it.x, it.y, it.w, it.h);
        ctx.strokeStyle = selected ? c.selection : "#0f172a";
        ctx.lineWidth = 3;
        ctx.strokeRect(it.x, it.y, it.w, it.h);
        ctx.strokeStyle = "#0ea5e9";
        ctx.fillRect(it.x + 8, it.y + 8, it.w - 16, it.h - 16);
        ctx.strokeRect(it.x + 8, it.y + 8, it.w - 16, it.h - 16);
        break;
      }
      case "porch": {
        ctx.fillStyle = hexToRgba(baseHex, 0.72);
        ctx.fillRect(it.x, it.y, it.w, it.h);
        ctx.strokeStyle = selected ? c.selection : "#78350f";
        ctx.lineWidth = 2;
        ctx.strokeRect(it.x, it.y, it.w, it.h);
        // Corner porch pillar dots
        ctx.fillStyle = "#d97706";
        [[8, 8], [it.w - 8, 8], [8, it.h - 8], [it.w - 8, it.h - 8]].forEach(([dx, dy]) => {
          ctx.beginPath(); ctx.arc(it.x + dx, it.y + dy, 5, 0, Math.PI * 2); ctx.fill();
        });
        break;
      }
      case "steps": {
        ctx.fillStyle = hexToRgba(baseHex, 0.85);
        ctx.fillRect(it.x, it.y, it.w, it.h);
        ctx.strokeStyle = stroke;
        ctx.strokeRect(it.x, it.y, it.w, it.h);
        for (let i = 1; i < 4; i++) {
          const sy = it.y + (it.h * i) / 4;
          ctx.beginPath(); ctx.moveTo(it.x, sy); ctx.lineTo(it.x + it.w, sy); ctx.stroke();
        }
        break;
      }
      case "carport": {
        ctx.fillStyle = hexToRgba(baseHex, 0.42);
        ctx.fillRect(it.x, it.y, it.w, it.h);
        ctx.strokeStyle = selected ? c.selection : "#f59e0b";
        ctx.setLineDash([7, 5]);
        ctx.strokeRect(it.x, it.y, it.w, it.h);
        ctx.setLineDash([]);
        ctx.fillStyle = "#f59e0b";
        [[6, 6], [it.w - 6, 6], [6, it.h - 6], [it.w - 6, it.h - 6]].forEach(([dx, dy]) => {
          ctx.fillRect(it.x + dx - 4, it.y + dy - 4, 8, 8);
        });
        break;
      }
      case "garage": {
        ctx.fillStyle = hexToRgba(baseHex, 0.85);
        ctx.fillRect(it.x, it.y, it.w, it.h);
        ctx.strokeStyle = selected ? c.selection : "#0f172a";
        ctx.lineWidth = 4;
        ctx.strokeRect(it.x, it.y, it.w, it.h);
        // Overhead ribbed door indicator on bottom/left
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(it.x + 12, it.y + it.h); ctx.lineTo(it.x + it.w - 12, it.y + it.h); ctx.stroke();
        break;
      }
      case "gazebo": {
        ctx.fillStyle = hexToRgba(baseHex, 0.45);
        ctx.fillRect(it.x, it.y, it.w, it.h);
        ctx.strokeStyle = selected ? c.selection : "#78350f";
        ctx.lineWidth = 2;
        ctx.strokeRect(it.x, it.y, it.w, it.h);
        // Diagonal hip roof rafters
        ctx.beginPath();
        ctx.moveTo(it.x, it.y); ctx.lineTo(it.x + it.w, it.y + it.h);
        ctx.moveTo(it.x + it.w, it.y); ctx.lineTo(it.x, it.y + it.h);
        ctx.stroke();
        break;
      }
      case "palmTree": {
        const cx = it.x + it.w / 2;
        const cy = it.y + it.h / 2;
        const r = Math.min(it.w, it.h) / 2;
        ctx.strokeStyle = selected ? c.selection : baseHex;
        ctx.lineWidth = 8;
        ctx.lineCap = "round";
        for (let i = 0; i < 7; i++) {
          const ang = (i * Math.PI * 2) / 7;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(ang) * r * 0.92, cy + Math.sin(ang) * r * 0.92);
          ctx.stroke();
        }
        ctx.fillStyle = "#78350f";
        ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.fill();
        return;
      }
      case "tree": {
        const cx = it.x + it.w / 2;
        const cy = it.y + it.h / 2;
        const r = Math.min(it.w, it.h) / 2;
        ctx.fillStyle = hexToRgba(baseHex, 0.72);
        ctx.beginPath(); ctx.arc(cx, cy, r * 0.94, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = selected ? c.selection : "#14532d";
        ctx.stroke();
        ctx.fillStyle = hexToRgba(baseHex, 0.95);
        ctx.beginPath();
        ctx.arc(cx - r * 0.2, cy - r * 0.16, r * 0.56, 0, Math.PI * 2);
        ctx.arc(cx + r * 0.22, cy + r * 0.12, r * 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#78350f";
        ctx.beginPath(); ctx.arc(cx, cy, Math.max(4, r * 0.16), 0, Math.PI * 2); ctx.fill();
        return;
      }
      case "pool": {
        ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(it.x - 6, it.y - 6, it.w + 12, it.h + 12);
        ctx.fillStyle = hexToRgba(baseHex, 0.88);
        ctx.fillRect(it.x, it.y, it.w, it.h);
        ctx.strokeStyle = selected ? c.selection : "#0891b2";
        ctx.strokeRect(it.x, it.y, it.w, it.h);
        ctx.strokeStyle = "rgba(255,255,255,0.48)";
        ctx.lineWidth = 1.2;
        for (let i = 1; i <= 3; i++) {
          const wy = it.y + (it.h * i) / 4;
          ctx.beginPath();
          ctx.moveTo(it.x + 12, wy);
          ctx.quadraticCurveTo(it.x + it.w * 0.35, wy - 6, it.x + it.w * 0.55, wy);
          ctx.quadraticCurveTo(it.x + it.w * 0.78, wy + 6, it.x + it.w - 12, wy);
          ctx.stroke();
        }
        break;
      }
      case "jacuzzi": {
        ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(it.x - 4, it.y - 4, it.w + 8, it.h + 8);
        ctx.fillStyle = hexToRgba(baseHex, 0.9);
        ctx.beginPath();
        ctx.arc(it.x + it.w / 2, it.y + it.h / 2, Math.min(it.w, it.h) * 0.44, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = selected ? c.selection : "#e0f2fe";
        ctx.stroke();
        break;
      }
      case "car":
      case "sedan":
      case "pickup": {
        ctx.fillStyle = hexToRgba(baseHex, 0.94);
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(it.x, it.y, it.w, it.h, 11);
        else ctx.rect(it.x, it.y, it.w, it.h);
        ctx.fill();
        ctx.strokeStyle = stroke;
        ctx.stroke();
        if (it.kind === "pickup") {
          ctx.fillStyle = "rgba(15,23,42,0.72)";
          ctx.fillRect(it.x + 6, it.y + 8, it.w * 0.36, it.h - 16);
          ctx.fillStyle = "rgba(186,230,253,0.68)";
          ctx.fillRect(it.x + it.w * 0.62, it.y + 10, it.w * 0.14, it.h - 20);
        } else {
          ctx.fillStyle = "rgba(15,23,42,0.55)";
          ctx.fillRect(it.x + it.w * 0.22, it.y + it.h * 0.14, it.w * 0.52, it.h * 0.72);
          ctx.fillStyle = "rgba(186,230,253,0.72)";
          ctx.fillRect(it.x + it.w * 0.64, it.y + it.h * 0.18, it.w * 0.11, it.h * 0.64);
        }
        ctx.fillStyle = "#fef08a";
        ctx.fillRect(it.x + it.w - 5, it.y + 7, 5, 9);
        ctx.fillRect(it.x + it.w - 5, it.y + it.h - 16, 5, 9);
        break;
      }
      case "lSofa": {
        ctx.fillStyle = hexToRgba(baseHex, 0.9);
        ctx.strokeStyle = stroke;
        ctx.beginPath();
        ctx.moveTo(it.x, it.y);
        ctx.lineTo(it.x + it.w, it.y);
        ctx.lineTo(it.x + it.w, it.y + it.h * 0.44);
        ctx.lineTo(it.x + it.w * 0.36, it.y + it.h * 0.44);
        ctx.lineTo(it.x + it.w * 0.36, it.y + it.h);
        ctx.lineTo(it.x, it.y + it.h);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "roundTable": {
        ctx.fillStyle = hexToRgba(baseHex, 0.88);
        ctx.beginPath();
        ctx.arc(it.x + it.w / 2, it.y + it.h / 2, Math.min(it.w, it.h) / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = stroke;
        ctx.stroke();
        break;
      }
      case "waterTank": {
        const cx = it.x + it.w / 2;
        const cy = it.y + it.h / 2;
        const r = Math.min(it.w, it.h) / 2;
        ctx.fillStyle = hexToRgba(baseHex, 0.9);
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = selected ? c.selection : "#ccfbf1"; ctx.stroke();
        ctx.beginPath(); ctx.arc(cx, cy, r * 0.65, 0, Math.PI * 2); ctx.stroke();
        break;
      }
      case "solar": {
        ctx.fillStyle = hexToRgba(baseHex, 0.92);
        ctx.fillRect(it.x, it.y, it.w, it.h);
        ctx.strokeStyle = selected ? c.selection : "#93c5fd";
        ctx.strokeRect(it.x, it.y, it.w, it.h);
        ctx.strokeStyle = "rgba(186,230,253,0.55)";
        ctx.lineWidth = 1;
        for (let i = 1; i < 4; i++) {
          const px = it.x + (it.w * i) / 4;
          ctx.beginPath(); ctx.moveTo(px, it.y); ctx.lineTo(px, it.y + it.h); ctx.stroke();
        }
        ctx.beginPath(); ctx.moveTo(it.x, it.y + it.h / 2); ctx.lineTo(it.x + it.w, it.y + it.h / 2); ctx.stroke();
        break;
      }
      case "stove": {
        ctx.fillStyle = hexToRgba(baseHex, 0.92);
        ctx.fillRect(it.x, it.y, it.w, it.h);
        ctx.strokeStyle = stroke;
        ctx.strokeRect(it.x, it.y, it.w, it.h);
        [[0.28, 0.3], [0.72, 0.3], [0.28, 0.72], [0.72, 0.72]].forEach(([fx, fy]) => {
          ctx.strokeStyle = "#f59e0b";
          ctx.beginPath(); ctx.arc(it.x + it.w * fx, it.y + it.h * fy, Math.min(it.w, it.h) * 0.14, 0, Math.PI * 2); ctx.stroke();
        });
        break;
      }
      case "toilet": {
        ctx.fillStyle = hexToRgba(baseHex, 0.95);
        ctx.strokeStyle = stroke;
        ctx.fillRect(it.x, it.y, it.w, it.h * 0.32);
        ctx.strokeRect(it.x, it.y, it.w, it.h * 0.32);
        ctx.beginPath();
        ctx.ellipse(it.x + it.w / 2, it.y + it.h * 0.66, it.w * 0.42, it.h * 0.32, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        break;
      }
      case "shower": {
        ctx.fillStyle = hexToRgba(baseHex, 0.6);
        ctx.fillRect(it.x, it.y, it.w, it.h);
        ctx.strokeStyle = stroke;
        ctx.strokeRect(it.x, it.y, it.w, it.h);
        ctx.beginPath();
        ctx.moveTo(it.x, it.y); ctx.lineTo(it.x + it.w, it.y + it.h);
        ctx.moveTo(it.x + it.w, it.y); ctx.lineTo(it.x, it.y + it.h);
        ctx.stroke();
        break;
      }
      case "washer": {
        ctx.fillStyle = hexToRgba(baseHex, 0.95);
        ctx.fillRect(it.x, it.y, it.w, it.h);
        ctx.strokeStyle = stroke;
        ctx.strokeRect(it.x, it.y, it.w, it.h);
        ctx.beginPath();
        ctx.arc(it.x + it.w / 2, it.y + it.h / 2, Math.min(it.w, it.h) * 0.3, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case "bed":
      case "kingBed":
      case "singleBed": {
        ctx.fillStyle = hexToRgba(baseHex, 0.92);
        ctx.fillRect(it.x, it.y, it.w, it.h);
        ctx.strokeStyle = stroke;
        ctx.strokeRect(it.x, it.y, it.w, it.h);
        ctx.fillStyle = "#ffffff";
        if (it.kind === "singleBed") {
          ctx.fillRect(it.x + 6, it.y + 6, it.w - 12, it.h * 0.22);
          ctx.strokeRect(it.x + 6, it.y + 6, it.w - 12, it.h * 0.22);
        } else {
          ctx.fillRect(it.x + 6, it.y + 6, it.w * 0.4, it.h * 0.22);
          ctx.fillRect(it.x + it.w * 0.54, it.y + 6, it.w * 0.4, it.h * 0.22);
          ctx.strokeRect(it.x + 6, it.y + 6, it.w * 0.4, it.h * 0.22);
          ctx.strokeRect(it.x + it.w * 0.54, it.y + 6, it.w * 0.4, it.h * 0.22);
        }
        ctx.fillStyle = hexToRgba("#335c7d", 0.55);
        ctx.fillRect(it.x + 2, it.y + it.h * 0.4, it.w - 4, it.h * 0.58);
        break;
      }
      case "patio": {
        ctx.fillStyle = hexToRgba(baseHex, 0.58);
        ctx.fillRect(it.x, it.y, it.w, it.h);
        ctx.strokeStyle = stroke;
        ctx.strokeRect(it.x, it.y, it.w, it.h);
        ctx.strokeStyle = "rgba(0,0,0,0.22)";
        for (let py = it.y + 12; py < it.y + it.h; py += 12) {
          ctx.beginPath(); ctx.moveTo(it.x, py); ctx.lineTo(it.x + it.w, py); ctx.stroke();
        }
        break;
      }
      case "rug": {
        ctx.fillStyle = hexToRgba(baseHex, 0.42);
        ctx.fillRect(it.x, it.y, it.w, it.h);
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = selected ? c.selection : hexToRgba(baseHex, 0.9);
        ctx.strokeRect(it.x + 3, it.y + 3, it.w - 6, it.h - 6);
        ctx.setLineDash([]);
        break;
      }
      default: {
        ctx.fillStyle = hexToRgba(baseHex, 0.84);
        ctx.fillRect(it.x, it.y, it.w, it.h);
        ctx.strokeStyle = selected ? c.selection : c.furnitureStroke;
        ctx.strokeRect(it.x, it.y, it.w, it.h);
        break;
      }
    }

    if (this.layers.labels && !["rug", "lawn", "paving"].includes(it.kind)) {
      ctx.fillStyle = this.lightSheet ? "#0f172a" : "#ffffff";
      ctx.font = "700 10px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(it.label || it.kind, it.x + it.w / 2, it.y + it.h / 2);
    }
  }

  drawItem(ctx, it, c, selected) {
    ctx.save();
    if (it.type === "room") {
      ctx.fillStyle = it.color ? hexToRgba(it.color, 0.22) : it.fill || "rgba(56,189,248,0.14)";
      ctx.fillRect(it.x, it.y, it.w, it.h);
      ctx.strokeStyle = selected ? c.selection : it.color || "rgba(56,189,248,0.45)";
      ctx.lineWidth = selected ? 2.8 : 1.2;
      ctx.strokeRect(it.x, it.y, it.w, it.h);
      if (this.layers.labels) {
        const area = Math.abs((it.w / PPM) * (it.h / PPM)).toFixed(1);
        ctx.fillStyle = c.roomText;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "700 13px sans-serif";
        ctx.fillText(it.label || "Room", it.x + it.w / 2, it.y + it.h / 2 - 8);
        ctx.fillStyle = c.dim;
        ctx.font = "600 11px monospace";
        ctx.fillText(`${area} m²`, it.x + it.w / 2, it.y + it.h / 2 + 10);
      }
    } else if (it.type === "wall") {
      const th = Math.max(4, (it.thickness || 0.2) * PPM);
      ctx.beginPath();
      ctx.moveTo(it.x1, it.y1);
      ctx.lineTo(it.x2, it.y2);
      ctx.strokeStyle = selected ? c.selection : it.color || c.wall;
      ctx.lineWidth = th;
      ctx.lineCap = "square";
      ctx.stroke();
      if (selected) {
        ctx.fillStyle = c.selection;
        ctx.beginPath();
        ctx.arc(it.x1, it.y1, 5, 0, Math.PI * 2);
        ctx.arc(it.x2, it.y2, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (it.type === "column") {
      const sz = (it.size || 0.35) * PPM;
      ctx.fillStyle = selected ? c.selection : it.color || c.column;
      ctx.fillRect(it.x - sz / 2, it.y - sz / 2, sz, sz);
      ctx.strokeStyle = c.wallStroke;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(it.x - sz / 2, it.y - sz / 2, sz, sz);
      ctx.beginPath();
      ctx.moveTo(it.x - sz / 2, it.y - sz / 2); ctx.lineTo(it.x + sz / 2, it.y + sz / 2);
      ctx.moveTo(it.x + sz / 2, it.y - sz / 2); ctx.lineTo(it.x - sz / 2, it.y + sz / 2);
      ctx.stroke();
    } else if (it.type === "door") {
      const w = (it.width || 0.9) * PPM;
      ctx.translate(it.x, it.y);
      ctx.rotate(((it.rotation || 0) * Math.PI) / 180);
      ctx.fillStyle = c.bg;
      ctx.fillRect(-w / 2, -6, w, 12);
      ctx.strokeStyle = selected ? c.selection : it.color || c.opening;
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(-w / 2, w); ctx.stroke();
      ctx.beginPath(); ctx.setLineDash([4, 3]); ctx.lineWidth = 1.3; ctx.arc(-w / 2, 0, w, 0, Math.PI / 2); ctx.stroke();
      ctx.setLineDash([]);
    } else if (it.type === "window") {
      const w = (it.width || 1.5) * PPM;
      ctx.translate(it.x, it.y);
      ctx.rotate(((it.rotation || 0) * Math.PI) / 180);
      ctx.fillStyle = c.bg;
      ctx.fillRect(-w / 2, -6, w, 12);
      ctx.strokeStyle = selected ? c.selection : it.color || c.opening;
      ctx.lineWidth = 1.7;
      ctx.strokeRect(-w / 2, -5, w, 10);
      ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.stroke();
    } else if (it.type === "stairs") {
      ctx.fillStyle = hexToRgba(it.color || "#64748b", 0.35);
      ctx.fillRect(it.x, it.y, it.w, it.h);
      ctx.strokeStyle = selected ? c.selection : it.color || c.wallStroke;
      ctx.lineWidth = selected ? 2.4 : 1.4;
      ctx.strokeRect(it.x, it.y, it.w, it.h);
      const steps = Math.max(5, Math.floor(it.h / 12));
      for (let i = 1; i < steps; i++) {
        const sy = it.y + (it.h * i) / steps;
        ctx.beginPath(); ctx.moveTo(it.x, sy); ctx.lineTo(it.x + it.w, sy); ctx.stroke();
      }
    } else if (it.type === "furniture") {
      this.drawObjectSymbol(ctx, it, c, selected);
    } else if (it.type === "dimension") {
      const len = (Math.hypot(it.x2 - it.x1, it.y2 - it.y1) / PPM).toFixed(2);
      const angle = Math.atan2(it.y2 - it.y1, it.x2 - it.x1);
      ctx.strokeStyle = selected ? "#fff" : it.color || c.dim;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(it.x1, it.y1); ctx.lineTo(it.x2, it.y2); ctx.stroke();
      const mx = (it.x1 + it.x2) / 2;
      const my = (it.y1 + it.y2) / 2;
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(Math.abs(angle) > Math.PI / 2 ? angle + Math.PI : angle);
      ctx.fillStyle = c.bg;
      ctx.fillRect(-26, -16, 52, 16);
      ctx.fillStyle = it.color || c.dim;
      ctx.font = "700 11px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${len} m`, 0, -8);
      ctx.restore();
    }
    ctx.restore();
  }

  drawPreview(ctx, c) {
    const s = this.drawStart;
    const p = this.pointerWorld;
    ctx.save();
    ctx.strokeStyle = this.activeColor || c.selection;
    ctx.fillStyle = hexToRgba(this.activeColor || "#f59e0b", 0.22);
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    if (this.tool === "wall" || this.tool === "dimension") {
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(p.x, p.y); ctx.stroke();
      const dist = (Math.hypot(p.x - s.x, p.y - s.y) / PPM).toFixed(2);
      ctx.setLineDash([]);
      ctx.fillStyle = c.selection;
      ctx.font = "700 12px monospace";
      ctx.fillText(`${dist} m`, (s.x + p.x) / 2 + 8, (s.y + p.y) / 2 - 8);
    } else if (this.tool === "room" || this.tool === "stairs") {
      const rx = Math.min(s.x, p.x), ry = Math.min(s.y, p.y);
      const rw = Math.abs(p.x - s.x), rh = Math.abs(p.y - s.y);
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeRect(rx, ry, rw, rh);
      ctx.setLineDash([]);
      ctx.fillStyle = c.selection;
      ctx.font = "700 12px monospace";
      ctx.textAlign = "center";
      ctx.fillText(`${(rw / PPM).toFixed(1)}×${(rh / PPM).toFixed(1)} m`, rx + rw / 2, ry + rh / 2);
    }
    ctx.restore();
  }

  bindControls() {
    document.querySelectorAll("[data-cad-tool]").forEach((btn) => {
      btn.addEventListener("click", () => this.setTool(btn.dataset.cadTool));
    });
    document.getElementById("cad-furniture-kind")?.addEventListener("change", (e) => {
      this.furnitureKind = e.target.value;
      const preset = OBJECT_PRESETS[this.furnitureKind];
      if (preset?.color) {
        this.activeColor = preset.color;
        const cp = document.getElementById("cad-active-color");
        if (cp) cp.value = preset.color;
        this.renderSwatches();
      }
      this.setTool("furniture");
    });
    document.getElementById("cad-active-color")?.addEventListener("input", (e) => this.applyColor(e.target.value));
    document.getElementById("cad-snap-toggle")?.addEventListener("change", (e) => { this.snapEnabled = e.target.checked; });
    document.getElementById("cad-snap-size")?.addEventListener("change", (e) => { this.snapMeters = Number(e.target.value) || 0.5; });
    document.getElementById("cad-sheet-toggle")?.addEventListener("click", () => {
      this.lightSheet = !this.lightSheet;
      this.stage?.classList.toggle("is-light-sheet", this.lightSheet);
      this.render();
    });
    document.getElementById("cad-undo")?.addEventListener("click", () => this.undo());
    document.getElementById("cad-redo")?.addEventListener("click", () => this.redo());
    document.getElementById("cad-rotate")?.addEventListener("click", () => this.rotateSelected());
    document.getElementById("cad-duplicate")?.addEventListener("click", () => this.duplicateSelected());
    document.getElementById("cad-delete")?.addEventListener("click", () => this.deleteSelected());
    document.getElementById("cad-clear")?.addEventListener("click", () => {
      if (!confirm("Clear the entire canvas? You can still press Undo.")) return;
      this.items = [];
      this.selectedId = null;
      this.pushHistory();
      this.renderInspector();
      this.render();
    });
    document.getElementById("cad-template")?.addEventListener("change", (e) => {
      const val = e.target.value;
      if (val === "compound") this.items = createCompoundTemplate();
      else if (val === "villa") this.items = createVillaTemplate();
      else if (val === "office") this.items = createOfficeTemplate();
      else if (val === "studio") this.items = createStudioAptTemplate();
      else if (val === "blank") this.items = [];
      else return;
      this.selectedId = null;
      this.pushHistory();
      this.fitToView();
      this.renderInspector();
      showToast("Template Loaded", `Loaded ${val} blueprint with yard & objects.`, "success");
      e.target.value = "";
    });
    document.getElementById("cad-zoom-in")?.addEventListener("click", () => this.adjustZoom(1.2));
    document.getElementById("cad-zoom-out")?.addEventListener("click", () => this.adjustZoom(0.83));
    document.getElementById("cad-zoom-fit")?.addEventListener("click", () => this.fitToView());
    document.getElementById("cad-export-png")?.addEventListener("click", () => this.exportPng());
    document.getElementById("cad-export-json")?.addEventListener("click", () => {
      downloadFile(
        `apexstruct-floorplan-${Date.now()}.json`,
        JSON.stringify({ scalePPM: PPM, items: this.items }, null, 2),
        "application/json"
      );
      showToast("Blueprint Saved", "Exported editable JSON CAD file.", "success");
    });
    document.getElementById("cad-import-json")?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(String(reader.result));
          if (Array.isArray(data.items)) {
            this.items = data.items;
            this.selectedId = null;
            this.pushHistory();
            this.fitToView();
            this.renderInspector();
            showToast("Blueprint Imported", `Loaded ${this.items.length} elements.`, "success");
          }
        } catch {
          showToast("Import Failed", "Invalid ApexStruct JSON floor-plan file.", "danger");
        }
      };
      reader.readAsText(file);
    });
    document.getElementById("cad-send-boq")?.addEventListener("click", () => {
      const { totalArea } = this.computeMetrics();
      window.location.href = `calculator.html?area=${Math.max(40, Math.round(totalArea))}`;
    });
    window.addEventListener("apex:currency", () => this.updateStats());
    window.addEventListener("resize", () => this.resize());
    window.addEventListener("keydown", (e) => this.handleKeyDown(e));
    window.addEventListener("keyup", (e) => { if (e.code === "Space") this.spaceDown = false; });
  }

  setTool(toolName) {
    this.tool = toolName;
    this.drawStart = null;
    document.querySelectorAll("[data-cad-tool]").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.cadTool === toolName);
    });
    const modeLbl = document.getElementById("cad-hud-tool");
    if (modeLbl) modeLbl.textContent = `TOOL: ${toolName.toUpperCase()}`;
    if (this.stage) {
      this.stage.style.cursor = toolName === "pan" ? "grab" : toolName === "select" ? "default" : "crosshair";
    }
    this.render();
  }

  adjustZoom(factor) {
    const cx = this.viewW / 2, cy = this.viewH / 2;
    const next = Math.max(0.28, Math.min(3.2, this.zoom * factor));
    const ratio = next / this.zoom;
    this.panX = cx - (cx - this.panX) * ratio;
    this.panY = cy - (cy - this.panY) * ratio;
    this.zoom = next;
    this.updateZoomLabel();
    this.render();
  }

  duplicateSelected() {
    const item = this.items.find((i) => i.id === this.selectedId);
    if (!item) return;
    const copy = JSON.parse(JSON.stringify(item));
    copy.id = `${item.type}-${Date.now()}`;
    const offset = PPM * 0.75;
    if (copy.type === "wall" || copy.type === "dimension") {
      copy.x1 += offset; copy.y1 += offset; copy.x2 += offset; copy.y2 += offset;
    } else {
      copy.x += offset; copy.y += offset;
    }
    this.items.push(copy);
    this.selectedId = copy.id;
    this.pushHistory();
    this.renderInspector();
    this.render();
    showToast("Duplicated", `Copied ${copy.label || copy.type}.`, "info", 1600);
  }

  rotateSelected() {
    const item = this.items.find((i) => i.id === this.selectedId);
    if (!item) {
      this.placementRotation = (this.placementRotation + 90) % 360;
      showToast("Placement Rotated", `Next opening rotation set to ${this.placementRotation}°.`, "info", 1800);
      return;
    }
    if (item.type === "door" || item.type === "window") {
      item.rotation = ((item.rotation || 0) + 90) % 360;
      this.pushHistory();
      this.renderInspector();
      this.render();
    } else if (item.w && item.h) {
      const tmp = item.w;
      item.w = item.h;
      item.h = tmp;
      this.pushHistory();
      this.renderInspector();
      this.render();
    }
  }

  deleteSelected() {
    if (!this.selectedId) return;
    this.items = this.items.filter((i) => i.id !== this.selectedId);
    this.selectedId = null;
    this.pushHistory();
    this.renderInspector();
    this.render();
  }

  handleKeyDown(e) {
    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
    if (e.code === "Space") this.spaceDown = true;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      e.shiftKey ? this.redo() : this.undo();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d") {
      e.preventDefault();
      this.duplicateSelected();
    } else if (e.key === "Delete" || e.key === "Backspace") {
      this.deleteSelected();
    } else if (e.key.toLowerCase() === "r") {
      this.rotateSelected();
    } else if (e.key === "Escape") {
      this.drawStart = null;
      this.selectedId = null;
      this.setTool("select");
      this.renderInspector();
    }
  }

  bindCanvasEvents() {
    this.canvas.addEventListener("mousedown", (e) => {
      const pt = this.pointerFromEvent(e);
      if (e.button === 1 || this.tool === "pan" || this.spaceDown) {
        this.isPanning = true;
        this.panStart = { x: e.clientX - this.panX, y: e.clientY - this.panY };
        return;
      }
      if (this.tool === "select") {
        const hit = this.hitTest(pt.rawX, pt.rawY);
        this.selectedId = hit ? hit.id : null;
        if (hit?.color) {
          this.activeColor = hit.color;
          const cp = document.getElementById("cad-active-color");
          if (cp) cp.value = hit.color;
          this.renderSwatches();
        }
        this.renderInspector();
        if (hit) {
          this.isDraggingItem = true;
          this.dragOffset = {
            x: pt.wx - (hit.x ?? hit.x1 ?? 0),
            y: pt.wy - (hit.y ?? hit.y1 ?? 0),
            origItem: JSON.stringify(hit)
          };
        }
        this.render();
        return;
      }
      if (this.tool === "door") {
        this.items.push({ id: `d-${Date.now()}`, type: "door", layer: "openings", x: pt.wx, y: pt.wy, width: 0.9, rotation: this.placementRotation, color: this.activeColor });
        this.pushHistory(); this.render(); return;
      }
      if (this.tool === "window") {
        this.items.push({ id: `win-${Date.now()}`, type: "window", layer: "openings", x: pt.wx, y: pt.wy, width: 1.5, rotation: this.placementRotation, color: this.activeColor });
        this.pushHistory(); this.render(); return;
      }
      if (this.tool === "column") {
        this.items.push({ id: `col-${Date.now()}`, type: "column", layer: "structure", x: pt.wx, y: pt.wy, size: 0.35, color: this.activeColor });
        this.pushHistory(); this.render(); return;
      }
      if (this.tool === "furniture") {
        const p = OBJECT_PRESETS[this.furnitureKind] || OBJECT_PRESETS.sofa;
        const created = {
          id: `f-${Date.now()}`,
          type: "furniture",
          layer: "furniture",
          kind: this.furnitureKind,
          label: p.label.split(" ")[0],
          x: pt.wx,
          y: pt.wy,
          w: p.w * PPM,
          h: p.h * PPM,
          rotation: 0,
          color: this.activeColor || p.color
        };
        this.items.push(created);
        this.selectedId = created.id;
        this.pushHistory();
        this.renderInspector();
        this.render();
        return;
      }
      if (["wall", "room", "stairs", "dimension"].includes(this.tool)) {
        this.drawStart = { x: pt.wx, y: pt.wy };
        this.pointerWorld = { x: pt.wx, y: pt.wy };
      }
    });

    window.addEventListener("mousemove", (e) => {
      if (this.isPanning) {
        this.panX = e.clientX - this.panStart.x;
        this.panY = e.clientY - this.panStart.y;
        this.render();
        return;
      }
      const pt = this.pointerFromEvent(e);
      this.pointerWorld = { x: pt.wx, y: pt.wy };
      const coordEl = document.getElementById("cad-hud-coords");
      if (coordEl) coordEl.textContent = `X: ${(pt.wx / PPM).toFixed(2)}m  Y: ${(pt.wy / PPM).toFixed(2)}m`;

      if (this.isDraggingItem && this.selectedId) {
        const it = this.items.find((i) => i.id === this.selectedId);
        if (it) {
          const orig = JSON.parse(this.dragOffset.origItem);
          const dx = pt.wx - this.dragOffset.x - (orig.x ?? orig.x1 ?? 0);
          const dy = pt.wy - this.dragOffset.y - (orig.y ?? orig.y1 ?? 0);
          if (it.type === "wall" || it.type === "dimension") {
            it.x1 = orig.x1 + dx; it.y1 = orig.y1 + dy; it.x2 = orig.x2 + dx; it.y2 = orig.y2 + dy;
          } else {
            it.x = orig.x + dx; it.y = orig.y + dy;
          }
          this.render();
        }
        return;
      }
      if (this.drawStart) this.render();
    });

    window.addEventListener("mouseup", () => {
      if (this.isPanning) { this.isPanning = false; return; }
      if (this.isDraggingItem) { this.isDraggingItem = false; this.pushHistory(); return; }
      if (!this.drawStart) return;
      const s = this.drawStart, p = this.pointerWorld;
      const dist = Math.hypot(p.x - s.x, p.y - s.y);
      this.drawStart = null;
      if (dist < 10) { this.render(); return; }

      if (this.tool === "wall") {
        this.items.push({ id: `w-${Date.now()}`, type: "wall", layer: "walls", x1: s.x, y1: s.y, x2: p.x, y2: p.y, thickness: 0.2, color: this.activeColor });
      } else if (this.tool === "dimension") {
        this.items.push({ id: `dim-${Date.now()}`, type: "dimension", layer: "dimensions", x1: s.x, y1: s.y, x2: p.x, y2: p.y, color: "#fbbf24" });
      } else if (this.tool === "room") {
        this.items.push({
          id: `rm-${Date.now()}`,
          type: "room",
          layer: "rooms",
          x: Math.min(s.x, p.x),
          y: Math.min(s.y, p.y),
          w: Math.abs(p.x - s.x),
          h: Math.abs(p.y - s.y),
          label: `Room ${this.items.filter((i) => i.type === "room").length + 1}`,
          color: this.activeColor,
          fill: hexToRgba(this.activeColor, 0.2)
        });
      } else if (this.tool === "stairs") {
        this.items.push({
          id: `st-${Date.now()}`,
          type: "stairs",
          layer: "structure",
          x: Math.min(s.x, p.x),
          y: Math.min(s.y, p.y),
          w: Math.max(PPM, Math.abs(p.x - s.x)),
          h: Math.max(PPM * 1.5, Math.abs(p.y - s.y)),
          color: this.activeColor
        });
      }
      this.pushHistory();
      this.render();
    });

    this.canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.1 : 0.91;
      const rect = this.canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left, my = e.clientY - rect.top;
      const next = Math.max(0.28, Math.min(3.2, this.zoom * factor));
      const ratio = next / this.zoom;
      this.panX = mx - (mx - this.panX) * ratio;
      this.panY = my - (my - this.panY) * ratio;
      this.zoom = next;
      this.updateZoomLabel();
      this.render();
    }, { passive: false });
  }

  renderLayersPanel() {
    const el = document.getElementById("cad-layers-list");
    if (!el) return;
    const labels = {
      grid: "Architectural Grid",
      rooms: "Room Zones & Area",
      walls: "Walls & Partitions",
      openings: "Doors & Windows",
      structure: "Columns & Stairs",
      furniture: "Yard, Garage & Objects",
      dimensions: "Dimension Lines",
      labels: "Text Labels"
    };
    el.innerHTML = Object.entries(labels)
      .map(
        ([key, name]) => `
        <label class="cad-layer-row">
          <span>${name}</span>
          <input type="checkbox" data-layer-toggle="${key}" ${this.layers[key] ? "checked" : ""} />
        </label>`
      )
      .join("");
    el.querySelectorAll("[data-layer-toggle]").forEach((cb) => {
      cb.addEventListener("change", (e) => {
        this.layers[e.target.dataset.layerToggle] = e.target.checked;
        this.render();
      });
    });
  }

  renderInspector() {
    const el = document.getElementById("cad-properties-panel");
    if (!el) return;
    const it = this.items.find((i) => i.id === this.selectedId);
    if (!it) {
      el.innerHTML = `<p class="text-xs text-muted">Click any lawn, wall, gate, garage, car, pool, porch, room, or household object with <strong>Select</strong> to resize, recolor, rotate, or duplicate.</p>`;
      return;
    }

    const currentColor = it.color || "#38bdf8";
    let fields = `
      <div class="flex items-center justify-between mb-3">
        <span class="badge badge-brand">${escapeHtml(it.kind ? it.kind.toUpperCase() : it.type.toUpperCase())}</span>
        <input type="color" id="prop-color" value="${escapeHtml(currentColor)}" title="Element color" style="width:34px;height:28px;border:1px solid var(--border-default);border-radius:4px;cursor:pointer;" />
      </div>`;

    if (it.label !== undefined) {
      fields += `
        <div class="form-group mb-3">
          <label class="form-label text-xs">Label</label>
          <input class="form-control" id="prop-label" value="${escapeHtml(it.label)}" />
        </div>`;
    }
    if (it.type === "wall") {
      const len = (Math.hypot(it.x2 - it.x1, it.y2 - it.y1) / PPM).toFixed(2);
      fields += `
        <p class="text-xs mono mb-2">Length: <strong>${len} m</strong></p>
        <div class="form-group mb-3">
          <label class="form-label text-xs">Wall Thickness (m)</label>
          <input type="number" step="0.05" min="0.1" max="0.6" class="form-control" id="prop-thick" value="${it.thickness || 0.2}" />
        </div>`;
    }
    if (it.type === "room" || it.type === "furniture" || it.type === "stairs") {
      fields += `
        <div class="grid grid-2 gap-2 mb-3">
          <div class="form-group">
            <label class="form-label text-xs">Width (m)</label>
            <input type="number" step="0.2" min="0.2" class="form-control" id="prop-w" value="${(it.w / PPM).toFixed(2)}" />
          </div>
          <div class="form-group">
            <label class="form-label text-xs">Depth (m)</label>
            <input type="number" step="0.2" min="0.2" class="form-control" id="prop-h" value="${(it.h / PPM).toFixed(2)}" />
          </div>
        </div>`;
    }
    if (it.type === "door" || it.type === "window") {
      fields += `
        <div class="form-group mb-3">
          <label class="form-label text-xs">Opening Width (m)</label>
          <input type="number" step="0.1" min="0.6" max="4.0" class="form-control" id="prop-ow" value="${it.width || 0.9}" />
        </div>`;
    }

    fields += `
      <div class="grid grid-2 gap-2 mt-2">
        <button type="button" class="btn btn-outline btn-xs" id="prop-rot-btn">Rotate 90°</button>
        <button type="button" class="btn btn-outline btn-xs" id="prop-dup-btn">Duplicate</button>
      </div>
      <button type="button" class="btn btn-danger btn-sm btn-block mt-2" id="prop-del-btn">Delete Element</button>`;
    el.innerHTML = fields;

    document.getElementById("prop-color")?.addEventListener("input", (e) => {
      it.color = e.target.value;
      if (it.type === "room") it.fill = hexToRgba(e.target.value, 0.2);
      this.activeColor = e.target.value;
      const cp = document.getElementById("cad-active-color");
      if (cp) cp.value = e.target.value;
      this.renderSwatches();
      this.autosave();
      this.render();
    });
    document.getElementById("prop-label")?.addEventListener("input", (e) => { it.label = e.target.value; this.autosave(); this.render(); });
    document.getElementById("prop-thick")?.addEventListener("change", (e) => { it.thickness = Math.max(0.1, Number(e.target.value) || 0.2); this.pushHistory(); this.render(); });
    document.getElementById("prop-w")?.addEventListener("change", (e) => { it.w = Math.max(0.18, Number(e.target.value) || 1) * PPM; this.pushHistory(); this.render(); });
    document.getElementById("prop-h")?.addEventListener("change", (e) => { it.h = Math.max(0.18, Number(e.target.value) || 1) * PPM; this.pushHistory(); this.render(); });
    document.getElementById("prop-ow")?.addEventListener("change", (e) => { it.width = Math.max(0.6, Number(e.target.value) || 0.9); this.pushHistory(); this.render(); });
    document.getElementById("prop-rot-btn")?.addEventListener("click", () => this.rotateSelected());
    document.getElementById("prop-dup-btn")?.addEventListener("click", () => this.duplicateSelected());
    document.getElementById("prop-del-btn")?.addEventListener("click", () => this.deleteSelected());
  }

  computeMetrics() {
    let totalArea = 0, totalWallM = 0, doors = 0, windows = 0, rooms = 0;
    this.items.forEach((it) => {
      if (it.type === "room") { rooms++; totalArea += Math.abs((it.w / PPM) * (it.h / PPM)); }
      else if (it.type === "wall") { totalWallM += Math.hypot(it.x2 - it.x1, it.y2 - it.y1) / PPM; }
      else if (it.type === "door") doors++;
      else if (it.type === "window") windows++;
    });
    return { totalArea, totalWallM, doors, windows, rooms, estCostUSD: totalArea * 680 };
  }

  updateStats() {
    const s = this.computeMetrics();
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set("cad-stat-area", `${s.totalArea.toFixed(1)} m²`);
    set("cad-stat-walls", `${s.totalWallM.toFixed(1)} m`);
    set("cad-stat-rooms", String(s.rooms));
    set("cad-stat-openings", `${s.doors}D / ${s.windows}W`);
    set("cad-stat-cost", formatMoney(s.estCostUSD));
  }

  exportPng() {
    const link = document.createElement("a");
    link.download = `apexstruct-floorplan-${Date.now()}.png`;
    link.href = this.canvas.toDataURL("image/png");
    link.click();
    showToast("PNG Exported", "High-resolution blueprint image saved.", "success");
  }
}

function pointToSegmentDistance(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

document.addEventListener("DOMContentLoaded", () => new CadStudioEngine());