/* ==========================================================================
   ApexStruct Studio — 2D CAD Studio Upgrades Companion Module (ES Module)
   Safely integrates WITHOUT altering existing 88 KB studio.js:
     - Upgrade #1: Multi-Project Save Library (#cad-open-library)
     - Upgrade #1: WhatsApp Share Links (#cad-share-wa) & #share= Auto-Loader
     - Upgrade #4: Capture 2D PNG Snapshot -> Proposal PDF (#cad-send-proposal)
     - Upgrade #7: Magnetic Door/Window Wall Snapper (#cad-snap-openings-now)
     - Prevents duplicate "compound" template option if injected twice
   ========================================================================== */

import { showToast } from "../core/ui.js";

const PPM = 40;
const MAG_SNAP_PREF_KEY = "apex_cad_mag_snap_v1";

function byId(id) {
  return document.getElementById(id);
}

function dedupeTemplateOptions() {
  const select = byId("cad-template");
  if (!select) return;
  const seen = new Set();
  Array.from(select.options).forEach((opt) => {
    const val = opt.value || "";
    if (seen.has(val)) {
      opt.remove();
    } else {
      seen.add(val);
    }
  });
}

function capture2DSnapshot() {
  const canvas = byId("cad-canvas");
  if (!canvas || typeof canvas.toDataURL !== "function") return "";
  try {
    const dataUrl = canvas.toDataURL("image/png");
    if (window.ApexProjectStore && typeof window.ApexProjectStore.saveSnapshot2D === "function") {
      window.ApexProjectStore.saveSnapshot2D(dataUrl);
    }
    return dataUrl;
  } catch (_err) {
    return "";
  }
}

/* --------------------------------------------------------------------------
   Upgrade #7: Project Openings (Doors & Windows) onto Nearest Wall Segment
   -------------------------------------------------------------------------- */
function projectPointOntoSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-6) {
    return { x: x1, y: y1, dist: Math.hypot(px - x1, py - y1), angleRad: 0 };
  }
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0.08, Math.min(0.92, t));
  const projX = x1 + t * dx;
  const projY = y1 + t * dy;
  return {
    x: projX,
    y: projY,
    dist: Math.hypot(px - projX, py - projY),
    angleRad: Math.atan2(dy, dx)
  };
}

function snapOpeningArrayToWalls(items, walls, maxDistPx) {
  let snappedCount = 0;
  if (!Array.isArray(items) || !Array.isArray(walls) || walls.length === 0) {
    return snappedCount;
  }

  items.forEach((item) => {
    const px = Number(item.x != null ? item.x : item.cx);
    const py = Number(item.y != null ? item.y : item.cy);
    if (!Number.isFinite(px) || !Number.isFinite(py)) return;

    let best = null;
    walls.forEach((wall) => {
      const x1 = Number(wall.x1);
      const y1 = Number(wall.y1);
      const x2 = Number(wall.x2);
      const y2 = Number(wall.y2);
      if (![x1, y1, x2, y2].every(Number.isFinite)) return;
      const candidate = projectPointOntoSegment(px, py, x1, y1, x2, y2);
      if (!best || candidate.dist < best.dist) {
        best = candidate;
      }
    });

    if (best && best.dist <= maxDistPx) {
      if (item.x != null) item.x = Math.round(best.x * 10) / 10;
      if (item.y != null) item.y = Math.round(best.y * 10) / 10;
      if (item.cx != null) item.cx = Math.round(best.x * 10) / 10;
      if (item.cy != null) item.cy = Math.round(best.y * 10) / 10;

      const angleDeg = Math.round((best.angleRad * 180) / Math.PI);
      if ("angle" in item) {
        item.angle = best.angleRad;
      } else if ("rotation" in item) {
        const currentRot = Number(item.rotation || 0);
        item.rotation = Math.abs(currentRot) > Math.PI * 2 ? angleDeg : best.angleRad;
      } else if ("rot" in item) {
        item.rot = angleDeg;
      } else {
        item.angle = best.angleRad;
      }
      snappedCount += 1;
    }
  });

  return snappedCount;
}

