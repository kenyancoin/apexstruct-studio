/* ==========================================================================
   ApexStruct Studio — 3D Viewer Upgrades Companion Module (ES Module)
   Safely augments untouched 61 KB viewer3d.js:
     - Upgrade #1: Multi-Project Save Library, WhatsApp Share & #share= loader
     - Upgrade #4: Capture 3D PNG Snapshot -> Proposal PDF (proposal.html)
     - Upgrade #5: True Eye-Level (1.6m) First-Person 3D Walkthrough +
                   Day / Golden Sunset / Night Lights (glowing windows & pool)
     - Upgrade #7: Live Room Area Labels & Schedule Overlay
   ========================================================================== */

import { showToast } from "../core/ui.js";

const PPM = 40;
const NEAR_Z = 0.25;
const EYE_HEIGHT = 1.62;
const FLOOR_HEIGHT = 3.0;

function byId(id) {
  return document.getElementById(id);
}

function escapeHtml(val) {
  return String(val == null ? "" : val)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function readDesign() {
  if (window.ApexProjectStore && typeof window.ApexProjectStore.readAutosave === "function") {
    return window.ApexProjectStore.readAutosave();
  }
  try {
    const raw = localStorage.getItem("apex_cad_autosave_v1");
    return raw ? JSON.parse(raw) : null;
  } catch (_err) {
    return null;
  }
}

function dedupeTemplateSelect() {
  const select = byId("v3d-template-select");
  if (!select) return;
  const seen = new Set();
  Array.from(select.options).forEach((opt) => {
    const val = opt.value || "";
    if (seen.has(val)) opt.remove();
    else seen.add(val);
  });
}

function capture3DSnapshot() {
  const canvas = byId("v3d-canvas");
  if (!canvas || typeof canvas.toDataURL !== "function") return "";
  try {
    const dataUrl = canvas.toDataURL("image/png");
    if (window.ApexProjectStore && typeof window.ApexProjectStore.saveSnapshot3D === "function") {
      window.ApexProjectStore.saveSnapshot3D(dataUrl);
    }
    return dataUrl;
  } catch (_err) {
    return "";
  }
}

/* --------------------------------------------------------------------------
   Color Utilities (Shading & Lighting)
   -------------------------------------------------------------------------- */
function parseHexColor(hex, fallback) {
  const clean = String(hex || fallback || "#cbd5e1").trim();
  const match = clean.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!match) return { r: 203, g: 213, b: 225 };
  let h = match[1];
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16)
  };
}

function tintRgb(rgb, factor, tintR = 0, tintG = 0, tintB = 0, tintAmt = 0) {
  const r = Math.max(0, Math.min(255, Math.round(rgb.r * factor * (1 - tintAmt) + tintR * tintAmt)));
  const g = Math.max(0, Math.min(255, Math.round(rgb.g * factor * (1 - tintAmt) + tintG * tintAmt)));
  const b = Math.max(0, Math.min(255, Math.round(rgb.b * factor * (1 - tintAmt) + tintB * tintAmt)));
  return `rgb(${r},${g},${b})`;
}

/* --------------------------------------------------------------------------
   Build 3D Quads from CAD JSON (Rooms, Yard, Walls, Openings, Objects)
   World coordinate system: X = east (m), Y = up (m), Z = south (m)
   -------------------------------------------------------------------------- */
