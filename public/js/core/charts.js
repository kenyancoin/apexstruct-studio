/* ==========================================================================
   ApexStruct Studio — Zero-Dependency HiDPI Canvas & Gantt Charting Library
   Exports:
     - renderDonutChart(canvas, segments, options)
     - renderBarChart(canvas, labels, values, options)
     - renderLineChart(canvas, labels, values, options)
     - renderGanttChart(container, tasks, options)
   ========================================================================== */

const DEFAULT_PALETTE = [
  "#0ea5e9",
  "#f59e0b",
  "#10b981",
  "#6366f1",
  "#ec4899",
  "#14b8a6",
  "#f97316",
  "#8b5cf6",
  "#ef4444",
  "#64748b"
];

function getThemeColors() {
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const styles = getComputedStyle(document.documentElement);
  const textMain = styles.getPropertyValue("--text").trim() || (isDark ? "#f1f5f9" : "#0f172a");
  const textMuted = styles.getPropertyValue("--text-muted").trim() || (isDark ? "#94a3b8" : "#64748b");
  const gridLine = isDark ? "rgba(148, 163, 184, 0.16)" : "rgba(15, 23, 42, 0.10)";
  const surface = styles.getPropertyValue("--surface").trim() || (isDark ? "#0f172a" : "#ffffff");
  const accent = styles.getPropertyValue("--accent").trim() || "#f59e0b";
  return { isDark, textMain, textMuted, gridLine, surface, accent };
}

function escapeHtml(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function setupCanvas(canvas, fallbackHeight = 240) {
  if (!canvas || typeof canvas.getContext !== "function") return null;

  const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  const parent = canvas.parentElement;
  const rectWidth = (parent && parent.clientWidth > 40)
    ? parent.clientWidth
    : (canvas.clientWidth > 40 ? canvas.clientWidth : 420);
  const rectHeight = canvas.clientHeight > 60
    ? canvas.clientHeight
    : (Number(canvas.getAttribute("height")) || fallbackHeight);

  canvas.width = Math.round(rectWidth * dpr);
  canvas.height = Math.round(rectHeight * dpr);
  canvas.style.width = `${rectWidth}px`;
  canvas.style.height = `${rectHeight}px`;

  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, rectWidth, rectHeight);

  return { ctx, width: rectWidth, height: rectHeight };
}

function formatAxisNumber(val, options = {}) {
  if (typeof options.formatValue === "function") {
    return options.formatValue(val);
  }
  const abs = Math.abs(val);
  if (abs >= 1e9) return `${(val / 1e9).toFixed(1)}B`;
  if (abs >= 1e6) return `${(val / 1e6).toFixed(1)}M`;
  if (abs >= 1e3) return `${(val / 1e3).toFixed(abs >= 1e4 ? 0 : 1)}k`;
  return String(Math.round(val * 10) / 10);
}

function drawRoundedBar(ctx, x, y, width, height, radius = 6) {
  if (height <= 0 || width <= 0) return;
  const r = Math.min(radius, width / 2, height);
  ctx.beginPath();
  ctx.moveTo(x, y + height);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height);
  ctx.closePath();
  ctx.fill();
}

/* --------------------------------------------------------------------------
   1. Donut Chart
   segments: Array<{ label: string, value: number, color?: string }>
   -------------------------------------------------------------------------- */
