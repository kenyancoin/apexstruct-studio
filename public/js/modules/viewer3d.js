/* ==========================================================================
   ApexStruct Studio — Pure HTML5 Canvas 3D Orbit & Elevation Viewer Engine
   Reads live 2D floor plans directly from CAD Studio (localStorage) or JSON
   Supports 360° drag orbit, zoom, 7 camera presets, perspective/orthographic
   projection, multi-storey extrusion, roof cutaway, sun shading & PNG export
   ========================================================================== */

import { downloadFile, escapeHtml, showToast } from "../core/ui.js";

const PPM = 40; // Must match studio.js scale (1 meter = 40 world pixels)
const STORAGE_KEY = "apex_cad_autosave_v1";

/* Default fallback template when user opens 3D Viewer before saving in 2D */
function defaultVillaPlan() {
  const m = (v) => v * PPM;
  return [
    { id: "rm-1", type: "room", x: m(0), y: m(0), w: m(6.5), h: m(5.5), label: "Living & Lounge" },
    { id: "rm-2", type: "room", x: m(6.5), y: m(0), w: m(5.0), h: m(5.5), label: "Kitchen & Dining" },
    { id: "rm-3", type: "room", x: m(0), y: m(5.5), w: m(4.5), h: m(4.5), label: "Master Suite" },
    { id: "rm-4", type: "room", x: m(4.5), y: m(5.5), w: m(3.0), h: m(4.5), label: "Bath & WIC" },
    { id: "rm-5", type: "room", x: m(7.5), y: m(5.5), w: m(4.0), h: m(4.5), label: "Bedroom 2" },
    { id: "w-1", type: "wall", x1: m(0), y1: m(0), x2: m(11.5), y2: m(0), thickness: 0.25 },
    { id: "w-2", type: "wall", x1: m(11.5), y1: m(0), x2: m(11.5), y2: m(10), thickness: 0.25 },
    { id: "w-3", type: "wall", x1: m(11.5), y1: m(10), x2: m(0), y2: m(10), thickness: 0.25 },
    { id: "w-4", type: "wall", x1: m(0), y1: m(10), x2: m(0), y2: m(0), thickness: 0.25 },
    { id: "w-5", type: "wall", x1: m(0), y1: m(5.5), x2: m(11.5), y2: m(5.5), thickness: 0.15 },
    { id: "w-6", type: "wall", x1: m(6.5), y1: m(0), x2: m(6.5), y2: m(5.5), thickness: 0.15 },
    { id: "w-7", type: "wall", x1: m(4.5), y1: m(5.5), x2: m(4.5), y2: m(10), thickness: 0.15 },
    { id: "w-8", type: "wall", x1: m(7.5), y1: m(5.5), x2: m(7.5), y2: m(10), thickness: 0.15 },
    { id: "c-1", type: "column", x: m(0), y: m(0), size: 0.35 },
    { id: "c-2", type: "column", x: m(6.5), y: m(0), size: 0.35 },
    { id: "c-3", type: "column", x: m(11.5), y: m(0), size: 0.35 },
    { id: "c-4", type: "column", x: m(0), y: m(5.5), size: 0.35 },
    { id: "c-5", type: "column", x: m(11.5), y: m(5.5), size: 0.35 },
    { id: "c-6", type: "column", x: m(0), y: m(10), size: 0.35 },
    { id: "c-7", type: "column", x: m(11.5), y: m(10), size: 0.35 },
    { id: "d-1", type: "door", x: m(3.2), y: m(0), width: 1.1, rotation: 0 },
    { id: "d-2", type: "door", x: m(3.5), y: m(5.5), width: 0.9, rotation: 0 },
    { id: "d-3", type: "door", x: m(8.5), y: m(5.5), width: 0.9, rotation: 0 },
    { id: "win-1", type: "window", x: m(1.6), y: m(0), width: 1.8, rotation: 0 },
    { id: "win-2", type: "window", x: m(9.0), y: m(0), width: 2.0, rotation: 0 },
    { id: "win-3", type: "window", x: m(11.5), y: m(2.8), width: 2.2, rotation: 90 },
    { id: "win-4", type: "window", x: m(2.2), y: m(10), width: 2.0, rotation: 0 },
    { id: "win-5", type: "window", x: m(9.5), y: m(10), width: 1.8, rotation: 0 },
    { id: "f-1", type: "furniture", kind: "sofa", label: "L-Sofa", x: m(1.1), y: m(1.8), w: m(2.6), h: m(1.1) },
    { id: "f-2", type: "furniture", kind: "table", label: "Dining 6p", x: m(7.6), y: m(2.8), w: m(2.0), h: m(1.0) },
    { id: "f-3", type: "furniture", kind: "island", label: "Island", x: m(7.6), y: m(0.9), w: m(2.4), h: m(0.85) },
    { id: "f-4", type: "furniture", kind: "bed", label: "King Bed", x: m(1.1), y: m(6.9), w: m(2.0), h: m(2.1) },
    { id: "f-5", type: "furniture", kind: "bed", label: "Queen Bed", x: m(8.6), y: m(6.9), w: m(1.8), h: m(2.0) }
  ];
}