function buildWalkthroughScene(design) {
  const quads = [];
  const lamps = [];
  const d = design && typeof design === "object" ? design : {};

  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;

  function expandBounds(x, z) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }

  function addQuad(pts, hex, opts = {}) {
    quads.push({
      pts,
      rgb: parseHexColor(hex, "#d1d5db"),
      emissive: Boolean(opts.emissive),
      emissiveColor: opts.emissiveColor || null,
      stroke: opts.stroke || "rgba(15,23,42,0.16)",
      layer: opts.layer || 0,
      isGround: Boolean(opts.isGround)
    });
  }

  function addBox(cx, baseY, cz, w, h, dep, hex, opts = {}) {
    const hw = w / 2;
    const hd = dep / 2;
    const ang = opts.angleRad || 0;
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);

    function rot(lx, lz) {
      return [cx + lx * cos - lz * sin, cz + lx * sin + lz * cos];
    }

    const p0 = rot(-hw, -hd);
    const p1 = rot(hw, -hd);
    const p2 = rot(hw, hd);
    const p3 = rot(-hw, hd);
    const y0 = baseY;
    const y1 = baseY + h;

    /* 4 sides + top */
    addQuad([[p0[0], y0, p0[1]], [p1[0], y0, p1[1]], [p1[0], y1, p1[1]], [p0[0], y1, p0[1]]], hex, opts);
    addQuad([[p1[0], y0, p1[1]], [p2[0], y0, p2[1]], [p2[0], y1, p2[1]], [p1[0], y1, p1[1]]], hex, opts);
    addQuad([[p2[0], y0, p2[1]], [p3[0], y0, p3[1]], [p3[0], y1, p3[1]], [p2[0], y1, p2[1]]], hex, opts);
    addQuad([[p3[0], y0, p3[1]], [p0[0], y0, p0[1]], [p0[0], y1, p0[1]], [p3[0], y1, p3[1]]], hex, opts);
    if (!opts.skipTop) {
      addQuad([[p0[0], y1, p0[1]], [p1[0], y1, p1[1]], [p2[0], y1, p2[1]], [p3[0], y1, p3[1]]], opts.topColor || hex, opts);
    }
  }

  /* Rooms (floors) */
  const rooms = Array.isArray(d.rooms) ? d.rooms : [];
  rooms.forEach((r) => {
    const x = Number(r.x || 0) / PPM;
    const z = Number(r.y || 0) / PPM;
    const w = Math.abs(Number(r.w || r.width || 0)) / PPM;
    const dep = Math.abs(Number(r.h || r.height || 0)) / PPM;
    if (w < 0.2 || dep < 0.2) return;
    expandBounds(x, z);
    expandBounds(x + w, z + dep);
    addQuad(
      [[x, 0.03, z], [x + w, 0.03, z], [x + w, 0.03, z + dep], [x, 0.03, z + dep]],
      r.color || "#e5e7eb",
      { layer: 1, isGround: true, stroke: "rgba(15,23,42,0.12)" }
    );
  });

  /* Walls (subdivided into <= 2m panels so near-plane sorting stays ultra-clean) */
  const walls = Array.isArray(d.walls) ? d.walls : [];
  walls.forEach((w) => {
    const x1 = Number(w.x1 || 0) / PPM;
    const z1 = Number(w.y1 || 0) / PPM;
    const x2 = Number(w.x2 || 0) / PPM;
    const z2 = Number(w.y2 || 0) / PPM;
    const len = Math.hypot(x2 - x1, z2 - z1);
    if (len < 0.05) return;
    expandBounds(x1, z1);
    expandBounds(x2, z2);

    const isPerim = Boolean(w.isPerimeter || String(w.type || "").toLowerCase() === "perimeter");
    const wallH = isPerim ? 2.4 : FLOOR_HEIGHT;
    const segments = Math.max(1, Math.ceil(len / 2.2));
    const dx = (x2 - x1) / segments;
    const dz = (z2 - z1) / segments;
    const ang = Math.atan2(z2 - z1, x2 - x1);

    for (let i = 0; i < segments; i += 1) {
      const cx = x1 + dx * (i + 0.5);
      const cz = z1 + dz * (i + 0.5);
      addBox(cx, 0, cz, len / segments, wallH, isPerim ? 0.24 : 0.20, w.color || (isPerim ? "#9ca3af" : "#f1f5f9"), {
        angleRad: ang,
        stroke: "rgba(15,23,42,0.08)"
      });
    }
  });

  /* Doors */
  (Array.isArray(d.doors) ? d.doors : []).forEach((dr) => {
    const x = Number(dr.x != null ? dr.x : dr.cx || 0) / PPM;
    const z = Number(dr.y != null ? dr.y : dr.cy || 0) / PPM;
    const ang = Number(dr.angle != null ? dr.angle : ((Number(dr.rotation || dr.rot || 0) * Math.PI) / 180));
    addBox(x, 0, z, 1.0, 2.15, 0.26, dr.color || "#92400e", { angleRad: ang });
  });

  /* Windows (glow warmly at night!) */
  (Array.isArray(d.windows) ? d.windows : []).forEach((win) => {
    const x = Number(win.x != null ? win.x : win.cx || 0) / PPM;
    const z = Number(win.y != null ? win.y : win.cy || 0) / PPM;
    const ang = Number(win.angle != null ? win.angle : ((Number(win.rotation || win.rot || 0) * Math.PI) / 180));
    addBox(x, 0.95, z, 1.4, 1.25, 0.26, win.color || "#38bdf8", {
      angleRad: ang,
      emissive: true,
      emissiveColor: "#fde68a"
    });
  });

  /* Columns */
  (Array.isArray(d.columns) ? d.columns : []).forEach((col) => {
    const x = Number(col.x != null ? col.x : col.cx || 0) / PPM;
    const z = Number(col.y != null ? col.y : col.cy || 0) / PPM;
    addBox(x, 0, z, 0.36, FLOOR_HEIGHT, 0.36, col.color || "#64748b");
  });

  /* Site Objects, Yard, Pool, Trees & Compound Elements */
  const objects = Array.isArray(d.furniture) ? d.furniture : (Array.isArray(d.objects) ? d.objects : []);
  objects.forEach((obj) => {
    const kind = String(obj.kind || obj.type || "");
    const ox = Number(obj.x != null ? obj.x : obj.cx || 0) / PPM;
    const oz = Number(obj.y != null ? obj.y : obj.cy || 0) / PPM;
    const w = Math.max(0.4, Math.abs(Number(obj.w || obj.width || 40)) / PPM);
    const dep = Math.max(0.4, Math.abs(Number(obj.h || obj.height || obj.d || 40)) / PPM);
    const ang = Number(obj.rotation != null ? ((Number(obj.rotation) * Math.PI) / 180) : (Number(obj.rot || 0) * Math.PI) / 180);

    expandBounds(ox, oz);

    if (kind === "lawn" || kind === "gardenBed" || kind === "playground") {
      addQuad(
        [[ox - w / 2, 0.015, oz - dep / 2], [ox + w / 2, 0.015, oz - dep / 2], [ox + w / 2, 0.015, oz + dep / 2], [ox - w / 2, 0.015, oz + dep / 2]],
        obj.color || (kind === "lawn" ? "#4ade80" : "#86efac"),
        { isGround: true, stroke: "rgba(21,128,61,0.18)" }
      );
    } else if (kind === "paving" || kind === "parkingBay" || kind === "patio") {
      addQuad(
        [[ox - w / 2, 0.02, oz - dep / 2], [ox + w / 2, 0.02, oz - dep / 2], [ox + w / 2, 0.02, oz + dep / 2], [ox - w / 2, 0.02, oz + dep / 2]],
        obj.color || "#94a3b8",
        { isGround: true, stroke: "rgba(51,65,85,0.18)" }
      );
    } else if (kind === "pool") {
      addQuad(
        [[ox - w / 2, 0.04, oz - dep / 2], [ox + w / 2, 0.04, oz - dep / 2], [ox + w / 2, 0.04, oz + dep / 2], [ox - w / 2, 0.04, oz + dep / 2]],
        obj.color || "#0ea5e9",
        { isGround: true, emissive: true, emissiveColor: "#22d3ee", stroke: "#bae6fd" }
      );
      lamps.push({ x: ox, y: 0.4, z: oz, color: "rgba(34,211,238,0.45)", r: 16 });
    } else if (kind === "perimeterWall" || kind === "fence") {
      addBox(ox, 0, oz, w, kind === "fence" ? 1.8 : 2.35, Math.min(dep, 0.28), obj.color || (kind === "fence" ? "#475569" : "#9ca3af"), { angleRad: ang });
    } else if (kind === "gate" || kind === "pedGate") {
      addBox(ox, 0, oz, w, 2.1, 0.24, obj.color || "#1e293b", { angleRad: ang });
    } else if (kind === "tree" || kind === "palmTree") {
      addBox(ox, 0, oz, 0.28, kind === "palmTree" ? 4.2 : 2.6, 0.28, "#78350f");
      addBox(ox, kind === "palmTree" ? 4.0 : 2.2, oz, kind === "palmTree" ? 2.4 : 2.2, kind === "palmTree" ? 1.1 : 1.9, kind === "palmTree" ? 2.4 : 2.2, obj.color || "#16a34a");
    } else if (kind === "porch") {
      addBox(ox, 0, oz, w, 0.24, dep, obj.color || "#d6d3d1", { angleRad: ang });
      lamps.push({ x: ox, y: 2.6, z: oz, color: "rgba(253,224,71,0.75)", r: 11 });
    } else if (kind === "guardHouse" || kind === "garage" || kind === "gazebo") {
      addBox(ox, 0, oz, w, kind === "gazebo" ? 2.7 : 2.8, dep, obj.color || "#cbd5e1", { angleRad: ang });
      lamps.push({ x: ox, y: 2.6, z: oz, color: "rgba(251,191,36,0.7)", r: 10 });
    } else if (kind === "car" || kind === "sedan" || kind === "pickup") {
      addBox(ox, 0.15, oz, w, 1.35, dep, obj.color || "#dc2626", { angleRad: ang });
    } else if (kind === "waterTank") {
      addBox(ox, 0, oz, w, 3.0, dep, obj.color || "#0284c7", { angleRad: ang });
    } else {
      addBox(ox, 0, oz, Math.min(w, 2.5), 0.9, Math.min(dep, 2.5), obj.color || "#b45309", { angleRad: ang });
    }
  });

  if (!Number.isFinite(minX)) {
    minX = -10; maxX = 10; minZ = -10; maxZ = 10;
  }

  /* Broad surrounding terrain ground pad */
  const pad = 18;
  quads.unshift({
    pts: [
      [minX - pad, 0, minZ - pad],
      [maxX + pad, 0, minZ - pad],
      [maxX + pad, 0, maxZ + pad],
      [minX - pad, 0, maxZ + pad]
    ],
    rgb: parseHexColor("#65a30d"),
    emissive: false,
    stroke: "rgba(15,23,42,0.06)",
    layer: -1,
    isGround: true
  });

  return {
    quads,
    lamps,
    center: { x: (minX + maxX) / 2, z: (minZ + maxZ) / 2 },
    spawn: { x: (minX + maxX) / 2, z: maxZ + 6.5 }
  };
}

