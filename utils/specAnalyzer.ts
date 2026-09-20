export interface SpecAnalysis {
  processor: number;
  gpu: number;
  display: number;
  battery: number;
  storage: number;
  memory: number;
  build: number;
  camera: number;
  audio: number;
  connectivity: number;
  overall: number;
}

// =====================================================
// HELPERS
// =====================================================

function clamp(value: number) {
  return Math.max(0, Math.min(100, value));
}

function normalizeText(value: any): string {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[_-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeCategory(value: any): string {
  const category = normalizeText(value);

  if (
    ["laptop", "laptops", "notebook", "notebooks"].includes(category)
  ) {
    return "laptop";
  }

  if (
    [
      "phone",
      "phones",
      "smartphone",
      "smartphones",
      "mobile",
      "mobiles",
    ].includes(category)
  ) {
    return "phone";
  }

  if (
    [
      "headphone",
      "headphones",
      "earbuds",
      "earphones",
      "wireless headphones",
    ].includes(category)
  ) {
    return "headphones";
  }

  if (
    ["watch", "watches", "smartwatch", "smartwatches"].includes(category)
  ) {
    return "watch";
  }

  if (["tablet", "tablets", "ipad"].includes(category)) {
    return "tablet";
  }

  return category;
}

function contains(text: string, keywords: string[]) {
  return keywords.some((keyword) =>
    text.includes(normalizeText(keyword))
  );
}

function extractNumber(
  text: string,
  patterns: RegExp[]
): number | null {
  for (const pattern of patterns) {
    const match = text.match(pattern);

    if (match && match[1]) {
      const value = Number(match[1]);

      if (!Number.isNaN(value)) {
        return value;
      }
    }
  }

  return null;
}

// =====================================================
// SMART SPEC EXTRACTION
// =====================================================

function stringifySpecs(value: any): string {
  if (!value) return "";

  if (typeof value === "string") {
    return value;
  }

  if (Array.isArray(value)) {
    return value
      .map((item) => stringifySpecs(item))
      .join(" ");
  }

  if (typeof value === "object") {
    return Object.entries(value)
      .map(([key, val]) => {
        if (
          val !== null &&
          typeof val === "object"
        ) {
          return `${key} ${stringifySpecs(val)}`;
        }

        return `${key} ${String(val ?? "")}`;
      })
      .join(" ");
  }

  return String(value);
}

// =====================================================
// MAIN ANALYZER
// =====================================================

export function analyzeSpecs(product: any): SpecAnalysis {
  if (!product) {
    return {
      processor: 50,
      gpu: 50,
      display: 50,
      battery: 50,
      storage: 50,
      memory: 50,
      build: 50,
      camera: 50,
      audio: 50,
      connectivity: 50,
      overall: 50,
    };
  }

  // ===================================================
  // COLLECT ALL POSSIBLE PRODUCT INFORMATION
  // ===================================================

  const specificationSources = [
    product.specs,
    product.specifications,
    product.details,
    product.features,
    product.attributes,
    product.techSpecs,
    product.technicalSpecifications,
  ];

  const specsText = specificationSources
    .map(stringifySpecs)
    .join(" ");

  const productName = stringifySpecs(product.name);
  const description = stringifySpecs(product.description);

  const directFields = [
    product.processor,
    product.cpu,
    product.chip,
    product.gpu,
    product.graphics,
    product.ram,
    product.memory,
    product.storage,
    product.rom,
    product.display,
    product.screen,
    product.battery,
    product.camera,
    product.audio,
    product.connectivity,
    product.wifi,
    product.bluetooth,
  ]
    .map(stringifySpecs)
    .join(" ");

  const text = normalizeText(
    `${productName} ${description} ${specsText} ${directFields}`
  );

  const category = normalizeCategory(
    product.category
  );

  console.log("🔍 RIVO ANALYZING:", product.name);
  console.log("🔍 RIVO CATEGORY:", category);
  console.log("🔍 RIVO SPEC TEXT:", text);

  // ===================================================
  // DEFAULTS
  // ===================================================

  let processor = 50;
  let gpu = 50;
  let display = 50;
  let battery = 50;
  let storage = 50;
  let memory = 50;
  let build = 50;
  let camera = 50;
  let audio = 50;
  let connectivity = 50;

  const known = {
    processor: false,
    gpu: false,
    display: false,
    battery: false,
    storage: false,
    memory: false,
    build: false,
    camera: false,
    audio: false,
    connectivity: false,
  };
  // ===================================================
  // PROCESSOR
  // ===================================================

  /*
   * Intel Core Ultra
   *
   * Higher Ultra tiers receive higher scores.
   */
  if (
    contains(text, [
      "core ultra 9",
      "intel core ultra 9",
      "ultra 9",
    ])
  ) {
    processor = 97;
    known.processor = true;
  } else if (
    contains(text, [
      "core ultra 7",
      "intel core ultra 7",
      "ultra 7",
    ])
  ) {
    processor = 93;
    known.processor = true;
  } else if (
    contains(text, [
      "core ultra 5",
      "intel core ultra 5",
      "ultra 5",
    ])
  ) {
    processor = 85;
    known.processor = true;
  } else if (
    contains(text, [
      "core ultra 3",
      "intel core ultra 3",
      "ultra 3",
    ])
  ) {
    processor = 76;
    known.processor = true;
  }

  /* =================================================
     Snapdragon
  ================================================= */

  else if (contains(text, ["snapdragon 8 elite"])) {
    processor = 100;
    known.processor = true;
  } else if (contains(text, ["snapdragon 8 gen 3"])) {
    processor = 95;
    known.processor = true;
  } else if (contains(text, ["snapdragon 8 gen 2"])) {
    processor = 90;
    known.processor = true;
  } else if (contains(text, ["snapdragon 8 gen 1"])) {
    processor = 86;
    known.processor = true;
  } else if (contains(text, ["snapdragon 7"])) {
    processor = 78;
    known.processor = true;
  } else if (contains(text, ["snapdragon 6"])) {
    processor = 68;
    known.processor = true;
  }

  /* =================================================
     APPLE M-SERIES
  ================================================= */

  else if (contains(text, ["m4"])) {
    processor = 100;
    known.processor = true;
  } else if (contains(text, ["m3"])) {
    processor = 95;
    known.processor = true;
  } else if (contains(text, ["m2"])) {
    processor = 90;
    known.processor = true;
  } else if (contains(text, ["m1"])) {
    processor = 84;
    known.processor = true;
  }

  /* =================================================
     APPLE A-SERIES
  ================================================= */

  else if (contains(text, ["a18 pro"])) {
    processor = 100;
    known.processor = true;
  } else if (contains(text, ["a18"])) {
    processor = 96;
    known.processor = true;
  } else if (contains(text, ["a17 pro"])) {
    processor = 94;
    known.processor = true;
  } else if (contains(text, ["a17"])) {
    processor = 92;
    known.processor = true;
  } else if (contains(text, ["a16"])) {
    processor = 88;
    known.processor = true;
  }

  /* =================================================
     AMD RYZEN
  ================================================= */

  else if (contains(text, ["ryzen 9"])) {
    processor = 98;
    known.processor = true;
  } else if (contains(text, ["ryzen 7"])) {
    processor = 92;
    known.processor = true;
  } else if (contains(text, ["ryzen 5"])) {
    processor = 84;
    known.processor = true;
  } else if (contains(text, ["ryzen 3"])) {
    processor = 74;
    known.processor = true;
  }

  /* =================================================
     INTEL CORE i-SERIES
  ================================================= */

  else if (
    contains(text, [
      "core i9",
      "intel i9",
      "i9 processor",
    ])
  ) {
    processor = 98;
    known.processor = true;
  } else if (
    contains(text, [
      "core i7",
      "intel i7",
      "i7 processor",
    ])
  ) {
    processor = 90;
    known.processor = true;
  } else if (
    contains(text, [
      "core i5",
      "intel i5",
      "i5 processor",
    ])
  ) {
    processor = 82;
    known.processor = true;
  } else if (
    contains(text, [
      "core i3",
      "intel i3",
      "i3 processor",
    ])
  ) {
    processor = 70;
    known.processor = true;
  }
  // ===================================================
  // GPU
  // ===================================================

  /* =================================================
     NVIDIA RTX 50 SERIES
  ================================================= */

  if (contains(text, ["rtx 5090"])) {
    gpu = 100;
    known.gpu = true;
  } else if (contains(text, ["rtx 5080"])) {
    gpu = 98;
    known.gpu = true;
  } else if (contains(text, ["rtx 5070 ti"])) {
    gpu = 96;
    known.gpu = true;
  } else if (contains(text, ["rtx 5070"])) {
    gpu = 94;
    known.gpu = true;
  } else if (contains(text, ["rtx 5060 ti"])) {
    gpu = 90;
    known.gpu = true;
  } else if (contains(text, ["rtx 5060"])) {
    gpu = 86;
    known.gpu = true;
  }

  /* =================================================
     NVIDIA RTX 40 SERIES
  ================================================= */

  else if (contains(text, ["rtx 4090"])) {
    gpu = 100;
    known.gpu = true;
  } else if (contains(text, ["rtx 4080"])) {
    gpu = 96;
    known.gpu = true;
  } else if (contains(text, ["rtx 4070 ti"])) {
    gpu = 94;
    known.gpu = true;
  } else if (contains(text, ["rtx 4070"])) {
    gpu = 92;
    known.gpu = true;
  } else if (contains(text, ["rtx 4060 ti"])) {
    gpu = 90;
    known.gpu = true;
  } else if (contains(text, ["rtx 4060"])) {
    gpu = 88;
    known.gpu = true;
  } else if (contains(text, ["rtx 4050"])) {
    gpu = 82;
    known.gpu = true;
  }

  /* =================================================
     NVIDIA RTX 30 SERIES
  ================================================= */

  else if (contains(text, ["rtx 3090"])) {
    gpu = 94;
    known.gpu = true;
  } else if (contains(text, ["rtx 3080"])) {
    gpu = 90;
    known.gpu = true;
  } else if (contains(text, ["rtx 3070"])) {
    gpu = 86;
    known.gpu = true;
  } else if (contains(text, ["rtx 3060"])) {
    gpu = 82;
    known.gpu = true;
  } else if (contains(text, ["rtx 3050"])) {
    gpu = 76;
    known.gpu = true;
  }

  /* =================================================
     GENERIC RTX
  ================================================= */

  else if (
    contains(text, [
      "rtx graphics",
      "nvidia rtx",
      "rtx gpu",
      "geforce rtx",
      "nvidia geforce",
    ])
  ) {
    /*
     * We don't know the exact RTX model,
     * so use a conservative dedicated-GPU score.
     */
    gpu = 80;
    known.gpu = true;
  }

  /* =================================================
     NVIDIA GTX
  ================================================= */

  else if (
    contains(text, [
      "gtx 1660 ti",
      "gtx 1660 super",
      "gtx 1660",
    ])
  ) {
    gpu = 72;
    known.gpu = true;
  } else if (contains(text, ["gtx 1650"])) {
    gpu = 68;
    known.gpu = true;
  }

  /* =================================================
     AMD RADEON RX
  ================================================= */

  else if (contains(text, ["radeon rx 7900"])) {
    gpu = 96;
    known.gpu = true;
  } else if (contains(text, ["radeon rx 7800"])) {
    gpu = 92;
    known.gpu = true;
  } else if (contains(text, ["radeon rx 7700"])) {
    gpu = 88;
    known.gpu = true;
  } else if (contains(text, ["radeon rx 6800"])) {
    gpu = 90;
    known.gpu = true;
  } else if (contains(text, ["radeon rx 6600"])) {
    gpu = 78;
    known.gpu = true;
  } else if (
    contains(text, [
      "radeon graphics",
      "amd radeon graphics",
    ])
  ) {
    gpu = 65;
    known.gpu = true;
  }

  /* =================================================
     INTEGRATED GRAPHICS
  ================================================= */

  else if (
    contains(text, [
      "integrated graphics",
      "integrated gpu",
      "intel uhd",
      "intel iris xe",
      "intel iris",
      "radeon integrated",
      "amd integrated graphics",
    ])
  ) {
    gpu = 55;
    known.gpu = true;
  }

  /* =================================================
     PHONE GPU FALLBACK
  ================================================= */

  else if (
    category === "phone" &&
    known.processor
  ) {
    gpu = processor;
    known.gpu = true;
  }
  // ===================================================
  // DISPLAY
  // ===================================================

  if (contains(text, ["amoled"])) {
    display = 90;
    known.display = true;
  } else if (contains(text, ["oled"])) {
    display = 86;
    known.display = true;
  } else if (contains(text, ["liquid retina"])) {
    display = 92;
    known.display = true;
  } else if (contains(text, ["super retina"])) {
    display = 92;
    known.display = true;
  } else if (contains(text, ["retina"])) {
    display = 88;
    known.display = true;
  } else if (contains(text, ["ips"])) {
    display = 75;
    known.display = true;
  } else if (contains(text, ["lcd"])) {
    display = 68;
    known.display = true;
  }

  const refreshRate = extractNumber(text, [
    /(\d+)\s*hz/,
  ]);

  if (refreshRate !== null) {
    known.display = true;

    if (refreshRate >= 240) display = Math.max(display, 100);
    else if (refreshRate >= 165) display = Math.max(display, 95);
    else if (refreshRate >= 144) display = Math.max(display, 92);
    else if (refreshRate >= 120) display = Math.max(display, 88);
    else if (refreshRate >= 90) display = Math.max(display, 80);
    else if (refreshRate >= 60) display = Math.max(display, 70);
  }

  if (
    contains(text, [
      "4k",
      "3840 x 2160",
      "3840x2160",
    ])
  ) {
    display = Math.max(display, 94);
    known.display = true;
  } else if (
    contains(text, [
      "qhd",
      "2560 x 1440",
      "2560x1440",
    ])
  ) {
    display = Math.max(display, 88);
    known.display = true;
  } else if (
    contains(text, [
      "full hd",
      "1920 x 1080",
      "1920x1080",
    ])
  ) {
    display = Math.max(display, 76);
    known.display = true;
  }

  // ===================================================
  // STORAGE
  // ===================================================

  const storageTB = extractNumber(text, [
    /(\d+(?:\.\d+)?)\s*tb/,
  ]);

  const storageGB = extractNumber(text, [
    /(\d+)\s*gb\s*(?:ssd|hdd|storage|rom)/,
    /storage\s*[:\-]?\s*(\d+)\s*gb/,
    /rom\s*[:\-]?\s*(\d+)\s*gb/,
  ]);

  if (storageTB !== null) {
    known.storage = true;

    if (storageTB >= 4) storage = 100;
    else if (storageTB >= 2) storage = 98;
    else if (storageTB >= 1) storage = 95;
    else storage = 85;
  } else if (storageGB !== null) {
    known.storage = true;

    if (storageGB >= 2048) storage = 98;
    else if (storageGB >= 1024) storage = 95;
    else if (storageGB >= 512) storage = 90;
    else if (storageGB >= 256) storage = 82;
    else if (storageGB >= 128) storage = 72;
    else storage = 60;
  }

  // ===================================================
  // MEMORY
  // ===================================================

  const ram = extractNumber(text, [
    /(\d+)\s*gb\s*(?:ram|memory)/,
    /ram\s*[:\-]?\s*(\d+)\s*gb/,
    /memory\s*[:\-]?\s*(\d+)\s*gb/,
    /(\d+)\s*gb\s*ddr/,
  ]);

  if (ram !== null) {
    known.memory = true;

    if (ram >= 64) memory = 100;
    else if (ram >= 32) memory = 95;
    else if (ram >= 24) memory = 92;
    else if (ram >= 16) memory = 88;
    else if (ram >= 12) memory = 84;
    else if (ram >= 8) memory = 75;
    else if (ram >= 6) memory = 70;
    else memory = 60;
  }

  // ===================================================
  // BATTERY
  // ===================================================

  const batteryMah = extractNumber(text, [
    /(\d{4,5})\s*mah/,
    /battery\s*[:\-]?\s*(\d{4,5})\s*mah/,
  ]);

  if (batteryMah !== null) {
    known.battery = true;

    if (batteryMah >= 7000) battery = 100;
    else if (batteryMah >= 6000) battery = 96;
    else if (batteryMah >= 5000) battery = 92;
    else if (batteryMah >= 4500) battery = 86;
    else if (batteryMah >= 4000) battery = 80;
    else if (batteryMah >= 3000) battery = 70;
    else battery = 60;
  }

  const batteryHours = extractNumber(text, [
    /(\d+)\s*(?:hours|hrs)\s*(?:battery|battery life)?/,
    /battery[^0-9]*(\d+)\s*(?:hours|hrs)/,
  ]);

  if (batteryHours !== null) {
    known.battery = true;

    if (batteryHours >= 18) battery = Math.max(battery, 100);
    else if (batteryHours >= 15) battery = Math.max(battery, 95);
    else if (batteryHours >= 12) battery = Math.max(battery, 88);
    else if (batteryHours >= 10) battery = Math.max(battery, 82);
    else if (batteryHours >= 8) battery = Math.max(battery, 75);
  }

  // ===================================================
  // CAMERA
  // ===================================================

  const cameraMP = extractNumber(text, [
    /(\d+)\s*mp/,
    /(\d+)\s*megapixel/,
  ]);

  if (cameraMP !== null) {
    known.camera = true;

    if (cameraMP >= 200) camera = 100;
    else if (cameraMP >= 108) camera = 95;
    else if (cameraMP >= 50) camera = 88;
    else if (cameraMP >= 48) camera = 86;
    else if (cameraMP >= 24) camera = 82;
    else if (cameraMP >= 12) camera = 78;
    else camera = 65;
  }

  if (contains(text, ["pro camera"])) {
    camera += 8;
    known.camera = true;
  }

  if (contains(text, ["4k video"])) {
    camera += 5;
    known.camera = true;
  }

  // ===================================================
  // AUDIO
  // ===================================================

  if (contains(text, ["active noise cancellation", "anc"])) {
    audio = 95;
    known.audio = true;
  } else if (
    contains(text, [
      "noise cancelling",
      "noise cancellation",
    ])
  ) {
    audio = 92;
    known.audio = true;
  } else if (contains(text, ["hi-res audio", "hi res audio"])) {
    audio = 90;
    known.audio = true;
  } else if (contains(text, ["spatial audio"])) {
    audio = 90;
    known.audio = true;
  } else if (contains(text, ["stereo"])) {
    audio = 78;
    known.audio = true;
  }

  // ===================================================
  // CONNECTIVITY
  // ===================================================

  if (contains(text, ["wi-fi 7", "wifi 7"])) {
    connectivity = 100;
    known.connectivity = true;
  } else if (contains(text, ["wi-fi 6e", "wifi 6e"])) {
    connectivity = 95;
    known.connectivity = true;
  } else if (contains(text, ["wi-fi 6", "wifi 6"])) {
    connectivity = 90;
    known.connectivity = true;
  } else if (contains(text, ["wi-fi", "wifi"])) {
    connectivity = 75;
    known.connectivity = true;
  }

  if (contains(text, ["bluetooth 5.4"])) {
    connectivity = Math.max(connectivity, 95);
    known.connectivity = true;
  } else if (contains(text, ["bluetooth 5.3"])) {
    connectivity = Math.max(connectivity, 90);
    known.connectivity = true;
  } else if (contains(text, ["bluetooth 5.0"])) {
    connectivity = Math.max(connectivity, 82);
    known.connectivity = true;
  }

  if (contains(text, ["5g"])) {
    connectivity = Math.max(connectivity, 92);
    known.connectivity = true;
  }

  if (contains(text, ["4g", "lte"])) {
    connectivity = Math.max(connectivity, 75);
    known.connectivity = true;
  }

  // ===================================================
  // BUILD
  // ===================================================

  if (contains(text, ["titanium"])) {
    build = 100;
    known.build = true;
  } else if (contains(text, ["aluminum", "aluminium"])) {
    build = 95;
    known.build = true;
  } else if (contains(text, ["magnesium alloy"])) {
    build = 93;
    known.build = true;
  } else if (contains(text, ["metal"])) {
    build = 90;
    known.build = true;
  } else if (contains(text, ["glass"])) {
    build = 88;
    known.build = true;
  } else if (contains(text, ["plastic"])) {
    build = 70;
    known.build = true;
  }

  // ===================================================
  // OVERALL
  // ===================================================

  type ScoreItem = {
    value: number;
    weight: number;
    known: boolean;
  };

  function weightedScore(items: ScoreItem[]) {
    const available = items.filter(
      (item) => item.known
    );

    if (available.length === 0) {
      return 50;
    }

    const totalWeight = available.reduce(
      (sum, item) => sum + item.weight,
      0
    );

    const totalScore = available.reduce(
      (sum, item) =>
        sum + item.value * item.weight,
      0
    );

    return totalScore / totalWeight;
  }

  let overall = 50;

  if (category === "laptop") {
    overall = weightedScore([
      { value: processor, weight: 0.25, known: known.processor },
      { value: gpu, weight: 0.15, known: known.gpu },
      { value: display, weight: 0.10, known: known.display },
      { value: battery, weight: 0.15, known: known.battery },
      { value: storage, weight: 0.10, known: known.storage },
      { value: memory, weight: 0.15, known: known.memory },
      { value: build, weight: 0.10, known: known.build },
    ]);
  } else if (category === "phone") {
    overall = weightedScore([
      { value: processor, weight: 0.20, known: known.processor },
      { value: display, weight: 0.15, known: known.display },
      { value: battery, weight: 0.20, known: known.battery },
      { value: storage, weight: 0.10, known: known.storage },
      { value: memory, weight: 0.10, known: known.memory },
      { value: camera, weight: 0.15, known: known.camera },
      { value: build, weight: 0.05, known: known.build },
      { value: connectivity, weight: 0.05, known: known.connectivity },
    ]);
  } else if (category === "headphones") {
    overall = weightedScore([
      { value: audio, weight: 0.35, known: known.audio },
      { value: battery, weight: 0.20, known: known.battery },
      { value: connectivity, weight: 0.15, known: known.connectivity },
      { value: build, weight: 0.15, known: known.build },
      { value: processor, weight: 0.05, known: known.processor },
    ]);
  } else if (category === "watch") {
    overall = weightedScore([
      { value: battery, weight: 0.25, known: known.battery },
      { value: display, weight: 0.15, known: known.display },
      { value: connectivity, weight: 0.15, known: known.connectivity },
      { value: build, weight: 0.15, known: known.build },
      { value: processor, weight: 0.10, known: known.processor },
      { value: memory, weight: 0.10, known: known.memory },
      { value: storage, weight: 0.10, known: known.storage },
    ]);
  } else if (category === "tablet") {
    overall = weightedScore([
      { value: processor, weight: 0.20, known: known.processor },
      { value: display, weight: 0.20, known: known.display },
      { value: battery, weight: 0.15, known: known.battery },
      { value: storage, weight: 0.15, known: known.storage },
      { value: memory, weight: 0.15, known: known.memory },
      { value: build, weight: 0.10, known: known.build },
      { value: connectivity, weight: 0.05, known: known.connectivity },
    ]);
  } else {
    overall = weightedScore([
      { value: processor, weight: 0.20, known: known.processor },
      { value: gpu, weight: 0.10, known: known.gpu },
      { value: display, weight: 0.15, known: known.display },
      { value: battery, weight: 0.15, known: known.battery },
      { value: storage, weight: 0.10, known: known.storage },
      { value: memory, weight: 0.10, known: known.memory },
      { value: build, weight: 0.10, known: known.build },
      { value: camera, weight: 0.05, known: known.camera },
      { value: audio, weight: 0.05, known: known.audio },
    ]);
  }

  const result = {
    processor: clamp(Math.round(processor)),
    gpu: clamp(Math.round(gpu)),
    display: clamp(Math.round(display)),
    battery: clamp(Math.round(battery)),
    storage: clamp(Math.round(storage)),
    memory: clamp(Math.round(memory)),
    build: clamp(Math.round(build)),
    camera: clamp(Math.round(camera)),
    audio: clamp(Math.round(audio)),
    connectivity: clamp(Math.round(connectivity)),
    overall: clamp(Math.round(overall)),
  };

  console.log(
    "🧠 RIVO ANALYSIS RESULT:",
    product.name,
    result
  );

  return result;
}