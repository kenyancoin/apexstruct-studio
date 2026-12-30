/* ==========================================================================
   ApexStruct Studio — Construction Materials, Rates & Structural Formulas
   Powers the BOQ Estimator, Quick Calculator & Material Specification Catalog
   ========================================================================== */

export const CURRENCIES = {
  USD: { code: "USD", symbol: "$", rate: 1, label: "USD ($)" },
  KES: { code: "KES", symbol: "KSh ", rate: 129.5, label: "KES (KSh)" },
  EUR: { code: "EUR", symbol: "€", rate: 0.92, label: "EUR (€)" },
  GBP: { code: "GBP", symbol: "£", rate: 0.79, label: "GBP (£)" },
  AED: { code: "AED", symbol: "AED ", rate: 3.67, label: "AED" }
};

export const BUILDING_TYPES = {
  residential: {
    id: "residential",
    label: "Residential Villa / Home",
    baseRatePerSqmUSD: 620,
    concreteFactor: 0.42,     // m3 per sqm built area
    steelFactorKg: 48,        // kg per sqm
    masonryFactorSqm: 1.65,   // wall sqm per floor sqm
    roofAreaMultiplier: 1.18,
    mepRatio: 0.14,
    finishesRatio: 0.24,
    laborRatio: 0.24,
    typicalMonthsBase: 8
  },
  apartments: {
    id: "apartments",
    label: "Multi-Unit Apartments",
    baseRatePerSqmUSD: 710,
    concreteFactor: 0.48,
    steelFactorKg: 58,
    masonryFactorSqm: 1.5,
    roofAreaMultiplier: 0.42,
    mepRatio: 0.17,
    finishesRatio: 0.22,
    laborRatio: 0.23,
    typicalMonthsBase: 14
  },
  commercial: {
    id: "commercial",
    label: "Commercial Office Block",
    baseRatePerSqmUSD: 890,
    concreteFactor: 0.52,
    steelFactorKg: 66,
    masonryFactorSqm: 1.15,
    roofAreaMultiplier: 0.35,
    mepRatio: 0.21,
    finishesRatio: 0.20,
    laborRatio: 0.22,
    typicalMonthsBase: 16
  },
  industrial: {
    id: "industrial",
    label: "Industrial Warehouse / Plant",
    baseRatePerSqmUSD: 440,
    concreteFactor: 0.28,
    steelFactorKg: 44,
    masonryFactorSqm: 0.65,
    roofAreaMultiplier: 1.08,
    mepRatio: 0.13,
    finishesRatio: 0.09,
    laborRatio: 0.20,
    typicalMonthsBase: 9
  },
  hospitality: {
    id: "hospitality",
    label: "Hotel / Eco-Resort",
    baseRatePerSqmUSD: 1080,
    concreteFactor: 0.46,
    steelFactorKg: 55,
    masonryFactorSqm: 1.48,
    roofAreaMultiplier: 0.72,
    mepRatio: 0.22,
    finishesRatio: 0.29,
    laborRatio: 0.23,
    typicalMonthsBase: 18
  }
};

export const FINISH_TIERS = {
  economy: {
    id: "economy",
    label: "Essential / Economy",
    multiplier: 0.82,
    description: "Durable ceramic tiles, standard aluminum windows, acrylic paint, practical sanitaryware."
  },
  standard: {
    id: "standard",
    label: "Standard Contemporary",
    multiplier: 1.0,
    description: "Porcelain tiles, powder-coated glazing, granite worktops, modern recessed LED lighting."
  },
  premium: {
    id: "premium",
    label: "Executive / Premium",
    multiplier: 1.32,
    description: "Imported large-format porcelain, engineered timber, quartz tops, concealed HVAC, smart controls."
  },
  luxury: {
    id: "luxury",
    label: "Architectural Bespoke",
    multiplier: 1.72,
    description: "Natural marble/basalt, triple-glazed curtain wall, custom walnut millwork, full automation."
  }
};

export const REGION_MULTIPLIERS = {
  metro: { id: "metro", label: "Major Metro / City Center", multiplier: 1.08 },
  suburban: { id: "suburban", label: "Suburban / Growth Corridor", multiplier: 1.0 },
  coastal: { id: "coastal", label: "Coastal / High-Salinity Zone", multiplier: 1.14 },
  remote: { id: "remote", label: "Upcountry / Remote Site", multiplier: 1.18 },
  international: { id: "international", label: "UK / EU / Gulf Benchmark", multiplier: 2.35 }
};

export const SOIL_CONDITIONS = {
  rock: { id: "rock", label: "Firm Murram / Shallow Rock", foundationMult: 0.92 },
  normal: { id: "normal", label: "Standard Loam / Compacted Clay", foundationMult: 1.0 },
  expansive: { id: "expansive", label: "Black Cotton / Expansive Clay", foundationMult: 1.24 },
  highwater: { id: "highwater", label: "Soft Alluvial / High Water Table", foundationMult: 1.42 }
};

