/* ==========================================================================
   ApexStruct Studio — Interactive 2D CAD & Floor Plan Canvas Engine
   Scale: 1 meter = 40 world pixels • Full Undo/Redo, Layers, Snap, Pan/Zoom,
   Auto Area/Wall Calc, Templates, Blueprint/Paper Themes, JSON/PNG/SVG Export
   ========================================================================== */

import { downloadFile, escapeHtml, formatMoney, showToast } from "../core/ui.js";

const PPM = 40; // World pixels per meter
const STORAGE_KEY = "apex_cad_autosave_v1";
const MAX_HISTORY = 60;

/* Preset Architectural Templates (world coordinates in meters * PPM) */
function createVillaTemplate() {
  const m = (v) => v * PPM;
  return [
    // Rooms
    { id: "rm-1", type: "room", layer: "rooms", x: m(0), y: m(0), w: m(6.5), h: m(5.5), label: "Living & Lounge", fill: "rgba(56,189,248,0.12)" },
    { id: "rm-2", type: "room", layer: "rooms", x: m(6.5), y: m(0), w: m(5.0), h: m(5.5), label: "Kitchen & Dining", fill: "rgba(245,158,11,0.12)" },
    { id: "rm-3", type: "room", layer: "rooms", x: m(0), y: m(5.5), w: m(4.5), h: m(4.5), label: "Master Suite", fill: "rgba(16,185,129,0.12)" },
    { id: "rm-4", type: "room", layer: "rooms", x: m(4.5), y: m(5.5), w: m(3.0), h: m(4.5), label: "Master Bath & WIC", fill: "rgba(148,163,184,0.14)" },
    { id: "rm-5", type: "room", layer: "rooms", x: m(7.5), y: m(5.5), w: m(4.0), h: m(4.5), label: "Bedroom 2", fill: "rgba(168,85,247,0.12)" },
    // Exterior Walls
    { id: "w-1", type: "wall", layer: "walls", x1: m(0), y1: m(0), x2: m(11.5), y2: m(0), thickness: 0.25 },
    { id: "w-2", type: "wall", layer: "walls", x1: m(11.5), y1: m(0), x2: m(11.5), y2: m(10), thickness: 0.25 },
    { id: "w-3", type: "wall", layer: "walls", x1: m(11.5), y1: m(10), x2: m(0), y2: m(10), thickness: 0.25 },
    { id: "w-4", type: "wall", layer: "walls", x1: m(0), y1: m(10), x2: m(0), y2: m(0), thickness: 0.25 },
    // Interior Walls
    { id: "w-5", type: "wall", layer: "walls", x1: m(0), y1: m(5.5), x2: m(11.5), y2: m(5.5), thickness: 0.15 },
    { id: "w-6", type: "wall", layer: "walls", x1: m(6.5), y1: m(0), x2: m(6.5), y2: m(5.5), thickness: 0.15 },
    { id: "w-7", type: "wall", layer: "walls", x1: m(4.5), y1: m(5.5), x2: m(4.5), y2: m(10), thickness: 0.15 },
    { id: "w-8", type: "wall", layer: "walls", x1: m(7.5), y1: m(5.5), x2: m(7.5), y2: m(10), thickness: 0.15 },
    // Columns
    { id: "c-1", type: "column", layer: "structure", x: m(0), y: m(0), size: 0.35 },
    { id: "c-2", type: "column", layer: "structure", x: m(6.5), y: m(0), size: 0.35 },
    { id: "c-3", type: "column", layer: "structure", x: m(11.5), y: m(0), size: 0.35 },
    { id: "c-4", type: "column", layer: "structure", x: m(0), y: m(5.5), size: 0.35 },
    { id: "c-5", type: "column", layer: "structure", x: m(11.5), y: m(5.5), size: 0.35 },
    { id: "c-6", type: "column", layer: "structure", x: m(0), y: m(10), size: 0.35 },
    { id: "c-7", type: "column", layer: "structure", x: m(11.5), y: m(10), size: 0.35 },
    // Doors
    { id: "d-1", type: "door", layer: "openings", x: m(3.2), y: m(0), width: 1.1, rotation: 0 },
    { id: "d-2", type: "door", layer: "openings", x: m(3.5), y: m(5.5), width: 0.9, rotation: 0 },
    { id: "d-3", type: "door", layer: "openings", x: m(8.5), y: m(5.5), width: 0.9, rotation: 0 },
    { id: "d-4", type: "door", layer: "openings", x: m(4.5), y: m(7.2), width: 0.8, rotation: 90 },
    // Windows
    { id: "win-1", type: "window", layer: "openings", x: m(1.6), y: m(0), width: 1.8, rotation: 0 },
    { id: "win-2", type: "window", layer: "openings", x: m(9.0), y: m(0), width: 2.0, rotation: 0 },
    { id: "win-3", type: "window", layer: "openings", x: m(11.5), y: m(2.8), width: 2.2, rotation: 90 },
    { id: "win-4", type: "window", layer: "openings", x: m(2.2), y: m(10), width: 2.0, rotation: 0 },
    { id: "win-5", type: "window", layer: "openings", x: m(9.5), y: m(10), width: 1.8, rotation: 0 },
    // Furniture
    { id: "f-1", type: "furniture", layer: "furniture", kind: "sofa", label: "L-Sofa", x: m(1.1), y: m(1.8), w: m(2.6), h: m(1.1), rotation: 0 },
    { id: "f-2", type: "furniture", layer: "furniture", kind: "table", label: "Dining 6p", x: m(7.6), y: m(2.8), w: m(2.0), h: m(1.0), rotation: 0 },
    { id: "f-3", type: "furniture", layer: "furniture", kind: "island", label: "Island", x: m(7.6), y: m(0.9), w: m(2.4), h: m(0.85), rotation: 0 },
    { id: "f-4", type: "furniture", layer: "furniture", kind: "bed", label: "King Bed", x: m(1.1), y: m(6.9), w: m(2.0), h: m(2.1), rotation: 0 },
    { id: "f-5", type: "furniture", layer: "furniture", kind: "bed", label: "Queen Bed", x: m(8.6), y: m(6.9), w: m(1.8), h: m(2.0), rotation: 0 },
    // Dimensions
    { id: "dim-1", type: "dimension", layer: "dimensions", x1: m(0), y1: m(-1.1), x2: m(11.5), y2: m(-1.1) },
    { id: "dim-2", type: "dimension", layer: "dimensions", x1: m(-1.1), y1: m(0), x2: m(-1.1), y2: m(10) }
  ];
}

