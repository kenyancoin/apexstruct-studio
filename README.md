# ApexStruct Studio

**Enterprise Architecture, Structural Engineering & Design-Build Platform**

Built with zero bundler friction for **VS Code**, combining semantic HTML5, modular CSS3 (Daylight + Blueprint Night themes), native ES6+ JavaScript modules, an interactive **HTML5 Canvas 2D CAD Floor Plan Designer**, a live **BOQ & Structural Material Estimator**, and a full **Node.js + Express** backend with persistent JSON storage and native `crypto` authentication.

---

## Features

- **Home Showcase (`index.html`)** — Blueprint hero, live quick cost estimator, services overview, featured builds, 4-phase process, testimonials, FAQ accordion, and animated counters.
- **Services Directory (`services.html`)** — 8 full disciplines with deliverables, per-m² rate benchmarks, contract comparison matrix, and full FAQ.
- **Project Portfolio (`portfolio.html`)** — 12 architectural/structural projects with bespoke inline SVG elevations, category filters, search, sorting, bookmark shortlist, case-study modal, and side-by-side comparison tray (up to 3 builds).
- **2D Floor Plan & CAD Studio (`studio.html`)** — Snap-to-grid browser CAD engine with rooms (auto m² calc), walls, doors, windows, columns, staircases, dimension lines, furniture blocks, undo/redo, layers, Blueprint/Paper sheet toggle, preset templates, PNG & JSON export, and one-click send to BOQ estimator.
- **BOQ & Cost Estimator (`calculator.html`)** — Concrete mix, rebar tonnage, cement bags, sand/ballast, masonry units, roofing, glazing, MEP, solar PV, rainwater cisterns, smart home & elevator add-ons, Donut chart breakdown, CSV export, print stylesheet, and estimate history.
- **Client Project Portal (`portal.html`)** — Login gate, project KPIs, 12-month Gantt timeline, site engineering logs, document vault, milestone invoice ledger, and RFI Q&A messaging.
- **About & Careers (`about.html`)** — Firm story, principles, leadership team, global studio desks, and interactive job application modal.
- **Contact / RFQ Wizard (`contact.html`)** — 4-step intake form with drag-and-drop blueprint previews, deep-link pre-fill from BOQ/Portfolio, and confirmation reference receipt.
- **Admin Console (`admin.html`)** — Protected analytics overview (Bar & Line charts), RFQ CRM pipeline, live Portfolio CMS (add/delete projects), saved BOQ log, and JSON/CSV exports.

---

## Quick Start in VS Code

### Option A: Full-Stack Mode (Recommended — Node.js + Express)
1. Open the `apexstruct-studio` folder in VS Code.
2. Open the integrated terminal (**Ctrl + `**).
3. Copy environment variables:
   ```powershell
   Copy-Item .env.example .env