/* --------------------------------------------------------------------------
   First-Person Walkthrough Controller (Sutherland-Hodgman Near-Plane Clipper)
   -------------------------------------------------------------------------- */
function clipPolygonNearZ(camPts, nearZ) {
  const out = [];
  const count = camPts.length;
  for (let i = 0; i < count; i += 1) {
    const a = camPts[i];
    const b = camPts[(i + 1) % count];
    const aIn = a[2] >= nearZ;
    const bIn = b[2] >= nearZ;

    if (aIn && bIn) {
      out.push(b);
    } else if (aIn && !bIn) {
      const t = (nearZ - a[2]) / (b[2] - a[2]);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, nearZ]);
    } else if (!aIn && bIn) {
      const t = (nearZ - a[2]) / (b[2] - a[2]);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, nearZ]);
      out.push(b);
    }
  }
  return out;
}

function createWalkthroughController() {
  const stage = byId("v3d-stage");
  if (!stage) return null;

  let active = false;
  let rafId = 0;
  let scene = null;
  let mood = "sunset"; // day | sunset | night
  let floorLevel = 0;
  let cam = { x: 0, y: EYE_HEIGHT, z: 12, yaw: 0, pitch: -0.04 };
  const keys = new Set();
  let dragging = false;
  let lastPtr = { x: 0, y: 0 };

  /* Dedicated Walkthrough Canvas Overlay */
  const canvas = document.createElement("canvas");
  canvas.id = "v3d-walk-canvas";
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:none;z-index:16;cursor:grab;border-radius:inherit;";
  stage.appendChild(canvas);

  /* HUD Controls Overlay */
  const hud = document.createElement("div");
  hud.className = "v3d-walk-hud";
  hud.id = "v3d-walk-hud";
  hud.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
      <strong id="v3d-walk-compass" style="font-family:monospace;">HDG N (0°)</strong>
      <span id="v3d-walk-floor-lbl" style="opacity:0.8;">Ground (1.6m)</span>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:4px;">
      <button type="button" class="btn btn-xs btn-secondary" data-walk-mood="day">Day</button>
      <button type="button" class="btn btn-xs btn-primary" data-walk-mood="sunset">Sunset</button>
      <button type="button" class="btn btn-xs btn-outline" data-walk-mood="night" style="color:#f8fafc;border-color:#94a3b8;">Night</button>
      <button type="button" class="btn btn-xs btn-outline" id="v3d-walk-floor-btn" style="color:#f8fafc;border-color:#94a3b8;">Up/Down Floor</button>
      <button type="button" class="btn btn-xs btn-outline" id="v3d-walk-exit" style="color:#fca5a5;border-color:#fca5a5;">Exit</button>
    </div>
    <div class="v3d-walk-pad" aria-label="Walkthrough direction pad">
      <span></span>
      <button type="button" class="v3d-walk-btn" data-walk-step="fwd" title="Walk Forward (W)">&#9650;</button>
      <span></span>
      <button type="button" class="v3d-walk-btn" data-walk-step="left" title="Turn Left (Q/A)">&#9664;</button>
      <button type="button" class="v3d-walk-btn" data-walk-step="back" title="Walk Back (S)">&#9660;</button>
      <button type="button" class="v3d-walk-btn" data-walk-step="right" title="Turn Right (E/D)">&#9654;</button>
    </div>
    <div style="opacity:0.75;font-size:0.7rem;">WASD / Arrows: Walk &bull; Drag: Look Around</div>
  `;
  stage.appendChild(hud);

  function toCompass(yawRad) {
    const deg = (((yawRad * 180) / Math.PI) % 360 + 360) % 360;
    const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    const dir = dirs[Math.round(deg / 45) % 8];
    return `HDG ${dir} (${Math.round(deg)}°)`;
  }

  function resize() {
    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    const w = Math.max(300, stage.clientWidth);
    const h = Math.max(240, stage.clientHeight);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function renderFrame() {
    if (!active || !scene) return;
    const { ctx, w, h } = resize();
    const focal = Math.min(w, h) * 0.92;
    const horizon = h * (0.5 + cam.pitch * 0.65);

    /* Sky Backdrop */
    const sky = ctx.createLinearGradient(0, 0, 0, Math.max(40, horizon + 40));
    if (mood === "night") {
      sky.addColorStop(0, "#020617");
      sky.addColorStop(0.65, "#0f172a");
      sky.addColorStop(1, "#1e293b");
    } else if (mood === "sunset") {
      sky.addColorStop(0, "#1e3a8a");
      sky.addColorStop(0.45, "#b45309");
      sky.addColorStop(0.85, "#fb923c");
      sky.addColorStop(1, "#fde68a");
    } else {
      sky.addColorStop(0, "#0284c7");
      sky.addColorStop(0.65, "#7dd3fc");
      sky.addColorStop(1, "#e0f2fe");
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, Math.max(0, horizon));

    /* Stars & Moon / Sun Disc */
    if (mood === "night") {
      ctx.fillStyle = "rgba(248,250,252,0.75)";
      for (let i = 0; i < 42; i += 1) {
        const sx = ((i * 173 + cam.yaw * 220) % w + w) % w;
        const sy = (i * 59) % Math.max(40, horizon * 0.85);
        ctx.fillRect(sx, sy, (i % 3 === 0 ? 2 : 1.2), (i % 3 === 0 ? 2 : 1.2));
      }
      ctx.beginPath();
      ctx.arc(w * 0.78, Math.max(38, horizon * 0.28), 22, 0, Math.PI * 2);
      ctx.fillStyle = "#fef9c3";
      ctx.fill();
    } else if (mood === "sunset") {
      ctx.beginPath();
      ctx.arc(w * 0.65, Math.max(44, horizon * 0.68), 34, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(254,240,138,0.85)";
      ctx.fill();
    }

    /* Ground Half */
    const gnd = ctx.createLinearGradient(0, Math.max(0, horizon), 0, h);
    if (mood === "night") {
      gnd.addColorStop(0, "#0f172a");
      gnd.addColorStop(1, "#020617");
    } else if (mood === "sunset") {
      gnd.addColorStop(0, "#451a03");
      gnd.addColorStop(1, "#1c1917");
    } else {
      gnd.addColorStop(0, "#86efac");
      gnd.addColorStop(1, "#3f6212");
    }
    ctx.fillStyle = gnd;
    ctx.fillRect(0, Math.max(0, horizon), w, h);

    /* Camera basis */
    const cosY = Math.cos(cam.yaw);
    const sinY = Math.sin(cam.yaw);

    function worldToCam(wx, wy, wz) {
      const dx = wx - cam.x;
      const dy = wy - cam.y;
      const dz = wz - cam.z;
      return [
        dx * cosY - dz * sinY,
        dy,
        -(dx * sinY + dz * cosY)
      ];
    }

    const drawList = [];
    const lightTint = mood === "night"
      ? { f: 0.34, r: 15, g: 23, b: 42, a: 0.42 }
      : (mood === "sunset" ? { f: 0.85, r: 249, g: 115, b: 22, a: 0.24 } : { f: 1.0, r: 255, g: 255, b: 255, a: 0.0 });

    scene.quads.forEach((q) => {
      const camPts = q.pts.map((p) => worldToCam(p[0], p[1], p[2]));
      const clipped = clipPolygonNearZ(camPts, NEAR_Z);
      if (clipped.length < 3) return;

      let avgZ = 0;
      const screenPts = clipped.map((cp) => {
        avgZ += cp[2];
        return [
          w / 2 + (cp[0] / cp[2]) * focal,
          horizon - (cp[1] / cp[2]) * focal
        ];
      });
      avgZ /= clipped.length;

      let fill;
      if (mood === "night" && q.emissive && q.emissiveColor) {
        fill = q.emissiveColor;
      } else {
        const shade = Math.max(0.55, Math.min(1.12, 1.02 - (avgZ * 0.012)));
        fill = tintRgb(q.rgb, shade * lightTint.f, lightTint.r, lightTint.g, lightTint.b, lightTint.a);
      }

      drawList.push({
        depth: avgZ,
        layer: q.layer || 0,
        pts: screenPts,
        fill,
        stroke: q.stroke
      });
    });

    drawList.sort((a, b) => {
      if (a.layer !== b.layer) return a.layer - b.layer;
      return b.depth - a.depth;
    });

    drawList.forEach((poly) => {
      ctx.beginPath();
      ctx.moveTo(poly.pts[0][0], poly.pts[0][1]);
      for (let i = 1; i < poly.pts.length; i += 1) {
        ctx.lineTo(poly.pts[i][0], poly.pts[i][1]);
      }
      ctx.closePath();
      ctx.fillStyle = poly.fill;
      ctx.fill();
      if (poly.stroke) {
        ctx.strokeStyle = poly.stroke;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    });

    /* Warm Porch / Pool Glow Halos in Night & Sunset Modes */
    if (mood === "night" || mood === "sunset") {
      scene.lamps.forEach((lamp) => {
        const cp = worldToCam(lamp.x, lamp.y, lamp.z);
        if (cp[2] < NEAR_Z) return;
        const sx = w / 2 + (cp[0] / cp[2]) * focal;
        const sy = horizon - (cp[1] / cp[2]) * focal;
        const radius = Math.max(8, (lamp.r / cp[2]) * 18);
        const halo = ctx.createRadialGradient(sx, sy, 1, sx, sy, radius);
        halo.addColorStop(0, lamp.color);
        halo.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(sx, sy, radius, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    /* Subtle Center Crosshair */
    ctx.strokeStyle = "rgba(248,250,252,0.45)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(w / 2 - 7, h / 2);
    ctx.lineTo(w / 2 + 7, h / 2);
    ctx.moveTo(w / 2, h / 2 - 7);
    ctx.lineTo(w / 2, h / 2 + 7);
    ctx.stroke();

    const compEl = byId("v3d-walk-compass");
    if (compEl) compEl.textContent = toCompass(cam.yaw);
  }

  function stepMovement() {
    const moveSpeed = 0.22;
    const turnSpeed = 0.04;
    const fwdX = -Math.sin(cam.yaw);
    const fwdZ = -Math.cos(cam.yaw);
    const rightX = Math.cos(cam.yaw);
    const rightZ = -Math.sin(cam.yaw);

    if (keys.has("w") || keys.has("arrowup")) { cam.x += fwdX * moveSpeed; cam.z += fwdZ * moveSpeed; }
    if (keys.has("s") || keys.has("arrowdown")) { cam.x -= fwdX * moveSpeed; cam.z -= fwdZ * moveSpeed; }
    if (keys.has("a")) { cam.x -= rightX * moveSpeed; cam.z -= rightZ * moveSpeed; }
    if (keys.has("d")) { cam.x += rightX * moveSpeed; cam.z += rightZ * moveSpeed; }
    if (keys.has("q") || keys.has("arrowleft")) { cam.yaw += turnSpeed; }
    if (keys.has("e") || keys.has("arrowright")) { cam.yaw -= turnSpeed; }
  }

  function loop() {
    if (!active) return;
    stepMovement();
    renderFrame();
    rafId = requestAnimationFrame(loop);
  }

  function start() {
    const design = readDesign();
    scene = buildWalkthroughScene(design);
    cam = {
      x: scene.spawn.x,
      y: EYE_HEIGHT + floorLevel * FLOOR_HEIGHT,
      z: scene.spawn.z,
      yaw: Math.atan2(-(scene.center.x - scene.spawn.x), -(scene.center.z - scene.spawn.z)),
      pitch: -0.02
    };
    active = true;
    canvas.style.display = "block";
    hud.classList.add("is-active");
    showToast("Walkthrough Active", "Use WASD / Arrow keys or drag to look around.", "info", 2600);
    loop();
  }

  function stop() {
    active = false;
    cancelAnimationFrame(rafId);
    canvas.style.display = "none";
    hud.classList.remove("is-active");
    keys.clear();
  }

  /* Mouse / Touch Drag Look */
  canvas.addEventListener("pointerdown", (ev) => {
    dragging = true;
    lastPtr = { x: ev.clientX, y: ev.clientY };
    canvas.style.cursor = "grabbing";
  });
  window.addEventListener("pointermove", (ev) => {
    if (!dragging || !active) return;
    const dx = ev.clientX - lastPtr.x;
    const dy = ev.clientY - lastPtr.y;
    lastPtr = { x: ev.clientX, y: ev.clientY };
    cam.yaw -= dx * 0.0055;
    cam.pitch = Math.max(-0.55, Math.min(0.45, cam.pitch - dy * 0.004));
  });
  window.addEventListener("pointerup", () => {
    dragging = false;
    canvas.style.cursor = "grab";
  });

  window.addEventListener("keydown", (ev) => {
    if (!active) return;
    if (ev.key === "Escape") { stop(); return; }
    keys.add(ev.key.toLowerCase());
  });
  window.addEventListener("keyup", (ev) => {
    keys.delete(ev.key.toLowerCase());
  });

  hud.querySelectorAll("[data-walk-mood]").forEach((btn) => {
    btn.addEventListener("click", () => {
      mood = btn.getAttribute("data-walk-mood") || "sunset";
      showToast("Lighting Updated", `Switched sky atmosphere to ${mood.toUpperCase()}.`, "info", 1600);
    });
  });

  hud.querySelectorAll("[data-walk-step]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const act = btn.getAttribute("data-walk-step");
      const fwdX = -Math.sin(cam.yaw);
      const fwdZ = -Math.cos(cam.yaw);
      if (act === "fwd") { cam.x += fwdX * 1.2; cam.z += fwdZ * 1.2; }
      if (act === "back") { cam.x -= fwdX * 1.2; cam.z -= fwdZ * 1.2; }
      if (act === "left") { cam.yaw += 0.25; }
      if (act === "right") { cam.yaw -= 0.25; }
    });
  });

  const floorBtn = hud.querySelector("#v3d-walk-floor-btn");
  if (floorBtn) {
    floorBtn.addEventListener("click", () => {
      floorLevel = (floorLevel + 1) % 3;
      cam.y = EYE_HEIGHT + floorLevel * FLOOR_HEIGHT;
      const lbl = byId("v3d-walk-floor-lbl");
      if (lbl) lbl.textContent = `${floorLevel === 0 ? "Ground" : `Level ${floorLevel}`} (${cam.y.toFixed(1)}m)`;
    });
  }

  const exitBtn = hud.querySelector("#v3d-walk-exit");
  if (exitBtn) exitBtn.addEventListener("click", stop);

  return {
    toggle: () => (active ? stop() : start()),
    start,
    stop,
    isActive: () => active
  };
}

/* --------------------------------------------------------------------------
   Upgrade #7: Live Room Area Schedule Floating Overlay
   -------------------------------------------------------------------------- */
function createRoomLabelsOverlay() {
  const stage = byId("v3d-stage");
  if (!stage) return null;

  const panel = document.createElement("div");
  panel.id = "v3d-room-labels-panel";
  panel.style.cssText = [
    "position:absolute",
    "top:52px",
    "right:14px",
    "z-index:18",
    "width:240px",
    "max-height:60%",
    "overflow-y:auto",
    "display:none",
    "padding:12px",
    "border-radius:12px",
    "background:rgba(15,23,42,0.84)",
    "color:#f8fafc",
    "border:1px solid rgba(148,163,184,0.3)",
    "backdrop-filter:blur(8px)",
    "font-size:0.78rem"
  ].join(";");
  stage.appendChild(panel);

  let visible = false;
  function render() {
    const d = readDesign();
    const rooms = d && Array.isArray(d.rooms) ? d.rooms : [];
    if (!rooms.length) {
      panel.innerHTML = `<strong>Room Schedule</strong><p style="margin:6px 0 0;opacity:0.75;">No rooms in current CAD design.</p>`;
      return;
    }
    let total = 0;
    const rows = rooms.map((r, i) => {
      const w = Math.abs(Number(r.w || r.width || 0)) / PPM;
      const dep = Math.abs(Number(r.h || r.height || 0)) / PPM;
      const area = w * dep;
      total += area;
      const label = r.label || r.name || `Room ${i + 1}`;
      return `
        <div style="display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid rgba(148,163,184,0.18);">
          <span>${escapeHtml(label)}</span>
          <strong style="font-family:monospace;white-space:nowrap;">${area.toFixed(1)} m²</strong>
        </div>
      `;
    }).join("");

    panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <strong>Room Area Labels (${rooms.length})</strong>
        <span style="color:#fbbf24;font-weight:700;">${total.toFixed(1)} m²</span>
      </div>
      ${rows}
    `;
  }

  return {
    toggle: () => {
      visible = !visible;
      if (visible) render();
      panel.style.display = visible ? "block" : "none";
    }
  };
}

