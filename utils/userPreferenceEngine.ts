export type UserGoal =
  | "student"
  | "gaming"
  | "coding"
  | "business"
  | "creator"
  | "budget"
  | "professional"
  | "daily";

export type ProductCategory =
  | "laptop"
  | "phone"
  | "headphones"
  | "watch"
  | "smartwatch"
  | "tablet"
  | "other";

export type PreferencePriority =
  | "performance"
  | "gpu"
  | "memory"
  | "storage"
  | "display"
  | "battery"
  | "camera"
  | "audio"
  | "connectivity"
  | "price"
  | "rating";

export interface UserPreference {
  goal: UserGoal;

  category?: ProductCategory;

  budget?: number;

  priorities?: PreferencePriority[];

  avoid?: string[];

  keywords?: string[];

  description?: string;
}

/* =====================================================
   DEFAULT PREFERENCES
===================================================== */

export const defaultPreference: UserPreference = {
  goal: "student",
  priorities: [
    "performance",
    "battery",
    "memory",
    "storage",
    "price",
  ],
  avoid: [],
  keywords: [],
};

/* =====================================================
   GOAL WEIGHTS
===================================================== */

export function getPreferenceWeights(goal: UserGoal) {
  switch (goal) {
    case "gaming":
      return {
        processor: 0.30,
        gpu: 0.35,
        display: 0.15,
        battery: 0.05,
        memory: 0.10,
        storage: 0.05,
        price: 0,
      };

    case "coding":
      return {
        processor: 0.35,
        gpu: 0.10,
        display: 0.15,
        battery: 0.15,
        memory: 0.20,
        storage: 0.05,
        price: 0,
      };

    case "creator":
      return {
        processor: 0.25,
        gpu: 0.20,
        display: 0.30,
        battery: 0.10,
        memory: 0.10,
        storage: 0.05,
        price: 0,
      };

    case "business":
    case "professional":
      return {
        processor: 0.25,
        gpu: 0.05,
        display: 0.20,
        battery: 0.25,
        memory: 0.15,
        storage: 0.10,
        price: 0,
      };

    case "daily":
      return {
        processor: 0.20,
        gpu: 0.05,
        display: 0.15,
        battery: 0.25,
        memory: 0.15,
        storage: 0.10,
        price: 0.10,
      };

    case "budget":
      return {
        processor: 0.20,
        gpu: 0.05,
        display: 0.10,
        battery: 0.15,
        memory: 0.15,
        storage: 0.10,
        price: 0.25,
      };

    case "student":
    default:
      return {
        processor: 0.25,
        gpu: 0.05,
        display: 0.15,
        battery: 0.25,
        memory: 0.15,
        storage: 0.15,
        price: 0,
      };
  }
}

/* =====================================================
   CATEGORY DETECTION
===================================================== */

export function detectCategory(
  text: string
): ProductCategory {
  const value = text.toLowerCase();

  // =====================================================
  // HEADPHONES
  // Check this BEFORE phone
  // =====================================================

  if (
    value.includes("headphones") ||
    value.includes("headphone") ||
    value.includes("earbuds") ||
    value.includes("earbud") ||
    value.includes("earphones") ||
    value.includes("earphone") ||
    value.includes("noise cancelling") ||
    value.includes("noise-cancelling")
  ) {
    return "headphones";
  }

  // =====================================================
  // LAPTOP
  // =====================================================

  if (
    value.includes("laptop") ||
    value.includes("notebook") ||
    value.includes("macbook")
  ) {
    return "laptop";
  }

  // =====================================================
  // PHONE
  // =====================================================

  if (
    value.includes("smartphone") ||
    value.includes("iphone") ||
    value.includes("galaxy") ||
    value.includes("phone")
  ) {
    return "phone";
  }

  // =====================================================
  // SMARTWATCH
  // =====================================================

  if (
    value.includes("smartwatch") ||
    value.includes("smart watch") ||
    value.includes("watch")
  ) {
    return "smartwatch";
  }

  // =====================================================
  // TABLET
  // =====================================================

  if (
    value.includes("tablet") ||
    value.includes("ipad")
  ) {
    return "tablet";
  }

  return "other";
}
/* =====================================================
   GOAL DETECTION
===================================================== */

export function detectGoal(text: string): UserGoal {
  const value = text.toLowerCase();

  if (
    value.includes("gaming") ||
    value.includes("gamer") ||
    value.includes("games")
  ) {
    return "gaming";
  }

  if (
    value.includes("coding") ||
    value.includes("programming") ||
    value.includes("developer") ||
    value.includes("software development")
  ) {
    return "coding";
  }

  if (
    value.includes("creator") ||
    value.includes("content") ||
    value.includes("video editing") ||
    value.includes("photo editing") ||
    value.includes("editing")
  ) {
    return "creator";
  }

  if (
    value.includes("business") ||
    value.includes("office") ||
    value.includes("work") ||
    value.includes("professional")
  ) {
    return "professional";
  }

  if (
    value.includes("budget") ||
    value.includes("cheap") ||
    value.includes("affordable") ||
    value.includes("low price")
  ) {
    return "budget";
  }

  if (
    value.includes("student") ||
    value.includes("university") ||
    value.includes("college") ||
    value.includes("study")
  ) {
    return "student";
  }

  return "daily";
}

/* =====================================================
   BUDGET EXTRACTION
===================================================== */

