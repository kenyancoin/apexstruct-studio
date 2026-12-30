/* ==========================================================================
   ApexStruct Studio — Pure HTML5 Canvas 3D Orbit & Elevation Viewer (Pro)
   Reads custom colours & all 26+ objects straight from 2D CAD Studio!
   Features: Multi-part 3D models (trees, cars, pools, solar arrays, beds,
   sofas, tables, toilets, stoves, water tanks), live Wall/Roof/Ground colour
   pickers, 5 architecture palette presets, 360° mouse/touch orbit, 7 camera
   presets, Perspective/Ortho, Sun Shading, PNG & .OBJ mesh export.
   ========================================================================== */

import { downloadFile, escapeHtml, showToast } from "../core/ui.js";

const PPM = 40; // Matches studio.js scale (1 meter = 40 world pixels)
const STORAGE_KEY = "apex_cad_autosave_v1";

/* One-click architectural colour palettes */
const PALETTE_PRESETS = {
  concrete: { label: "Modern Concrete", wall: "#e2e8f0", roof: "#475569", slab: "#94a3b8", accent: "#d97706" },
  terracotta: { label: "Terracotta Villa", wall: "#f5ebe0", roof: "#9a3412", slab: "#a8a29e", accent: "#c2410c" },
  coastal: { label: "Coastal Blue", wall: "#f1f5f9", roof: "#0369a1", slab: "#cbd5e1", accent: "#0ea5e9" },
  timber: { label: "Nordic Timber", wall: "#efe5d5", roof: "#334155", slab: "#78716c", accent: "#b47b44" },
  midnight: { label: "Midnight Slate", wall: "#64748b", roof: "#1e293b", slab: "#334155", accent: "#f59e0b" }
};

/* Default fallback template matching upgraded studio.js */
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
    { id: "c-2", type: "column", x: m(6.5), y: m(0), size: 0.35, color: "#d97706" },
    { id: "c-3", type: "column", x: m(11.5), y: m(0), size: 0.35, color: "#d97706" },
    { id: "c-4", type: "column", x: m(0), y: m(5.5), size: 0.35, color: "#d97706" },
    { id: "c-5", type: "column", x: m(11.5), y: m(5.5), size: 0.35, color: "#d97706" },
    { id: "c-6", type: "column", x: m(0), y: m(10), size: 0.35, color: "#d97706" },
    { id: "c-7", type: "column", x: m(11.5), y: m(10), size: 0.35, color: "#d97706" },
    { id: "d-1", type: "door", x: m(3.2), y: m(0), width: 1.1, rotation: 0, color: "#b45309" },
    { id: "d-2", type: "door", x: m(3.5), y: m(5.5), width: 0.9, rotation: 0, color: "#b45309" },
    { id: "d-3", type: "door", x: m(8.5), y: m(5.5), width: 0.9, rotation: 0, color: "#b45309" },
    { id: "win-1", type: "window", x: m(1.6), y: m(0), width: 1.8, rotation: 0, color: "#0ea5e9" },
    { id: "win-2", type: "window", x: m(9.0), y: m(0), width: 2.0, rotation: 0, color: "#0ea5e9" },
    { id: "win-3", type: "window", x: m(11.5), y: m(2.8), width: 2.2, rotation: 90, color: "#0ea5e9" },
    { id: "win-4", type: "window", x: m(2.2), y: m(10), width: 2.0, rotation: 0, color: "#0ea5e9" },
    { id: "win-5", type: "window", x: m(9.5), y: m(10), width: 1.8, rotation: 0, color: "#0ea5e9" },
    { id: "f-rug", type: "furniture", kind: "rug", label: "Rug", x: m(1.0), y: m(1.6), w: m(3.6), h: m(2.4), color: "#d6b89c" },
    { id: "f-1", type: "furniture", kind: "sofa", label: "L-Sofa", x: m(1.2), y: m(1.8), w: m(2.6), h: m(1.0), color: "#335c7d" },
    { id: "f-ct", type: "furniture", kind: "coffeeTable", label: "Table", x: m(1.9), y: m(3.0), w: m(1.2), h: m(0.65), color: "#9a6b3e" },
    { id: "f-tv", type: "furniture", kind: "tvUnit", label: "TV", x: m(1.6), y: m(4.7), w: m(2.0), h: m(0.45), color: "#1e293b" },
    { id: "f-2", type: "furniture", kind: "table", label: "Dining 6p", x: m(7.6), y: m(2.8), w: m(2.0), h: m(1.0), color: "#b47b44" },
    { id: "f-3", type: "furniture", kind: "island", label: "Island", x: m(7.6), y: m(0.9), w: m(2.4), h: m(0.85), color: "#f1f5f9" },
    { id: "f-fr", type: "furniture", kind: "fridge", label: "Fridge", x: m(10.4), y: m(0.4), w: m(0.9), h: m(0.75), color: "#94a3b8" },
    { id: "f-st", type: "furniture", kind: "stove", label: "Stove", x: m(10.5), y: m(1.5), w: m(0.75), h: m(0.65), color: "#334155" },
    { id: "f-4", type: "furniture", kind: "kingBed", label: "King Bed", x: m(1.1), y: m(6.9), w: m(2.0), h: m(2.1), color: "#e2e8f0" },
    { id: "f-wc", type: "furniture", kind: "toilet", label: "WC", x: m(6.7), y: m(6.0), w: m(0.45), h: m(0.7), color: "#f8fafc" },
    { id: "f-sh", type: "furniture", kind: "shower", label: "Shower", x: m(6.2), y: m(8.7), w: m(1.0), h: m(1.0), color: "#bae6fd" },
    { id: "f-5", type: "furniture", kind: "bed", label: "Queen Bed", x: m(8.6), y: m(6.9), w: m(1.8), h: m(2.0), color: "#e2e8f0" },
    { id: "ex-pool", type: "furniture", kind: "pool", label: "Pool", x: m(12.6), y: m(1.5), w: m(4.8), h: m(3.0), color: "#06b6d4" },
    { id: "ex-tree1", type: "furniture", kind: "tree", label: "Tree", x: m(13.0), y: m(6.8), w: m(2.2), h: m(2.2), color: "#22c55e" },
    { id: "ex-tree2", type: "furniture", kind: "tree", label: "Tree", x: m(-2.8), y: m(1.5), w: m(2.2), h: m(2.2), color: "#16a34a" },
    { id: "ex-car", type: "furniture", kind: "car", label: "SUV", x: m(-5.4), y: m(6.2), w: m(4.5), h: m(1.9), color: "#c2410c" }
  ];
}