function officeTemplatePlan() {
  const m = (v) => v * PPM;
  return [
    { id: "o-rm1", type: "room", x: m(0), y: m(0), w: m(8), h: m(6), label: "Open Workspace" },
    { id: "o-rm2", type: "room", x: m(8), y: m(0), w: m(5), h: m(6), label: "Boardroom 12p" },
    { id: "o-rm3", type: "room", x: m(0), y: m(6), w: m(4), h: m(3.5), label: "Reception" },
    { id: "o-rm4", type: "room", x: m(4), y: m(6), w: m(4), h: m(3.5), label: "Server & Print" },
    { id: "o-rm5", type: "room", x: m(8), y: m(6), w: m(5), h: m(3.5), label: "Director Suite" },
    { id: "o-w1", type: "wall", x1: m(0), y1: m(0), x2: m(13), y2: m(0), thickness: 0.25 },
    { id: "o-w2", type: "wall", x1: m(13), y1: m(0), x2: m(13), y2: m(9.5), thickness: 0.25 },
    { id: "o-w3", type: "wall", x1: m(13), y1: m(9.5), x2: m(0), y2: m(9.5), thickness: 0.25 },
    { id: "o-w4", type: "wall", x1: m(0), y1: m(9.5), x2: m(0), y2: m(0), thickness: 0.25 },
    { id: "o-w5", type: "wall", x1: m(0), y1: m(6), x2: m(13), y2: m(6), thickness: 0.15 },
    { id: "o-w6", type: "wall", x1: m(8), y1: m(0), x2: m(8), y2: m(9.5), thickness: 0.15 },
    { id: "o-w7", type: "wall", x1: m(4), y1: m(6), x2: m(4), y2: m(9.5), thickness: 0.15 },
    { id: "o-d1", type: "door", x: m(2), y: m(9.5), width: 1.4, rotation: 0 },
    { id: "o-win1", type: "window", x: m(4), y: m(0), width: 3.2, rotation: 0 },
    { id: "o-win2", type: "window", x: m(10.5), y: m(0), width: 2.6, rotation: 0 },
    { id: "o-f1", type: "furniture", kind: "table", label: "Conf Table", x: m(9.0), y: m(1.8), w: m(3.0), h: m(1.4) },
    { id: "o-f2", type: "furniture", kind: "desk", label: "Pod A", x: m(1.2), y: m(1.2), w: m(2.4), h: m(1.2) },
    { id: "o-f3", type: "furniture", kind: "desk", label: "Pod B", x: m(4.6), y: m(1.2), w: m(2.4), h: m(1.2) }
  ];
}