export function extractBudget(
  text: string
): number | undefined {
  const value = text
    .toLowerCase()
    .replace(/,/g, "");

  const patterns = [
    /under\s*\$?\s*(\d+)/,
    /below\s*\$?\s*(\d+)/,
    /less\s+than\s*\$?\s*(\d+)/,
    /up\s+to\s*\$?\s*(\d+)/,
    /budget\s*(?:of)?\s*\$?\s*(\d+)/,
    /\$\s*(\d+)/,
  ];

  for (const pattern of patterns) {
    const match = value.match(pattern);

    if (match) {
      const budget = Number(match[1]);

      if (Number.isFinite(budget)) {
        return budget;
      }
    }
  }

  return undefined;
}

/* =====================================================
   PRIORITY DETECTION
===================================================== */

export function detectPriorities(
  text: string
): PreferencePriority[] {
  const value = text.toLowerCase();

  const priorities: PreferencePriority[] = [];

  const add = (priority: PreferencePriority) => {
    if (!priorities.includes(priority)) {
      priorities.push(priority);
    }
  };

  if (
    value.includes("performance") ||
    value.includes("fast") ||
    value.includes("powerful")
  ) {
    add("performance");
  }

  if (
    value.includes("gaming") ||
    value.includes("graphics") ||
    value.includes("gpu")
  ) {
    add("gpu");
  }

  if (
    value.includes("ram") ||
    value.includes("multitasking") ||
    value.includes("memory")
  ) {
    add("memory");
  }

  if (
    value.includes("storage") ||
    value.includes("ssd") ||
    value.includes("space")
  ) {
    add("storage");
  }

  if (
    value.includes("display") ||
    value.includes("screen") ||
    value.includes("oled")
  ) {
    add("display");
  }

  if (
    value.includes("battery") ||
    value.includes("battery life")
  ) {
    add("battery");
  }

  if (
    value.includes("camera") ||
    value.includes("photography")
  ) {
    add("camera");
  }

  if (
    value.includes("audio") ||
    value.includes("sound") ||
    value.includes("music")
  ) {
    add("audio");
  }

  if (
    value.includes("connectivity") ||
    value.includes("wifi") ||
    value.includes("5g")
  ) {
    add("connectivity");
  }

  if (
    value.includes("price") ||
    value.includes("value") ||
    value.includes("cheap") ||
    value.includes("affordable")
  ) {
    add("price");
  }

  if (
    value.includes("rating") ||
    value.includes("reviews")
  ) {
    add("rating");
  }

  return priorities;
}

/* =====================================================
   AVOID DETECTION
===================================================== */

export function detectAvoid(
  text: string
): string[] {
  const value = text.toLowerCase();

  const avoid: string[] = [];

  if (
    value.includes("don't want gaming") ||
    value.includes("not for gaming")
  ) {
    avoid.push("Gaming performance");
  }

  if (
    value.includes("don't want expensive") ||
    value.includes("not expensive")
  ) {
    avoid.push("High price");
  }

  if (
    value.includes("don't want heavy") ||
    value.includes("not heavy")
  ) {
    avoid.push("Heavy devices");
  }

  if (
    value.includes("don't want big") ||
    value.includes("not too big")
  ) {
    avoid.push("Large devices");
  }

  return avoid;
}

/* =====================================================
   KEYWORD EXTRACTION
===================================================== */

export function extractKeywords(
  text: string
): string[] {
  const value = text.toLowerCase();

  const knownKeywords = [
    "oled",
    "amoled",
    "5g",
    "wifi",
    "rtx",
    "nvidia",
    "amd",
    "intel",
    "snapdragon",
    "apple",
    "android",
    "windows",
    "macos",
    "touchscreen",
    "portable",
    "lightweight",
  ];

  return knownKeywords.filter(
    (keyword) => value.includes(keyword)
  );
}

/* =====================================================
   CREATE PREFERENCES FROM USER REQUEST
===================================================== */

export function analyzeUserRequest(
  text: string
): UserPreference {
  const category = detectCategory(text);

  const goal = detectGoal(text);

  const budget = extractBudget(text);

  const detectedPriorities =
    detectPriorities(text);

  const avoid = detectAvoid(text);

  const keywords = extractKeywords(text);

  return {
    goal,

    category,

    budget,

    priorities:
      detectedPriorities.length > 0
        ? detectedPriorities
        : getDefaultPriorities(goal),

    avoid,

    keywords,

    description: text,
  };
}

/* =====================================================
   DEFAULT PRIORITIES BY GOAL
===================================================== */

export function getDefaultPriorities(
  goal: UserGoal
): PreferencePriority[] {
  switch (goal) {
    case "gaming":
      return [
        "gpu",
        "performance",
        "display",
        "memory",
        "battery",
      ];

    case "coding":
      return [
        "performance",
        "memory",
        "battery",
        "storage",
        "display",
      ];

    case "creator":
      return [
        "display",
        "performance",
        "gpu",
        "memory",
        "storage",
      ];

    case "professional":
    case "business":
      return [
        "performance",
        "battery",
        "memory",
        "display",
        "storage",
      ];

    case "budget":
      return [
        "price",
        "performance",
        "battery",
        "memory",
        "storage",
      ];

    case "student":
      return [
        "battery",
        "performance",
        "memory",
        "storage",
        "price",
      ];

    case "daily":
    default:
      return [
        "battery",
        "performance",
        "display",
        "price",
        "rating",
      ];
  }
}

/* =====================================================
   PRIORITY BOOST
===================================================== */

export function getPriorityBoost(
  priority: PreferencePriority
): number {
  switch (priority) {
    case "performance":
      return 1.25;

    case "gpu":
      return 1.25;

    case "memory":
      return 1.20;

    case "storage":
      return 1.10;

    case "display":
      return 1.15;

    case "battery":
      return 1.20;

    case "camera":
      return 1.20;

    case "audio":
      return 1.15;

    case "connectivity":
      return 1.10;

    case "price":
      return 1.25;

    case "rating":
      return 1.10;

    default:
      return 1;
  }
}