function officeTemplatePlan() {
  const m = (v) => v * PPM;
  return [
    { id: "o-rm1", type: "room", x: m(0), y: m(0), w: m(8), h: m(6), label: "Open Workspace", color: "#38bdf8" },
    { id: "o-rm2", type: "room", x: m(8), y: m(0), w: m(5), h: m(6), label: "Boardroom 12p", color: "#f59e0b" },
    { id: "o-rm3", type: "room", x: m(0), y: m(6), w: m(4), h: m(3.5), label: "Reception", color: "#10b981" },
    { id: "o-rm4", type: "room", x: m(4), y: m(6), w: m(4), h: m(3.5), label: "Server & Print", color: "#94a3b8" },
    { id: "o-rm5", type: "room", x: m(8), y: m(6), w: m(5), h: m(3.5), label: "Director Suite", color: "#a855f7" },
    { id: "o-w1", type: "wall", x1: m(0), y1: m(0), x2: m(13), y2: m(0), thickness: 0.25, color: "#e2e8f0" },
    { id: "o-w2", type: "wall", x1: m(13), y1: m(0), x2: m(13), y2: m(9.5), thickness: 0.25, color: "#e2e8f0" },
    { id: "o-w3", type: "wall", x1: m(13), y1: m(9.5), x2: m(0), y2: m(9.5), thickness: 0.25, color: "#e2e8f0" },
    { id: "o-w4", type: "wall", x1: m(0), y1: m(9.5), x2: m(0), y2: m(0), thickness: 0.25, color: "#e2e8f0" },
    { id: "o-w5", type: "wall", x1: m(0), y1: m(6), x2: m(13), y2: m(6), thickness: 0.15, color: "#cbd5e1" },
    { id: "o-w6", type: "wall", x1: m(8), y1: m(0), x2: m(8), y2: m(9.5), thickness: 0.15, color: "#cbd5e1" },
    { id: "o-w7", type: "wall", x1: m(4), y1: m(6), x2: m(4), y2: m(9.5), thickness: 0.15, color: "#cbd5e1" },
    { id: "o-d1", type: "door", x: m(2), y: m(9.5), width: 1.4, rotation: 0, color: "#b45309" },
    { id: "o-win1", type: "window", x: m(4), y: m(0), width: 3.2, rotation: 0, color: "#0ea5e9" },
    { id: "o-win2", type: "window", x: m(10.5), y: m(0), width: 2.6, rotation: 0, color: "#0ea5e9" },
    { id: "o-f1", type: "furniture", kind: "confTable", label: "Conf Table", x: m(9.0), y: m(2.2), w: m(3.2), h: m(1.4), color: "#7c5332" },
    { id: "o-f2", type: "furniture", kind: "desk", label: "Pod A", x: m(1.2), y: m(1.2), w: m(2.4), h: m(1.2), color: "#9a6b3e" },
    { id: "o-f3", type: "furniture", kind: "desk", label: "Pod B", x: m(4.6), y: m(1.2), w: m(2.4), h: m(1.2), color: "#9a6b3e" },
    { id: "o-rec", type: "furniture", kind: "reception", label: "Reception", x: m(0.8), y: m(7.2), w: m(2.4), h: m(0.75), color: "#335c7d" },
    { id: "o-car1", type: "furniture", kind: "car", label: "Car 1", x: m(1.0), y: m(11.0), w: m(4.5), h: m(1.9), color: "#334155" },
    { id: "o-tree1", type: "furniture", kind: "tree", label: "Tree", x: m(10.2), y: m(10.6), w: m(2.2), h: m(2.2), color: "#22c55e" }
  ];
}

const CAMERA_PRESETS = {
  iso: { label: "Isometric", yaw: 42, pitch: 28, ortho: false },
  top: { label: "Top Plan", yaw: 0, pitch: 87, ortho: true },
  front: { label: "Front Elevation", yaw: 0, pitch: 2, ortho: true },
  back: { label: "Back Elevation", yaw: 180, pitch: 2, ortho: true },
  left: { label: "Left Side", yaw: -90, pitch: 2, ortho: true },
  right: { label: "Right Side", yaw: 90, pitch: 2, ortho: true },
  birds: { label: "Bird's-Eye", yaw: 132, pitch: 52, ortho: false }
};