function createOfficeTemplate() {
  const m = (v) => v * PPM;
  return [
    { id: "o-rm1", type: "room", layer: "rooms", x: m(0), y: m(0), w: m(8), h: m(6), label: "Open Workspace", fill: "rgba(56,189,248,0.12)" },
    { id: "o-rm2", type: "room", layer: "rooms", x: m(8), y: m(0), w: m(5), h: m(6), label: "Boardroom 12p", fill: "rgba(245,158,11,0.12)" },
    { id: "o-rm3", type: "room", layer: "rooms", x: m(0), y: m(6), w: m(4), h: m(3.5), label: "Reception", fill: "rgba(16,185,129,0.12)" },
    { id: "o-rm4", type: "room", layer: "rooms", x: m(4), y: m(6), w: m(4), h: m(3.5), label: "Server & Print", fill: "rgba(148,163,184,0.15)" },
    { id: "o-rm5", type: "room", layer: "rooms", x: m(8), y: m(6), w: m(5), h: m(3.5), label: "Director Suite", fill: "rgba(168,85,247,0.12)" },
    { id: "o-w1", type: "wall", layer: "walls", x1: m(0), y1: m(0), x2: m(13), y2: m(0), thickness: 0.25 },
    { id: "o-w2", type: "wall", layer: "walls", x1: m(13), y1: m(0), x2: m(13), y2: m(9.5), thickness: 0.25 },
    { id: "o-w3", type: "wall", layer: "walls", x1: m(13), y1: m(9.5), x2: m(0), y2: m(9.5), thickness: 0.25 },
    { id: "o-w4", type: "wall", layer: "walls", x1: m(0), y1: m(9.5), x2: m(0), y2: m(0), thickness: 0.25 },
    { id: "o-w5", type: "wall", layer: "walls", x1: m(0), y1: m(6), x2: m(13), y2: m(6), thickness: 0.15 },
    { id: "o-w6", type: "wall", layer: "walls", x1: m(8), y1: m(0), x2: m(8), y2: m(9.5), thickness: 0.15 },
    { id: "o-w7", type: "wall", layer: "walls", x1: m(4), y1: m(6), x2: m(4), y2: m(9.5), thickness: 0.15 },
    { id: "o-d1", type: "door", layer: "openings", x: m(2), y: m(9.5), width: 1.4, rotation: 0 },
    { id: "o-d2", type: "door", layer: "openings", x: m(8), y: m(3), width: 1.0, rotation: 90 },
    { id: "o-d3", type: "door", layer: "openings", x: m(9.5), y: m(6), width: 0.9, rotation: 0 },
    { id: "o-f1", type: "furniture", layer: "furniture", kind: "table", label: "Conf Table", x: m(9.0), y: m(1.8), w: m(3.0), h: m(1.4), rotation: 0 },
    { id: "o-f2", type: "furniture", layer: "furniture", kind: "desk", label: "Pod A", x: m(1.2), y: m(1.2), w: m(2.4), h: m(1.2), rotation: 0 },
    { id: "o-f3", type: "furniture", layer: "furniture", kind: "desk", label: "Pod B", x: m(4.6), y: m(1.2), w: m(2.4), h: m(1.2), rotation: 0 },
    { id: "o-dim1", type: "dimension", layer: "dimensions", x1: m(0), y1: m(-1.0), x2: m(13), y2: m(-1.0) },
    { id: "o-dim2", type: "dimension", layer: "dimensions", x1: m(-1.0), y1: m(0), x2: m(-1.0), y2: m(9.5) }
  ];
}