export const CONCRETE_MIXES = {
  C15: { label: "C15 (1:3:6) Blinding", cementBagsPerM3: 4.5, sandTonPerM3: 0.68, ballastTonPerM3: 0.92, unitRateUSD: 82 },
  C20: { label: "C20 (1:2:4) General RC", cementBagsPerM3: 6.0, sandTonPerM3: 0.62, ballastTonPerM3: 0.88, unitRateUSD: 96 },
  C25: { label: "C25 (1:1.5:3) Structural", cementBagsPerM3: 7.5, sandTonPerM3: 0.56, ballastTonPerM3: 0.84, unitRateUSD: 112 },
  C30: { label: "C30 Heavy Slabs / Columns", cementBagsPerM3: 8.6, sandTonPerM3: 0.54, ballastTonPerM3: 0.82, unitRateUSD: 128 },
  C35: { label: "C35 Marine / High-Rise", cementBagsPerM3: 9.8, sandTonPerM3: 0.52, ballastTonPerM3: 0.80, unitRateUSD: 146 }
};

export const MASONRY_TYPES = {
  machineStone200: {
    id: "machineStone200",
    label: "Machine-Cut Stone (200mm)",
    unitsPerSqm: 13.5,
    mortarM3PerSqm: 0.032,
    unitCostUSD: 0.65,
    installedRateUSD: 19.5
  },
  concreteBlock150: {
    id: "concreteBlock150",
    label: "Hollow Concrete Block (150mm)",
    unitsPerSqm: 12.5,
    mortarM3PerSqm: 0.025,
    unitCostUSD: 0.78,
    installedRateUSD: 17.8
  },
  clayBrick: {
    id: "clayBrick",
    label: "Fired Clay Brick (Double-Skin)",
    unitsPerSqm: 62,
    mortarM3PerSqm: 0.045,
    unitCostUSD: 0.24,
    installedRateUSD: 25.0
  },
  aacBlock: {
    id: "aacBlock",
    label: "AAC Thermal Block (200mm)",
    unitsPerSqm: 8.3,
    mortarM3PerSqm: 0.008,
    unitCostUSD: 2.15,
    installedRateUSD: 26.8
  }
};

export const ROOFING_SYSTEMS = {
  flatRC: { id: "flatRC", label: "Flat Waterproofed RC Roof Terrace", ratePerSqmUSD: 68, wasteFactor: 1.05 },
  boxProfile: { id: "boxProfile", label: "Gauge-28 Insulated Box Profile Sheet", ratePerSqmUSD: 36, wasteFactor: 1.1 },
  clayTile: { id: "clayTile", label: "Roman Clay Roof Tiles on Steel Truss", ratePerSqmUSD: 58, wasteFactor: 1.12 },
  standingSeam: { id: "standingSeam", label: "Standing-Seam Aluminum / Zinc Roof", ratePerSqmUSD: 84, wasteFactor: 1.08 }
};

export const UNIT_RATES_USD = {
  excavationPerM3: 11.5,
  hardcorePerM3: 18.0,
  dpmPerSqm: 3.2,
  formworkPerSqm: 21.0,
  rebarPerKg: 1.38,
  cementBag50kg: 6.4,
  riverSandPerTon: 14.5,
  ballastPerTon: 16.0,
  plasterPerSqm: 8.8,
  paintPerSqm: 5.9,
  porcelainTilePerSqm: 34.0,
  glazingPerSqm: 195.0,
  solarPerKwP: 1180,
  rainwaterCisternPer1000L: 260,
  smartHomeBasePackage: 9500,
  elevatorPerStop: 18500
};

export const MATERIAL_CATALOG = [
  { code: "STR-C25", name: "Ready-Mix Concrete C25", category: "Structural", unit: "m³", rateUSD: 112, spec: "BS EN 206, 100mm slump" },
  { code: "STR-Y16", name: "High-Yield Deformed Rebar Y16", category: "Structural", unit: "ton", rateUSD: 1380, spec: "500 MPa, rib-deformed" },
  { code: "STR-CEM", name: "Ordinary Portland Cement 42.5N", category: "Structural", unit: "50kg bag", rateUSD: 6.4, spec: "EN 197-1 CEM I" },
  { code: "MAS-200", name: "Machine-Cut Quarry Stone", category: "Masonry", unit: "unit", rateUSD: 0.65, spec: "200 × 200 × 400mm" },
  { code: "MAS-AAC", name: "AAC Insulated Block", category: "Masonry", unit: "unit", rateUSD: 2.15, spec: "200 × 200 × 600mm" },
  { code: "ENV-GLZ", name: "Low-E Double Glazed Curtain Wall", category: "Envelope", unit: "m²", rateUSD: 245, spec: "6+12A+6mm laminated" },
  { code: "ENV-ROF", name: "Standing-Seam Aluminum Roofing", category: "Envelope", unit: "m²", rateUSD: 84, spec: "0.7mm PVDF coated" },
  { code: "FIN-TIL", name: "Rectified Porcelain Floor Tile", category: "Finishes", unit: "m²", rateUSD: 34, spec: "600 × 1200mm matte" },
  { code: "FIN-TIM", name: "Engineered Oak Flooring", category: "Finishes", unit: "m²", rateUSD: 68, spec: "14mm FSC certified" },
  { code: "MEP-SOL", name: "Monocrystalline Solar PV Array", category: "MEP & Energy", unit: "kWp", rateUSD: 1180, spec: "Tier-1 N-type + hybrid inverter" },
  { code: "MEP-BMS", name: "KNX Smart Lighting & Climate Hub", category: "MEP & Energy", unit: "lot", rateUSD: 9500, spec: "App + wall panel controls" },
  { code: "MEP-WTR", name: "Subterranean Rainwater Cistern", category: "MEP & Energy", unit: "1000L", rateUSD: 260, spec: "HDPE / RC lined tank" }
];