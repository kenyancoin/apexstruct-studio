/* ==========================================================================
   ApexStruct Studio â€” Client Presentation Sheet / Proposal Export Engine
   Upgrade #4
   Pulls active CAD design (or any saved library project), runs Compound+House
   BOQ via ApexCompoundBoq, embeds 2D/3D snapshots (auto-stored or uploaded),
   and formats a print-ready A4/A3 client proposal PDF.
   ========================================================================== */
(function () {
  'use strict';

  const MILESTONES = [
    { stage: 'Stage 1', desc: 'Mobilisation, Setting Out, Excavation & Substructure', pct: 15 },
    { stage: 'Stage 2', desc: 'Superstructure Walling, Columns, Beams & Suspended Slab(s)', pct: 25 },
    { stage: 'Stage 3', desc: 'Roofing Structure, Coverings, Windows & External Doors', pct: 25 },
    { stage: 'Stage 4', desc: 'MEP First Fix, Plastering, Tiling, Ceilings & Joinery', pct: 20 },
    { stage: 'Stage 5', desc: 'Perimeter/Yard Works, Painting, Snagging & Practical Handover', pct: 15 }
  ];

  let activeDesign = null;
  let latestResult = null;

  function escapeHtml(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatRefDefault() {
    const d = new Date();
    const y = String(d.getFullYear()).slice(-2);
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `APX-${y}${m}${day}-01`;
  }

  function getSelectedCurrency() {
    const sel = document.getElementById('prop-currency');
    return (sel && sel.value) || (window.ApexCompoundBoq ? window.ApexCompoundBoq.getActiveCurrency() : 'KES');
  }

  function populateSourceDropdown() {
    const sel = document.getElementById('prop-source-project');
    if (!sel || !window.ApexProjectStore) return;

    const saved = window.ApexProjectStore.listProjects();
    const opts = [
      `<option value="__autosave__">Active CAD Studio Autosave</option>`
    ];
    saved.forEach((proj) => {
      const sum = proj.summary || { areaSqm: 0 };
      opts.push(`<option value="${escapeHtml(proj.id)}">${escapeHtml(proj.name)} (${sum.areaSqm} mÂ²)</option>`);
    });
    sel.innerHTML = opts.join('');
    sel.value = '__autosave__';
  }

  function loadSelectedDesign() {
    const sel = document.getElementById('prop-source-project');
    const chosen = sel ? sel.value : '__autosave__';

    if (window.ApexProjectStore && chosen && chosen !== '__autosave__') {
      const proj = window.ApexProjectStore.getProject(chosen);
      if (proj && proj.data) {
        activeDesign = proj.data;
        const titleInput = document.getElementById('prop-title');
        const locInput = document.getElementById('prop-location');
        if (titleInput && proj.name) titleInput.value = proj.name;
        if (locInput && proj.location) locInput.value = proj.location;
        return;
      }
    }

    activeDesign = window.ApexProjectStore
      ? window.ApexProjectStore.readAutosave()
      : (window.ApexCompoundBoq ? window.ApexCompoundBoq.readAutosave() : null);
  }

  function renderSnapshots() {
    const snap2d = window.ApexProjectStore ? window.ApexProjectStore.getSnapshot2D() : '';
    const snap3d = window.ApexProjectStore ? window.ApexProjectStore.getSnapshot3D() : '';

    const box2d = document.getElementById('sheet-snap-2d');
    const box3d = document.getElementById('sheet-snap-3d');

    if (box2d) {
      box2d.innerHTML = snap2d
        ? `<img src="${snap2d}" alt="2D Floorplan Snapshot" />`
        : `<div class="prop-snap-empty">No 2D snapshot attached yet.<br/>Upload a PNG exported from CAD Studio using the sidebar button.</div>`;
    }

    if (box3d) {
      box3d.innerHTML = snap3d
        ? `<img src="${snap3d}" alt="3D Elevation Render Snapshot" />`
        : `<div class="prop-snap-empty">No 3D render attached yet.<br/>Upload a PNG exported from 3D Viewer using the sidebar button.</div>`;
    }
  }

  function toggleSections() {
    const map = [
      ['prop-show-snaps', 'sheet-sec-snaps'],
      ['prop-show-rooms', 'sheet-sec-rooms'],
      ['prop-show-boq', 'sheet-sec-boq'],
      ['prop-show-milestones', 'sheet-sec-milestones'],
      ['prop-show-sigs', 'sheet-sec-sigs']
    ];
    map.forEach(([chkId, secId]) => {
      const chk = document.getElementById(chkId);
      const sec = document.getElementById(secId);
      if (chk && sec) sec.style.display = chk.checked ? '' : 'none';
    });
  }

  function renderProposal() {
    const boqApi = window.ApexCompoundBoq;
    if (!boqApi) return;

    const paper = document.getElementById('prop-paper').value;
    const sheetEl = document.getElementById('prop-sheet');
    if (sheetEl) {
      sheetEl.classList.toggle('is-a3', paper === 'a3');
    }

    const curr = getSelectedCurrency();
    const title = document.getElementById('prop-title').value.trim() || 'Proposed Residential Development';
    const client = document.getElementById('prop-client').value.trim() || 'Valued Client';
    const location = document.getElementById('prop-location').value.trim() || 'Kenya (Plot TBC)';
    const ref = document.getElementById('prop-ref').value.trim() || formatRefDefault();
    const validity = Math.max(7, parseInt(document.getElementById('prop-validity').value, 10) || 30);
    const tier = document.getElementById('prop-tier').value || 'standard';
    const floors = Math.max(1, Math.min(8, parseInt(document.getElementById('prop-floors').value, 10) || 1));
    const contPct = Math.max(0, parseFloat(document.getElementById('prop-cont').value) || 0);
    const feePct = Math.max(0, parseFloat(document.getElementById('prop-fees').value) || 0);
    const brief = document.getElementById('prop-summary-text').value.trim();

    const dateStr = new Date().toLocaleDateString('en-KE', {
      year: 'numeric',
      month: 'short',
      day: '2-digit'
    });

    document.getElementById('sheet-title').textContent = title;
    document.getElementById('sheet-client').textContent = client;
    document.getElementById('sheet-location').textContent = location;
    document.getElementById('sheet-ref').textContent = ref;
    document.getElementById('sheet-date').textContent = `${dateStr} (${validity} days)`;
    document.getElementById('sheet-brief').textContent = brief;

    latestResult = boqApi.estimateHouseAndCompound(activeDesign || {}, {
      tier,
      floors,
      currency: curr,
      contingencyPct: contPct,
      profFeePct: feePct
    });

    if (window.ApexProjectStore) {
      window.ApexProjectStore.saveLatestBoq(latestResult);
    }

    const money = (usd) => boqApi.formatMoney(usd, curr);

    /* KPI Strip */
    document.getElementById('sheet-kpis').innerHTML = `
      <div class="upg-kpi-card" style="background:#f8fafc; border-color:#cbd5e1;">
        <div class="upg-kpi-label" style="color:#475569;">Total Floor Area</div>
        <div class="upg-kpi-value" style="color:#0f172a; font-size:1.25rem;">${latestResult.totalGfaSqm.toLocaleString('en-US')} mÂ²</div>
        <div class="upg-kpi-sub" style="color:#64748b;">${floors} storey(s) &bull; ${latestResult.metrics.roomCount} rooms</div>
      </div>
      <div class="upg-kpi-card" style="background:#f8fafc; border-color:#cbd5e1;">
        <div class="upg-kpi-label" style="color:#475569;">Main Building</div>
        <div class="upg-kpi-value" style="color:#0f172a; font-size:1.25rem;">${escapeHtml(money(latestResult.houseOnlyUsd))}</div>
        <div class="upg-kpi-sub" style="color:#64748b;">${escapeHtml(latestResult.tierLabel)}</div>
      </div>
      <div class="upg-kpi-card" style="background:#f8fafc; border-color:#cbd5e1;">
        <div class="upg-kpi-label" style="color:#475569;">Compound &amp; Yard</div>
        <div class="upg-kpi-value" style="color:#0f172a; font-size:1.25rem;">${escapeHtml(money(latestResult.compoundOnlyUsd))}</div>
        <div class="upg-kpi-sub" style="color:#64748b;">Wall, paving, lawn &amp; MEP</div>
      </div>
      <div class="upg-kpi-card is-accent" style="background:rgba(217,119,6,0.12); border-color:#d97706;">
        <div class="upg-kpi-label" style="color:#92400e;">Estimated Grand Total</div>
        <div class="upg-kpi-value" style="color:#b45309; font-size:1.25rem;">${escapeHtml(money(latestResult.grandTotalUsd))}</div>
        <div class="upg-kpi-sub" style="color:#78350f;">Incl. ${contPct}% cont. + ${feePct}% fees</div>
      </div>
    `;

    /* Room Schedule */
    const rooms = latestResult.metrics.roomSchedule || [];
    document.getElementById('sheet-room-total').textContent =
      `Ground Footprint: ${latestResult.metrics.houseFootprintSqm.toLocaleString('en-US')} mÂ²`;
    const roomsBody = document.getElementById('sheet-rooms-body');
    if (rooms.length === 0) {
      roomsBody.innerHTML = '<tr><td colspan="5">No CAD rooms detected yet. Draw rooms in CAD Studio or load the Compound template to populate this schedule automatically.</td></tr>';
    } else {
      roomsBody.innerHTML = rooms.map((r) => `
        <tr>
          <td>${r.index}</td>
          <td><strong>${escapeHtml(r.label)}</strong></td>
          <td class="is-num">${r.widthM.toFixed(2)}</td>
          <td class="is-num">${r.depthM.toFixed(2)}</td>
          <td class="is-num"><strong>${r.areaSqm.toFixed(2)}</strong></td>
        </tr>
      `).join('') + `
        <tr class="is-total">
          <td colspan="4">TOTAL GROUND FLOOR FOOTPRINT</td>
          <td class="is-num">${latestResult.metrics.houseFootprintSqm.toFixed(2)} mÂ²</td>
        </tr>
      `;
    }

    /* BOQ Table */
    document.getElementById('sheet-tier-badge').textContent = `${latestResult.tierLabel} â€¢ ${curr}`;
    const boqRows = latestResult.lines.map((line) => `
      <tr>
        <td>${escapeHtml(line.category)}</td>
        <td>${escapeHtml(line.item)}</td>
        <td class="is-num">${line.qty.toLocaleString('en-US')}</td>
        <td>${escapeHtml(line.unit)}</td>
        <td class="is-num">${escapeHtml(money(line.amountUsd))}</td>
      </tr>
    `).join('');

    document.getElementById('sheet-boq-body').innerHTML = `
      <div class="upg-table-wrap">
        <table class="upg-table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Item Description</th>
              <th class="is-num">Qty</th>
              <th>Unit</th>
              <th class="is-num">Amount (${escapeHtml(curr)})</th>
            </tr>
          </thead>
          <tbody>
            ${boqRows || '<tr><td colspan="5">No billable CAD items found yet. Create a layout in CAD Studio to auto-price it here.</td></tr>'}
            <tr class="is-subtotal">
              <td colspan="4">Contingency Reserve (${contPct}%)</td>
              <td class="is-num">${escapeHtml(money(latestResult.contingencyUsd))}</td>
            </tr>
            <tr class="is-subtotal">
              <td colspan="4">Professional Fees &amp; Approvals (${feePct}%)</td>
              <td class="is-num">${escapeHtml(money(latestResult.profFeeUsd))}</td>
            </tr>
            <tr class="is-total">
              <td colspan="4">ESTIMATED GRAND TOTAL</td>
              <td class="is-num">${escapeHtml(money(latestResult.grandTotalUsd))}</td>
            </tr>
          </tbody>
        </table>
      </div>
    `;

    /* Payment Milestones */
    document.getElementById('sheet-milestones-body').innerHTML = MILESTONES.map((m) => `
      <tr>
        <td><strong>${m.stage}</strong></td>
        <td>${escapeHtml(m.desc)}</td>
        <td class="is-num">${m.pct}%</td>
        <td class="is-num"><strong>${escapeHtml(money(latestResult.grandTotalUsd * (m.pct / 100)))}</strong></td>
      </tr>
    `).join('');

    /* WhatsApp Summary Button */
    const waText = [
      `ApexStruct Studio Proposal â€” ${ref}`,
      `Project: ${title}`,
      `Client: ${client} | Location: ${location}`,
      `GFA: ${latestResult.totalGfaSqm} mÂ² (${floors} storey)`,
      `Est. Total: ${money(latestResult.grandTotalUsd)} (${latestResult.tierLabel})`,
      `Contact: +254 745 453 169 | cointechke@gmail.com`
    ].join('\n');
    const waBtn = document.getElementById('prop-wa-btn');
    if (waBtn) {
      waBtn.href = `https://wa.me/254745453169?text=${encodeURIComponent(waText)}`;
    }

    renderSnapshots();
    toggleSections();
  }

  function handleImageUpload(inputId, saveFn) {
    const el = document.getElementById(inputId);
    if (!el) return;
    el.addEventListener('change', (ev) => {
      const file = ev.target.files && ev.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          saveFn(reader.result);
          renderSnapshots();
        }
      };
      reader.readAsDataURL(file);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const refInput = document.getElementById('prop-ref');
    if (refInput && !refInput.value) refInput.value = formatRefDefault();

    const currSel = document.getElementById('prop-currency');
    if (currSel && window.ApexCompoundBoq) {
      currSel.value = window.ApexCompoundBoq.getActiveCurrency();
    }

    populateSourceDropdown();
    loadSelectedDesign();

    const sourceSel = document.getElementById('prop-source-project');
    if (sourceSel) {
      sourceSel.addEventListener('change', () => {
        loadSelectedDesign();
        renderProposal();
      });
    }

    [
      'prop-paper', 'prop-currency', 'prop-title', 'prop-client', 'prop-location',
      'prop-ref', 'prop-validity', 'prop-tier', 'prop-floors', 'prop-cont',
      'prop-fees', 'prop-summary-text', 'prop-show-snaps', 'prop-show-rooms',
      'prop-show-boq', 'prop-show-milestones', 'prop-show-sigs'
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', renderProposal);
      el.addEventListener('change', renderProposal);
    });

    if (window.ApexProjectStore) {
      handleImageUpload('prop-upload-2d', window.ApexProjectStore.saveSnapshot2D);
      handleImageUpload('prop-upload-3d', window.ApexProjectStore.saveSnapshot3D);
    }

    const clearSnapsBtn = document.getElementById('prop-clear-snaps');
    if (clearSnapsBtn) {
      clearSnapsBtn.addEventListener('click', () => {
        if (!window.ApexProjectStore) return;
        try {
          localStorage.removeItem(window.ApexProjectStore.KEYS.SNAP_2D);
          localStorage.removeItem(window.ApexProjectStore.KEYS.SNAP_3D);
        } catch (_err) {
          // Ignore storage error.
        }
        renderSnapshots();
      });
    }

    const exportCsvBtn = document.getElementById('prop-export-csv');
    if (exportCsvBtn) {
      exportCsvBtn.addEventListener('click', () => {
        if (!latestResult || !window.ApexCompoundBoq) return;
        const csv = window.ApexCompoundBoq.exportCsv(latestResult);
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `apexstruct-proposal-boq-${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      });
    }

    ['prop-print-btn', 'prop-print-btn-side'].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener('click', () => window.print());
    });

    window.addEventListener('apex:currency', (ev) => {
      if (currSel && ev.detail && (ev.detail.code || ev.detail.currency)) {
        currSel.value = ev.detail.code || ev.detail.currency;
      }
      renderProposal();
    });

    renderProposal();
  });
})();
