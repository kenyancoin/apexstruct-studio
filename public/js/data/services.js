/* ==========================================================================
   ApexStruct Studio — Services, Process, Leadership, Offices, Careers & FAQ
   ========================================================================== */

export const SERVICES_DATA = [
  {
    id: "architectural-design",
    code: "DIS-01",
    title: "Architectural Design & Masterplanning",
    tagline: "Human-centered spatial design rooted in climate intelligence and buildability.",
    ratePerSqmUSD: 38,
    timeline: "6 – 14 weeks",
    summary:
      "From initial site feasibility and sun-path analysis through permit-ready working drawings, photorealistic BIM visualizations, and municipal approval submissions.",
    deliverables: [
      "Topographic & zoning feasibility report",
      "Concept massing & 3D BIM walkthroughs",
      "Permit & statutory approval drawing sets",
      "Detailed construction working drawings",
      "Passive daylight & ventilation optimization",
      "External works & landscape coordination"
    ],
    sectors: ["Residential", "Commercial", "Mixed-Use", "Hospitality"]
  },
  {
    id: "structural-engineering",
    code: "DIS-02",
    title: "Structural & Civil Engineering",
    tagline: "Value-engineered concrete, steel, and mass-timber frames built for resilience.",
    ratePerSqmUSD: 24,
    timeline: "4 – 10 weeks",
    summary:
      "Eurocode, BS, and ACI-compliant structural calculations including seismic modeling, geotechnical foundation sizing, bar-bending schedules, and peer reviews.",
    deliverables: [
      "Foundation & retaining wall engineering",
      "Seismic & wind-load dynamic analysis",
      "Reinforced concrete & steel framing plans",
      "Bar-bending schedules & rebar tonnage",
      "Stormwater drainage & civil roadworks",
      "Periodic structural site inspections"
    ],
    sectors: ["High-Rise", "Industrial", "Villas", "Civic"]
  },
  {
    id: "mep-engineering",
    code: "DIS-03",
    title: "MEP & Smart Building Systems",
    tagline: "Energy-efficient mechanical, electrical, plumbing & solar automation integration.",
    ratePerSqmUSD: 22,
    timeline: "4 – 9 weeks",
    summary:
      "Clash-free BIM coordination across HVAC, power distribution, solar-hybrid backup arrays, fire life-safety, water recycling, and building management automation.",
    deliverables: [
      "Electrical single-line & load schedules",
      "HVAC thermal load & ducting layouts",
      "Plumbing, greywater & rainwater systems",
      "Fire detection, alarm & sprinkler design",
      "Solar PV & battery sizing schematics",
      "Structured fiber, CCTV & BMS controls"
    ],
    sectors: ["Healthcare", "Offices", "Hospitality", "Smart Homes"]
  },
  {
    id: "quantity-surveying",
    code: "DIS-04",
    title: "Quantity Surveying & BOQ Cost Control",
    tagline: "Granular cost certainty before the first cubic meter of concrete is poured.",
    ratePerSqmUSD: 14,
    timeline: "3 – 6 weeks",
    summary:
      "Detailed Bills of Quantities, material take-offs, tender bid evaluation, cash-flow forecasting, and monthly interim payment valuation audits.",
    deliverables: [
      "SMM-compliant Bill of Quantities (BOQ)",
      "Material take-off & waste factor audit",
      "Contractor tendering & bid normalization",
      "Value-engineering cost reduction options",
      "Monthly progress valuation certificates",
      "Final account & variation reconciliation"
    ],
    sectors: ["All Sectors"]
  },
  {
    id: "interior-architecture",
    code: "DIS-05",
    title: "Interior Architecture & Custom Millwork",
    tagline: "Tactile materials, precision joinery, and acoustic lighting environments.",
    ratePerSqmUSD: 32,
    timeline: "5 – 12 weeks",
    summary:
      "End-to-end interior spatial curation covering flooring palettes, acoustic ceilings, bespoke cabinetry, kitchen/bath engineering, and lighting scenes.",
    deliverables: [
      "Space planning & furniture ergonomics",
      "Mood boards & physical sample kits",
      "Reflected ceiling & lighting plans",
      "Joinery, kitchen & wardrobe shop drawings",
      "Sanitaryware & hardware schedules",
      "Turnkey FF&E procurement supervision"
    ],
    sectors: ["Luxury Homes", "Boutique Hotels", "Corporate HQ"]
  },
  {
    id: "turnkey-construction",
    code: "DIS-06",
    title: "Turnkey Design-Build Construction",
    tagline: "Single-point accountability from breaking ground to handing over the keys.",
    ratePerSqmUSD: 680,
    timeline: "8 – 28 months",
    summary:
      "Full general contracting backed by dedicated site engineers, transparent weekly portal reporting, cube-strength QA testing, and fixed-milestone delivery warranties.",
    deliverables: [
      "Dedicated project manager & site engineer",
      "Live client portal with Gantt & site logs",
      "Material lab testing & slump/cube checks",
      "OSHA safety & site risk management",
      "Bi-weekly cost & schedule variance reports",
      "12-month defects liability & handover manual"
    ],
    sectors: ["Residential", "Commercial", "Industrial"]
  },
  {
    id: "sustainability-bim",
    code: "DIS-07",
    title: "Green Building & Sustainability Advisory",
    tagline: "Certified EDGE, LEED, and net-zero performance backed by energy simulation.",
    ratePerSqmUSD: 11,
    timeline: "3 – 8 weeks",
    summary:
      "Dynamic thermal modeling, embodied-carbon accounting, solar optimization, and certification administration that lowers lifetime operating bills by 25–42%.",
    deliverables: [
      "EDGE / LEED certification roadmap",
      "Dynamic daylight & glare simulation",
      "Embodied carbon material audit",
      "Envelope U-value & shading optimization",
      "Water-saving fixture compliance report",
      "Post-occupancy verification plan"
    ],
    sectors: ["Commercial", "Mixed-Use", "Hospitality", "Civic"]
  },
  {
    id: "geotech-survey",
    code: "DIS-08",
    title: "Geotechnical & Site Feasibility Surveys",
    tagline: "Sub-surface clarity to eliminate foundation surprises and budget overruns.",
    ratePerSqmUSD: 9,
    timeline: "2 – 4 weeks",
    summary:
      "Borehole soil profiling, DCP/SPT bearing-capacity tests, groundwater monitoring, drone photogrammetry, and boundary beacon verification.",
    deliverables: [
      "Drone topographic contour survey",
      "Borehole logs & soil laboratory testing",
      "Allowable bearing capacity recommendations",
      "Groundwater table & dewatering advice",
      "Slope stability & excavation assessment",
      "Boundary beacon & setback verification"
    ],
    sectors: ["All Sectors"]
  }
];