export function renderDonutChart(canvas, segments = [], options = {}) {
  const setup = setupCanvas(canvas, options.height || 230);
  if (!setup) return;
  const { ctx, width, height } = setup;
  const theme = getThemeColors();

  const items = (Array.isArray(segments) ? segments : [])
    .map((seg, idx) => ({
      label: seg.label || `Item ${idx + 1}`,
      value: Math.max(0, Number(seg.value || 0)),
      color: seg.color || DEFAULT_PALETTE[idx % DEFAULT_PALETTE.length]
    }))
    .filter((seg) => seg.value > 0);

  const total = items.reduce((sum, item) => sum + item.value, 0);
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.max(40, Math.min(width, height) * 0.42);
  const thickness = options.thickness || Math.max(22, radius * 0.34);

  if (total <= 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius - thickness / 2, 0, Math.PI * 2);
    ctx.strokeStyle = theme.gridLine;
    ctx.lineWidth = thickness;
    ctx.stroke();

    ctx.fillStyle = theme.textMuted;
    ctx.font = "600 13px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(options.emptyText || "No data", cx, cy);
    return;
  }

  let angle = -Math.PI / 2;
  const gap = items.length > 1 ? 0.025 : 0;

  items.forEach((item) => {
    const slice = (item.value / total) * (Math.PI * 2);
    const start = angle + gap / 2;
    const end = angle + slice - gap / 2;

    if (end > start) {
      ctx.beginPath();
      ctx.arc(cx, cy, radius - thickness / 2, start, end);
      ctx.strokeStyle = item.color;
      ctx.lineWidth = thickness;
      ctx.lineCap = "butt";
      ctx.stroke();
    }
    angle += slice;
  });

  /* Center readout */
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = theme.textMuted;
  ctx.font = "600 11px system-ui, -apple-system, sans-serif";
  ctx.fillText(options.centerLabel || "TOTAL", cx, cy - 11);

  ctx.fillStyle = theme.textMain;
  ctx.font = "800 17px system-ui, -apple-system, sans-serif";
  const centerVal = options.centerValue != null
    ? String(options.centerValue)
    : formatAxisNumber(total, options);
  ctx.fillText(centerVal, cx, cy + 10);
}

/* --------------------------------------------------------------------------
   2. Vertical Bar Chart
   Accepts either:
     renderBarChart(canvas, labels, values, options)
     OR renderBarChart(canvas, [{ label, value, color }], options)
   -------------------------------------------------------------------------- */
export function renderBarChart(canvas, labelsOrData = [], valuesOrOptions = [], maybeOptions = {}) {
  let labels = [];
  let values = [];
  let options = maybeOptions || {};

  if (
    Array.isArray(labelsOrData) &&
    labelsOrData.length > 0 &&
    typeof labelsOrData[0] === "object" &&
    labelsOrData[0] !== null
  ) {
    labels = labelsOrData.map((d) => String(d.label || d.name || ""));
    values = labelsOrData.map((d) => Number(d.value || 0));
    options = (!Array.isArray(valuesOrOptions) && valuesOrOptions) ? valuesOrOptions : {};
  } else {
    labels = Array.isArray(labelsOrData) ? labelsOrData.map(String) : [];
    values = Array.isArray(valuesOrOptions) ? valuesOrOptions.map((v) => Number(v || 0)) : [];
    options = maybeOptions || {};
  }

  const setup = setupCanvas(canvas, options.height || 260);
  if (!setup) return;
  const { ctx, width, height } = setup;
  const theme = getThemeColors();

  const pad = { top: 24, right: 16, bottom: 42, left: 52 };
  const plotW = Math.max(40, width - pad.left - pad.right);
  const plotH = Math.max(40, height - pad.top - pad.bottom);

  if (values.length === 0) {
    ctx.fillStyle = theme.textMuted;
    ctx.font = "600 13px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(options.emptyText || "No data available", width / 2, height / 2);
    return;
  }

  const maxRaw = Math.max(...values, 1);
  const maxVal = options.maxValue != null ? Math.max(options.maxValue, maxRaw) : maxRaw * 1.15;
  const ticks = 4;

  /* Horizontal gridlines + Y labels */
  ctx.font = "500 11px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  for (let i = 0; i <= ticks; i += 1) {
    const ratio = i / ticks;
    const y = pad.top + plotH - ratio * plotH;
    const val = maxVal * ratio;

    ctx.beginPath();
    ctx.strokeStyle = theme.gridLine;
    ctx.lineWidth = 1;
    ctx.moveTo(pad.left, y);
    ctx.lineTo(width - pad.right, y);
    ctx.stroke();

    ctx.fillStyle = theme.textMuted;
    ctx.fillText(formatAxisNumber(val, options), pad.left - 8, y);
  }

  const count = values.length;
  const slotW = plotW / count;
  const barW = Math.max(10, Math.min(48, slotW * 0.58));

  values.forEach((val, idx) => {
    const safeVal = Math.max(0, val);
    const barH = (safeVal / maxVal) * plotH;
    const x = pad.left + idx * slotW + (slotW - barW) / 2;
    const y = pad.top + plotH - barH;

    const palette = Array.isArray(options.colors) && options.colors.length
      ? options.colors
      : DEFAULT_PALETTE;
    ctx.fillStyle = options.color || palette[idx % palette.length];
    drawRoundedBar(ctx, x, y, barW, barH, 5);

    /* Value label on top */
    if (options.showValues !== false && barH > 6) {
      ctx.fillStyle = theme.textMain;
      ctx.font = "700 10.5px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(formatAxisNumber(safeVal, options), x + barW / 2, y - 4);
    }

    /* X axis label */
    const rawLbl = labels[idx] || "";
    const shortLbl = rawLbl.length > 12 ? `${rawLbl.slice(0, 11)}…` : rawLbl;
    ctx.fillStyle = theme.textMuted;
    ctx.font = "600 11px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(shortLbl, x + barW / 2, pad.top + plotH + 10);
  });
}

