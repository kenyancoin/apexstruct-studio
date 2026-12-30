/* ==========================================================================
   ApexStruct Studio — Multi-Project Save Library & WhatsApp Share Engine
   Upgrade #1 + Shared Snapshot/BOQ Bridge for Proposal Export (#4)
   Storage Keys:
     - apex_cad_autosave_v1            (active CAD JSON shared with Studio & 3D)
     - apex_project_library_v1         (unlimited named projects array)
     - apex_active_project_id_v1       (currently open library project ID)
     - apex_proposal_snapshot_2d_v1    (latest 2D canvas PNG data URL)
     - apex_proposal_snapshot_3d_v1    (latest 3D canvas PNG data URL)
     - apex_latest_boq_v1              (latest saved/calculated BOQ summary)
   ========================================================================== */
(function (global) {
  'use strict';

  const KEYS = {
    AUTOSAVE: 'apex_cad_autosave_v1',
    LIBRARY: 'apex_project_library_v1',
    ACTIVE_ID: 'apex_active_project_id_v1',
    SNAP_2D: 'apex_proposal_snapshot_2d_v1',
    SNAP_3D: 'apex_proposal_snapshot_3d_v1',
    LATEST_BOQ: 'apex_latest_boq_v1'
  };

  const PPM = 40;
  const WHATSAPP_NUMBER = '254745453169';

  function safeJsonParse(raw, fallback) {
    if (!raw || typeof raw !== 'string') return fallback;
    try {
      return JSON.parse(raw);
    } catch (_err) {
      return fallback;
    }
  }

  function cloneData(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function generateId(prefix) {
    const rand = Math.random().toString(36).slice(2, 8);
    return `${prefix || 'proj'}_${Date.now().toString(36)}_${rand}`;
  }

  function formatDateShort(iso) {
    if (!iso) return 'Just now';
    try {
      return new Date(iso).toLocaleString('en-KE', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (_err) {
      return iso;
    }
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function summarizeDesign(design) {
    if (!design || typeof design !== 'object') {
      return { rooms: 0, walls: 0, objects: 0, areaSqm: 0 };
    }
    const rooms = Array.isArray(design.rooms) ? design.rooms : [];
    const walls = Array.isArray(design.walls) ? design.walls : [];
    const objects = Array.isArray(design.furniture)
      ? design.furniture
      : (Array.isArray(design.objects) ? design.objects : []);

    let areaSqm = 0;
    rooms.forEach((room) => {
      const w = Math.abs(Number(room.w || room.width || 0));
      const h = Math.abs(Number(room.h || room.height || 0));
      if (w > 0 && h > 0) {
        areaSqm += (w * h) / (PPM * PPM);
      }
    });

    return {
      rooms: rooms.length,
      walls: walls.length,
      objects: objects.length,
      areaSqm: Math.round(areaSqm * 10) / 10
    };
  }

  function readAutosave() {
    try {
      const raw = global.localStorage.getItem(KEYS.AUTOSAVE);
      return safeJsonParse(raw, null);
    } catch (_err) {
      return null;
    }
  }

  function writeAutosave(design) {
    if (!design || typeof design !== 'object') return false;
    try {
      global.localStorage.setItem(KEYS.AUTOSAVE, JSON.stringify(design));
      return true;
    } catch (_err) {
      return false;
    }
  }

  function listProjects() {
    try {
      const raw = global.localStorage.getItem(KEYS.LIBRARY);
      const list = safeJsonParse(raw, []);
      if (!Array.isArray(list)) return [];
      return list.sort((a, b) => {
        const ta = new Date(a.updatedAt || a.createdAt || 0).getTime();
        const tb = new Date(b.updatedAt || b.createdAt || 0).getTime();
        return tb - ta;
      });
    } catch (_err) {
      return [];
    }
  }

  function saveLibraryList(list) {
    try {
      global.localStorage.setItem(KEYS.LIBRARY, JSON.stringify(list));
      return true;
    } catch (_err) {
      return false;
    }
  }

  function getActiveProjectId() {
    try {
      return global.localStorage.getItem(KEYS.ACTIVE_ID) || '';
    } catch (_err) {
      return '';
    }
  }

  function setActiveProjectId(id) {
    try {
      if (id) {
        global.localStorage.setItem(KEYS.ACTIVE_ID, id);
      } else {
        global.localStorage.removeItem(KEYS.ACTIVE_ID);
      }
    } catch (_err) {
      // Ignore storage quota / privacy mode failures gracefully.
    }
  }

  function getProject(id) {
    if (!id) return null;
    return listProjects().find((item) => item.id === id) || null;
  }

  function saveProject(name, design, options) {
    const opts = options || {};
    const dataToSave = design ? cloneData(design) : readAutosave();
    if (!dataToSave) {
      return { ok: false, error: 'No design data available to save.' };
    }

    const cleanName = String(name || opts.defaultName || 'Untitled ApexStruct Design').trim()
      || 'Untitled ApexStruct Design';
    const now = new Date().toISOString();
    const list = listProjects();
    const existingId = opts.id || '';
    const existingIdx = existingId ? list.findIndex((item) => item.id === existingId) : -1;

    const record = {
      id: existingIdx >= 0 ? list[existingIdx].id : generateId('proj'),
      name: cleanName,
      location: String(opts.location || (existingIdx >= 0 ? list[existingIdx].location || '' : '')).trim(),
      clientName: String(opts.clientName || (existingIdx >= 0 ? list[existingIdx].clientName || '' : '')).trim(),
      notes: String(opts.notes || (existingIdx >= 0 ? list[existingIdx].notes || '' : '')).trim(),
      createdAt: existingIdx >= 0 ? list[existingIdx].createdAt : now,
      updatedAt: now,
      summary: summarizeDesign(dataToSave),
      data: dataToSave
    };

    if (existingIdx >= 0) {
      list[existingIdx] = record;
    } else {
      list.unshift(record);
    }

    if (!saveLibraryList(list)) {
      return { ok: false, error: 'Browser storage is full. Export a JSON backup and delete unused projects.' };
    }

    setActiveProjectId(record.id);
    if (opts.syncAutosave !== false) {
      writeAutosave(dataToSave);
    }

    return { ok: true, project: record };
  }

  function renameProject(id, newName) {
    const cleanName = String(newName || '').trim();
    if (!id || !cleanName) return { ok: false, error: 'Enter a valid project name.' };
    const list = listProjects();
    const target = list.find((item) => item.id === id);
    if (!target) return { ok: false, error: 'Project not found.' };
    target.name = cleanName;
    target.updatedAt = new Date().toISOString();
    if (!saveLibraryList(list)) {
      return { ok: false, error: 'Could not update project name.' };
    }
    return { ok: true, project: target };
  }

  function duplicateProject(id) {
    const original = getProject(id);
    if (!original) return { ok: false, error: 'Project not found.' };
    return saveProject(`${original.name} (Copy)`, original.data, {
      location: original.location,
      clientName: original.clientName,
      notes: original.notes,
      syncAutosave: false
    });
  }

  function deleteProject(id) {
    if (!id) return false;
    const list = listProjects().filter((item) => item.id !== id);
    const saved = saveLibraryList(list);
    if (getActiveProjectId() === id) {
      setActiveProjectId('');
    }
    return saved;
  }

  function loadProjectIntoAutosave(id) {
    const project = getProject(id);
    if (!project || !project.data) {
      return { ok: false, error: 'Project data not found.' };
    }
    if (!writeAutosave(project.data)) {
      return { ok: false, error: 'Could not load project into autosave.' };
    }
    setActiveProjectId(project.id);
    return { ok: true, project };
  }

  function exportLibraryJson() {
    const payload = {
      app: 'ApexStruct Studio',
      schema: 'apex-project-library-v1',
      exportedAt: new Date().toISOString(),
      projects: listProjects()
    };
    return JSON.stringify(payload, null, 2);
  }

  function importLibraryJson(jsonString) {
    const parsed = safeJsonParse(jsonString, null);
    if (!parsed) {
      return { ok: false, error: 'Invalid JSON file.' };
    }

    const incoming = Array.isArray(parsed.projects)
      ? parsed.projects
      : (Array.isArray(parsed) ? parsed : [parsed]);

    const current = listProjects();
    let importedCount = 0;

    incoming.forEach((entry) => {
      if (!entry || typeof entry !== 'object') return;
      const designData = entry.data && typeof entry.data === 'object' ? entry.data : entry;
      const hasGeom = Array.isArray(designData.rooms) || Array.isArray(designData.walls);
      if (!hasGeom) return;

      const now = new Date().toISOString();
      current.unshift({
        id: generateId('proj'),
        name: String(entry.name || entry.title || 'Imported Project').trim(),
        location: String(entry.location || '').trim(),
        clientName: String(entry.clientName || '').trim(),
        notes: String(entry.notes || '').trim(),
        createdAt: entry.createdAt || now,
        updatedAt: now,
        summary: summarizeDesign(designData),
        data: cloneData(designData)
      });
      importedCount += 1;
    });

    if (importedCount === 0) {
      return { ok: false, error: 'No valid ApexStruct projects were found in the file.' };
    }

    if (!saveLibraryList(current)) {
      return { ok: false, error: 'Browser storage is full.' };
    }

    return { ok: true, count: importedCount };
  }

  /* ------------------------------------------------------------------------
     Snapshot & Latest BOQ Bridge (for Client Presentation Sheet #4)
     ------------------------------------------------------------------------ */
  function saveSnapshot2D(dataUrl) {
    if (!dataUrl || typeof dataUrl !== 'string') return false;
    try {
      global.localStorage.setItem(KEYS.SNAP_2D, dataUrl);
      return true;
    } catch (_err) {
      return false;
    }
  }

  function getSnapshot2D() {
    try {
      return global.localStorage.getItem(KEYS.SNAP_2D) || '';
    } catch (_err) {
      return '';
    }
  }

  function saveSnapshot3D(dataUrl) {
    if (!dataUrl || typeof dataUrl !== 'string') return false;
    try {
      global.localStorage.setItem(KEYS.SNAP_3D, dataUrl);
      return true;
    } catch (_err) {
      return false;
    }
  }

  function getSnapshot3D() {
    try {
      return global.localStorage.getItem(KEYS.SNAP_3D) || '';
    } catch (_err) {
      return '';
    }
  }

  function saveLatestBoq(boqObj) {
    if (!boqObj || typeof boqObj !== 'object') return false;
    try {
      global.localStorage.setItem(KEYS.LATEST_BOQ, JSON.stringify({
        savedAt: new Date().toISOString(),
        data: boqObj
      }));
      return true;
    } catch (_err) {
      return false;
    }
  }

  function getLatestBoq() {
    try {
      return safeJsonParse(global.localStorage.getItem(KEYS.LATEST_BOQ), null);
    } catch (_err) {
      return null;
    }
  }

  /* ------------------------------------------------------------------------
     Compact URL-Safe Share Link Encoding (for WhatsApp Sharing)
     Uses UTF-8 -> Base64URL (works offline & in every browser)
     ------------------------------------------------------------------------ */
  function bytesToBase64Url(bytes) {
    let binary = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      const sub = bytes.subarray(i, i + chunk);
      binary += String.fromCharCode.apply(null, sub);
    }
    return btoa(binary)
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }

  function base64UrlToBytes(b64url) {
    let b64 = String(b64url || '')
      .replace(/-/g, '+')
      .replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  function encodeSharePayload(design, meta) {
    const payload = {
      v: 1,
      n: String((meta && meta.name) || 'Shared ApexStruct Design').slice(0, 80),
      t: new Date().toISOString(),
      d: design
    };
    const jsonStr = JSON.stringify(payload);
    const utf8 = new TextEncoder().encode(jsonStr);
    return `j1.${bytesToBase64Url(utf8)}`;
  }

  function decodeSharePayload(token) {
    if (!token || typeof token !== 'string') return null;
    try {
      const clean = token.startsWith('j1.') ? token.slice(3) : token;
      const bytes = base64UrlToBytes(clean);
      const jsonStr = new TextDecoder().decode(bytes);
      const parsed = JSON.parse(jsonStr);
      if (parsed && parsed.d && typeof parsed.d === 'object') {
        return {
          name: parsed.n || 'Shared ApexStruct Design',
          sharedAt: parsed.t || '',
          data: parsed.d
        };
      }
      if (parsed && typeof parsed === 'object' && (parsed.rooms || parsed.walls)) {
        return {
          name: 'Shared ApexStruct Design',
          sharedAt: '',
          data: parsed
        };
      }
      return null;
    } catch (_err) {
      return null;
    }
  }

  function buildShareUrl(design, options) {
    const opts = options || {};
    const dataToShare = design || readAutosave();
    if (!dataToShare) return '';
    const token = encodeSharePayload(dataToShare, { name: opts.name });
    const basePage = opts.page || (global.location.pathname.split('/').pop() || 'viewer3d.html');
    const url = new URL(basePage, global.location.href);
    url.search = '';
    url.hash = `share=${token}`;
    return url.toString();
  }

  function readSharedProjectFromUrl() {
    let token = '';
    const hash = global.location.hash || '';
    if (hash.includes('share=')) {
      const match = hash.match(/share=([^&]+)/);
      if (match && match[1]) token = decodeURIComponent(match[1]);
    }
    if (!token && global.location.search.includes('share=')) {
      const params = new URLSearchParams(global.location.search);
      token = params.get('share') || '';
    }
    if (!token) return null;
    return decodeSharePayload(token);
  }

  function clearShareHash() {
    if (!global.history || !global.history.replaceState) return;
    if ((global.location.hash || '').includes('share=')) {
      global.history.replaceState(null, '', global.location.pathname + global.location.search);
    }
  }

  function buildWhatsAppShareUrl(design, options) {
    const opts = options || {};
    const shareUrl = opts.url || buildShareUrl(design, opts);
    const projectName = opts.name || 'ApexStruct Design';
    const summary = summarizeDesign(design || readAutosave());
    const text = [
      `ApexStruct Studio — ${projectName}`,
      `Rooms: ${summary.rooms} | Walls: ${summary.walls} | Objects: ${summary.objects} | Floor Area: ${summary.areaSqm} m²`,
      shareUrl ? `Open live design: ${shareUrl}` : 'Design attached separately as JSON.',
      'Need structural review or BOQ? Call/WhatsApp +254 745 453 169'
    ].join('\n');

    const targetPhone = opts.phone ? String(opts.phone).replace(/[^\d]/g, '') : '';
    const base = targetPhone ? `https://wa.me/${targetPhone}` : 'https://wa.me/';
    return `${base}?text=${encodeURIComponent(text)}`;
  }

  function downloadTextFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType || 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* ------------------------------------------------------------------------
     Built-In UI Modals (Save Library + WhatsApp Share)
     ------------------------------------------------------------------------ */
  function openProjectLibraryModal(options) {
    const opts = options || {};
    const existing = document.getElementById('apex-ps-library-modal');
    if (existing) existing.remove();

    const backdrop = document.createElement('div');
    backdrop.id = 'apex-ps-library-modal';
    backdrop.className = 'ps-modal-backdrop';

    const getCurrentDesign = typeof opts.getCurrentDesign === 'function'
      ? opts.getCurrentDesign
      : readAutosave;
    const onLoad = typeof opts.onLoad === 'function' ? opts.onLoad : null;

    function renderBody() {
      const projects = listProjects();
      const activeId = getActiveProjectId();
      const activeProject = projects.find((p) => p.id === activeId);

      const listHtml = projects.length === 0
        ? `<div class="upg-note-box">No saved projects yet. Enter a project name above and click <strong>Save Current Design</strong> to start your library.</div>`
        : projects.map((proj) => {
            const sum = proj.summary || summarizeDesign(proj.data);
            const isAct = proj.id === activeId;
            return `
              <div class="ps-project-item ${isAct ? 'is-active' : ''}" data-proj-id="${escapeHtml(proj.id)}">
                <div class="ps-project-info">
                  <p class="ps-project-name">
                    ${escapeHtml(proj.name)}
                    ${isAct ? '<span class="upg-status-pill is-ok">Active</span>' : ''}
                  </p>
                  <div class="ps-project-meta">
                    ${sum.areaSqm} m² &bull; ${sum.rooms} rooms &bull; ${sum.walls} walls &bull; ${sum.objects} objects
                    &bull; Updated ${escapeHtml(formatDateShort(proj.updatedAt))}
                  </div>
                </div>
                <div class="ps-project-actions">
                  <button type="button" class="btn btn-primary btn-sm" data-act="load">Open</button>
                  <button type="button" class="btn btn-secondary btn-sm" data-act="share">Share</button>
                  <button type="button" class="btn btn-secondary btn-sm" data-act="rename">Rename</button>
                  <button type="button" class="btn btn-secondary btn-sm" data-act="duplicate">Copy</button>
                  <button type="button" class="btn btn-outline btn-sm" data-act="delete">Delete</button>
                </div>
              </div>
            `;
          }).join('');

      backdrop.innerHTML = `
        <div class="ps-modal" role="dialog" aria-modal="true" aria-label="Project Save Library">
          <div class="ps-modal-head">
            <h3>Project Save Library (${projects.length})</h3>
            <button type="button" class="ps-modal-close" data-close-modal aria-label="Close">&times;</button>
          </div>
          <div class="ps-modal-body">
            <div class="upg-card upg-card-compact" style="margin-bottom: 14px;">
              <div class="upg-form-row">
                <div class="upg-field" style="margin-bottom: 8px;">
                  <label for="ps-save-name">Project Name</label>
                  <input id="ps-save-name" class="upg-input" type="text"
                    placeholder="e.g., Karen 4BR Villa — Rev B"
                    value="${escapeHtml(activeProject ? activeProject.name : '')}" />
                </div>
                <div class="upg-field" style="margin-bottom: 8px;">
                  <label for="ps-save-location">Location (Optional)</label>
                  <input id="ps-save-location" class="upg-input" type="text"
                    placeholder="e.g., Syokimau / Kiambu / Kisumu"
                    value="${escapeHtml(activeProject ? activeProject.location || '' : '')}" />
                </div>
              </div>
              <div style="display:flex; flex-wrap:wrap; gap:8px;">
                <button type="button" class="btn btn-primary btn-sm" id="ps-btn-save-new">Save As New</button>
                ${activeProject ? `<button type="button" class="btn btn-secondary btn-sm" id="ps-btn-overwrite">Overwrite Active</button>` : ''}
                <button type="button" class="btn btn-secondary btn-sm" id="ps-btn-export-lib">Export All (.json)</button>
                <label class="btn btn-outline btn-sm" style="cursor:pointer;">
                  Import (.json)
                  <input type="file" id="ps-input-import-lib" accept=".json,application/json" style="display:none;" />
                </label>
              </div>
              <div id="ps-feedback" style="margin-top:8px; font-size:0.82rem; font-weight:600;"></div>
            </div>

            <div class="ps-project-list">${listHtml}</div>
          </div>
        </div>
      `;

      const feedbackEl = backdrop.querySelector('#ps-feedback');
      function setFeedback(msg, isError) {
        if (!feedbackEl) return;
        feedbackEl.textContent = msg;
        feedbackEl.style.color = isError ? '#b91c1c' : '#047857';
      }

      backdrop.querySelectorAll('[data-close-modal]').forEach((btn) => {
        btn.addEventListener('click', () => backdrop.remove());
      });

      const saveNewBtn = backdrop.querySelector('#ps-btn-save-new');
      if (saveNewBtn) {
        saveNewBtn.addEventListener('click', () => {
          const nameVal = backdrop.querySelector('#ps-save-name').value;
          const locVal = backdrop.querySelector('#ps-save-location').value;
          const res = saveProject(nameVal, getCurrentDesign(), { location: locVal });
          if (!res.ok) {
            setFeedback(res.error, true);
            return;
          }
          renderBody();
          setFeedback(`Saved "${res.project.name}".`, false);
        });
      }

      const overwriteBtn = backdrop.querySelector('#ps-btn-overwrite');
      if (overwriteBtn && activeProject) {
        overwriteBtn.addEventListener('click', () => {
          const nameVal = backdrop.querySelector('#ps-save-name').value || activeProject.name;
          const locVal = backdrop.querySelector('#ps-save-location').value;
          const res = saveProject(nameVal, getCurrentDesign(), {
            id: activeProject.id,
            location: locVal
          });
          if (!res.ok) {
            setFeedback(res.error, true);
            return;
          }
          renderBody();
          setFeedback(`Updated "${res.project.name}".`, false);
        });
      }

      const exportBtn = backdrop.querySelector('#ps-btn-export-lib');
      if (exportBtn) {
        exportBtn.addEventListener('click', () => {
          const stamp = new Date().toISOString().slice(0, 10);
          downloadTextFile(`apexstruct-library-${stamp}.json`, exportLibraryJson());
          setFeedback('Exported project library backup JSON.', false);
        });
      }

      const importInput = backdrop.querySelector('#ps-input-import-lib');
      if (importInput) {
        importInput.addEventListener('change', (ev) => {
          const file = ev.target.files && ev.target.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            const res = importLibraryJson(String(reader.result || ''));
            if (!res.ok) {
              setFeedback(res.error, true);
              return;
            }
            renderBody();
            setFeedback(`Imported ${res.count} project(s).`, false);
          };
          reader.readAsText(file);
        });
      }

      backdrop.querySelectorAll('.ps-project-item').forEach((row) => {
        const projId = row.getAttribute('data-proj-id');
        row.querySelectorAll('[data-act]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const act = btn.getAttribute('data-act');
            const proj = getProject(projId);
            if (!proj) return;

            if (act === 'load') {
              const res = loadProjectIntoAutosave(projId);
              if (!res.ok) {
                setFeedback(res.error, true);
                return;
              }
              if (onLoad) {
                onLoad(res.project);
              }
              backdrop.remove();
            } else if (act === 'share') {
              backdrop.remove();
              openShareModal(proj.data, { name: proj.name });
            } else if (act === 'rename') {
              const updated = global.prompt('Enter new project name:', proj.name);
              if (updated && updated.trim()) {
                renameProject(projId, updated);
                renderBody();
              }
            } else if (act === 'duplicate') {
              duplicateProject(projId);
              renderBody();
            } else if (act === 'delete') {
              if (global.confirm(`Delete "${proj.name}" from your saved library?`)) {
                deleteProject(projId);
                renderBody();
              }
            }
          });
        });
      });
    }

    backdrop.addEventListener('click', (ev) => {
      if (ev.target === backdrop) backdrop.remove();
    });

    renderBody();
    document.body.appendChild(backdrop);
  }

  function openShareModal(design, options) {
    const opts = options || {};
    const dataToShare = design || readAutosave();
    if (!dataToShare) {
      global.alert('Create or load a design first before sharing.');
      return;
    }

    const existing = document.getElementById('apex-ps-share-modal');
    if (existing) existing.remove();

    const active = getProject(getActiveProjectId());
    const projectName = opts.name || (active ? active.name : 'ApexStruct Design');
    const url2d = buildShareUrl(dataToShare, { name: projectName, page: 'studio.html' });
    const url3d = buildShareUrl(dataToShare, { name: projectName, page: 'viewer3d.html' });
    const urlLen = url3d.length;
    const isLong = urlLen > 6000;

    const backdrop = document.createElement('div');
    backdrop.id = 'apex-ps-share-modal';
    backdrop.className = 'ps-modal-backdrop';

    backdrop.innerHTML = `
      <div class="ps-modal" role="dialog" aria-modal="true" aria-label="Share Design via WhatsApp">
        <div class="ps-modal-head">
          <h3>Share Design &amp; WhatsApp Link</h3>
          <button type="button" class="ps-modal-close" data-close-modal aria-label="Close">&times;</button>
        </div>
        <div class="ps-modal-body">
          <p style="margin:0 0 12px; font-size:0.9rem; color:var(--text-muted, #475569);">
            Project: <strong>${escapeHtml(projectName)}</strong>
            &nbsp;&bull;&nbsp; Link length: <strong>${urlLen.toLocaleString()} chars</strong>
          </p>

          ${isLong ? `
            <div class="upg-note-box is-warn" style="margin-bottom:14px;">
              This design is very detailed (${urlLen.toLocaleString()} characters). Some mobile browsers or WhatsApp chats may truncate ultra-long links. For large compounds, also download the <strong>.JSON file</strong> and attach it directly on WhatsApp.
            </div>
          ` : ''}

          <div class="upg-field">
            <label for="ps-share-url-3d">3D Viewer Direct Link</label>
            <input id="ps-share-url-3d" class="ps-share-link-box" type="text" readonly value="${escapeHtml(url3d)}" />
          </div>

          <div class="upg-field">
            <label for="ps-share-url-2d">2D CAD Studio Direct Link</label>
            <input id="ps-share-url-2d" class="ps-share-link-box" type="text" readonly value="${escapeHtml(url2d)}" />
          </div>

          <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:16px;">
            <a class="btn btn-primary btn-sm" target="_blank" rel="noopener"
               href="${escapeHtml(buildWhatsAppShareUrl(dataToShare, { name: projectName, url: url3d }))}">
              Share 3D on WhatsApp
            </a>
            <a class="btn btn-secondary btn-sm" target="_blank" rel="noopener"
               href="${escapeHtml(buildWhatsAppShareUrl(dataToShare, { name: projectName, url: url3d, phone: WHATSAPP_NUMBER }))}">
              Send to ApexStruct Engineer (+254 745 453 169)
            </a>
            <button type="button" class="btn btn-secondary btn-sm" id="ps-copy-3d">Copy 3D Link</button>
            <button type="button" class="btn btn-secondary btn-sm" id="ps-copy-2d">Copy 2D Link</button>
            <button type="button" class="btn btn-outline btn-sm" id="ps-download-share-json">Download .JSON</button>
          </div>
          <div id="ps-share-status" style="margin-top:10px; font-size:0.82rem; font-weight:600; color:#047857;"></div>
        </div>
      </div>
    `;

    const statusEl = backdrop.querySelector('#ps-share-status');
    function copyField(selector, label) {
      const input = backdrop.querySelector(selector);
      if (!input) return;
      input.select();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(input.value)
          .then(() => { statusEl.textContent = `${label} copied to clipboard.`; })
          .catch(() => {
            document.execCommand('copy');
            statusEl.textContent = `${label} copied.`;
          });
      } else {
        document.execCommand('copy');
        statusEl.textContent = `${label} copied.`;
      }
    }

    backdrop.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => backdrop.remove());
    });
    backdrop.addEventListener('click', (ev) => {
      if (ev.target === backdrop) backdrop.remove();
    });

    backdrop.querySelector('#ps-copy-3d').addEventListener('click', () => copyField('#ps-share-url-3d', '3D Viewer link'));
    backdrop.querySelector('#ps-copy-2d').addEventListener('click', () => copyField('#ps-share-url-2d', '2D CAD link'));
    backdrop.querySelector('#ps-download-share-json').addEventListener('click', () => {
      const slug = projectName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'apexstruct-design';
      downloadTextFile(`${slug}.json`, JSON.stringify(dataToShare, null, 2));
      statusEl.textContent = 'Design JSON downloaded.';
    });

    document.body.appendChild(backdrop);
  }

  global.ApexProjectStore = {
    KEYS,
    PPM,
    readAutosave,
    writeAutosave,
    listProjects,
    getProject,
    getActiveProjectId,
    setActiveProjectId,
    saveProject,
    renameProject,
    duplicateProject,
    deleteProject,
    loadProjectIntoAutosave,
    exportLibraryJson,
    importLibraryJson,
    saveSnapshot2D,
    getSnapshot2D,
    saveSnapshot3D,
    getSnapshot3D,
    saveLatestBoq,
    getLatestBoq,
    summarizeDesign,
    buildShareUrl,
    readSharedProjectFromUrl,
    clearShareHash,
    buildWhatsAppShareUrl,
    openProjectLibraryModal,
    openShareModal
  };
})(window);