/* Camera Presets (yaw & pitch in degrees) */
const CAMERA_PRESETS = {
  iso: { label: "Isometric", yaw: 42, pitch: 28, ortho: false },
  top: { label: "Top Plan", yaw: 0, pitch: 87, ortho: true },
  front: { label: "Front Elevation", yaw: 0, pitch: 2, ortho: true },
  back: { label: "Back Elevation", yaw: 180, pitch: 2, ortho: true },
  left: { label: "Left Side", yaw: -90, pitch: 2, ortho: true },
  right: { label: "Right Side", yaw: 90, pitch: 2, ortho: true },
  birds: { label: "Bird's-Eye", yaw: 132, pitch: 52, ortho: false }
};

/* Vector Helpers */
function vSub(a, b) {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

function vDot(a, b) {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function vCross(a, b) {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x
  };
}

function vNorm(v) {
  const len = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

function hexToRgb(hex) {
  const clean = String(hex).replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

function shadeColor(rgb, brightness, alpha = 1) {
  const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)));
  return `rgba(${clamp(rgb.r * brightness)}, ${clamp(rgb.g * brightness)}, ${clamp(rgb.b * brightness)}, ${alpha})`;
}

/* Convert a 3D oriented box into 6 quad faces */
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
    corner(-hx, y0, -hz), // 0 bottom-back-left
    corner(hx, y0, -hz),  // 1 bottom-back-right
    corner(hx, y0, hz),   // 2 bottom-front-right
    corner(-hx, y0, hz),  // 3 bottom-front-left
    corner(-hx, y1, -hz), // 4 top-back-left
    corner(hx, y1, -hz),  // 5 top-back-right
    corner(hx, y1, hz),   // 6 top-front-right
    corner(-hx, y1, hz)   // 7 top-front-left
  ];

  const rgb = hexToRgb(colorHex);
  const defs = [
    { idx: [0, 3, 2, 1], n: { x: 0, y: -1, z: 0 } }, // bottom
    { idx: [4, 5, 6, 7], n: { x: 0, y: 1, z: 0 } },  // top
    { idx: [3, 7, 6, 2], n: { x: -sin, y: 0, z: cos } },  // front
    { idx: [1, 5, 4, 0], n: { x: sin, y: 0, z: -cos } },  // back
    { idx: [2, 6, 5, 1], n: { x: cos, y: 0, z: sin } },   // right
    { idx: [0, 4, 7, 3], n: { x: -cos, y: 0, z: -sin } }  // left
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

class Viewer3DEngine {
  constructor() {
    this.canvas = document.getElementById("v3d-canvas");
    if (!this.canvas) return;
    this.stage = document.getElementById("v3d-stage");
    this.ctx = this.canvas.getContext("2d");

    // Camera state
    this.yawDeg = 42;
    this.pitchDeg = 28;
    this.distance = 26;
    this.ortho = false;
    this.autoSpin = false;

    // Scene parameters
    this.wallHeight = 3.0;
    this.floors = 1;
    this.renderMode = "solid"; // solid | wireframe | xray
    this.showRoof = false;
    this.showFurniture = true;
    this.showGrid = true;
    this.sunAzimuthDeg = 48;
    this.lightBg = false;

    // Plan items & model bounds
    this.items = [];
    this.center = { x: 0, z: 0 };
    this.bounds = { minX: 0, maxX: 12, minZ: 0, maxZ: 10 };
    this.faces = [];
    this.sourceLabel = "CAD Autosave";

    // Pointer state
    this.dragging = false;
    this.lastPtr = { x: 0, y: 0 };
    this.rafId = null;

    this.loadPlan();
    this.rebuildGeometry();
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
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;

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
    this.distance = Math.max(14, span * 1.95);
  }

  palette() {
    if (this.lightBg) {
      return {
        bgTop: "#e6eef6",
        bgBot: "#f8fafc",
        grid: "rgba(15, 59, 92, 0.14)",
        slab: "#cbd5e1",
        slabStroke: "#64748b",
        wall: "#e2e8f0",
        wallStroke: "#334155",
        column: "#d97706",
        columnStroke: "#78350f",
        window: "#38bdf8",
        windowStroke: "#0369a1",
        door: "#b45309",
        doorStroke: "#451a03",
        roof: "#475569",
        roofStroke: "#0f172a",
        furniture: "#94a3b8",
        furnStroke: "#334155",
        wire: "#0f3b5c"
      };
    }
    return {
      bgTop: "#061524",
      bgBot: "#0d253d",
      grid: "rgba(56, 189, 248, 0.16)",
      slab: "#1e3a52",
      slabStroke: "#38bdf8",
      wall: "#cbd5e1",
      wallStroke: "#64748b",
      column: "#f59e0b",
      columnStroke: "#fde68a",
      window: "#0ea5e9",
      windowStroke: "#bae6fd",
      door: "#d97706",
      doorStroke: "#fed7aa",
      roof: "#334155",
      roofStroke: "#f59e0b",
      furniture: "#38bdf8",
      furnStroke: "#e0f2fe",
      wire: "#38bdf8"
    };
  }

  rebuildGeometry() {
    const pal = this.palette();
    const faces = [];
    const cx0 = this.center.x;
    const cz0 = this.center.z;
    const slabThick = 0.22;
    const h = this.wallHeight;

    // Ground site pad
    const padW = (this.bounds.maxX - this.bounds.minX) + 1.8;
    const padD = (this.bounds.maxZ - this.bounds.minZ) + 1.8;
    faces.push(
      ...makeBoxFaces(0, -slabThick, 0, padW, slabThick, padD, 0, pal.slab, pal.slabStroke, "slab", 1)
    );

    for (let fl = 0; fl < this.floors; fl++) {
      const baseY = fl * (h + slabThick);

      // Inter-floor slab for upper levels
      if (fl > 0) {
        faces.push(
          ...makeBoxFaces(
            0,
            baseY - slabThick,
            0,
            this.bounds.maxX - this.bounds.minX + 0.35,
            slabThick,
            this.bounds.maxZ - this.bounds.minZ + 0.35,
            0,
            pal.slab,
            pal.slabStroke,
            "slab",
            0.98
          )
        );
      }

      // Rooms (thin colored floor plates)
      this.items
        .filter((it) => it.type === "room")
        .forEach((rm) => {
          const w = Math.abs(rm.w) / PPM;
          const d = Math.abs(rm.h) / PPM;
          const rx = (rm.x + rm.w / 2) / PPM - cx0;
          const rz = (rm.y + rm.h / 2) / PPM - cz0;
          faces.push(...makeBoxFaces(rx, baseY, rz, w, 0.04, d, 0, "#0ea5e9", "#7dd3fc", "room", 0.22));
        });

      // Walls (extruded segments)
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
          faces.push(...makeBoxFaces((x1 + x2) / 2, baseY, (z1 + z2) / 2, len, h, th, rotY, pal.wall, pal.wallStroke, "wall", 0.96));
        });

      // Structural Columns
      this.items
        .filter((it) => it.type === "column")
        .forEach((col) => {
          const sz = Math.max(0.28, col.size || 0.35);
          faces.push(...makeBoxFaces(col.x / PPM - cx0, baseY, col.y / PPM - cz0, sz, h + 0.06, sz, 0, pal.column, pal.columnStroke, "column", 1));
        });

      // Doors
      this.items
        .filter((it) => it.type === "door")
        .forEach((dr) => {
          const dw = Math.max(0.8, dr.width || 0.9);
          const rotY = -((dr.rotation || 0) * Math.PI) / 180;
          faces.push(...makeBoxFaces(dr.x / PPM - cx0, baseY, dr.y / PPM - cz0, dw, Math.min(2.15, h * 0.78), 0.3, rotY, pal.door, pal.doorStroke, "door", 1));
        });

      // Windows
      this.items
        .filter((it) => it.type === "window")
        .forEach((win) => {
          const ww = Math.max(0.9, win.width || 1.5);
          const rotY = -((win.rotation || 0) * Math.PI) / 180;
          faces.push(...makeBoxFaces(win.x / PPM - cx0, baseY + h * 0.34, win.y / PPM - cz0, ww, Math.min(1.35, h * 0.45), 0.32, rotY, pal.window, pal.windowStroke, "window", 0.74));
        });

      // Staircases (stepped treads)
      this.items
        .filter((it) => it.type === "stairs")
        .forEach((st) => {
          const sw = Math.max(0.8, st.w / PPM);
          const sd = Math.max(1.2, st.h / PPM);
          const sx = st.x / PPM + sw / 2 - cx0;
          const steps = 8;
          for (let s = 0; s < steps; s++) {
            const stepH = ((s + 1) / steps) * h;
            const stepD = sd / steps;
            const sz = st.y / PPM + (s + 0.5) * stepD - cz0;
            faces.push(...makeBoxFaces(sx, baseY, sz, sw, stepH, stepD, 0, pal.column, pal.columnStroke, "stairs", 0.92));
          }
        });

      // Furniture blocks (optional toggle)
      if (this.showFurniture) {
        this.items
          .filter((it) => it.type === "furniture")
          .forEach((f) => {
            const fw = Math.max(0.4, f.w / PPM);
            const fd = Math.max(0.4, f.h / PPM);
            const fh = f.kind === "island" ? 0.92 : f.kind === "table" || f.kind === "desk" ? 0.78 : f.kind === "bed" ? 0.55 : 0.72;
            faces.push(...makeBoxFaces(f.x / PPM + fw / 2 - cx0, baseY + 0.04, f.y / PPM + fd / 2 - cz0, fw, fh, fd, 0, pal.furniture, pal.furnStroke, "furniture", 0.85));
          });
      }
    }

    // Optional Roof Slab + Parapet Cap
    if (this.showRoof) {
      const topY = this.floors * (h + slabThick) - slabThick;
      const rw = this.bounds.maxX - this.bounds.minX + 0.9;
      const rd = this.bounds.maxZ - this.bounds.minZ + 0.9;
      faces.push(...makeBoxFaces(0, topY, 0, rw, 0.28, rd, 0, pal.roof, pal.roofStroke, "roof", 0.94));
      faces.push(...makeBoxFaces(0, topY + 0.28, -rd / 2 + 0.14, rw, 0.45, 0.28, 0, pal.column, pal.roofStroke, "roof", 0.95));
      faces.push(...makeBoxFaces(0, topY + 0.28, rd / 2 - 0.14, rw, 0.45, 0.28, 0, pal.column, pal.roofStroke, "roof", 0.95));
    }

    this.faces = faces;
  }

  getCameraBasis() {
    const yaw = (this.yawDeg * Math.PI) / 180;
    const pitch = (this.pitchDeg * Math.PI) / 180;
    const targetY = (this.floors * this.wallHeight) * 0.42;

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

    const fov = minDim * 0.92;
    const safeZ = Math.max(0.6, vz);
    return {
      x: this.viewW / 2 + (vx * fov) / safeZ,
      y: this.viewH / 2 - (vy * fov) / safeZ,
      z: vz
    };
  }

  render() {
    const ctx = this.ctx;
    if (!ctx || !this.viewW) return;
    const pal = this.palette();

    // Sky / backdrop gradient
    const bg = ctx.createLinearGradient(0, 0, 0, this.viewH);
    bg.addColorStop(0, pal.bgTop);
    bg.addColorStop(1, pal.bgBot);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    const basis = this.getCameraBasis();

    // Draw ground reference grid
    if (this.showGrid) {
      ctx.save();
      ctx.strokeStyle = pal.grid;
      ctx.lineWidth = 1;
      const extent = 14;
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
      // Subtle X/Z world axes
      const ox = this.project({ x: 0, y: -0.21, z: 0 }, basis);
      const ax = this.project({ x: 4, y: -0.21, z: 0 }, basis);
      const az = this.project({ x: 0, y: -0.21, z: 4 }, basis);
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#f59e0b";
      ctx.beginPath(); ctx.moveTo(ox.x, ox.y); ctx.lineTo(ax.x, ax.y); ctx.stroke();
      ctx.strokeStyle = "#0ea5e9";
      ctx.beginPath(); ctx.moveTo(ox.x, ox.y); ctx.lineTo(az.x, az.y); ctx.stroke();
      ctx.restore();
    }

    // Sun direction vector from azimuth slider
    const sunAz = (this.sunAzimuthDeg * Math.PI) / 180;
    const sunDir = vNorm({ x: Math.cos(sunAz), y: 0.72, z: Math.sin(sunAz) });

    // Project & depth-sort faces (Painter's Algorithm)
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
        ctx.strokeStyle = f.tag === "column" || f.tag === "door" ? "#f59e0b" : pal.wire;
        ctx.lineWidth = f.tag === "room" ? 0.6 : 1.1;
        ctx.stroke();
      } else {
        const diff = Math.max(0, vDot(f.normal, sunDir));
        const brightness = 0.48 + diff * 0.58;
        const alpha = this.renderMode === "xray" ? Math.min(0.28, f.alpha * 0.35) : f.alpha;
        ctx.fillStyle = shadeColor(f.rgb, brightness, alpha);
        ctx.fill();
        ctx.strokeStyle = f.stroke;
        ctx.lineWidth = this.renderMode === "xray" ? 0.85 : 0.75;
        ctx.stroke();
      }
    });

    // Update live HUD readout
    const hud = document.getElementById("v3d-hud-angles");
    if (hud) {
      const yNorm = ((Math.round(this.yawDeg) % 360) + 360) % 360;
      hud.textContent = `YAW: ${yNorm}°  •  PITCH: ${Math.round(this.pitchDeg)}°  •  ${this.ortho ? "ORTHO" : "PERSP"}`;
    }
  }

  startLoop() {
    const tick = () => {
      if (this.autoSpin && !this.dragging) {
        this.yawDeg = (this.yawDeg + 0.35) % 360;
      }
      this.render();
      this.rafId = requestAnimationFrame(tick);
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
    const spinBtn = document.getElementById("v3d-spin-btn");
    if (spinBtn) spinBtn.classList.remove("is-active");
    document.querySelectorAll("[data-v3d-preset]").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.v3dPreset === key);
    });
    this.render();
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

    // Touch orbit support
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

    // Scroll zoom
    this.canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      this.distance = Math.max(7, Math.min(68, this.distance * (e.deltaY > 0 ? 1.09 : 0.92)));
    }, { passive: false });

    this.stage.style.cursor = "grab";
  }

  bindUI() {
    document.querySelectorAll("[data-v3d-preset]").forEach((btn) => {
      btn.addEventListener("click", () => this.setPreset(btn.dataset.v3dPreset));
    });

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
      this.rebuildGeometry();
    });

    document.getElementById("v3d-reload-studio")?.addEventListener("click", () => {
      this.loadPlan();
      showToast("Synced with CAD Studio", "Loaded your latest 2D floor plan into 3D.", "success");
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
      // Export clean Wavefront .OBJ mesh usable in Blender, SketchUp, AutoCAD & Windows 3D Viewer!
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
      showToast("3D .OBJ Exported", "Open this mesh directly in Blender, SketchUp, or AutoCAD!", "success");
    });

    document.getElementById("v3d-zoom-in")?.addEventListener("click", () => {
      this.distance = Math.max(7, this.distance * 0.84);
    });

    document.getElementById("v3d-zoom-out")?.addEventListener("click", () => {
      this.distance = Math.min(68, this.distance * 1.18);
    });

    window.addEventListener("resize", () => this.resize());
  }
}

document.addEventListener("DOMContentLoaded", () => new Viewer3DEngine());