/* --------------------------------------------------------------------------
   3. Line / Area Trend Chart
   renderLineChart(canvas, labels, values, options)
   -------------------------------------------------------------------------- */
export function renderLineChart(canvas, labels = [], values = [], options = {}) {
  const setup = setupCanvas(canvas, options.height || 260);
  if (!setup) return;
  const { ctx, width, height } = setup;
  const theme = getThemeColors();

  const ptsValues = (Array.isArray(values) ? values : []).map((v) => Number(v || 0));
  const ptsLabels = (Array.isArray(labels) ? labels : []).map(String);

  const pad = { top: 24, right: 18, bottom: 40, left: 48 };
  const plotW = Math.max(40, width - pad.left - pad.right);
  const plotH = Math.max(40, height - pad.top - pad.bottom);

  if (ptsValues.length === 0) {
    ctx.fillStyle = theme.textMuted;
    ctx.font = "600 13px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(options.emptyText || "No trend data", width / 2, height / 2);
    return;
  }

  const maxRaw = Math.max(...ptsValues, 1);
  const maxVal = options.maxValue != null ? Math.max(options.maxValue, maxRaw) : maxRaw * 1.18;
  const strokeColor = options.color || options.stroke || "#0ea5e9";
  const ticks = 4;

  /* Grid + Y labels */
  ctx.font = "500 11px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  for (let i = 0; i <= ticks; i += 1) {
    const ratio = i / ticks;
    const y = pad.top + plotH - ratio * plotH;
    ctx.beginPath();
    ctx.strokeStyle = theme.gridLine;
    ctx.lineWidth = 1;
    ctx.moveTo(pad.left, y);
    ctx.lineTo(width - pad.right, y);
    ctx.stroke();

    ctx.fillStyle = theme.textMuted;
    ctx.fillText(formatAxisNumber(maxVal * ratio, options), pad.left - 8, y);
  }

  const stepX = ptsValues.length > 1 ? plotW / (ptsValues.length - 1) : 0;
  const coords = ptsValues.map((val, idx) => ({
    x: ptsValues.length > 1 ? pad.left + idx * stepX : pad.left + plotW / 2,
    y: pad.top + plotH - (Math.max(0, val) / maxVal) * plotH,
    v: val,
    label: ptsLabels[idx] || ""
  }));

  /* Area fill */
  const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + plotH);
  grad.addColorStop(0, options.fill || "rgba(14, 165, 233, 0.28)");
  grad.addColorStop(1, "rgba(14, 165, 233, 0.01)");

  ctx.beginPath();
  ctx.moveTo(coords[0].x, pad.top + plotH);
  coords.forEach((pt) => ctx.lineTo(pt.x, pt.y));
  ctx.lineTo(coords[coords.length - 1].x, pad.top + plotH);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  /* Line stroke */
  ctx.beginPath();
  coords.forEach((pt, idx) => {
    if (idx === 0) ctx.moveTo(pt.x, pt.y);
    else ctx.lineTo(pt.x, pt.y);
  });
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 2.6;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.stroke();

  /* Points + X labels */
  coords.forEach((pt, idx) => {
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = theme.surface;
    ctx.fill();
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    const shouldDrawLabel = coords.length <= 12 || idx % Math.ceil(coords.length / 8) === 0 || idx === coords.length - 1;
    if (shouldDrawLabel && pt.label) {
      ctx.fillStyle = theme.textMuted;
      ctx.font = "600 10.5px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(pt.label, pt.x, pad.top + plotH + 10);
    }
  });
}

/* --------------------------------------------------------------------------
   4. Responsive 12-Month Gantt Chart (Portal Project Schedule)
   renderGanttChart(containerEl, tasks, options)
   -------------------------------------------------------------------------- */