export const PROCESS_PHASES = [
  {
    step: "01",
    title: "Discovery & Site Feasibility",
    duration: "Weeks 1 – 2",
    summary: "Align brief, target budget, zoning rules, soil conditions, and solar orientation before sketching begins.",
    items: ["Client vision workshop", "Site & contour survey", "Preliminary budget envelope", "Zoning & setback check"]
  },
  {
    step: "02",
    title: "Concept & Interactive BIM",
    duration: "Weeks 3 – 7",
    summary: "Translate goals into 2D floor plans, volumetric massing, material studies, and real-time cost feedback.",
    items: ["Floor-plan options & 3D views", "Daylight & airflow checks", "Structural grid coordination", "Client review & sign-off"]
  },
  {
    step: "03",
    title: "Engineering, BOQ & Permits",
    duration: "Weeks 8 – 16",
    summary: "Produce fully coordinated working drawings, rebar schedules, MEP schematics, and permit submissions.",
    items: ["Detailed BIM LOD 350 pack", "SMM Bill of Quantities", "Municipal & NEMA filings", "Contractor tendering pack"]
  },
  {
    step: "04",
    title: "Construction & Handover",
    duration: "Months 5 – 24",
    summary: "Execute with weekly portal progress logs, lab-verified quality gates, milestone valuations, and warranty.",
    items: ["Site QA/QC & cube testing", "Live Gantt & photo logs", "Snagging & commissioning", "As-built manual & keys"]
  }
];