function snapAllOpeningsNow() {
  if (!window.ApexProjectStore) {
    showToast("Library Unavailable", "project-store.js failed to load.", "error");
    return;
  }

  const design = window.ApexProjectStore.readAutosave();
  if (!design || !Array.isArray(design.walls) || design.walls.length === 0) {
    showToast("No Walls Found", "Draw walls or load a template first before snapping openings.", "warning");
    return;
  }

  const maxDistPx = PPM * 1.8; // 1.8m magnetic capture radius
  const doorSnaps = snapOpeningArrayToWalls(design.doors, design.walls, maxDistPx);
  const winSnaps = snapOpeningArrayToWalls(design.windows, design.walls, maxDistPx);
  const total = doorSnaps + winSnaps;

  if (total === 0) {
    showToast("Already Clean", "No doors or windows were within 1.8m of a wall axis.", "info");
    return;
  }

  window.ApexProjectStore.writeAutosave(design);
  showToast(
    "Openings Snapped",
    `Aligned ${doorSnaps} door(s) & ${winSnaps} window(s) onto nearest walls. Refreshing canvas...`,
    "success",
    2200
  );
  setTimeout(() => {
    window.location.reload();
  }, 650);
}

/* --------------------------------------------------------------------------
   Check Incoming #share= URL Link
   -------------------------------------------------------------------------- */
function checkIncomingShareLink() {
  if (!window.ApexProjectStore) return;
  const shared = window.ApexProjectStore.readSharedProjectFromUrl();
  if (!shared || !shared.data) return;

  const confirmLoad = window.confirm(
    `Load shared ApexStruct design "${shared.name}" into CAD Studio?\n\nClick OK to save it to your project library and open it now.`
  );
  window.ApexProjectStore.clearShareHash();

  if (confirmLoad) {
    window.ApexProjectStore.saveProject(shared.name, shared.data, { syncAutosave: true });
    showToast("Shared Design Loaded", `Opened "${shared.name}".`, "success");
    setTimeout(() => window.location.reload(), 450);
  }
}

/* --------------------------------------------------------------------------
   Boot Upgrade Hooks
   -------------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  /* Delay briefly so studio.js finishes its initial template injection */
  setTimeout(dedupeTemplateOptions, 250);

  checkIncomingShareLink();

  /* #1 Save Library Modal */
  const libraryBtn = byId("cad-open-library");
  if (libraryBtn && window.ApexProjectStore) {
    libraryBtn.addEventListener("click", () => {
      window.ApexProjectStore.openProjectLibraryModal({
        getCurrentDesign: () => window.ApexProjectStore.readAutosave(),
        onLoad: (proj) => {
          showToast("Project Loaded", `Opening "${proj.name}"...`, "success", 1800);
          setTimeout(() => window.location.reload(), 300);
        }
      });
    });
  }

  /* #1 WhatsApp Share Modal */
  const shareBtn = byId("cad-share-wa");
  if (shareBtn && window.ApexProjectStore) {
    shareBtn.addEventListener("click", () => {
      const design = window.ApexProjectStore.readAutosave();
      window.ApexProjectStore.openShareModal(design);
    });
  }

  /* #4 Capture 2D Snapshot & Jump to A4/A3 Proposal Sheet */
  const proposalBtn = byId("cad-send-proposal");
  if (proposalBtn) {
    proposalBtn.addEventListener("click", () => {
      const snap = capture2DSnapshot();
      if (snap) {
        showToast("2D Snapshot Saved", "Opening branded A4/A3 Client Proposal...", "success", 1500);
      }
      setTimeout(() => {
        window.location.href = "proposal.html";
      }, 280);
    });
  }

  /* Silently keep 2D snapshot fresh whenever switching to 3D Viewer or BOQ */
  document.querySelectorAll('a[href="viewer3d.html"]').forEach((link) => {
    link.addEventListener("click", () => {
      capture2DSnapshot();
    });
  });

  const exportPngBtn = byId("cad-export-png");
  if (exportPngBtn) {
    exportPngBtn.addEventListener("click", () => {
      capture2DSnapshot();
    });
  }

  const sendBoqBtn = byId("cad-send-boq");
  if (sendBoqBtn) {
    sendBoqBtn.addEventListener("click", () => {
      capture2DSnapshot();
    });
  }

  /* #7 Magnetic Snap Preference & Action */
  const magToggle = byId("cad-mag-snap-toggle");
  if (magToggle) {
    try {
      const savedPref = localStorage.getItem(MAG_SNAP_PREF_KEY);
      if (savedPref === "0") magToggle.checked = false;
    } catch (_err) {
      // Ignore storage error.
    }
    magToggle.addEventListener("change", () => {
      try {
        localStorage.setItem(MAG_SNAP_PREF_KEY, magToggle.checked ? "1" : "0");
      } catch (_err) {
        // Ignore storage error.
      }
      showToast(
        "Magnetic Wall Snap",
        magToggle.checked ? "Enabled for door & window wall alignment." : "Disabled.",
        "info",
        2000
      );
    });
  }

  const snapNowBtn = byId("cad-snap-openings-now");
  if (snapNowBtn) {
    snapNowBtn.addEventListener("click", snapAllOpeningsNow);
  }
});