function createStudioAptTemplate() {
  const m = (v) => v * PPM;
  return [
    { id: "s-rm1", type: "room", layer: "rooms", x: m(0), y: m(0), w: m(6), h: m(5), label: "Living / Sleeping", fill: "rgba(56,189,248,0.12)" },
    { id: "s-rm2", type: "room", layer: "rooms", x: m(6), y: m(0), w: m(2.5), h: m(3), label: "Kitchenette", fill: "rgba(245,158,11,0.12)" },
    { id: "s-rm3", type: "room", layer: "rooms", x: m(6), y: m(3), w: m(2.5), h: m(2), label: "Bath", fill: "rgba(148,163,184,0.15)" },
    { id: "s-w1", type: "wall", layer: "walls", x1: m(0), y1: m(0), x2: m(8.5), y2: m(0), thickness: 0.2 },
    { id: "s-w2", type: "wall", layer: "walls", x1: m(8.5), y1: m(0), x2: m(8.5), y2: m(5), thickness: 0.2 },
    { id: "s-w3", type: "wall", layer: "walls", x1: m(8.5), y1: m(5), x2: m(0), y2: m(5), thickness: 0.2 },
    { id: "s-w4", type: "wall", layer: "walls", x1: m(0), y1: m(5), x2: m(0), y2: m(0), thickness: 0.2 },
    { id: "s-w5", type: "wall", layer: "walls", x1: m(6), y1: m(0), x2: m(6), y2: m(5), thickness: 0.12 },
    { id: "s-w6", type: "wall", layer: "walls", x1: m(6), y1: m(3), x2: m(8.5), y2: m(3), thickness: 0.12 },
    { id: "s-d1", type: "door", layer: "openings", x: m(4.4), y: m(5), width: 0.9, rotation: 0 },
    { id: "s-win1", type: "window", layer: "openings", x: m(2.8), y: m(0), width: 2.2, rotation: 0 },
    { id: "s-f1", type: "furniture", layer: "furniture", kind: "bed", label: "Queen Bed", x: m(0.8), y: m(0.9), w: m(1.8), h: m(2.0), rotation: 0 },
    { id: "s-f2", type: "furniture", layer: "furniture", kind: "sofa", label: "Sofa", x: m(3.3), y: m(3.0), w: m(2.0), h: m(0.9), rotation: 0 },
    { id: "s-dim1", type: "dimension", layer: "dimensions", x1: m(0), y1: m(-0.9), x2: m(8.5), y2: m(-0.9) }
  ];
}

const FURNITURE_PRESETS = {
  sofa: { label: "Sofa 3p", w: 2.2, h: 0.95 },
  bed: { label: "Queen Bed", w: 1.8, h: 2.0 },
  table: { label: "Dining Table", w: 2.0, h: 1.0 },
  island: { label: "Kitchen Island", w: 2.2, h: 0.85 },
  desk: { label: "Work Desk", w: 1.6, h: 0.8 },
  bath: { label: "Bath / WC", w: 1.6, h: 0.8 }
};