export const TEAM_DATA = [
  {
    initials: "DM",
    name: "Arch. David Mwangi",
    role: "Managing Principal & Lead Architect",
    credentials: "M.Arch, MAAK(A), RIBA",
    experience: "18 years",
    specialty: "Mixed-use urban blocks, civic architecture, passive tropical design."
  },
  {
    initials: "SL",
    name: "Eng. Sarah Lindqvist",
    role: "Director of Structural Engineering",
    credentials: "M.Sc Struct., PE, MIStructE",
    experience: "15 years",
    specialty: "Post-tensioned concrete, high-rise lateral systems, mass timber."
  },
  {
    initials: "KO",
    name: "Eng. Kevin Ochieng",
    role: "Head of MEP & Smart Buildings",
    credentials: "B.Sc Mech., CEM, LEED AP",
    experience: "13 years",
    specialty: "Solar microgrids, cleanroom HVAC, greywater recovery & BMS."
  },
  {
    initials: "AN",
    name: "QS Amina Njoroge",
    role: "Chief Quantity Surveyor",
    credentials: "M.Sc QS, CIQSK, MRICS",
    experience: "14 years",
    specialty: "Value engineering, FIDIC contracts, industrial cost modeling."
  },
  {
    initials: "TR",
    name: "Tomasz Kowalski",
    role: "BIM & Digital Construction Lead",
    credentials: "M.Eng, Certified BIM Manager",
    experience: "11 years",
    specialty: "LOD 400 coordination, clash detection, digital twin handovers."
  },
  {
    initials: "FW",
    name: "Faith Wambui",
    role: "Interior Architecture Director",
    credentials: "B.A. Interior Design, EDGE Expert",
    experience: "10 years",
    specialty: "Hospitality sanctuaries, acoustic workplaces, bespoke millwork."
  }
];

export const TESTIMONIALS_DATA = [
  {
    quote:
      "ApexStruct caught two major foundation risks during feasibility that saved us nearly $140,000 before excavation. Their client portal kept our board informed every single week.",
    author: "Dr. Peter Kamau",
    role: "Director, Horizon Health Trust",
    project: "Horizon Imaging Center",
    rating: 5
  },
  {
    quote:
      "From the interactive floor-plan sessions to the final structural handover, the precision was unmatched. We hit our opening date six days ahead of the original Gantt baseline.",
    author: "Elena Rostova",
    role: "VP Development, Meridian Holdings",
    project: "Meridian Commerce Tower",
    rating: 5
  },
  {
    quote:
      "Our villa stays naturally cool all afternoon without running air conditioning once. The cantilevered living deck is genuinely the centerpiece our family imagined.",
    author: "James & Claire Otieno",
    role: "Private Homeowners",
    project: "Solstice Ridge Villa",
    rating: 5
  },
  {
    quote:
      "Their steel-fiber slab engineering transformed our logistics center operations. Zero cracking under heavy racking and a rooftop solar plant cutting electricity bills by 68%.",
    author: "Marcus Vance",
    role: "COO, Vanguard Freight Systems",
    project: "Vanguard Logistics Hub",
    rating: 5
  }
];

export const OFFICES_DATA = [
  {
    city: "Nairobi HQ",
    badge: "Primary Studio",
    address: "14th Floor, Meridian Atrium, Upper Hill Road",
    phone: "+254 20 555 0194",
    email: "nairobi@apexstruct.com",
    hours: "Mon – Fri: 08:00 – 17:30 EAT"
  },
  {
    city: "Mombasa Coastal Desk",
    badge: "Marine & Hospitality",
    address: "Suite 4B, Nyali Links Business Plaza",
    phone: "+254 41 555 0128",
    email: "coast@apexstruct.com",
    hours: "Mon – Fri: 08:30 – 17:00 EAT"
  },
  {
    city: "London Advisory",
    badge: "Partner Office",
    address: "42 Clerkenwell Green, London EC1R 0EB",
    phone: "+44 20 7946 0812",
    email: "london@apexstruct.com",
    hours: "Mon – Fri: 09:00 – 17:30 GMT"
  },
  {
    city: "Dubai Design Hub",
    badge: "MENA Desk",
    address: "Building 7, Dubai Design District (d3)",
    phone: "+971 4 555 0149",
    email: "dubai@apexstruct.com",
    hours: "Mon – Fri: 09:00 – 18:00 GST"
  }
];