/* --------------------------------------------------------------------------
   Mount Clean Upgrade Toolbar Controls Automatically
   -------------------------------------------------------------------------- */
function mountUpgradeButtons(walkthrough, roomLabels) {
  if (byId("v3d-upg-bar")) return;
  const bar = document.createElement("div");
  bar.id = "v3d-upg-bar";
  bar.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-left:auto;";
  bar.innerHTML = `
    <button type="button" class="btn btn-primary btn-xs" id="v3d-walk-toggle" title="Walk eye-level inside your design">Walkthrough (1.6m)</button>
    <button type="button" class="btn btn-outline btn-xs" id="v3d-room-labels-toggle" title="Show room dimensions &amp; areas">Room Labels</button>
    <button type="button" class="btn btn-outline btn-xs" id="v3d-open-library" title="Save &amp; switch named projects">Projects</button>
    <button type="button" class="btn btn-outline btn-xs" id="v3d-share-wa" title="Share 3D link via WhatsApp">Share</button>
    <button type="button" class="btn btn-secondary btn-xs" id="v3d-send-proposal" title="Capture 3D render &amp; open A4/A3 Proposal">Proposal PDF</button>
  `;

  const topbar = document.querySelector(".cad-topbar") || document.querySelector("#v3d-stage")?.parentElement;
  if (topbar) {
    topbar.appendChild(bar);
  }

  const walkBtn = byId("v3d-walk-toggle");
  if (walkBtn && walkthrough) {
    walkBtn.addEventListener("click", () => walkthrough.toggle());
  }

  const labelsBtn = byId("v3d-room-labels-toggle");
  if (labelsBtn && roomLabels) {
    labelsBtn.addEventListener("click", () => roomLabels.toggle());
  }

  const libBtn = byId("v3d-open-library");
  if (libBtn && window.ApexProjectStore) {
    libBtn.addEventListener("click", () => {
      window.ApexProjectStore.openProjectLibraryModal({
        getCurrentDesign: readDesign,
        onLoad: (proj) => {
          showToast("Project Loaded", `Opening "${proj.name}" in 3D...`, "success", 1600);
          setTimeout(() => window.location.reload(), 300);
        }
      });
    });
  }

  const shareBtn = byId("v3d-share-wa");
  if (shareBtn && window.ApexProjectStore) {
    shareBtn.addEventListener("click", () => {
      window.ApexProjectStore.openShareModal(readDesign(), { page: "viewer3d.html" });
    });
  }

  const propBtn = byId("v3d-send-proposal");
  if (propBtn) {
    propBtn.addEventListener("click", () => {
      const snap = capture3DSnapshot();
      if (snap) {
        showToast("3D Render Saved", "Opening A4/A3 Client Proposal...", "success", 1400);
      }
      setTimeout(() => {
        window.location.href = "proposal.html";
      }, 280);
    });
  }
}

function checkIncomingShareLink() {
  if (!window.ApexProjectStore) return;
  const shared = window.ApexProjectStore.readSharedProjectFromUrl();
  if (!shared || !shared.data) return;

  const ok = window.confirm(
    `Open shared ApexStruct 3D design "${shared.name}"?\n\nClick OK to save it to your project library and view it now.`
  );
  window.ApexProjectStore.clearShareHash();
  if (ok) {
    window.ApexProjectStore.saveProject(shared.name, shared.data, { syncAutosave: true });
    showToast("Shared Design Loaded", `Rendering "${shared.name}" in 3D...`, "success");
    setTimeout(() => window.location.reload(), 400);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  setTimeout(dedupeTemplateSelect, 250);
  checkIncomingShareLink();

  const walkthrough = createWalkthroughController();
  const roomLabels = createRoomLabelsOverlay();
  mountUpgradeButtons(walkthrough, roomLabels);

  const exportPngBtn = byId("v3d-export-png");
  if (exportPngBtn) {
    exportPngBtn.addEventListener("click", capture3DSnapshot);
  }
});