/* Vector & Colour Math Helpers */
function vSub(a, b) { return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }; }
function vDot(a, b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
function vCross(a, b) {
  return { x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x };
}
function vNorm(v) {
  const len = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

function safeHex(input, fallback = "#cbd5e1") {
  if (typeof input === "string" && /^#[0-9a-fA-F]{3,6}$/.test(input.trim())) {
    return input.trim();
  }
  return fallback;
}

function hexToRgb(hex) {
  const clean = safeHex(hex).replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const num = parseInt(full, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function shadeColor(rgb, brightness, alpha = 1) {
  const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)));
  return `rgba(${clamp(rgb.r * brightness)}, ${clamp(rgb.g * brightness)}, ${clamp(rgb.b * brightness)}, ${alpha})`;
}

/* Create 6 oriented quad faces for any 3D box */
function makeBoxFaces(cx, y0, cz, length, height, depth, rotY, colorHex, strokeHex, tag = "wall", alpha = 1) {
  const hx = length / 2;
  const hz = depth / 2;
  const y1 = y0 + height;
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);

  const corner = (lx, y, lz) => ({
    x: cx + lx * cos - lz * sin,
    y,
    z: cz + lx * sin + lz * cos
  });

  const v = [
    corner(-hx, y0, -hz), corner(hx, y0, -hz), corner(hx, y0, hz), corner(-hx, y0, hz),
    corner(-hx, y1, -hz), corner(hx, y1, -hz), corner(hx, y1, hz), corner(-hx, y1, hz)
  ];

  const rgb = hexToRgb(colorHex);
  const defs = [
    { idx: [0, 3, 2, 1], n: { x: 0, y: -1, z: 0 } },
    { idx: [4, 5, 6, 7], n: { x: 0, y: 1, z: 0 } },
    { idx: [3, 7, 6, 2], n: { x: -sin, y: 0, z: cos } },
    { idx: [1, 5, 4, 0], n: { x: sin, y: 0, z: -cos } },
    { idx: [2, 6, 5, 1], n: { x: cos, y: 0, z: sin } },
    { idx: [0, 4, 7, 3], n: { x: -cos, y: 0, z: -sin } }
  ];

  return defs.map((d) => ({
    pts: d.idx.map((i) => v[i]),
    normal: vNorm(d.n),
    rgb,
    stroke: strokeHex,
    alpha,
    tag
  }));
}