class CadStudioEngine {
  constructor() {
    this.canvas = document.getElementById("cad-canvas");
    if (!this.canvas) return;
    this.stage = document.getElementById("cad-stage");
    this.ctx = this.canvas.getContext("2d");

    // Viewport state
    this.zoom = 1.0;
    this.panX = 140;
    this.panY = 110;
    this.snapMeters = 0.5;
    this.snapEnabled = true;
    this.lightSheet = false;
    this.tool = "select";
    this.furnitureKind = "sofa";
    this.placementRotation = 0;

    // Layers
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

    // Scene state & Undo/Redo
    this.items = [];
    this.selectedId = null;
    this.history = [];
    this.historyIdx = -1;

    // Interaction state
    this.isPanning = false;
    this.isDraggingItem = false;
    this.dragOffset = { x: 0, y: 0 };
    this.panStart = { x: 0, y: 0 };
    this.drawStart = null;
    this.pointerWorld = { x: 0, y: 0 };
    this.spaceDown = false;

    this.loadInitial();
    this.bindControls();
    this.bindCanvasEvents();
    this.resize();
    this.fitToView();
    this.renderLayersPanel();
    this.renderInspector();
    this.updateStats();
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
    this.items = createVillaTemplate();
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
        furnitureFill: "rgba(148,163,184,0.22)",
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
      furnitureFill: "rgba(56,189,248,0.14)",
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
    return {
      x: (sx - this.panX) / this.zoom,
      y: (sy - this.panY) / this.zoom
    };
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
    return {
      sx,
      sy,
      wx: this.snap(raw.x),
      wy: this.snap(raw.y),
      rawX: raw.x,
      rawY: raw.y
    };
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
        minX = Math.min(minX, it.x1, it.x2);
        minY = Math.min(minY, it.y1, it.y2);
        maxX = Math.max(maxX, it.x1, it.x2);
        maxY = Math.max(maxY, it.y1, it.y2);
      } else if (it.w && it.h) {
        minX = Math.min(minX, it.x);
        minY = Math.min(minY, it.y);
        maxX = Math.max(maxX, it.x + it.w);
        maxY = Math.max(maxY, it.y + it.h);
      } else {
        minX = Math.min(minX, it.x - 20);
        minY = Math.min(minY, it.y - 20);
        maxX = Math.max(maxX, it.x + 20);
        maxY = Math.max(maxY, it.y + 20);
      }
    });
    const bw = Math.max(200, maxX - minX + 120);
    const bh = Math.max(200, maxY - minY + 120);
    this.zoom = Math.max(0.4, Math.min(1.6, Math.min(this.viewW / bw, this.viewH / bh)));
    this.panX = (this.viewW - (maxX - minX) * this.zoom) / 2 - minX * this.zoom;
    this.panY = (this.viewH - (maxY - minY) * this.zoom) / 2 - minY * this.zoom;
    this.updateZoomLabel();
    this.render();
  }

  updateZoomLabel() {
    const lbl = document.getElementById("cad-zoom-label");
    if (lbl) lbl.textContent = `${Math.round(this.zoom * 100)}%`;
  }

  /* Hit-testing for Select Tool */
  hitTest(x, y) {
    // Check top-down priority: openings, columns, furniture, walls, dimensions, rooms
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      if (!this.layers[it.layer]) continue;

      if (it.type === "column") {
        const half = ((it.size || 0.35) * PPM) / 2 + 6;
        if (Math.abs(x - it.x) <= half && Math.abs(y - it.y) <= half) return it;
      } else if (it.type === "door" || it.type === "window") {
        const r = Math.max(22, ((it.width || 1) * PPM) / 2);
        if (Math.hypot(x - it.x, y - it.y) <= r) return it;
      } else if (it.type === "furniture" || it.type === "stairs") {
        if (x >= it.x && x <= it.x + it.w && y >= it.y && y <= it.y + it.h) return it;
      } else if (it.type === "wall" || it.type === "dimension") {
        const dist = pointToSegmentDistance(x, y, it.x1, it.y1, it.x2, it.y2);
        if (dist <= 10) return it;
      } else if (it.type === "room") {
        if (x >= it.x && x <= it.x + it.w && y >= it.y && y <= it.y + it.h) return it;
      }
    }
    return null;
  }

  /* Main Render Pipeline */
  render() {
    const ctx = this.ctx;
    const c = this.themeColors();
    ctx.save();
    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    ctx.translate(this.panX, this.panY);
    ctx.scale(this.zoom, this.zoom);

    if (this.layers.grid) this.drawGrid(ctx, c);

    const drawOrder = ["rooms", "furniture", "walls", "structure", "openings", "dimensions"];
    drawOrder.forEach((layerName) => {
      if (!this.layers[layerName]) return;
      this.items
        .filter((it) => it.layer === layerName)
        .forEach((it) => this.drawItem(ctx, it, c, it.id === this.selectedId));
    });

    // Active rubberband preview while drawing
    if (this.drawStart) {
      this.drawPreview(ctx, c);
    }

    ctx.restore();
  }

  drawGrid(ctx, c) {
    const minor = PPM * 0.5;
    const major = PPM * 2.0;
    const startX = Math.floor((-this.panX / this.zoom - 200) / minor) * minor;
    const startY = Math.floor((-this.panY / this.zoom - 200) / minor) * minor;
    const endX = startX + this.viewW / this.zoom + 400;
    const endY = startY + this.viewH / this.zoom + 400;

    ctx.beginPath();
    ctx.strokeStyle = c.gridMinor;
    ctx.lineWidth = 1 / this.zoom;
    for (let x = startX; x <= endX; x += minor) {
      ctx.moveTo(x, startY);
      ctx.lineTo(x, endY);
    }
    for (let y = startY; y <= endY; y += minor) {
      ctx.moveTo(startX, y);
      ctx.lineTo(endX, y);
    }
    ctx.stroke();

    const majStartX = Math.floor(startX / major) * major;
    const majStartY = Math.floor(startY / major) * major;
    ctx.beginPath();
    ctx.strokeStyle = c.gridMajor;
    ctx.lineWidth = 1.2 / this.zoom;
    for (let x = majStartX; x <= endX; x += major) {
      ctx.moveTo(x, startY);
      ctx.lineTo(x, endY);
    }
    for (let y = majStartY; y <= endY; y += major) {
      ctx.moveTo(startX, y);
      ctx.lineTo(endX, y);
    }
    ctx.stroke();

    // Origin crosshair
    ctx.strokeStyle = "rgba(245,158,11,0.45)";
    ctx.lineWidth = 1.5 / this.zoom;
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.lineTo(18, 0);
    ctx.moveTo(0, -18);
    ctx.lineTo(0, 18);
    ctx.stroke();
  }

  drawItem(ctx, it, c, selected) {
    ctx.save();
    if (it.type === "room") {
      ctx.fillStyle = it.fill || "rgba(56,189,248,0.12)";
      ctx.fillRect(it.x, it.y, it.w, it.h);
      ctx.strokeStyle = selected ? c.selection : "rgba(56,189,248,0.35)";
      ctx.lineWidth = selected ? 2.5 : 1;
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
      ctx.strokeStyle = selected ? c.selection : c.wall;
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
      ctx.fillStyle = selected ? c.selection : c.column;
      ctx.fillRect(it.x - sz / 2, it.y - sz / 2, sz, sz);
      ctx.strokeStyle = c.wallStroke;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(it.x - sz / 2, it.y - sz / 2, sz, sz);
      ctx.beginPath();
      ctx.moveTo(it.x - sz / 2, it.y - sz / 2);
      ctx.lineTo(it.x + sz / 2, it.y + sz / 2);
      ctx.moveTo(it.x + sz / 2, it.y - sz / 2);
      ctx.lineTo(it.x - sz / 2, it.y + sz / 2);
      ctx.stroke();
    } else if (it.type === "door") {
      const w = (it.width || 0.9) * PPM;
      ctx.translate(it.x, it.y);
      ctx.rotate(((it.rotation || 0) * Math.PI) / 180);
      // Clear backing gap
      ctx.fillStyle = c.bg;
      ctx.fillRect(-w / 2, -6, w, 12);
      // Door leaf + swing arc
      ctx.strokeStyle = selected ? c.selection : c.opening;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-w / 2, 0);
      ctx.lineTo(-w / 2, w);
      ctx.stroke();
      ctx.beginPath();
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1.3;
      ctx.arc(-w / 2, 0, w, 0, Math.PI / 2);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (it.type === "window") {
      const w = (it.width || 1.5) * PPM;
      ctx.translate(it.x, it.y);
      ctx.rotate(((it.rotation || 0) * Math.PI) / 180);
      ctx.fillStyle = c.bg;
      ctx.fillRect(-w / 2, -6, w, 12);
      ctx.strokeStyle = selected ? c.selection : c.opening;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(-w / 2, -5, w, 10);
      ctx.beginPath();
      ctx.moveTo(-w / 2, 0);
      ctx.lineTo(w / 2, 0);
      ctx.stroke();
    } else if (it.type === "stairs") {
      ctx.fillStyle = c.furnitureFill;
      ctx.fillRect(it.x, it.y, it.w, it.h);
      ctx.strokeStyle = selected ? c.selection : c.wallStroke;
      ctx.lineWidth = selected ? 2.2 : 1.4;
      ctx.strokeRect(it.x, it.y, it.w, it.h);
      const steps = Math.max(5, Math.floor(it.h / 12));
      for (let i = 1; i < steps; i++) {
        const sy = it.y + (it.h * i) / steps;
        ctx.beginPath();
        ctx.moveTo(it.x, sy);
        ctx.lineTo(it.x + it.w, sy);
        ctx.stroke();
      }
      ctx.strokeStyle = c.dim;
      ctx.beginPath();
      ctx.moveTo(it.x + it.w / 2, it.y + it.h - 10);
      ctx.lineTo(it.x + it.w / 2, it.y + 10);
      ctx.lineTo(it.x + it.w / 2 - 7, it.y + 20);
      ctx.moveTo(it.x + it.w / 2, it.y + 10);
      ctx.lineTo(it.x + it.w / 2 + 7, it.y + 20);
      ctx.stroke();
    } else if (it.type === "furniture") {
      ctx.fillStyle = c.furnitureFill;
      ctx.fillRect(it.x, it.y, it.w, it.h);
      ctx.strokeStyle = selected ? c.selection : c.furnitureStroke;
      ctx.lineWidth = selected ? 2.2 : 1.3;
      ctx.strokeRect(it.x, it.y, it.w, it.h);
      if (this.layers.labels) {
        ctx.fillStyle = c.roomText;
        ctx.font = "600 10px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(it.label || it.kind, it.x + it.w / 2, it.y + it.h / 2);
      }
    } else if (it.type === "dimension") {
      const len = (Math.hypot(it.x2 - it.x1, it.y2 - it.y1) / PPM).toFixed(2);
      const angle = Math.atan2(it.y2 - it.y1, it.x2 - it.x1);
      ctx.strokeStyle = selected ? "#fff" : c.dim;
      ctx.fillStyle = selected ? "#fff" : c.dim;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(it.x1, it.y1);
      ctx.lineTo(it.x2, it.y2);
      ctx.stroke();
      // End ticks
      [
        [it.x1, it.y1],
        [it.x2, it.y2]
      ].forEach(([px, py]) => {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.moveTo(0, -8);
        ctx.lineTo(0, 8);
        ctx.moveTo(-4, 4);
        ctx.lineTo(4, -4);
        ctx.stroke();
        ctx.restore();
      });
      // Measurement text
      const mx = (it.x1 + it.x2) / 2;
      const my = (it.y1 + it.y2) / 2;
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(Math.abs(angle) > Math.PI / 2 ? angle + Math.PI : angle);
      ctx.fillStyle = c.bg;
      ctx.fillRect(-26, -16, 52, 16);
      ctx.fillStyle = c.dim;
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
    ctx.strokeStyle = c.selection;
    ctx.fillStyle = "rgba(245,158,11,0.18)";
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);

    if (this.tool === "wall" || this.tool === "dimension") {
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      const dist = (Math.hypot(p.x - s.x, p.y - s.y) / PPM).toFixed(2);
      ctx.setLineDash([]);
      ctx.fillStyle = c.selection;
      ctx.font = "700 12px monospace";
      ctx.fillText(`${dist} m`, (s.x + p.x) / 2 + 8, (s.y + p.y) / 2 - 8);
    } else if (this.tool === "room" || this.tool === "stairs") {
      const rx = Math.min(s.x, p.x);
      const ry = Math.min(s.y, p.y);
      const rw = Math.abs(p.x - s.x);
      const rh = Math.abs(p.y - s.y);
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeRect(rx, ry, rw, rh);
      const wM = (rw / PPM).toFixed(1);
      const hM = (rh / PPM).toFixed(1);
      const area = ((rw / PPM) * (rh / PPM)).toFixed(1);
      ctx.setLineDash([]);
      ctx.fillStyle = c.selection;
      ctx.font = "700 12px monospace";
      ctx.textAlign = "center";
      ctx.fillText(`${wM}×${hM} m (${area} m²)`, rx + rw / 2, ry + rh / 2);
    }
    ctx.restore();
  }

  /* Bind UI Toolbar & Buttons */
  bindControls() {
    document.querySelectorAll("[data-cad-tool]").forEach((btn) => {
      btn.addEventListener("click", () => this.setTool(btn.dataset.cadTool));
    });

    document.getElementById("cad-furniture-kind")?.addEventListener("change", (e) => {
      this.furnitureKind = e.target.value;
      this.setTool("furniture");
    });

    document.getElementById("cad-snap-toggle")?.addEventListener("change", (e) => {
      this.snapEnabled = e.target.checked;
    });

    document.getElementById("cad-snap-size")?.addEventListener("change", (e) => {
      this.snapMeters = Number(e.target.value) || 0.5;
    });

    document.getElementById("cad-sheet-toggle")?.addEventListener("click", () => {
      this.lightSheet = !this.lightSheet;
      this.stage?.classList.toggle("is-light-sheet", this.lightSheet);
      this.render();
    });

    document.getElementById("cad-undo")?.addEventListener("click", () => this.undo());
    document.getElementById("cad-redo")?.addEventListener("click", () => this.redo());
    document.getElementById("cad-rotate")?.addEventListener("click", () => this.rotateSelected());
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
      if (val === "villa") this.items = createVillaTemplate();
      else if (val === "office") this.items = createOfficeTemplate();
      else if (val === "studio") this.items = createStudioAptTemplate();
      else if (val === "blank") this.items = [];
      else return;
      this.selectedId = null;
      this.pushHistory();
      this.fitToView();
      this.renderInspector();
      showToast("Template Loaded", `Loaded ${val} architectural blueprint.`, "success");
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
      const area = Math.max(40, Math.round(totalArea));
      window.location.href = `calculator.html?area=${area}`;
    });

    window.addEventListener("apex:currency", () => this.updateStats());
    window.addEventListener("resize", () => this.resize());
    window.addEventListener("keydown", (e) => this.handleKeyDown(e));
    window.addEventListener("keyup", (e) => {
      if (e.code === "Space") this.spaceDown = false;
    });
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
    const cx = this.viewW / 2;
    const cy = this.viewH / 2;
    const next = Math.max(0.35, Math.min(3.2, this.zoom * factor));
    const ratio = next / this.zoom;
    this.panX = cx - (cx - this.panX) * ratio;
    this.panY = cy - (cy - this.panY) * ratio;
    this.zoom = next;
    this.updateZoomLabel();
    this.render();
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

  /* Mouse & Touch Canvas Events */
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

      // Single-click placement tools
      if (this.tool === "door") {
        this.items.push({ id: `d-${Date.now()}`, type: "door", layer: "openings", x: pt.wx, y: pt.wy, width: 0.9, rotation: this.placementRotation });
        this.pushHistory();
        this.render();
        return;
      }
      if (this.tool === "window") {
        this.items.push({ id: `win-${Date.now()}`, type: "window", layer: "openings", x: pt.wx, y: pt.wy, width: 1.5, rotation: this.placementRotation });
        this.pushHistory();
        this.render();
        return;
      }
      if (this.tool === "column") {
        this.items.push({ id: `col-${Date.now()}`, type: "column", layer: "structure", x: pt.wx, y: pt.wy, size: 0.35 });
        this.pushHistory();
        this.render();
        return;
      }
      if (this.tool === "furniture") {
        const p = FURNITURE_PRESETS[this.furnitureKind] || FURNITURE_PRESETS.sofa;
        this.items.push({
          id: `f-${Date.now()}`,
          type: "furniture",
          layer: "furniture",
          kind: this.furnitureKind,
          label: p.label,
          x: pt.wx,
          y: pt.wy,
          w: p.w * PPM,
          h: p.h * PPM,
          rotation: 0
        });
        this.pushHistory();
        this.render();
        return;
      }

      // Two-point / drag tools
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
            it.x1 = orig.x1 + dx;
            it.y1 = orig.y1 + dy;
            it.x2 = orig.x2 + dx;
            it.y2 = orig.y2 + dy;
          } else {
            it.x = orig.x + dx;
            it.y = orig.y + dy;
          }
          this.render();
        }
        return;
      }

      if (this.drawStart) {
        this.render();
      }
    });

    window.addEventListener("mouseup", () => {
      if (this.isPanning) {
        this.isPanning = false;
        return;
      }
      if (this.isDraggingItem) {
        this.isDraggingItem = false;
        this.pushHistory();
        return;
      }
      if (!this.drawStart) return;

      const s = this.drawStart;
      const p = this.pointerWorld;
      const dist = Math.hypot(p.x - s.x, p.y - s.y);
      this.drawStart = null;

      if (dist < 10) {
        this.render();
        return;
      }

      if (this.tool === "wall") {
        this.items.push({ id: `w-${Date.now()}`, type: "wall", layer: "walls", x1: s.x, y1: s.y, x2: p.x, y2: p.y, thickness: 0.2 });
      } else if (this.tool === "dimension") {
        this.items.push({ id: `dim-${Date.now()}`, type: "dimension", layer: "dimensions", x1: s.x, y1: s.y, x2: p.x, y2: p.y });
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
          fill: "rgba(56,189,248,0.12)"
        });
      } else if (this.tool === "stairs") {
        this.items.push({
          id: `st-${Date.now()}`,
          type: "stairs",
          layer: "structure",
          x: Math.min(s.x, p.x),
          y: Math.min(s.y, p.y),
          w: Math.max(PPM, Math.abs(p.x - s.x)),
          h: Math.max(PPM * 1.5, Math.abs(p.y - s.y))
        });
      }

      this.pushHistory();
      this.render();
    });

    this.canvas.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.1 : 0.91;
        const rect = this.canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        const next = Math.max(0.35, Math.min(3.2, this.zoom * factor));
        const ratio = next / this.zoom;
        this.panX = mx - (mx - this.panX) * ratio;
        this.panY = my - (my - this.panY) * ratio;
        this.zoom = next;
        this.updateZoomLabel();
        this.render();
      },
      { passive: false }
    );
  }

  /* Inspector & Layers Panels */
  renderLayersPanel() {
    const el = document.getElementById("cad-layers-list");
    if (!el) return;
    const labels = {
      grid: "Architectural Grid",
      rooms: "Room Zones & Area",
      walls: "Walls & Partitions",
      openings: "Doors & Windows",
      structure: "Columns & Stairs",
      furniture: "Furniture Blocks",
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
      el.innerHTML = `<p class="text-xs text-muted">Click any wall, room, door, window, column, or furniture block with the <strong>Select</strong> tool to edit its exact properties.</p>`;
      return;
    }

    let fields = `<div class="badge badge-brand mb-3">${escapeHtml(it.type.toUpperCase())}</div>`;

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
            <input type="number" step="0.25" min="0.5" class="form-control" id="prop-w" value="${(it.w / PPM).toFixed(2)}" />
          </div>
          <div class="form-group">
            <label class="form-label text-xs">Depth (m)</label>
            <input type="number" step="0.25" min="0.5" class="form-control" id="prop-h" value="${(it.h / PPM).toFixed(2)}" />
          </div>
        </div>`;
    }
    if (it.type === "door" || it.type === "window") {
      fields += `
        <div class="form-group mb-3">
          <label class="form-label text-xs">Opening Width (m)</label>
          <input type="number" step="0.1" min="0.6" max="4.0" class="form-control" id="prop-ow" value="${it.width || 0.9}" />
        </div>
        <button type="button" class="btn btn-outline btn-sm btn-block mb-2" id="prop-rot-btn">Rotate 90° (R)</button>`;
    }

    fields += `<button type="button" class="btn btn-danger btn-sm btn-block mt-2" id="prop-del-btn">Delete Element</button>`;
    el.innerHTML = fields;

    document.getElementById("prop-label")?.addEventListener("input", (e) => {
      it.label = e.target.value;
      this.render();
    });
    document.getElementById("prop-thick")?.addEventListener("change", (e) => {
      it.thickness = Math.max(0.1, Number(e.target.value) || 0.2);
      this.pushHistory();
      this.render();
    });
    document.getElementById("prop-w")?.addEventListener("change", (e) => {
      it.w = Math.max(0.5, Number(e.target.value) || 1) * PPM;
      this.pushHistory();
      this.render();
    });
    document.getElementById("prop-h")?.addEventListener("change", (e) => {
      it.h = Math.max(0.5, Number(e.target.value) || 1) * PPM;
      this.pushHistory();
      this.render();
    });
    document.getElementById("prop-ow")?.addEventListener("change", (e) => {
      it.width = Math.max(0.6, Number(e.target.value) || 0.9);
      this.pushHistory();
      this.render();
    });
    document.getElementById("prop-rot-btn")?.addEventListener("click", () => this.rotateSelected());
    document.getElementById("prop-del-btn")?.addEventListener("click", () => this.deleteSelected());
  }

  computeMetrics() {
    let totalArea = 0;
    let totalWallM = 0;
    let doors = 0;
    let windows = 0;
    let rooms = 0;

    this.items.forEach((it) => {
      if (it.type === "room") {
        rooms++;
        totalArea += Math.abs((it.w / PPM) * (it.h / PPM));
      } else if (it.type === "wall") {
        totalWallM += Math.hypot(it.x2 - it.x1, it.y2 - it.y1) / PPM;
      } else if (it.type === "door") doors++;
      else if (it.type === "window") windows++;
    });

    return {
      totalArea,
      totalWallM,
      doors,
      windows,
      rooms,
      estCostUSD: totalArea * 680
    };
  }

  updateStats() {
    const s = this.computeMetrics();
    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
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
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

document.addEventListener("DOMContentLoaded", () => new CadStudioEngine());