export const CAREERS_DATA = [
  {
    title: "Senior Structural Engineer (RC & Steel)",
    location: "Nairobi HQ / Hybrid",
    type: "Full-Time",
    department: "Engineering",
    experience: "6+ years"
  },
  {
    title: "BIM Coordinator (Revit / Navisworks)",
    location: "Nairobi HQ / Remote",
    type: "Full-Time",
    department: "Digital Delivery",
    experience: "4+ years"
  },
  {
    title: "Project Architect — Commercial & Mixed-Use",
    location: "Nairobi / London",
    type: "Full-Time",
    department: "Architecture",
    experience: "5+ years"
  },
  {
    title: "Quantity Surveyor (FIDIC Contracts)",
    location: "Mombasa / Travel",
    type: "Contract / Permanent",
    department: "Cost Control",
    experience: "4+ years"
  },
  {
    title: "Site Quality & Safety Engineer",
    location: "Various Active Sites",
    type: "Full-Time",
    department: "Construction",
    experience: "3+ years"
  }
];

export const FAQ_DATA = [
  {
    q: "How accurate is the online BOQ & Construction Cost Estimator?",
    a: "Our estimator applies live baseline unit rates across structural concrete, rebar tonnage, masonry, roofing, finishes, and MEP allowances, giving a typical ±10%–15% feasibility range. Once soil tests and BIM drawings are completed, our Quantity Surveyors issue a locked, line-item Bill of Quantities."
  },
  {
    q: "Can I sketch my floor plan in the CAD Studio and send it to your architects?",
    a: "Yes. Open the Floor Plan Studio, sketch rooms, walls, doors, windows, and furniture blocks with snap-to-grid precision, and either export a JSON/PNG blueprint or attach your area metrics directly inside the Request for Quote wizard."
  },
  {
    q: "Do you handle building permits and statutory approvals?",
    a: "Absolutely. Our architectural and compliance desk prepares and coordinates all municipal drawings, structural engineer sign-offs, fire compliance submissions, and environmental assessments through final occupation certificate."
  },
  {
    q: "What structural warranty do you offer on turnkey construction?",
    a: "Every turnkey design-build project includes a 12-month defects liability period covering finishes and MEP commissioning, plus a 10-year structural integrity warranty aligned with certified concrete cube tests and steel mill certificates."
  },
  {
    q: "How does the Client Portal work during active construction?",
    a: "Each active client receives secure portal credentials to view live Gantt timelines, weekly site progress photos, concrete lab test certificates, payment milestone schedules, invoice PDFs, and direct RFI messaging with the project engineer."
  },
  {
    q: "Do you work with international clients building remotely?",
    a: "Over 35% of our residential and hospitality clients live abroad. Through fortnightly drone flyovers, live BIM reviews, third-party escrow payment milestones, and transparent portal reporting, diaspora and overseas investors build with full visibility."
  },
  {
    q: "Can you value-engineer drawings prepared by another architect?",
    a: "Yes. We frequently run independent structural and BOQ peer reviews on third-party permit sets, routinely trimming 8%–18% in unnecessary concrete, steel, or facade waste without compromising design aesthetics."
  },
  {
    q: "What payment structure do you follow?",
    a: "Design fees follow clear stage-gate invoices (20% mobilization, 30% concept, 30% permit/BIM pack, 20% tender/handover). Construction follows certified interim valuations tied strictly to verified completed work on site."
  }
];