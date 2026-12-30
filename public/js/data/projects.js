/* ==========================================================================
   ApexStruct Studio — Portfolio Projects Dataset
   Full architectural, structural & cost metadata for 12 flagship builds
   ========================================================================== */

export const PROJECT_CATEGORIES = [
  { id: "all", label: "All Projects" },
  { id: "residential", label: "Residential" },
  { id: "commercial", label: "Commercial" },
  { id: "mixed-use", label: "Mixed-Use" },
  { id: "industrial", label: "Industrial" },
  { id: "hospitality", label: "Hospitality" },
  { id: "civic", label: "Civic & Health" }
];

export const PROJECTS_DATA = [
  {
    id: "solstice-ridge-villa",
    code: "AS-2026-014",
    title: "Solstice Ridge Cantilever Villa",
    category: "residential",
    categoryLabel: "Residential",
    status: "Completed",
    year: 2026,
    location: "Westlands Ridge, Nairobi",
    client: "Private Family Estate",
    areaSqm: 680,
    floors: 3,
    durationMonths: 14,
    costUSD: 1180000,
    sustainability: "EDGE Zero Carbon",
    structuralSystem: "Post-Tensioned RC Slab & Steel Cantilever",
    featured: true,
    palette: { sky: "#0c2235", accent: "#f59e0b", wall: "#1e3a52", line: "#7dd3fc" },
    elevationType: "cantilever",
    summary:
      "A dramatic three-level hillside residence featuring an 8.4-meter floating concrete cantilever, passive cross-ventilation corridors, and floor-to-ceiling low-E solar glazing overlooking the valley.",
    challenge:
      "Steep 26-degree basalt slope with variable overburden required deep anchorage while maintaining an uninterrupted column-free entertainment deck.",
    solution:
      "Engineered 14 micro-piled rock anchors tied into a concealed shear-wall spine supporting twin post-tensioned box beams with integrated thermal breaks.",
    highlights: [
      "8.4m column-free infinity deck cantilever",
      "18 kWp solar roof array + 40 kWh LFP storage",
      "45,000L subterranean rainwater harvesting cistern",
      "Acoustic triple-laminated curtain wall system"
    ],
    deliverables: [
      "Concept & Schematic Architecture",
      "BIM LOD 350 Structural Model",
      "MEP & Solar Microgrid Design",
      "Interior Millwork & Turnkey Build"
    ],
    costSplit: {
      substructure: 18,
      superstructure: 31,
      envelope: 16,
      finishes: 20,
      mep: 15
    }
  },
  {
    id: "meridian-commerce-tower",
    code: "AS-2025-089",
    title: "Meridian Commerce Tower",
    category: "commercial",
    categoryLabel: "Commercial",
    status: "Completed",
    year: 2025,
    location: "Upper Hill District",
    client: "Meridian Holdings PLC",
    areaSqm: 18400,
    floors: 16,
    durationMonths: 28,
    costUSD: 24600000,
    sustainability: "LEED Gold Certified",
    structuralSystem: "RC Core-and-Outrigger Moment Frame",
    featured: true,
    palette: { sky: "#071b2e", accent: "#38bdf8", wall: "#16354f", line: "#bae6fd" },
    elevationType: "tower",
    summary:
      "Grade-A corporate office tower engineered around double-height sky gardens, high-speed destination-dispatch elevators, and an automated sun-tracking terracotta louver facade.",
    challenge:
      "Delivering flexible 1,100 m² column-free trading floors on a tight urban corner lot with two basement parking decks below the seasonal water table.",
    solution:
      "Executed a top-down secant-pile basement diaphragm wall paired with flat post-tensioned slabs and a high-strength C45 concrete central core.",
    highlights: [
      "38% lower HVAC cooling load via external louvers",
      "Four double-height landscaped sky atriums",
      "Full seismic base-shear optimization",
      "Smart BMS with occupancy-linked LED dimming"
    ],
    deliverables: [
      "Masterplanning & Zoning Compliance",
      "Wind & Seismic Structural Analysis",
      "Facade Engineering & Thermal Modeling",
      "Construction Supervision & Handover"
    ],
    costSplit: {
      substructure: 16,
      superstructure: 29,
      envelope: 22,
      finishes: 14,
      mep: 19
    }
  },
  {
    id: "kestrel-mixed-use-quarter",
    code: "AS-2026-031",
    title: "Kestrel Urban Courtyard Quarter",
    category: "mixed-use",
    categoryLabel: "Mixed-Use",
    status: "In Construction",
    year: 2026,
    location: "Kilimani Boulevard",
    client: "Kestrel Urban Developments",
    areaSqm: 12650,
    floors: 9,
    durationMonths: 24,
    costUSD: 15200000,
    sustainability: "EDGE Advanced",
    structuralSystem: "Hybrid Precast RC Frame & Composite Decks",
    featured: true,
    palette: { sky: "#0f2027", accent: "#d97706", wall: "#203a43", line: "#fde68a" },
    elevationType: "courtyard",
    summary:
      "A vibrant pedestrian-first urban block weaving ground-floor artisan retail, boutique coworking studios, and 64 cross-ventilated duplex residences around a shaded central plaza.",
    challenge:
      "Transferring wide retail spans on levels 1–2 into narrower residential partition grids above without inflating concrete tonnage.",
    solution:
      "Designed precast transfer girders over strategic podium bays and modularized 70% of residential slab and staircase elements to cut cycle time by 19%.",
    highlights: [
      "1,800 m² shaded public courtyard with amphitheater",
      "Greywater recycling serving 100% of irrigation",
      "Precast modular stairs and balcony pods",
      "Integrated EV-ready underground mobility hub"
    ],
    deliverables: [
      "Mixed-Use Feasibility & Yield Study",
      "Architectural & Landscape Design",
      "Precast Structural Shop Drawings",
      "Quantity Surveying & BOQ Management"
    ],
    costSplit: {
      substructure: 14,
      superstructure: 28,
      envelope: 18,
      finishes: 22,
      mep: 18
    }
  },
  {
    id: "vanguard-logistics-hub",
    code: "AS-2025-052",
    title: "Vanguard Cold-Chain Logistics Hub",
    category: "industrial",
    categoryLabel: "Industrial",
    status: "Completed",
    year: 2025,
    location: "Tatu Industrial Corridor",
    client: "Vanguard Freight Systems",
    areaSqm: 15200,
    floors: 2,
    durationMonths: 13,
    costUSD: 9400000,
    sustainability: "Solar Net-Positive Roof",
    structuralSystem: "Long-Span Steel Portal Frame (42m clear)",
    featured: false,
    palette: { sky: "#0a1926", accent: "#10b981", wall: "#1a3346", line: "#6ee7b7" },
    elevationType: "warehouse",
    summary:
      "High-bay automated distribution facility combining ambient racking halls, sub-zero cold-storage chambers, 24 hydraulic dock levelers, and a cantilevered operations office.",
    challenge:
      "Achieving laser-flat super-flat FM2 industrial floors capable of 14m-high VNA turret forklifts without cracking under heavy point loads.",
    solution:
      "Specified steel-fiber reinforced jointless slabs cast over a geogrid-stabilized sub-base with automated sub-floor frost-heave heating coils.",
    highlights: [
      "42m clear-span steel truss portal frames",
      "1.4 MWp rooftop photovoltaic array",
      "FM2 super-flat fiber-reinforced warehouse slab",
      "Automated fire-suppression ESFR sprinkler grid"
    ],
    deliverables: [
      "Industrial Site Logistics Flow Plan",
      "PEB Steel Frame Engineering",
      "Cold-Room Thermal Envelope Spec",
      "Turnkey EPC Construction"
    ],
    costSplit: {
      substructure: 20,
      superstructure: 32,
      envelope: 17,
      finishes: 9,
      mep: 22
    }
  },
  {
    id: "acacia-cliff-resort",
    code: "AS-2024-118",
    title: "Acacia Cliff Eco-Resort & Spa",
    category: "hospitality",
    categoryLabel: "Hospitality",
    status: "Completed",
    year: 2024,
    location: "Naivasha Escarpment",
    client: "Savanna Hospitality Group",
    areaSqm: 4850,
    floors: 2,
    durationMonths: 19,
    costUSD: 6750000,
    sustainability: "LEED Silver Certified",
    structuralSystem: "Cross-Laminated Timber & Local Volcanic Stone",
    featured: true,
    palette: { sky: "#10232f", accent: "#c2410c", wall: "#2b3d47", line: "#fdba74" },
    elevationType: "pavilion",
    summary:
      "A 28-key boutique escarpment sanctuary crafted from locally quarried volcanic masonry, sustainably harvested engineered timber trusses, and deep shaded colonnades.",
    challenge:
      "Minimal site disturbance policy prohibited heavy cranes on sensitive escarpment flora while demanding high acoustic privacy between suites.",
    solution:
      "Prefabricated bolt-together glulam roof cassettes assembled off-site and hand-rigged onto rammed-earth and stone load-bearing walls.",
    highlights: [
      "62% embodied carbon reduction vs. steel/RC",
      "Zero-discharge constructed wetland sewage system",
      "Thermal-mass basalt walls eliminate suite A/C",
      "Infinity thermal lap pool cantilevered over ridge"
    ],
    deliverables: [
      "Eco-Masterplan & Environmental Audit",
      "Timber & Masonry Structural Design",
      "Bespoke Hospitality Interior Architecture",
      "Off-Grid Water & Energy Engineering"
    ],
    costSplit: {
      substructure: 15,
      superstructure: 25,
      envelope: 19,
      finishes: 26,
      mep: 15
    }
  },
  {
    id: "horizon-diagnostic-center",
    code: "AS-2025-097",
    title: "Horizon Outpatient & Imaging Center",
    category: "civic",
    categoryLabel: "Civic & Health",
    status: "Completed",
    year: 2025,
    location: "Parklands Medical Hub",
    client: "Horizon Health Trust",
    areaSqm: 6200,
    floors: 5,
    durationMonths: 20,
    costUSD: 11400000,
    sustainability: "EDGE Certified",
    structuralSystem: "Isolated RC Frame w/ Radiation Shielding Cores",
    featured: false,
    palette: { sky: "#091c2e", accent: "#0ea5e9", wall: "#17344d", line: "#bae6fd" },
    elevationType: "campus",
    summary:
      "Patient-centered ambulatory care hospital featuring MRI/CT suites, day-surgery theaters, healing daylight courtyards, and seamless sterile-vs-public circulation zoning.",
    challenge:
      "Strict vibration tolerances for 3-Tesla MRI equipment, lead-lined radiotherapy bunkers, and uninterrupted ISO-6 positive-pressure air handling.",
    solution:
      "Isolated heavy diagnostic foundations on elastomeric pads, cast 900mm baryte high-density shield walls, and installed dual-redundant N+1 medical gas plants.",
    highlights: [
      "Vibration-isolated 3T MRI diagnostic suite",
      "ISO-6 laminar airflow operating theaters",
      "Dual-redundant UPS & medical gas backbone",
      "Biophilic daylight waiting atriums"
    ],
    deliverables: [
      "Healthcare Planning & Clinical Flow",
      "Structural Vibration & Shielding Design",
      "Medical Gas, HVAC & Cleanroom MEP",
      "Commissioning & Infection-Control Audit"
    ],
    costSplit: {
      substructure: 14,
      superstructure: 24,
      envelope: 14,
      finishes: 18,
      mep: 30
    }
  },
  {
    id: "verve-courtyard-residences",
    code: "AS-2024-074",
    title: "Verve Terraced Townhouses",
    category: "residential",
    categoryLabel: "Residential",
    status: "Completed",
    year: 2024,
    location: "Lavington Green",
    client: "Verve Living Partners",
    areaSqm: 3420,
    floors: 3,
    durationMonths: 16,
    costUSD: 3890000,
    sustainability: "EDGE Certified",
    structuralSystem: "Load-Bearing Cavity Masonry & RC Slabs",
    featured: false,
    palette: { sky: "#0c2030", accent: "#f59e0b", wall: "#1f3547", line: "#fde68a" },
    elevationType: "terrace",
    summary:
      "Eight staggered contemporary family townhouses featuring private sky gardens, double-height dining halls, acoustic party walls, and warm cedar-soffit overhangs.",
    challenge:
      "Balancing high site density with genuine acoustic privacy, private garden sunlight, and effortless vehicle maneuvering on a narrow 0.4-acre plot.",
    solution:
      "Alternated unit massing along a sunken driveway spine, giving every townhouse north-south cross-ventilation and a secluded rooftop terrace.",
    highlights: [
      "Double-cavity acoustic party wall assemblies",
      "Solar water heating & backup inverter ready",
      "Permeable interlocking stormwater paving",
      "Turnkey smart locks, CCTV & fiber conduits"
    ],
    deliverables: [
      "Architectural Permit Set & 3D Renders",
      "Structural & Drainage Engineering",
      "Interior Kitchen & Wardrobe Detailing",
      "Full Site Build & Quality Control"
    ],
    costSplit: {
      substructure: 15,
      superstructure: 28,
      envelope: 17,
      finishes: 25,
      mep: 15
    }
  },
  {
    id: "nordic-frame-hq",
    code: "AS-2026-005",
    title: "NordicFrame Tech Campus",
    category: "commercial",
    categoryLabel: "Commercial",
    status: "Design Development",
    year: 2026,
    location: "Gigiri Diplomatic Belt",
    client: "NordicFrame Systems",
    areaSqm: 8900,
    floors: 6,
    durationMonths: 21,
    costUSD: 12900000,
    sustainability: "LEED Platinum Target",
    structuralSystem: "Mass Timber Glulam Columns & Hybrid RC Slabs",
    featured: true,
    palette: { sky: "#0a1d2d", accent: "#38bdf8", wall: "#1b394f", line: "#7dd3fc" },
    elevationType: "campus",
    summary:
      "An R&D headquarters combining exposed mass-timber interiors, acoustic podcast pods, rooftop running track, and a passive labyrinth earth-tube ventilation plenum.",
    challenge:
      "Meeting international Tier-1 corporate fire safety ratings while exposing warm structural timber across five consecutive office stories.",
    solution:
      "Engineered char-layer oversized glulam sections with concealed intumescent steel knife-plates and zoned high-pressure water-mist suppression.",
    highlights: [
      "Exposed FSC glulam frame across 5 levels",
      "Sub-slab geothermal earth-tube pre-cooling",
      "300m rooftop wellness track & solar canopy",
      "Target 145 kWh/m²/yr operational energy"
    ],
    deliverables: [
      "Campus Masterplan & BIM LOD 400",
      "Hybrid Timber Fire & Structural Design",
      "Daylight & CFD Airflow Simulations",
      "Procurement & Cost Control"
    ],
    costSplit: {
      substructure: 13,
      superstructure: 30,
      envelope: 19,
      finishes: 18,
      mep: 20
    }
  },
  {
    id: "ironbark-manufacturing-plant",
    code: "AS-2024-041",
    title: "Ironbark Precision Assembly Plant",
    category: "industrial",
    categoryLabel: "Industrial",
    status: "Completed",
    year: 2024,
    location: "Athi River SEZ",
    client: "Ironbark Electrics Ltd",
    areaSqm: 9800,
    floors: 2,
    durationMonths: 11,
    costUSD: 6150000,
    sustainability: "ISO 14001 Compliant",
    structuralSystem: "Steel Space-Frame & Overhead Gantry Runways",
    featured: false,
    palette: { sky: "#0d1b28", accent: "#f97316", wall: "#213140", line: "#fed7aa" },
    elevationType: "warehouse",
    summary:
      "Light-engineering switchgear plant designed for dual 15-ton overhead bridge cranes, sawtooth north-light daylighting, and modular bay expansion along the east elevation.",
    challenge:
      "Fast-track 11-month operational deadline requiring parallel fabrication of steel trusses during foundation excavation.",
    solution:
      "Adopted bolted standardized steel portal bays with pre-cast perimeter apron walls and an accelerated two-shift site schedule.",
    highlights: [
      "Dual 15-ton overhead crane runway beams",
      "North-facing sawtooth skylights (zero glare)",
      "Zero-downtime east-wing expansion stubs",
      "Industrial effluent oil-interceptor network"
    ],
    deliverables: [
      "Industrial Process Layout Integration",
      "Crane Runway Structural Engineering",
      "Three-Phase HV Substation & MEP",
      "Design-Build Delivery"
    ],
    costSplit: {
      substructure: 18,
      superstructure: 35,
      envelope: 16,
      finishes: 8,
      mep: 23
    }
  },
  {
    id: "cobalt-bay-hotel",
    code: "AS-2025-112",
    title: "Cobalt Bay Coastal Hotel",
    category: "hospitality",
    categoryLabel: "Hospitality",
    status: "In Construction",
    year: 2026,
    location: "Nyali Shoreline",
    client: "Cobalt Ocean Ventures",
    areaSqm: 7450,
    floors: 7,
    durationMonths: 22,
    costUSD: 10850000,
    sustainability: "EDGE Advanced Target",
    structuralSystem: "Marine-Grade C40 RC Frame & Aluminum Screens",
    featured: false,
    palette: { sky: "#071f33", accent: "#0ea5e9", wall: "#113a59", line: "#7dd3fc" },
    elevationType: "tower",
    summary:
      "A 92-key oceanfront business-and-leisure hotel sculpted with undulating coral-inspired aluminum brise-soleil screens, panoramic rooftop deck, and hurricane-rated glazing.",
    challenge:
      "High-salinity marine atmosphere accelerates rebar corrosion and degrades conventional steel cladding within five years.",
    solution:
      "Specified sulfate-resistant cement with crystalline waterproofing, 50mm minimum cover, epoxy-coated rebar, and marine-grade anodized 5052 aluminum fins.",
    highlights: [
      "Marine-grade C40 durability specification",
      "Wind-tunnel verified balcony balustrades",
      "Solar desalination supplemental water loop",
      "Panoramic 7th-floor infinity pool & sky bar"
    ],
    deliverables: [
      "Coastal Architectural Concept",
      "Marine Durability Structural Spec",
      "Hospitality MEP & Acoustics",
      "Site QA/QC Supervision"
    ],
    costSplit: {
      substructure: 17,
      superstructure: 27,
      envelope: 21,
      finishes: 19,
      mep: 16
    }
  },
  {
    id: "civic-commons-library",
    code: "AS-2024-063",
    title: "Commons Innovation Library",
    category: "civic",
    categoryLabel: "Civic & Health",
    status: "Completed",
    year: 2024,
    location: "CBD Cultural Precinct",
    client: "Metro Civic Foundation",
    areaSqm: 4100,
    floors: 4,
    durationMonths: 17,
    costUSD: 5400000,
    sustainability: "LEED Gold Certified",
    structuralSystem: "Waffle RC Slabs & Perforated Brick Screen",
    featured: false,
    palette: { sky: "#0e1d2a", accent: "#d97706", wall: "#243545", line: "#fde68a" },
    elevationType: "courtyard",
    summary:
      "A luminous civic library and digital maker-space wrapped in a handcrafted hit-and-miss terracotta brick veil that filters harsh glare while keeping reading rooms cool and quiet.",
    challenge:
      "Achieving NC-25 library quietness directly adjacent to an arterial bus corridor while maintaining generous natural ventilation.",
    solution:
      "Paired a double-skin acoustic brick-and-baffle facade with sound-absorbing waffle slab coffers and indirect chimney-effect roof vents.",
    highlights: [
      "NC-25 interior acoustic performance",
      "Artisanal perforated brick solar veil",
      "Public 180-seat retractable auditorium",
      "Passive stack-effect thermal chimney"
    ],
    deliverables: [
      "Civic Engagement & Space Program",
      "Architectural & Acoustic Engineering",
      "Exposed Concrete Waffle Detailing",
      "Full Contract Administration"
    ],
    costSplit: {
      substructure: 14,
      superstructure: 30,
      envelope: 20,
      finishes: 22,
      mep: 14
    }
  },
  {
    id: "atelier-lofts-mixed",
    code: "AS-2025-076",
    title: "Atelier Lofts & Design Arcade",
    category: "mixed-use",
    categoryLabel: "Mixed-Use",
    status: "Completed",
    year: 2025,
    location: "Riverside Drive",
    client: "Atelier Property Fund",
    areaSqm: 7180,
    floors: 6,
    durationMonths: 18,
    costUSD: 8650000,
    sustainability: "EDGE Certified",
    structuralSystem: "Exposed Flat-Plate RC & Blackened Steel Mezzanines",
    featured: false,
    palette: { sky: "#0c1b29", accent: "#e11d48", wall: "#1d2d3d", line: "#fda4af" },
    elevationType: "terrace",
    summary:
      "Industrial-chic mixed-use development uniting ground-floor showrooms and specialty cafés beneath double-height residential loft apartments framed with black anodized steel.",
    challenge:
      "Delivering authentic double-height mezzanine lofts while preserving generous natural light deep inside a narrow 22-meter urban plot.",
    solution:
      "Introduced a stepped central lightwell atrium ringed by perforated steel walkways that bounce zenithal skylight across every apartment floor.",
    highlights: [
      "4.8m floor-to-floor double-height lofts",
      "Exposed fair-faced architectural concrete",
      "Curated ground-floor design & café arcade",
      "Rainwater-fed vertical hydroponic wall"
    ],
    deliverables: [
      "Concept & Brand-Led Architecture",
      "Steel Mezzanine & Slab Engineering",
      "Lighting & Retail Fit-Out Strategy",
      "Turnkey Construction Management"
    ],
    costSplit: {
      substructure: 15,
      superstructure: 27,
      envelope: 18,
      finishes: 24,
      mep: 16
    }
  }
];

