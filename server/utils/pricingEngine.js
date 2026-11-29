const CATEGORY_RULES = {
  Plumbing: {
    baseMin: 400,
    baseMax: 700,
    labor: '₹300–₹450',
    materialsBase: '₹100–₹350',
    defaultMaterials: ['Plumbing tape (PTFE)', 'Rubber washer', 'Pipe sealant'],
    keywordRules: [
      {
        keywords: ['leak', 'leakage', 'drip', 'pipe', 'kitchen', 'sink'],
        addMin: 200,
        addMax: 250,
        materials: ['Pipe sealant', 'Plumbing tape (PTFE)', 'Rubber washer', 'Replacement pipe (if required)'],
      },
      {
        keywords: ['tank', 'motor', 'block', 'drain', 'clog'],
        addMin: 250,
        addMax: 450,
        materials: ['Drain cleaner / auger wire', 'PVC elbow/coupling', 'Solvent cement'],
      },
    ],
  },
  Electrical: {
    baseMin: 350,
    baseMax: 650,
    labor: '₹250–₹450',
    materialsBase: '₹100–₹300',
    defaultMaterials: ['Insulation tape', 'Wire connectors', 'Tester & fuse'],
    keywordRules: [
      {
        keywords: ['short', 'circuit', 'mcb', 'trip', 'switch', 'socket', 'spark'],
        addMin: 150,
        addMax: 350,
        materials: ['Modular switch/socket', 'MCB breaker (if faulty)', 'Copper wire (1.5/2.5 sq mm)', 'Insulation tape'],
      },
      {
        keywords: ['fan', 'light', 'inverter', 'wiring'],
        addMin: 200,
        addMax: 400,
        materials: ['Fan capacitor', 'Ceiling rose', 'Electrical tape', 'Mounting screws'],
      },
    ],
  },
  Carpentry: {
    baseMin: 450,
    baseMax: 850,
    labor: '₹350–₹600',
    materialsBase: '₹100–₹350',
    defaultMaterials: ['Wood screws', 'Wood glue', 'Sandpaper'],
    keywordRules: [
      {
        keywords: ['door', 'hinge', 'lock', 'latch', 'cupboard', 'wardrobe'],
        addMin: 150,
        addMax: 350,
        materials: ['Stainless hinges', 'Door lock/latch set', 'Wood screws', 'Wood filler'],
      },
      {
        keywords: ['bed', 'table', 'chair', 'drawer', 'shelf'],
        addMin: 200,
        addMax: 450,
        materials: ['Drawer channel sliders', 'L-brackets', 'Wood adhesive', 'Plywood patch (if needed)'],
      },
    ],
  },
  'AC Repair': {
    baseMin: 500,
    baseMax: 1100,
    labor: '₹400–₹700',
    materialsBase: '₹150–₹600',
    defaultMaterials: ['Coil cleaning spray', 'Drain pipe flush', 'Air filter mesh'],
    keywordRules: [
      {
        keywords: ['gas', 'cooling', 'cool', 'refrigerant', 'leak'],
        addMin: 700,
        addMax: 1400,
        materials: ['Refrigerant gas refill (R32/R410A)', 'Copper flare nut', 'Leak sealant / brazing rod'],
      },
      {
        keywords: ['service', 'clean', 'water', 'noise', 'pcb'],
        addMin: 150,
        addMax: 400,
        materials: ['Foam jet coil cleaner', 'Capacitor (if weak)', 'Drain hose'],
      },
    ],
  },
  Painting: {
    baseMin: 600,
    baseMax: 1400,
    labor: '₹450–₹900',
    materialsBase: '₹200–₹600',
    defaultMaterials: ['Wall putty', 'Primer', 'Paint roller & brush', 'Masking tape'],
    keywordRules: [
      {
        keywords: ['damp', 'crack', 'peel', 'waterproof', 'ceiling'],
        addMin: 300,
        addMax: 700,
        materials: ['Waterproofing coat', 'Crack-fill paste', 'Exterior/interior primer', 'Sandpaper (120/220 grit)'],
      },
    ],
  },
  Cleaning: {
    baseMin: 400,
    baseMax: 900,
    labor: '₹300–₹650',
    materialsBase: '₹100–₹250',
    defaultMaterials: ['Disinfectant solution', 'Microfiber cloths', 'Degreaser & scrubbers'],
    keywordRules: [
      {
        keywords: ['deep', 'kitchen', 'bathroom', 'sofa', 'tank'],
        addMin: 250,
        addMax: 550,
        materials: ['Heavy-duty degreaser', 'Descaling solution', 'Sanitizing spray', 'Scrub pads'],
      },
    ],
  },
  Tailoring: {
    baseMin: 250,
    baseMax: 600,
    labor: '₹200–₹500',
    materialsBase: '₹50–₹150',
    defaultMaterials: ['Matching polyester thread', 'Zipper / hooks', 'Interlining fabric'],
    keywordRules: [
      {
        keywords: ['blouse', 'suit', 'alter', 'zip', 'kurta', 'stitch'],
        addMin: 100,
        addMax: 300,
        materials: ['Concealed zipper', 'Lining fabric (if needed)', 'Buttons / hooks', 'Matching thread spool'],
      },
    ],
  },
  'Computer Repair': {
    baseMin: 400,
    baseMax: 900,
    labor: '₹300–₹600',
    materialsBase: '₹100–₹500',
    defaultMaterials: ['Thermal paste', 'Isopropyl cleaning wipe', 'Compressed air duster'],
    keywordRules: [
      {
        keywords: ['ssd', 'ram', 'slow', 'format', 'windows', 'os', 'screen', 'battery'],
        addMin: 250,
        addMax: 900,
        materials: ['Thermal paste', 'SATA/NVMe SSD (if upgrading)', 'CMOS battery', 'Display cable / hinge screw'],
      },
    ],
  },
  Gardening: {
    baseMin: 350,
    baseMax: 750,
    labor: '₹250–₹550',
    materialsBase: '₹100–₹300',
    defaultMaterials: ['Organic compost', 'Neem oil spray', 'Coco peat'],
    keywordRules: [
      {
        keywords: ['prune', 'trim', 'lawn', 'pest', 'repot', 'terrace'],
        addMin: 150,
        addMax: 350,
        materials: ['Vermicompost / potting mix', 'Neem pest control spray', 'Garden mulch', 'Pruning sealant'],
      },
    ],
  },
  'Appliance Repair': {
    baseMin: 450,
    baseMax: 950,
    labor: '₹350–₹650',
    materialsBase: '₹150–₹450',
    defaultMaterials: ['Fuse / thermal cutoff', 'Power cord connector', 'Descaling powder'],
    keywordRules: [
      {
        keywords: ['washing', 'fridge', 'refrigerator', 'microwave', 'mixer', 'geyser'],
        addMin: 200,
        addMax: 600,
        materials: ['Inlet valve / drain pump', 'Thermostat sensor', 'Heating element (if damaged)', 'Relay & overload protector'],
      },
    ],
  },
};

function estimateServiceCost(category, problemDescription = '', workerPriceRange = null) {
  const rule = CATEGORY_RULES[category] || CATEGORY_RULES.Plumbing;
  const text = String(problemDescription || '').toLowerCase();

  let min = workerPriceRange?.min ? Math.round((rule.baseMin + workerPriceRange.min) / 2) : rule.baseMin;
  let max = workerPriceRange?.max ? Math.round((rule.baseMax + workerPriceRange.max) / 2) : rule.baseMax;
  const materialSet = new Set(rule.defaultMaterials);

  for (const kr of rule.keywordRules) {
    if (kr.keywords.some((kw) => text.includes(kw))) {
      min += kr.addMin;
      max += kr.addMax;
      kr.materials.forEach((m) => materialSet.add(m));
      break;
    }
  }

  if (text.includes('urgent') || text.includes('emergency')) {
    min += 100;
    max += 150;
  }

  return {
    min,
    max,
    laborEstimate: rule.labor,
    materialEstimate: rule.materialsBase,
    suggestedMaterials: Array.from(materialSet),
    disclaimer: 'Estimated cost only. Final price may change after worker inspection and customer approval.',
  };
}

module.exports = { estimateServiceCost, CATEGORY_RULES };