export function renderGanttChart(container, tasks = [], options = {}) {
  if (!container) return;

  const list = Array.isArray(tasks) ? tasks : [];
  if (list.length === 0) {
    container.innerHTML = `<div class="alert alert-info">No schedule tasks have been added yet.</div>`;
    return;
  }

  const totalMonths = Number(options.months || 12);
  const monthLabels = [];
  for (let m = 1; m <= totalMonths; m += 1) {
    monthLabels.push(`M${m}`);
  }

  const headerCells = monthLabels
    .map((lbl) => `<div style="text-align:center;font-size:0.72rem;font-weight:700;color:var(--text-muted,#64748b);padding:4px 0;">${lbl}</div>`)
    .join("");

  const rowsHtml = list.map((task, idx) => {
    const title = task.name || task.title || task.label || task.phase || `Phase ${idx + 1}`;
    const rawStart = Number(
      task.startMonth != null
        ? task.startMonth
        : (task.start != null ? task.start : idx * 1.5)
    );
    const startIdx = rawStart >= 1 && task.startMonth != null ? rawStart - 1 : rawStart;
    const duration = Math.max(
      0.5,
      Number(
        task.durationMonths != null
          ? task.durationMonths
          : (task.duration != null ? task.duration : (task.months != null ? task.months : 2))
      )
    );

    const endRaw = task.endMonth != null
      ? Number(task.endMonth)
      : (task.end != null ? Number(task.end) : startIdx + duration);
    const clampedStart = Math.max(0, Math.min(totalMonths - 0.5, startIdx));
    const span = Math.max(0.5, Math.min(totalMonths - clampedStart, endRaw - clampedStart));

    const leftPct = (clampedStart / totalMonths) * 100;
    const widthPct = Math.max(6, (span / totalMonths) * 100);

    const rawProgress = Number(
      task.progress != null
        ? task.progress
        : (task.pct != null ? task.pct : (task.status === "done" || task.status === "completed" ? 100 : 0))
    );
    const progress = Math.max(0, Math.min(100, rawProgress));
    const status = String(task.status || (progress >= 100 ? "Completed" : (progress > 0 ? "In Progress" : "Planned")));
    const barColor = task.color || (progress >= 100 ? "#10b981" : (progress > 0 ? "#0ea5e9" : "#94a3b8"));

    return `
      <div class="gantt-row" style="display:grid;grid-template-columns:minmax(170px,230px) 1fr;gap:12px;align-items:center;padding:8px 0;border-bottom:1px solid var(--border, rgba(148,163,184,0.2));">
        <div style="min-width:0;">
          <div style="font-size:0.84rem;font-weight:700;color:var(--text,#0f172a);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${escapeHtml(title)}">${escapeHtml(title)}</div>
          <div style="font-size:0.72rem;color:var(--text-muted,#64748b);">${escapeHtml(status)} &bull; ${Math.round(progress)}%</div>
        </div>
        <div style="position:relative;height:24px;border-radius:999px;background:var(--surface-alt, rgba(148,163,184,0.14));overflow:hidden;">
          <div style="position:absolute;inset:0;display:grid;grid-template-columns:repeat(${totalMonths}, 1fr);pointer-events:none;">
            ${monthLabels.map(() => `<span style="border-right:1px dashed rgba(148,163,184,0.22);"></span>`).join("")}
          </div>
          <div title="${escapeHtml(title)} (${Math.round(progress)}%)"
               style="position:absolute;top:2px;bottom:2px;left:${leftPct.toFixed(2)}%;width:${widthPct.toFixed(2)}%;border-radius:999px;background:${barColor}33;border:1px solid ${barColor};overflow:hidden;">
            <div style="height:100%;width:${progress}%;background:${barColor};border-radius:999px;"></div>
          </div>
        </div>
      </div>
    `;
  }).join("");

  container.innerHTML = `
    <div class="gantt-wrap" style="overflow-x:auto;">
      <div style="min-width:620px;">
        <div style="display:grid;grid-template-columns:minmax(170px,230px) 1fr;gap:12px;align-items:center;border-bottom:2px solid var(--border, rgba(148,163,184,0.3));margin-bottom:4px;">
          <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-muted,#64748b);padding:4px 0;">Work Phase</div>
          <div style="display:grid;grid-template-columns:repeat(${totalMonths}, 1fr);">${headerCells}</div>
        </div>
        ${rowsHtml}
      </div>
    </div>
  `;
}