/**
 * Generates a crisp bespoke architectural SVG elevation preview
 * so every portfolio card renders sharply offline and in VS Code Live Server.
 */
export function buildProjectSvg(project) {
  const { sky, accent, wall, line } = project.palette;
  const grid = `
    <defs>
      <pattern id="g-${project.id}" width="18" height="18" patternUnits="userSpaceOnUse">
        <path d="M 18 0 L 0 0 0 18" fill="none" stroke="${line}" stroke-opacity="0.11" stroke-width="0.6"/>
      </pattern>
      <linearGradient id="bg-${project.id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${sky}"/>
        <stop offset="100%" stop-color="#040b12"/>
      </linearGradient>
    </defs>
    <rect width="640" height="400" fill="url(#bg-${project.id})"/>
    <rect width="640" height="400" fill="url(#g-${project.id})"/>
    <line x1="28" y1="330" x2="612" y2="330" stroke="${line}" stroke-opacity="0.55" stroke-width="1.5"/>
  `;

  let body = "";
  switch (project.elevationType) {
    case "tower":
      body = `
        <rect x="210" y="64" width="160" height="266" fill="${wall}" stroke="${line}" stroke-width="1.5"/>
        <rect x="370" y="138" width="96" height="192" fill="${wall}" fill-opacity="0.72" stroke="${line}" stroke-width="1.2"/>
        <rect x="148" y="210" width="62" height="120" fill="${wall}" fill-opacity="0.6" stroke="${line}" stroke-width="1.1"/>
        ${Array.from({ length: 10 }, (_, i) => `<line x1="210" y1="${88 + i * 24}" x2="370" y2="${88 + i * 24}" stroke="${line}" stroke-opacity="0.45" stroke-width="1"/>`).join("")}
        ${Array.from({ length: 6 }, (_, i) => `<line x1="${228 + i * 25}" y1="64" x2="${228 + i * 25}" y2="330" stroke="${accent}" stroke-opacity="0.32" stroke-width="1"/>`).join("")}
        <rect x="210" y="64" width="160" height="10" fill="${accent}"/>
        <rect x="268" y="42" width="44" height="22" fill="none" stroke="${line}" stroke-width="1.2"/>
        <line x1="290" y1="22" x2="290" y2="42" stroke="${accent}" stroke-width="1.6"/>
        <line x1="120" y1="64" x2="120" y2="330" stroke="${line}" stroke-dasharray="4 4" stroke-opacity="0.5"/>
        <text x="108" y="198" fill="${line}" font-family="monospace" font-size="11" transform="rotate(-90 108 198)">${project.floors}F ELEV.</text>
      `;
      break;
    case "cantilever":
      body = `
        <polygon points="90,330 220,275 490,275 560,330" fill="${wall}" fill-opacity="0.35" stroke="${line}" stroke-opacity="0.4"/>
        <rect x="215" y="196" width="140" height="134" fill="${wall}" stroke="${line}" stroke-width="1.5"/>
        <rect x="135" y="138" width="350" height="62" fill="${wall}" stroke="${line}" stroke-width="1.6"/>
        <rect x="135" y="132" width="350" height="8" fill="${accent}"/>
        <rect x="150" y="148" width="120" height="44" fill="${line}" fill-opacity="0.16" stroke="${line}" stroke-width="1"/>
        <rect x="284" y="148" width="186" height="44" fill="${line}" fill-opacity="0.22" stroke="${line}" stroke-width="1"/>
        <rect x="255" y="92" width="195" height="40" fill="${wall}" stroke="${line}" stroke-width="1.4"/>
        <line x1="135" y1="215" x2="215" y2="215" stroke="${accent}" stroke-width="1.2" stroke-dasharray="4 3"/>
        <text x="142" y="232" fill="${accent}" font-family="monospace" font-size="11">8.4m CANTILEVER</text>
      `;
      break;
    case "warehouse":
      body = `
        <polygon points="88,186 245,126 402,186 556,144 556,330 88,330" fill="${wall}" stroke="${line}" stroke-width="1.5"/>
        <line x1="88" y1="186" x2="556" y2="186" stroke="${accent}" stroke-width="2"/>
        ${Array.from({ length: 8 }, (_, i) => `<rect x="${112 + i * 54}" y="252" width="36" height="78" fill="#071522" stroke="${line}" stroke-opacity="0.55" stroke-width="1"/>`).join("")}
        ${Array.from({ length: 9 }, (_, i) => `<line x1="${108 + i * 52}" y1="186" x2="${108 + i * 52}" y2="236" stroke="${line}" stroke-opacity="0.35"/>`).join("")}
        <polygon points="245,126 285,186 205,186" fill="none" stroke="${accent}" stroke-opacity="0.65"/>
        <text x="96" y="106" fill="${line}" font-family="monospace" font-size="11">CLEAR SPAN STEEL PORTAL • ${project.areaSqm.toLocaleString()} m²</text>
      `;
      break;
    case "pavilion":
      body = `
        <path d="M 78 214 Q 320 124 562 214" fill="none" stroke="${accent}" stroke-width="4"/>
        <path d="M 96 226 Q 320 146 544 226 L 520 242 Q 320 166 120 242 Z" fill="${wall}" stroke="${line}" stroke-width="1.2"/>
        <rect x="148" y="236" width="344" height="94" fill="${wall}" stroke="${line}" stroke-width="1.4"/>
        ${Array.from({ length: 7 }, (_, i) => `<line x1="${176 + i * 48}" y1="226" x2="${176 + i * 48}" y2="330" stroke="${line}" stroke-width="1.5"/>`).join("")}
        <rect x="200" y="264" width="240" height="66" fill="${line}" fill-opacity="0.14" stroke="${line}" stroke-width="1"/>
        <rect x="118" y="316" width="404" height="14" fill="${accent}" fill-opacity="0.5"/>
      `;
      break;
    case "terrace":
      body = `
        <rect x="108" y="182" width="128" height="148" fill="${wall}" stroke="${line}" stroke-width="1.4"/>
        <rect x="256" y="138" width="128" height="192" fill="${wall}" stroke="${line}" stroke-width="1.5"/>
        <rect x="404" y="162" width="128" height="168" fill="${wall}" stroke="${line}" stroke-width="1.4"/>
        <rect x="108" y="176" width="128" height="6" fill="${accent}"/>
        <rect x="256" y="132" width="128" height="6" fill="${accent}"/>
        <rect x="404" y="156" width="128" height="6" fill="${accent}"/>
        ${Array.from({ length: 3 }, (_, r) => `
          <rect x="128" y="${202 + r * 42}" width="88" height="24" fill="${line}" fill-opacity="0.18" stroke="${line}" stroke-width="0.9"/>
          <rect x="276" y="${158 + r * 52}" width="88" height="30" fill="${line}" fill-opacity="0.2" stroke="${line}" stroke-width="0.9"/>
          <rect x="424" y="${182 + r * 46}" width="88" height="26" fill="${line}" fill-opacity="0.18" stroke="${line}" stroke-width="0.9"/>
        `).join("")}
      `;
      break;
    default:
      body = `
        <rect x="92" y="164" width="184" height="166" fill="${wall}" stroke="${line}" stroke-width="1.4"/>
        <rect x="276" y="120" width="272" height="210" fill="${wall}" fill-opacity="0.88" stroke="${line}" stroke-width="1.5"/>
        <rect x="276" y="114" width="272" height="6" fill="${accent}"/>
        <rect x="92" y="158" width="184" height="6" fill="${accent}" fill-opacity="0.8"/>
        <rect x="210" y="218" width="160" height="112" fill="#071522" fill-opacity="0.65" stroke="${line}" stroke-width="1"/>
        ${Array.from({ length: 6 }, (_, i) => `<line x1="${304 + i * 40}" y1="120" x2="${304 + i * 40}" y2="330" stroke="${line}" stroke-opacity="0.35"/>`).join("")}
        ${Array.from({ length: 4 }, (_, i) => `<line x1="92" y1="${196 + i * 32}" x2="548" y2="${196 + i * 32}" stroke="${line}" stroke-opacity="0.35"/>`).join("")}
      `;
      break;
  }

  const stamp = `
    <g font-family="monospace" font-size="11" fill="${line}">
      <text x="28" y="34" fill-opacity="0.85">${project.code} // ${project.categoryLabel.toUpperCase()}</text>
      <text x="612" y="34" text-anchor="end" fill="${accent}">SCALE 1:100</text>
      <text x="28" y="362" fill-opacity="0.72">${project.areaSqm.toLocaleString()} m²  •  ${project.floors} FLOORS  •  ${project.year}</text>
      <text x="612" y="362" text-anchor="end" fill-opacity="0.72">${project.sustainability.toUpperCase()}</text>
    </g>
    <rect x="16" y="16" width="608" height="368" fill="none" stroke="${line}" stroke-opacity="0.22" stroke-width="1"/>
  `;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" role="img" aria-label="${project.title} architectural elevation">${grid}${body}${stamp}</svg>`;
}