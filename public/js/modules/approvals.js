/* ==========================================================================
   ApexStruct Studio — Kenya Building Approval & NCA Readiness Checklist
   Upgrade #6
   Persists progress, dates, notes, and project filing details in localStorage.
   ========================================================================== */
(function () {
  'use strict';

  const STORAGE_KEY = 'apex_approvals_checklist_v1';

  const PHASES = [
    {
      id: 'phase-1',
      title: 'Phase 1 — Land Ownership, Survey & Site Due Diligence',
      subtitle: 'Establish legal title, beacons, zoning rules, and ground conditions before design freeze.',
      preSite: true,
      items: [
        {
          id: 'p1-title',
          title: 'Official Land Search & Title Deed Copy',
          authority: 'Ministry of Lands / Ardhisasa',
          priority: 'Mandatory',
          desc: 'Confirm registered ownership, encumbrances, land tenure (freehold/leasehold), and permitted user via a recent official search.'
        },
        {
          id: 'p1-rates',
          title: 'Up-to-Date Land Rates / Rent Clearance',
          authority: 'County Revenue Office / Lands',
          priority: 'Mandatory',
          desc: 'Ensure annual county land rates and government land rent (where leasehold applies) have zero arrears before filing.'
        },
        {
          id: 'p1-survey',
          title: 'Topographical Survey & Beacon Verification',
          authority: 'Licensed Surveyor (ISK)',
          priority: 'Mandatory',
          desc: 'Confirm plot boundaries, beacons, contours, road reserves, wayleaves (power/water/sewer), and neighbouring structures.'
        },
        {
          id: 'p1-geotech',
          title: 'Geotechnical / Soil Investigation Report',
          authority: 'Geotech / Structural Engineer',
          priority: 'Recommended',
          desc: 'Essential for multi-storey buildings, black cotton soil, sloped plots, or basements to size foundations safely.'
        },
        {
          id: 'p1-id',
          title: 'Owner National ID / Certificate of Incorporation & KRA PIN',
          authority: 'Client Documentation',
          priority: 'Mandatory',
          desc: 'Required by counties, NEMA, and NCA portals when linking submissions to the developer or company.'
        }
      ]
    },
    {
      id: 'phase-2',
      title: 'Phase 2 — Stamped Professional Drawings & Engineering Pack',
      subtitle: 'Engage registered Kenyan consultants to prepare compliant, signed, and stamped plans.',
      preSite: true,
      items: [
        {
          id: 'p2-arch',
          title: 'Architectural Drawings (Signed & Stamped)',
          authority: 'Registered Architect (BORAQS)',
          priority: 'Mandatory',
          desc: 'Site plan, floor plans, elevations, sections, roof plan, drainage layout, door/window schedules, and plot coverage / ratio calculations.'
        },
        {
          id: 'p2-struct',
          title: 'Structural Drawings & Calculation Book (Signed & Stamped)',
          authority: 'Registered Structural Engineer (EBK)',
          priority: 'Mandatory',
          desc: 'Foundation layout, column/beam schedules, slab rebar details, staircase details, and design calculation booklet for county review.'
        },
        {
          id: 'p2-mep',
          title: 'Plumbing, Drainage, Electrical & Fire Drawings',
          authority: 'MEP / Fire Engineer',
          priority: 'Conditional',
          desc: 'Required for multi-unit apartments, commercial projects, institutions, or developments needing fire & public health sign-off.'
        },
        {
          id: 'p2-boq',
          title: 'Priced Bill of Quantities (BOQ) & Construction Contract',
          authority: 'Quantity Surveyor (BORAQS)',
          priority: 'Recommended',
          desc: 'Establishes the project value used for budgeting, contractor tender comparison, bank financing, and NCA registration.'
        }
      ]
    },
    {
      id: 'phase-3',
      title: 'Phase 3 — County Government & NEMA Statutory Approvals',
      subtitle: 'Secure formal Development Permission and environmental clearance before breaking ground.',
      preSite: true,
      items: [
        {
          id: 'p3-county-sub',
          title: 'County Electronic / Physical Plan Submission',
          authority: 'County Physical Planning Dept.',
          priority: 'Mandatory',
          desc: 'Submit architectural & structural packs via the county portal (e.g., e-Development / Nairobi Pay / county office) and pay assessment fee.'
        },
        {
          id: 'p3-public-health',
          title: 'Public Health, Fire & Roads Circulation Sign-Off',
          authority: 'County Inter-Departmental Committee',
          priority: 'Mandatory',
          desc: 'Internal review confirming ventilation, septic/sewer compliance, waste management, setbacks, access roads, and fire safety.'
        },
        {
          id: 'p3-nema',
          title: 'NEMA EIA Screening / Project Report & Licence',
          authority: 'NEMA Kenya',
          priority: 'Mandatory',
          desc: 'File Summary Project Report (SPR) or full EIA via a NEMA-licensed lead expert where applicable, and satisfy licence conditions.'
        },
        {
          id: 'p3-permit',
          title: 'Approved Building Plan / Development Permission Issued',
          authority: 'County Government',
          priority: 'Mandatory',
          desc: 'Keep stamped approved copies both in your project file and physically on site at all times during construction.'
        }
      ]
    },
    {
      id: 'phase-4',
      title: 'Phase 4 — NCA Project Registration & Site Mobilisation',
      subtitle: 'Register the project and licensed contractor with the National Construction Authority.',
      preSite: true,
      items: [
        {
          id: 'p4-contractor',
          title: 'Valid NCA-Registered Contractor & Skilled Workers',
          authority: 'NCA Kenya',
          priority: 'Mandatory',
          desc: 'Verify active contractor NCA class, annual practising licence, and accredited site supervisors/artisans before signing.'
        },
        {
          id: 'p4-nca-reg',
          title: 'NCA Project Registration & Compliance Certificate',
          authority: 'NCA Kenya',
          priority: 'Mandatory',
          desc: 'Register the approved project on the NCA portal, submit required documents/contract details, and verify current statutory levy applicability.'
        },
        {
          id: 'p4-signboard',
          title: 'Compliant Site Project Signboard Installed',
          authority: 'County & NCA Requirement',
          priority: 'Mandatory',
          desc: 'Display project title, owner, plot/LR number, county approval ref, NCA ref, Architect, Engineer, QS, and Contractor contacts.'
        },
        {
          id: 'p4-safety',
          title: 'Hoarding, PPE, First Aid & DOSHS Safety Readiness',
          authority: 'DOSHS / Site Safety',
          priority: 'Mandatory',
          desc: 'Secure perimeter hoarding, helmets/boots/hi-vis PPE, sanitation, safe scaffolding, and site accident register.'
        }
      ]
    },
    {
      id: 'phase-5',
      title: 'Phase 5 — Statutory Stage Inspections During Construction',
      subtitle: 'Notify the County Inspector and Project Engineer prior to covering up structural works.',
      preSite: false,
      items: [
        {
          id: 'p5-setout',
          title: 'Setting Out & Excavation Trench Inspection',
          authority: 'County Inspector & Structural Eng.',
          priority: 'Mandatory',
          desc: 'Verify setbacks, building lines, trench depth, bearing strata, and blinding before pouring foundation footings.'
        },
        {
          id: 'p5-found',
          title: 'Foundation Rebar, Formwork & Concrete Cube Tests',
          authority: 'Structural Engineer',
          priority: 'Mandatory',
          desc: 'Confirm rebar spacing/cover, starter bars, DPC level, and take concrete test cubes for 7-day & 28-day crushing strength.'
        },
        {
          id: 'p5-slab',
          title: 'Columns, Beams & Suspended Slab Pre-Pour Inspection',
          authority: 'County Inspector & Structural Eng.',
          priority: 'Mandatory',
          desc: 'Approve props/formwork, electrical/plumbing conduits, reinforcement laps, and cranked bars before every slab pour.'
        },
        {
          id: 'p5-drainage',
          title: 'Underground Drainage / Septic / Sewer Pressure Test',
          authority: 'County Public Health / Water Utility',
          priority: 'Mandatory',
          desc: 'Test manholes, inspection chambers, pipe falls, septic/biodigester tanks, and sewer tie-ins prior to backfilling.'
        }
      ]
    },
    {
      id: 'phase-6',
      title: 'Phase 6 — Practical Completion, Utilities & Occupation Certificate',
      subtitle: 'Close out inspections and obtain legal authorisation to occupy or lease the building.',
      preSite: false,
      items: [
        {
          id: 'p6-utilities',
          title: 'Kenya Power, Water & Fibre Permanent Connections',
          authority: 'KPLC / Water Utility / EPRA',
          priority: 'Mandatory',
          desc: 'Obtain electrical wiring completion certificate from a licensed electrician and finalize meter applications.'
        },
        {
          id: 'p6-asbuilt',
          title: 'Final As-Built Drawings & Test Certificates',
          authority: 'Architect / Engineer / Contractor',
          priority: 'Recommended',
          desc: 'Compile final drawings, cube test reports, warranty cards, waterproofing guarantees, and O&M manuals.'
        },
        {
          id: 'p6-final-insp',
          title: 'Final County Completion Inspection',
          authority: 'County Building Inspectorate',
          priority: 'Mandatory',
          desc: 'Request final inspection confirming compliance with approved plans, safety railings, fire equipment, and drainage.'
        },
        {
          id: 'p6-oc',
          title: 'Certificate of Occupation Issued',
          authority: 'County Government',
          priority: 'Mandatory',
          desc: 'Final legal clearance permitting lawful occupation, tenant onboarding, strata/subdivision titling, or property insurance.'
        }
      ]
    }
  ];

  let activeFilter = 'all';
  let store = loadState();

  function defaultState() {
    return {
      meta: {
        project: '',
        lr: '',
        county: '',
        owner: ''
      },
      items: {}
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return {
        meta: Object.assign(defaultState().meta, parsed.meta || {}),
        items: parsed.items && typeof parsed.items === 'object' ? parsed.items : {}
      };
    } catch (_err) {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
      const badge = document.getElementById('apr-save-indicator');
      if (badge) {
        badge.textContent = `Saved ${new Date().toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' })}`;
      }
    } catch (_err) {
      // Ignore storage quota errors.
    }
  }

  function escapeHtml(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getItemState(id) {
    if (!store.items[id]) {
      store.items[id] = { done: false, note: '', date: '' };
    }
    return store.items[id];
  }

  function priorityClass(priority) {
    if (priority === 'Mandatory') return 'is-danger';
    if (priority === 'Conditional') return 'is-warn';
    return 'is-info';
  }

  function updateSummary() {
    let total = 0;
    let done = 0;
    let mandatoryRemaining = 0;
    let preSiteTotal = 0;
    let preSiteDone = 0;

    PHASES.forEach((phase) => {
      phase.items.forEach((item) => {
        total += 1;
        const st = getItemState(item.id);
        if (st.done) {
          done += 1;
        } else if (item.priority === 'Mandatory') {
          mandatoryRemaining += 1;
        }
        if (phase.preSite && item.priority === 'Mandatory') {
          preSiteTotal += 1;
          if (st.done) preSiteDone += 1;
        }
      });
    });

    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    document.getElementById('apr-pct-label').textContent = `${pct}%`;
    document.getElementById('apr-progress-fill').style.width = `${pct}%`;
    document.getElementById('apr-progressbar').setAttribute('aria-valuenow', String(pct));
    document.getElementById('apr-status-summary').textContent = `${done} of ${total} statutory items completed`;
    document.getElementById('apr-count-done').textContent = String(done);
    document.getElementById('apr-count-mandatory').textContent = String(mandatoryRemaining);

    const readyEl = document.getElementById('apr-ready-badge');
    if (preSiteDone >= preSiteTotal && preSiteTotal > 0) {
      readyEl.textContent = 'Ready!';
      readyEl.style.color = '#047857';
    } else {
      readyEl.textContent = `${preSiteDone}/${preSiteTotal}`;
      readyEl.style.color = '';
    }
  }

  function itemMatchesFilter(item) {
    const st = getItemState(item.id);
    if (activeFilter === 'pending') return !st.done;
    if (activeFilter === 'done') return st.done;
    if (activeFilter === 'mandatory') return item.priority === 'Mandatory';
    return true;
  }

  function renderPhases() {
    const mount = document.getElementById('apr-phases-mount');
    if (!mount) return;

    const html = PHASES.map((phase) => {
      const totalInPhase = phase.items.length;
      const doneInPhase = phase.items.filter((i) => getItemState(i.id).done).length;
      const visibleItems = phase.items.filter(itemMatchesFilter);

      if (visibleItems.length === 0) return '';

      const itemsHtml = visibleItems.map((item) => {
        const st = getItemState(item.id);
        return `
          <div class="apr-item ${st.done ? 'is-done' : ''}" data-item-row="${escapeHtml(item.id)}">
            <input type="checkbox" class="apr-checkbox" data-apr-check="${escapeHtml(item.id)}" ${st.done ? 'checked' : ''} aria-label="Mark ${escapeHtml(item.title)} complete" />
            <div>
              <h3 class="apr-item-title">${escapeHtml(item.title)}</h3>
              <div class="apr-item-meta">
                <span class="upg-status-pill ${priorityClass(item.priority)}">${escapeHtml(item.priority)}</span>
                <span class="upg-status-pill is-info">${escapeHtml(item.authority)}</span>
              </div>
              <p class="apr-item-desc">${escapeHtml(item.desc)}</p>
              <input type="text" class="apr-item-note" data-apr-note="${escapeHtml(item.id)}"
                placeholder="Add reference no., consultant name, receipt no., or reminder..."
                value="${escapeHtml(st.note)}" />
            </div>
            <label class="apr-item-date">
              Target / Filed Date
              <input type="date" class="upg-input" style="padding:6px 8px; font-size:0.8rem;"
                data-apr-date="${escapeHtml(item.id)}" value="${escapeHtml(st.date)}" />
            </label>
          </div>
        `;
      }).join('');

      return `
        <section class="apr-phase">
          <div class="apr-phase-header">
            <div>
              <h2 class="apr-phase-title">${escapeHtml(phase.title)}</h2>
              <p class="apr-phase-sub">${escapeHtml(phase.subtitle)}</p>
            </div>
            <span class="upg-status-pill ${doneInPhase === totalInPhase ? 'is-ok' : 'is-warn'}">
              ${doneInPhase} / ${totalInPhase} done
            </span>
          </div>
          <div>${itemsHtml}</div>
        </section>
      `;
    }).join('');

    mount.innerHTML = html || '<div class="upg-note-box">No checklist items match this filter.</div>';

    mount.querySelectorAll('[data-apr-check]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const id = cb.getAttribute('data-apr-check');
        const st = getItemState(id);
        st.done = cb.checked;
        if (st.done && !st.date) {
          st.date = new Date().toISOString().slice(0, 10);
        }
        saveState();
        updateSummary();
        renderPhases();
      });
    });

    mount.querySelectorAll('[data-apr-note]').forEach((input) => {
      input.addEventListener('input', () => {
        const id = input.getAttribute('data-apr-note');
        getItemState(id).note = input.value;
        saveState();
      });
    });

    mount.querySelectorAll('[data-apr-date]').forEach((input) => {
      input.addEventListener('change', () => {
        const id = input.getAttribute('data-apr-date');
        getItemState(id).date = input.value;
        saveState();
      });
    });
  }

  function exportCsv() {
    const rows = [
      ['Project', store.meta.project || 'Untitled', 'Plot/LR', store.meta.lr || '', 'County', store.meta.county || '', 'Owner', store.meta.owner || ''],
      [],
      ['Phase', 'Checklist Item', 'Authority', 'Priority', 'Status', 'Date', 'Notes / Reference']
    ];

    PHASES.forEach((phase) => {
      phase.items.forEach((item) => {
        const st = getItemState(item.id);
        rows.push([
          phase.title,
          item.title,
          item.authority,
          item.priority,
          st.done ? 'Completed' : 'Pending',
          st.date || '',
          st.note || ''
        ]);
      });
    });

    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `apexstruct-nca-checklist-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function initMetaInputs() {
    const map = [
      ['apr-meta-project', 'project'],
      ['apr-meta-lr', 'lr'],
      ['apr-meta-county', 'county'],
      ['apr-meta-owner', 'owner']
    ];
    map.forEach(([id, key]) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.value = store.meta[key] || '';
      el.addEventListener('input', () => {
        store.meta[key] = el.value;
        saveState();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initMetaInputs();
    updateSummary();
    renderPhases();

    document.querySelectorAll('[data-apr-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.getAttribute('data-apr-filter') || 'all';
        document.querySelectorAll('[data-apr-filter]').forEach((b) => {
          b.classList.toggle('is-active', b === btn);
        });
        renderPhases();
      });
    });

    const exportBtn = document.getElementById('apr-export-csv');
    if (exportBtn) exportBtn.addEventListener('click', exportCsv);

    const printBtn = document.getElementById('apr-print-btn');
    if (printBtn) printBtn.addEventListener('click', () => window.print());

    const resetBtn = document.getElementById('apr-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (window.confirm('Clear all checkmarks, dates, notes, and project details in this checklist?')) {
          store = defaultState();
          saveState();
          initMetaInputs();
          updateSummary();
          renderPhases();
        }
      });
    }
  });
})();