/* Multi-part realistic 3D builder for all 26+ objects */
function buildObject3D(f, cx0, cz0, baseY, wallHeight) {
  const fw = Math.max(0.35, f.w / PPM);
  const fd = Math.max(0.35, f.h / PPM);
  const fx = f.x / PPM + fw / 2 - cx0;
  const fz = f.y / PPM + fd / 2 - cz0;
  const c = safeHex(f.color, "#38bdf8");
  const out = [];

  switch (f.kind) {
    case "tree": {
      // Trunk + 2-tier organic foliage canopy
      const trW = Math.min(fw, fd) * 0.2;
      const trunkH = wallHeight * 0.56;
      out.push(...makeBoxFaces(fx, baseY, fz, trW, trunkH, trW, 0, "#78350f", "#451a03", "furniture", 1));
      out.push(...makeBoxFaces(fx, baseY + trunkH, fz, fw * 0.96, wallHeight * 0.45, fd * 0.96, 0.2, c, "#14532d", "furniture", 0.96));
      out.push(...makeBoxFaces(fx, baseY + trunkH + wallHeight * 0.42, fz, fw * 0.64, wallHeight * 0.36, fd * 0.64, 0.6, c, "#166534", "furniture", 0.98));
      break;
    }
    case "hedge": {
      out.push(...makeBoxFaces(fx, baseY, fz, fw, 0.35, fd, 0, "#78716c", "#44403c", "furniture", 1));
      out.push(...makeBoxFaces(fx, baseY + 0.35, fz, fw * 0.9, 0.72, fd * 0.85, 0, c, "#14532d", "furniture", 0.96));
      break;
    }
    case "pool": {
      // White stone deck coping + glowing aqua water sheet
      out.push(...makeBoxFaces(fx, baseY - 0.14, fz, fw + 0.55, 0.2, fd + 0.55, 0, "#e2e8f0", "#64748b", "slab", 1));
      out.push(...makeBoxFaces(fx, baseY + 0.02, fz, fw, 0.08, fd, 0, c, "#0891b2", "window", 0.88));
      break;
    }
    case "car": {
      // Body + cabin glasshouse + 4 dark wheels
      out.push(...makeBoxFaces(fx, baseY + 0.22, fz, fw, 0.62, fd, 0, c, "#0f172a", "furniture", 1));
      out.push(...makeBoxFaces(fx - fw * 0.05, baseY + 0.84, fz, fw * 0.54, 0.58, fd * 0.84, 0, "#0ea5e9", "#0f172a", "window", 0.82));
      const wxOff = fw * 0.32;
      const wzOff = fd * 0.48;
      [[-wxOff, -wzOff], [wxOff, -wzOff], [-wxOff, wzOff], [wxOff, wzOff]].forEach(([dx, dz]) => {
        out.push(...makeBoxFaces(fx + dx, baseY, fz + dz, 0.62, 0.46, 0.26, 0, "#1e293b", "#020617", "furniture", 1));
      });
      break;
    }
    case "waterTank": {
      // Concrete plinth + tall tank drum + top hatch cap
      out.push(...makeBoxFaces(fx, baseY, fz, fw * 0.95, 0.32, fd * 0.95, 0, "#64748b", "#334155", "slab", 1));
      out.push(...makeBoxFaces(fx, baseY + 0.32, fz, fw * 0.86, 1.85, fd * 0.86, 0.4, c, "#0f172a", "furniture", 0.98));
      out.push(...makeBoxFaces(fx, baseY + 2.17, fz, fw * 0.4, 0.2, fd * 0.4, 0.4, "#0f172a", "#38bdf8", "furniture", 1));
      break;
    }
    case "solar": {
      // Mounting rack + crisp photovoltaic panel
      out.push(...makeBoxFaces(fx, baseY, fz, fw * 0.82, 0.35, fd * 0.72, 0, "#475569", "#1e293b", "furniture", 1));
      out.push(...makeBoxFaces(fx, baseY + 0.35, fz, fw, 0.12, fd, 0, c, "#93c5fd", "window", 0.96));
      break;
    }
    case "sofa": {
      out.push(...makeBoxFaces(fx, baseY + 0.04, fz, fw, 0.42, fd, 0, c, "#0f172a", "furniture", 0.98));
      out.push(...makeBoxFaces(fx, baseY + 0.46, fz - fd * 0.36, fw, 0.42, fd * 0.28, 0, c, "#0f172a", "furniture", 1));
      break;
    }
    case "armchair": {
      out.push(...makeBoxFaces(fx, baseY + 0.04, fz, fw, 0.42, fd, 0, c, "#0f172a", "furniture", 0.98));
      out.push(...makeBoxFaces(fx, baseY + 0.46, fz - fd * 0.35, fw, 0.42, fd * 0.28, 0, c, "#0f172a", "furniture", 1));
      break;
    }
    case "bed":
    case "kingBed": {
      // Base frame + headboard + 2 pillows
      out.push(...makeBoxFaces(fx, baseY + 0.04, fz, fw, 0.46, fd, 0, c, "#64748b", "furniture", 1));
      out.push(...makeBoxFaces(fx, baseY + 0.04, fz - fd * 0.46, fw, 1.05, 0.14, 0, "#475569", "#0f172a", "furniture", 1));
      out.push(...makeBoxFaces(fx - fw * 0.24, baseY + 0.50, fz - fd * 0.26, fw * 0.36, 0.14, fd * 0.22, 0, "#ffffff", "#94a3b8", "furniture", 1));
      out.push(...makeBoxFaces(fx + fw * 0.24, baseY + 0.50, fz - fd * 0.26, fw * 0.36, 0.14, fd * 0.22, 0, "#ffffff", "#94a3b8", "furniture", 1));
      break;
    }
    case "table":
    case "confTable":
    case "desk":
    case "coffeeTable": {
      const th = f.kind === "coffeeTable" ? 0.45 : 0.78;
      const topT = 0.08;
      out.push(...makeBoxFaces(fx, baseY + th - topT, fz, fw, topT, fd, 0, c, "#334155", "furniture", 1));
      const lx = fw * 0.42;
      const lz = fd * 0.40;
      [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([dx, dz]) => {
        out.push(...makeBoxFaces(fx + dx, baseY + 0.04, fz + dz, 0.09, th - topT, 0.09, 0, "#475569", "#0f172a", "furniture", 1));
      });
      break;
    }
    case "tvUnit": {
      out.push(...makeBoxFaces(fx, baseY + 0.04, fz, fw, 0.52, fd, 0, c, "#0f172a", "furniture", 1));
      out.push(...makeBoxFaces(fx, baseY + 0.62, fz, fw * 0.78, 0.78, 0.08, 0, "#020617", "#38bdf8", "furniture", 1));
      break;
    }
    case "wardrobe": {
      out.push(...makeBoxFaces(fx, baseY + 0.04, fz, fw, Math.min(2.2, wallHeight * 0.8), fd, 0, c, "#334155", "furniture", 1));
      break;
    }
    case "fridge": {
      out.push(...makeBoxFaces(fx, baseY + 0.04, fz, fw, 1.85, fd, 0, c, "#334155", "furniture", 1));
      break;
    }
    case "stove": {
      out.push(...makeBoxFaces(fx, baseY + 0.04, fz, fw, 0.88, fd, 0, c, "#0f172a", "furniture", 1));
      out.push(...makeBoxFaces(fx, baseY + 0.92, fz, fw * 0.88, 0.04, fd * 0.84, 0, "#020617", "#f59e0b", "furniture", 1));
      break;
    }
    case "toilet": {
      out.push(...makeBoxFaces(fx, baseY + 0.04, fz - fd * 0.28, fw, 0.82, fd * 0.34, 0, c, "#64748b", "furniture", 1));
      out.push(...makeBoxFaces(fx, baseY + 0.04, fz + fd * 0.16, fw * 0.82, 0.44, fd * 0.58, 0, c, "#64748b", "furniture", 1));
      break;
    }
    case "shower": {
      out.push(...makeBoxFaces(fx, baseY + 0.04, fz, fw, 0.08, fd, 0, "#e2e8f0", "#64748b", "slab", 1));
      out.push(...makeBoxFaces(fx, baseY + 0.12, fz + fd * 0.48, fw, Math.min(2.0, wallHeight * 0.72), 0.05, 0, c, "#0ea5e9", "window", 0.36));
      break;
    }
    case "patio":
    case "rug": {
      out.push(...makeBoxFaces(fx, baseY + 0.03, fz, fw, 0.05, fd, 0, c, "#475569", "room", f.kind === "rug" ? 0.85 : 0.96));
      break;
    }
    case "island":
    case "reception":
    case "sink":
    case "vanity":
    case "bath": {
      const h = f.kind === "bath" ? 0.62 : 0.92;
      out.push(...makeBoxFaces(fx, baseY + 0.04, fz, fw, h, fd, 0, c, "#475569", "furniture", 0.98));
      break;
    }
    default: {
      out.push(...makeBoxFaces(fx, baseY + 0.04, fz, fw, 0.8, fd, 0, c, "#334155", "furniture", 0.92));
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

    // Camera state
    this.yawDeg = 42;
    this.pitchDeg = 28;
    this.distance = 28;
    this.ortho = false;
    this.autoSpin = false;

    // Extrusion & Material Colours
    this.wallHeight = 3.0;
    this.floors = 1;
    this.renderMode = "solid";
    this.showRoof = false;
    this.showFurniture = true;
    this.showGrid = true;
    this.sunAzimuthDeg = 48;
    this.lightBg = false;

    this.overrideColors = false;
    this.themeColors = {
      wall: "#e2e8f0",
      roof: "#475569",
      slab: "#94a3b8",
      accent: "#d97706"
    };

    // Scene data
    this.items = [];
    this.center = { x: 0, z: 0 };
    this.bounds = { minX: 0, maxX: 12, minZ: 0, maxZ: 10 };
    this.faces = [];
    this.sourceLabel = "CAD Autosave";

    // Pointer state
    this.dragging = false;
    this.lastPtr = { x: 0, y: 0 };

    this.loadPlan();
    this.bindUI();
    this.bindPointer();
    this.resize();
    this.startLoop();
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
            this.items = defaultVillaPlan();
            this.sourceLabel = "Sample Courtyard Villa";
          }
        } else {
          this.items = defaultVillaPlan();
          this.sourceLabel = "Sample Courtyard Villa";
        }
      } catch {
        this.items = defaultVillaPlan();
        this.sourceLabel = "Sample Courtyard Villa";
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
        minX = Math.min(minX, it.x1 / PPM, it.x2 / PPM);
        maxX = Math.max(maxX, it.x1 / PPM, it.x2 / PPM);
        minZ = Math.min(minZ, it.y1 / PPM, it.y2 / PPM);
        maxZ = Math.max(maxZ, it.y1 / PPM, it.y2 / PPM);
      } else if (it.type === "room" || it.type === "furniture" || it.type === "stairs") {
        minX = Math.min(minX, it.x / PPM);
        maxX = Math.max(maxX, (it.x + it.w) / PPM);
        minZ = Math.min(minZ, it.y / PPM);
        maxZ = Math.max(maxZ, (it.y + it.h) / PPM);
      } else if (it.type === "column") {
        minX = Math.min(minX, it.x / PPM);
        maxX = Math.max(maxX, it.x / PPM);
        minZ = Math.min(minZ, it.y / PPM);
        maxZ = Math.max(maxZ, it.y / PPM);
      }
    });

    if (!Number.isFinite(minX)) {
      minX = 0; maxX = 12; minZ = 0; maxZ = 10;
    }

    this.bounds = { minX, maxX, minZ, maxZ };
    this.center = { x: (minX + maxX) / 2, z: (minZ + maxZ) / 2 };

    const span = Math.max(maxX - minX, maxZ - minZ, this.floors * this.wallHeight);
    this.distance = Math.max(15, span * 1.75);
  }

  rebuildGeometry() {
    const faces = [];
    const cx0 = this.center.x;
    const cz0 = this.center.z;
    const slabThick = 0.22;
    const h = this.wallHeight;
    const tc = this.themeColors;

    // Ground site pad
    const padW = (this.bounds.maxX - this.bounds.minX) + 2.0;
    const padD = (this.bounds.maxZ - this.bounds.minZ) + 2.0;
    faces.push(...makeBoxFaces(0, -slabThick, 0, padW, slabThick, padD, 0, tc.slab, "#475569", "slab", 1));

    // Building footprint from rooms (or walls fallback)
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

      if (fl > 0) {
        faces.push(
          ...makeBoxFaces(
            (bMinX + bMaxX) / 2 - cx0,
            baseY - slabThick,
            (bMinZ + bMaxZ) / 2 - cz0,
            bMaxX - bMinX + 0.35,
            slabThick,
            bMaxZ - bMinZ + 0.35,
            0,
            tc.slab,
            "#475569",
            "slab",
            0.98
          )
        );
      }

      // Rooms (coloured floor tiles)
      rooms.forEach((rm) => {
        const w = Math.abs(rm.w) / PPM;
        const d = Math.abs(rm.h) / PPM;
        const rx = (rm.x + rm.w / 2) / PPM - cx0;
        const rz = (rm.y + rm.h / 2) / PPM - cz0;
        const col = safeHex(rm.color, "#38bdf8");
        faces.push(...makeBoxFaces(rx, baseY, rz, w, 0.04, d, 0, col, "#475569", "room", 0.36));
      });

      // Walls (custom 2D colour or global theme override)
      this.items
        .filter((it) => it.type === "wall")
        .forEach((w) => {
          const x1 = w.x1 / PPM - cx0;
          const z1 = w.y1 / PPM - cz0;
          const x2 = w.x2 / PPM - cx0;
          const z2 = w.y2 / PPM - cz0;
          const len = Math.hypot(x2 - x1, z2 - z1);
          if (len < 0.05) return;
          const rotY = -Math.atan2(z2 - z1, x2 - x1);
          const th = Math.max(0.14, w.thickness || 0.2);
          const col = this.overrideColors ? tc.wall : safeHex(w.color, tc.wall);
          faces.push(...makeBoxFaces((x1 + x2) / 2, baseY, (z1 + z2) / 2, len, h, th, rotY, col, "#475569", "wall", 0.96));
        });

      // Structural Columns
      this.items
        .filter((it) => it.type === "column")
        .forEach((col) => {
          const sz = Math.max(0.28, col.size || 0.35);
          const cHex = this.overrideColors ? tc.accent : safeHex(col.color, tc.accent);
          faces.push(...makeBoxFaces(col.x / PPM - cx0, baseY, col.y / PPM - cz0, sz, h + 0.06, sz, 0, cHex, "#78350f", "column", 1));
        });

      // Doors
      this.items
        .filter((it) => it.type === "door")
        .forEach((dr) => {
          const dw = Math.max(0.8, dr.width || 0.9);
          const rotY = -((dr.rotation || 0) * Math.PI) / 180;
          const cHex = this.overrideColors ? tc.accent : safeHex(dr.color, "#b45309");
          faces.push(...makeBoxFaces(dr.x / PPM - cx0, baseY, dr.y / PPM - cz0, dw, Math.min(2.15, h * 0.78), 0.3, rotY, cHex, "#451a03", "door", 1));
        });

      // Windows
      this.items
        .filter((it) => it.type === "window")
        .forEach((win) => {
          const ww = Math.max(0.9, win.width || 1.5);
          const rotY = -((win.rotation || 0) * Math.PI) / 180;
          const cHex = safeHex(win.color, "#0ea5e9");
          faces.push(...makeBoxFaces(win.x / PPM - cx0, baseY + h * 0.34, win.y / PPM - cz0, ww, Math.min(1.35, h * 0.45), 0.32, rotY, cHex, "#bae6fd", "window", 0.72));
        });

      // Staircases
      this.items
        .filter((it) => it.type === "stairs")
        .forEach((st) => {
          const sw = Math.max(0.8, st.w / PPM);
          const sd = Math.max(1.2, st.h / PPM);
          const sx = st.x / PPM + sw / 2 - cx0;
          const steps = 8;
          const cHex = safeHex(st.color, tc.accent);
          for (let s = 0; s < steps; s++) {
            const stepH = ((s + 1) / steps) * h;
            const stepD = sd / steps;
            const sz = st.y / PPM + (s + 0.5) * stepD - cz0;
            faces.push(...makeBoxFaces(sx, baseY, sz, sw, stepH, stepD, 0, cHex, "#334155", "stairs", 0.94));
          }
        });

      // Objects: interior items repeat per floor; exterior site items (trees, pools, cars) stay on ground floor only
      if (this.showFurniture) {
        this.items
          .filter((it) => it.type === "furniture")
          .forEach((f) => {
            const groundOnly = ["tree", "hedge", "pool", "car", "patio", "waterTank"].includes(f.kind);
            if (groundOnly && fl > 0) return;
            if (f.kind === "solar" && fl < this.floors - 1) return;
            const objY = f.kind === "solar" && this.showRoof ? this.floors * (h + slabThick) + 0.08 : baseY;
            faces.push(...buildObject3D(f, cx0, cz0, objY, h));
          });
      }
    }

    // Optional Roof Slab & Parapet over building footprint
    if (this.showRoof) {
      const topY = this.floors * (h + slabThick) - slabThick;
      const rw = bMaxX - bMinX + 0.85;
      const rd = bMaxZ - bMinZ + 0.85;
      const rcx = (bMinX + bMaxX) / 2 - cx0;
      const rcz = (bMinZ + bMaxZ) / 2 - cz0;
      faces.push(...makeBoxFaces(rcx, topY, rcz, rw, 0.26, rd, 0, tc.roof, "#0f172a", "roof", 0.95));
      faces.push(...makeBoxFaces(rcx, topY + 0.26, rcz - rd / 2 + 0.14, rw, 0.42, 0.28, 0, tc.accent, "#0f172a", "roof", 0.96));
      faces.push(...makeBoxFaces(rcx, topY + 0.26, rcz + rd / 2 - 0.14, rw, 0.42, 0.28, 0, tc.accent, "#0f172a", "roof", 0.96));
    }

    this.faces = faces;
  }

  getCameraBasis() {
    const yaw = (this.yawDeg * Math.PI) / 180;
    const pitch = (this.pitchDeg * Math.PI) / 180;
    const targetY = (this.floors * this.wallHeight) * 0.4;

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
    const vx = vDot(v, basis.right);
    const vy = vDot(v, basis.up);
    const vz = vDot(v, basis.forward);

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
    if (this.lightBg) {
      bg.addColorStop(0, "#dbeafe");
      bg.addColorStop(1, "#f8fafc");
    } else {
      bg.addColorStop(0, "#061524");
      bg.addColorStop(1, "#0d253d");
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    const basis = this.getCameraBasis();

    if (this.showGrid) {
      ctx.save();
      ctx.strokeStyle = this.lightBg ? "rgba(15,59,92,0.14)" : "rgba(56,189,248,0.14)";
      ctx.lineWidth = 1;
      const extent = 16;
      for (let i = -extent; i <= extent; i += 2) {
        const a = this.project({ x: i, y: -0.22, z: -extent }, basis);
        const b = this.project({ x: i, y: -0.22, z: extent }, basis);
        const c = this.project({ x: -extent, y: -0.22, z: i }, basis);
        const d = this.project({ x: extent, y: -0.22, z: i }, basis);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
        ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    const sunAz = (this.sunAzimuthDeg * Math.PI) / 180;
    const sunDir = vNorm({ x: Math.cos(sunAz), y: 0.72, z: Math.sin(sunAz) });

    const projected = this.faces.map((f) => {
      const sp = f.pts.map((pt) => this.project(pt, basis));
      const avgZ = sp.reduce((s, p) => s + p.z, 0) / sp.length;
      return { f, sp, avgZ };
    });

    projected.sort((a, b) => b.avgZ - a.avgZ);

    projected.forEach(({ f, sp, avgZ }) => {
      if (avgZ <= 0.4) return;
      ctx.beginPath();
      ctx.moveTo(sp[0].x, sp[0].y);
      for (let i = 1; i < sp.length; i++) ctx.lineTo(sp[i].x, sp[i].y);
      ctx.closePath();

      if (this.renderMode === "wireframe") {
        ctx.strokeStyle = f.tag === "column" || f.tag === "door" ? "#f59e0b" : this.lightBg ? "#0f3b5c" : "#38bdf8";
        ctx.lineWidth = f.tag === "room" ? 0.55 : 1.05;
        ctx.stroke();
      } else {
        const diff = Math.max(0, vDot(f.normal, sunDir));
        const brightness = 0.5 + diff * 0.56;
        const alpha = this.renderMode === "xray" ? Math.min(0.28, f.alpha * 0.34) : f.alpha;
        ctx.fillStyle = shadeColor(f.rgb, brightness, alpha);
        ctx.fill();
        ctx.strokeStyle = f.stroke;
        ctx.lineWidth = this.renderMode === "xray" ? 0.8 : 0.65;
        ctx.stroke();
      }
    });

    const hud = document.getElementById("v3d-hud-angles");
    if (hud) {
      const yNorm = ((Math.round(this.yawDeg) % 360) + 360) % 360;
      hud.textContent = `YAW: ${yNorm}° • PITCH: ${Math.round(this.pitchDeg)}° • ${this.ortho ? "ORTHO" : "PERSP"}`;
    }
  }

  startLoop() {
    const tick = () => {
      if (this.autoSpin && !this.dragging) {
        this.yawDeg = (this.yawDeg + 0.35) % 360;
      }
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
    this.autoSpin = false;
    this.yawDeg = p.yaw;
    this.pitchDeg = p.pitch;
    this.ortho = p.ortho;
    const projToggle = document.getElementById("v3d-ortho-toggle");
    if (projToggle) projToggle.checked = this.ortho;
    document.getElementById("v3d-spin-btn")?.classList.remove("is-active");
    document.querySelectorAll("[data-v3d-preset]").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.v3dPreset === key);
    });
    this.render();
  }

  applyPalette(key) {
    const pal = PALETTE_PRESETS[key];
    if (!pal) return;
    this.themeColors = { wall: pal.wall, roof: pal.roof, slab: pal.slab, accent: pal.accent };
    this.overrideColors = true;
    const chk = document.getElementById("v3d-override-colors");
    if (chk) chk.checked = true;
    const setVal = (id, v) => {
      const el = document.getElementById(id);
      if (el) el.value = v;
    };
    setVal("v3d-color-wall", pal.wall);
    setVal("v3d-color-roof", pal.roof);
    setVal("v3d-color-slab", pal.slab);
    setVal("v3d-color-accent", pal.accent);
    this.rebuildGeometry();
    showToast("Palette Applied", `Switched 3D materials to ${pal.label}.`, "success", 1800);
  }

  updateInfoPanel() {
    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    const w = (this.bounds.maxX - this.bounds.minX).toFixed(1);
    const d = (this.bounds.maxZ - this.bounds.minZ).toFixed(1);
    const totalH = (this.floors * this.wallHeight).toFixed(1);
    const rooms = this.items.filter((i) => i.type === "room");
    const floorArea = rooms.reduce((s, r) => s + Math.abs((r.w / PPM) * (r.h / PPM)), 0) * this.floors;

    set("v3d-stat-source", this.sourceLabel);
    set("v3d-stat-footprint", `${w}m × ${d}m`);
    set("v3d-stat-height", `${totalH} m (${this.floors}F)`);
    set("v3d-stat-area", `${floorArea.toFixed(1)} m²`);
    set("v3d-stat-faces", `${this.faces.length} faces`);
  }

  bindPointer() {
    const start = (x, y) => {
      this.dragging = true;
      this.lastPtr = { x, y };
      this.stage.style.cursor = "grabbing";
    };
    const move = (x, y) => {
      if (!this.dragging) return;
      const dx = x - this.lastPtr.x;
      const dy = y - this.lastPtr.y;
      this.lastPtr = { x, y };
      this.yawDeg -= dx * 0.48;
      this.pitchDeg = Math.max(1, Math.min(88, this.pitchDeg + dy * 0.42));
      document.querySelectorAll("[data-v3d-preset]").forEach((b) => b.classList.remove("is-active"));
    };
    const end = () => {
      this.dragging = false;
      this.stage.style.cursor = "grab";
    };

    this.canvas.addEventListener("mousedown", (e) => start(e.clientX, e.clientY));
    window.addEventListener("mousemove", (e) => move(e.clientX, e.clientY));
    window.addEventListener("mouseup", end);

    this.canvas.addEventListener("touchstart", (e) => {
      if (e.touches.length === 1) start(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    this.canvas.addEventListener("touchmove", (e) => {
      if (e.touches.length === 1 && this.dragging) {
        e.preventDefault();
        move(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: false });
    window.addEventListener("touchend", end);

    this.canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      this.distance = Math.max(7, Math.min(72, this.distance * (e.deltaY > 0 ? 1.09 : 0.92)));
    }, { passive: false });

    this.stage.style.cursor = "grab";
  }

  bindUI() {
    document.querySelectorAll("[data-v3d-preset]").forEach((btn) => {
      btn.addEventListener("click", () => this.setPreset(btn.dataset.v3dPreset));
    });

    document.querySelectorAll("[data-v3d-palette]").forEach((btn) => {
      btn.addEventListener("click", () => this.applyPalette(btn.dataset.v3dPalette));
    });

    document.getElementById("v3d-override-colors")?.addEventListener("change", (e) => {
      this.overrideColors = e.target.checked;
      this.rebuildGeometry();
    });

    [["v3d-color-wall", "wall"], ["v3d-color-roof", "roof"], ["v3d-color-slab", "slab"], ["v3d-color-accent", "accent"]].forEach(
      ([id, key]) => {
        document.getElementById(id)?.addEventListener("input", (e) => {
          this.themeColors[key] = e.target.value;
          if (key === "wall" || key === "accent") {
            this.overrideColors = true;
            const chk = document.getElementById("v3d-override-colors");
            if (chk) chk.checked = true;
          }
          this.rebuildGeometry();
        });
      }
    );

    document.getElementById("v3d-spin-btn")?.addEventListener("click", (e) => {
      this.autoSpin = !this.autoSpin;
      e.currentTarget.classList.toggle("is-active", this.autoSpin);
    });

    document.getElementById("v3d-render-mode")?.addEventListener("change", (e) => {
      this.renderMode = e.target.value;
    });

    document.getElementById("v3d-wall-height")?.addEventListener("input", (e) => {
      this.wallHeight = Number(e.target.value) || 3.0;
      const lbl = document.getElementById("v3d-wall-height-val");
      if (lbl) lbl.textContent = `${this.wallHeight.toFixed(1)} m`;
      this.rebuildGeometry();
      this.updateInfoPanel();
    });

    document.getElementById("v3d-floors")?.addEventListener("input", (e) => {
      this.floors = Math.max(1, Math.min(8, Math.round(Number(e.target.value) || 1)));
      const lbl = document.getElementById("v3d-floors-val");
      if (lbl) lbl.textContent = `${this.floors} ${this.floors === 1 ? "Storey" : "Storeys"}`;
      this.computeBounds();
      this.rebuildGeometry();
      this.updateInfoPanel();
    });

    document.getElementById("v3d-sun-angle")?.addEventListener("input", (e) => {
      this.sunAzimuthDeg = Number(e.target.value) || 48;
      const lbl = document.getElementById("v3d-sun-val");
      if (lbl) lbl.textContent = `${this.sunAzimuthDeg}°`;
    });

    document.getElementById("v3d-roof-toggle")?.addEventListener("change", (e) => {
      this.showRoof = e.target.checked;
      this.rebuildGeometry();
      this.updateInfoPanel();
    });

    document.getElementById("v3d-furn-toggle")?.addEventListener("change", (e) => {
      this.showFurniture = e.target.checked;
      this.rebuildGeometry();
      this.updateInfoPanel();
    });

    document.getElementById("v3d-grid-toggle")?.addEventListener("change", (e) => {
      this.showGrid = e.target.checked;
    });

    document.getElementById("v3d-ortho-toggle")?.addEventListener("change", (e) => {
      this.ortho = e.target.checked;
    });

    document.getElementById("v3d-bg-toggle")?.addEventListener("click", () => {
      this.lightBg = !this.lightBg;
    });

    document.getElementById("v3d-reload-studio")?.addEventListener("click", () => {
      this.loadPlan();
      showToast("Synced with CAD Studio", "Loaded your latest coloured 2D floor plan & objects.", "success");
    });

    document.getElementById("v3d-template-select")?.addEventListener("change", (e) => {
      const val = e.target.value;
      if (val === "villa") this.loadPlan(defaultVillaPlan(), "Sample Courtyard Villa");
      else if (val === "office") this.loadPlan(officeTemplatePlan(), "Sample Office Suite");
      e.target.value = "";
    });

    document.getElementById("v3d-import-json")?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(String(reader.result));
          if (Array.isArray(data.items)) {
            this.loadPlan(data.items, escapeHtml(file.name));
            showToast("3D Model Loaded", `Imported ${data.items.length} elements from ${file.name}.`, "success");
          }
        } catch {
          showToast("Invalid File", "Please upload an ApexStruct JSON floor-plan export.", "danger");
        }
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
      const lines = ["# ApexStruct Studio 3D Floor Plan Extrusion (.OBJ)"];
      let vIdx = 1;
      this.faces.forEach((f) => {
        if (f.tag === "room") return;
        f.pts.forEach((pt) => {
          lines.push(`v ${pt.x.toFixed(3)} ${pt.y.toFixed(3)} ${pt.z.toFixed(3)}`);
        });
        lines.push(`f ${vIdx} ${vIdx + 1} ${vIdx + 2} ${vIdx + 3}`);
        vIdx += 4;
      });
      downloadFile(`apexstruct-3d-model-${Date.now()}.obj`, lines.join("\n"), "text/plain;charset=utf-8");
      showToast("3D .OBJ Exported", "Open this mesh in Blender, SketchUp, or AutoCAD!", "success");
    });

    document.getElementById("v3d-zoom-in")?.addEventListener("click", () => {
      this.distance = Math.max(7, this.distance * 0.84);
    });
    document.getElementById("v3d-zoom-out")?.addEventListener("click", () => {
      this.distance = Math.min(72, this.distance * 1.18);
    });

    window.addEventListener("resize", () => this.resize());
  }
}

document.addEventListener("DOMContentLoaded", () => new Viewer3DEngine());