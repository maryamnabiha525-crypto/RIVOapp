import { products } from "../data/products";
import { getProductMatchScore } from "./rivoAI";
import {
  analyzeSpecs,
  type SpecAnalysis,
} from "./specAnalyzer";
import {
  getPreferenceWeights,
  ProductCategory,
  UserGoal,
} from "./userPreferenceEngine";

export type Product = (typeof products)[number];

/* =====================================================
   TYPES
===================================================== */

export interface ParsedRequirements {
  category?: ProductCategory;
  budget?: number;
  goal: UserGoal;
  preferredBrand?: string;

  cheaper?: boolean;
  moreExpensive?: boolean;

  preferredPriorities?: string[];

  /* New refinement direction */
  refinement?: "more" | "better" | "less" | "cheaper" | "premium";

  originalRequest?: string;
}

export interface Recommendation {
  product: Product;
  matchScore: number;
  reasons: string[];
}

export interface RecommendationResult {
  requirements: ParsedRequirements;
  recommendation?: Recommendation;
  alternatives: Recommendation[];
  message: string;
}

/* =====================================================
   CATEGORY ALIASES
===================================================== */

const categoryAliases: Record<
  string,
  ProductCategory
> = {
  laptop: "laptop",
  laptops: "laptop",
  notebook: "laptop",
  notebooks: "laptop",
  macbook: "laptop",

  phone: "phone",
  phones: "phone",
  smartphone: "phone",
  smartphones: "phone",
  iphone: "phone",
  iphones: "phone",
  galaxy: "phone",

  headphone: "headphones",
  headphones: "headphones",
  earbuds: "headphones",
  earbud: "headphones",
  earphones: "headphones",
  earphone: "headphones",

  watch: "smartwatch",
  watches: "smartwatch",
  smartwatch: "smartwatch",
  smartwatches: "smartwatch",

  tablet: "tablet",
  tablets: "tablet",
  ipad: "tablet",
  ipads: "tablet",
};

/* =====================================================
   BRANDS
===================================================== */

const brands = Array.from(
  new Set(
    products
      .map((product) => product.brand)
      .filter(Boolean)
  )
);

/* =====================================================
   CATEGORY NORMALIZATION
===================================================== */

function normalizeProductCategory(
  category: unknown
): ProductCategory {
  const value = String(category || "")
    .toLowerCase()
    .trim();

  if (
    [
      "laptop",
      "laptops",
      "notebook",
      "notebooks",
    ].includes(value)
  ) {
    return "laptop";
  }

  if (
    [
      "phone",
      "phones",
      "smartphone",
      "smartphones",
      "iphone",
      "galaxy",
    ].includes(value)
  ) {
    return "phone";
  }

  if (
    [
      "headphones",
      "headphone",
      "earbuds",
      "earbud",
      "earphones",
      "earphone",
    ].includes(value)
  ) {
    return "headphones";
  }

  if (
    [
      "watch",
      "watches",
      "smartwatch",
      "smartwatches",
      "smart watch",
    ].includes(value)
  ) {
    return "smartwatch";
  }

  if (
    ["tablet", "tablets", "ipad", "ipads"].includes(
      value
    )
  ) {
    return "tablet";
  }

  return "other";
}

/* =====================================================
   CATEGORY DETECTION
===================================================== */

function detectCategory(
  text: string
): ProductCategory | undefined {
  const value = text.toLowerCase();

  const orderedCategories = Object.keys(
    categoryAliases
  ).sort(
    (a, b) => b.length - a.length
  );

  for (const key of orderedCategories) {
    const pattern = new RegExp(
      `\\b${key}\\b`,
      "i"
    );

    if (pattern.test(value)) {
      return categoryAliases[key];
    }
  }

  return undefined;
}

/* =====================================================
   BUDGET EXTRACTION
===================================================== */

function extractBudget(
  text: string
): number | undefined {
  const value = text
    .toLowerCase()
    .replace(/,/g, "");

  const budgetPatterns = [
    /under\s*\$?\s*(\d{2,6})/,
    /below\s*\$?\s*(\d{2,6})/,
    /less\s+than\s*\$?\s*(\d{2,6})/,
    /up\s+to\s*\$?\s*(\d{2,6})/,
    /budget\s*(?:of)?\s*\$?\s*(\d{2,6})/,
    /\$\s*(\d{2,6})/,
  ];

  for (const pattern of budgetPatterns) {
    const match = value.match(pattern);

    if (!match) continue;

    const budget = Number(match[1]);

    if (
      Number.isFinite(budget) &&
      budget > 0
    ) {
      return budget;
    }
  }

  return undefined;
}

/* =====================================================
   BRAND DETECTION
===================================================== */

function detectBrand(
  text: string
): string | undefined {
  const value = text.toLowerCase();

  return brands.find((brand) =>
    value.includes(
      String(brand).toLowerCase()
    )
  );
}

/* =====================================================
   GOAL DETECTION
===================================================== */

function detectGoal(
  text: string
): UserGoal | undefined {
  const value = text.toLowerCase();

  if (
    /gaming|gamer|games/.test(value)
  ) {
    return "gaming";
  }

  if (
    /coding|programming|developer|software development/.test(
      value
    )
  ) {
    return "coding";
  }

  if (
    /student|university|college|school|study/.test(
      value
    )
  ) {
    return "student";
  }

  if (
    /camera|photo|photography|video|video editing|photo editing|design|creative|creator|content/.test(
      value
    )
  ) {
    return "creator";
  }

  if (
    /office|business|work|professional|productivity/.test(
      value
    )
  ) {
    return "professional";
  }

  if (
    /cheap|affordable|value|budget|low price/.test(
      value
    )
  ) {
    return "budget";
  }

  if (
    /daily|everyday|normal use|general use/.test(
      value
    )
  ) {
    return "daily";
  }

  return undefined;
}

/* =====================================================
   PRICE DIRECTION
===================================================== */

function detectPriceDirection(
  text: string
): {
  cheaper: boolean;
  moreExpensive: boolean;
} {
  const value = text.toLowerCase();

  return {
    cheaper:
      /cheaper|less expensive|more affordable|lower price|lower priced|save money|inexpensive/.test(
        value
      ),

    moreExpensive:
      /more expensive|higher price|higher priced|premium|costlier|more premium/.test(
        value
      ),
  };
}

/* =====================================================
   PRIORITY DETECTION
===================================================== */

function detectPriorities(
  text: string
): string[] {
  const value = text.toLowerCase();

  const priorities: string[] = [];

  const add = (priority: string) => {
    if (!priorities.includes(priority)) {
      priorities.push(priority);
    }
  };

  if (
    /performance|fast|faster|powerful|power|speed|processor|cpu|quick/.test(
      value
    )
  ) {
    add("processor");
  }

  if (
    /gaming|graphics|gpu|fps|graphical/.test(
      value
    )
  ) {
    add("gpu");
  }

  if (
    /ram|memory|multitasking|more memory/.test(
      value
    )
  ) {
    add("memory");
  }

  if (
    /storage|ssd|space|capacity/.test(
      value
    )
  ) {
    add("storage");
  }

  if (
    /display|screen|oled|amoled|refresh rate|resolution/.test(
      value
    )
  ) {
    add("display");
  }

  if (
    /battery|battery life|long lasting|last longer|longer battery/.test(
      value
    )
  ) {
    add("battery");
  }

  if (
    /camera|photography|photos|photo quality/.test(
      value
    )
  ) {
    add("camera");
  }

  if (
    /audio|sound|music|speaker|speakers|noise cancelling|noise cancellation/.test(
      value
    )
  ) {
    add("audio");
  }

  if (
    /connectivity|wifi|5g|bluetooth/.test(
      value
    )
  ) {
    add("connectivity");
  }

  if (
    /price|value|cheap|affordable|budget/.test(
      value
    )
  ) {
    add("price");
  }

  if (
    /rating|ratings|reviews|review/.test(
      value
    )
  ) {
    add("rating");
  }

  return priorities;
}
function inferGoalPriorities(goal: UserGoal): string[] {
  switch (goal) {
    case "gaming":
      return ["gpu", "processor", "memory", "display"];

    case "coding":
      return ["processor", "memory", "storage", "display"];

    case "student":
      return ["battery", "memory", "storage", "price"];

    case "creator":
      return ["display", "processor", "memory", "camera"];

    case "professional":
    case "business":
      return ["processor", "memory", "battery", "storage"];

    case "budget":
      return ["price", "processor", "battery", "memory"];

    case "daily":
    default:
      return ["battery", "processor", "memory", "price"];
  }
}

/* =====================================================
   REFINEMENT DETECTION
===================================================== */

function detectRefinement(
  text: string
): ParsedRequirements["refinement"] {
  const value = text.toLowerCase();

  if (
    /cheaper|less expensive|more affordable|lower price|save money/.test(
      value
    )
  ) {
    return "cheaper";
  }

  if (
    /more expensive|premium|more premium|higher end|higher-end|costlier/.test(
      value
    )
  ) {
    return "premium";
  }

  if (
    /more|better|improved|stronger|higher|greater|faster|longer/.test(
      value
    )
  ) {
    return "more";
  }

  if (
    /less|lower|reduced|smaller/.test(
      value
    )
  ) {
    return "less";
  }

  return undefined;
}

/* =====================================================
   PARSE REQUIREMENTS
===================================================== */

export function parseRequirements(
  request: string,
  previousRequirements?: ParsedRequirements
): ParsedRequirements {
  const text =
    request.toLowerCase().trim();

  const detectedCategory =
    detectCategory(text);

  const detectedBudget =
    extractBudget(text);

  const detectedBrand =
    detectBrand(text);

  const detectedGoal =
    detectGoal(text);

  const priceDirection =
    detectPriceDirection(text);

  const detectedPriorities =
    detectPriorities(text);

  const detectedRefinement =
    detectRefinement(text);

  /*
   * Preserve existing shopping context.
   */

  const category =
    detectedCategory ??
    previousRequirements?.category;

  const budget =
    detectedBudget ??
    previousRequirements?.budget;

  const goal =
    detectedGoal ??
    previousRequirements?.goal ??
    "daily";

  const preferredBrand =
    detectedBrand ??
    previousRequirements?.preferredBrand;

  /*
   * New priorities replace the old refinement
   * priority when the user explicitly asks for
   * another specification.
   */

 const preferredPriorities =
  detectedPriorities.length > 0
    ? detectedPriorities
    : previousRequirements?.preferredPriorities?.length
      ? previousRequirements.preferredPriorities
      : inferGoalPriorities(goal);

  const refinement =
    detectedRefinement ??
    previousRequirements?.refinement;

  return {
    category,
    budget,
    goal,
    preferredBrand,

    cheaper:
      priceDirection.cheaper,

    moreExpensive:
      priceDirection.moreExpensive,

    preferredPriorities,

    refinement,

    originalRequest: request,
  };
}

/* =====================================================
   RIVO GOAL
===================================================== */

function toRivoGoal(
  goal: UserGoal
):
  | "student"
  | "gaming"
  | "professional"
  | "daily" {
  if (goal === "gaming") {
    return "gaming";
  }

  if (
    [
      "coding",
      "business",
      "creator",
      "professional",
    ].includes(goal)
  ) {
    return "professional";
  }

  if (
    ["student", "budget"].includes(goal)
  ) {
    return "student";
  }

  return "daily";
}

/* =====================================================
   SPEC LABELS
===================================================== */

const labels: Partial<
  Record<keyof SpecAnalysis, string>
> = {
  processor:
    "processor performance",

  gpu:
    "graphics capability",

  display:
    "display quality",

  battery:
    "battery life",

  memory:
    "multitasking memory",

  storage:
    "storage capacity",

  camera:
    "camera quality",

  audio:
    "audio quality",

  connectivity:
    "connectivity",
};

/* =====================================================
   BUILD REASONS
===================================================== */

function buildReasons(
  product: Product,
  requirements: ParsedRequirements
): string[] {
  const specs =
    analyzeSpecs(product);

  const reasons: string[] = [];

  const priorities =
    requirements.preferredPriorities ?? [];

  /*
   * Explicit refinement comes first.
   */

  if (priorities.length > 0) {
    const primary =
      priorities[0] as keyof SpecAnalysis;

    const label =
      labels[primary] ?? primary;

    reasons.push(
      `Strong ${label} for your latest request.`
    );
  }

  if (
    requirements.budget &&
    Number(product.price) <=
      requirements.budget
  ) {
    reasons.push(
      `Fits your $${requirements.budget} budget.`
    );
  }

  if (
    requirements.preferredBrand ===
    product.brand
  ) {
    reasons.push(
      `Matches your ${product.brand} preference.`
    );
  }

  if (requirements.cheaper) {
    reasons.push(
      "Selected as a more affordable option."
    );
  }

  if (
    requirements.moreExpensive
  ) {
    reasons.push(
      "Selected as a more premium option."
    );
  }

  if (product.rating >= 4.8) {
    reasons.push(
      `Highly rated at ${product.rating}/5.`
    );
  }

  /*
   * Fallback reasons based on goal.
   */

  if (!reasons.length) {
    const weights =
      getPreferenceWeights(
        requirements.goal
      );

    const rankedSignals = (
      Object.entries(weights) as [
        keyof typeof weights,
        number
      ][]
    )
      .filter(
        ([key, weight]) =>
          weight > 0 &&
          key in specs
      )
      .sort(
        ([, left], [, right]) =>
          right - left
      )
      .slice(0, 2)
      .map(([key]) => key);

    rankedSignals.forEach(
      (key) => {
        reasons.push(
          `Good ${
            labels[
              key as keyof SpecAnalysis
            ] ?? key
          } for ${
            requirements.goal
          } use.`
        );
      }
    );
  }

  return reasons.slice(0, 3);
}

/* =====================================================
   RELATIVE PRICE SCORE
===================================================== */

function getRelativePriceScore(
  product: Product,
  candidates: Product[],
  requirements: ParsedRequirements
): number {
  const price =
    Number(product.price);

  if (!Number.isFinite(price)) {
    return 50;
  }

  const prices = candidates
    .map((item) =>
      Number(item.price)
    )
    .filter(Number.isFinite);

  if (!prices.length) {
    return 50;
  }

  const minPrice =
    Math.min(...prices);

  const maxPrice =
    Math.max(...prices);

  if (maxPrice === minPrice) {
    return 75;
  }

  let score =
    100 -
    ((price - minPrice) /
      (maxPrice - minPrice)) *
      100;

  if (requirements.cheaper) {
    score *= 1.25;
  }

  if (
    requirements.moreExpensive
  ) {
    score = 100 - score;
  }

  return Math.max(
    0,
    Math.min(100, score)
  );
}

/* =====================================================
   REFINEMENT SCORE
===================================================== */

function getRefinementScore(
  product: Product,
  candidates: Product[],
  requirements: ParsedRequirements
): number {
  const priorities =
    requirements.preferredPriorities ??
    [];

  if (!priorities.length) {
    return 0;
  }

  const specs =
    analyzeSpecs(product);

  let score = 0;

  /*
   * The first detected priority is the user's
   * strongest new request.
   */

  priorities
    .slice(0, 3)
    .forEach(
      (priority, index) => {
        const value =
          specs[
            priority as keyof SpecAnalysis
          ];

        if (
          typeof value !== "number"
        ) {
          return;
        }

        /*
         * First priority gets the strongest
         * influence.
         */

        const weight =
          index === 0
            ? 1
            : index === 1
            ? 0.65
            : 0.4;

        score +=
          value * weight;
      }
    );

  /*
   * Normalize against the strongest candidate.
   */

  const maximumPossible =
    priorities
      .slice(0, 3)
      .reduce(
        (total, priority, index) => {
          const maxValue =
            Math.max(
              ...candidates
                .map((item) => {
                  const value =
                    analyzeSpecs(item)[
                      priority as keyof SpecAnalysis
                    ];

                  return typeof value ===
                    "number"
                    ? value
                    : 0;
                })
            );

          const weight =
            index === 0
              ? 1
              : index === 1
              ? 0.65
              : 0.4;

          return (
            total +
            maxValue * weight
          );
        },
        0
      );

  if (
    maximumPossible <= 0
  ) {
    return 0;
  }

  return Math.min(
    100,
    (score / maximumPossible) *
      100
  );
}

/* =====================================================
   RECOMMEND PRODUCTS
===================================================== */

export function recommendForRequirements(
  request: string,
  previousRequirements?: ParsedRequirements
): RecommendationResult {
  const requirements =
    parseRequirements(
      request,
      previousRequirements
    );

  console.log(
    "🧠 PARSED REQUIREMENTS:",
    requirements
  );

  console.log(
    "🧠 PREVIOUS REQUIREMENTS:",
    previousRequirements
  );

  /* =================================================
     CATEGORY FILTER
  ================================================= */

  const categoryProducts =
    requirements.category
      ? products.filter(
          (product) =>
            normalizeProductCategory(
              product.category
            ) ===
            requirements.category
        )
      : products;

  console.log(
    "📦 DETECTED CATEGORY:",
    requirements.category
  );

  console.log(
    "📦 CATEGORY PRODUCT COUNT:",
    categoryProducts.length
  );

  /* =================================================
     BUDGET FILTER
  ================================================= */

  const withinBudget =
    requirements.budget
      ? categoryProducts.filter(
          (product) =>
            Number(product.price) <=
            requirements.budget!
        )
      : categoryProducts;

  console.log(
    "💰 PRODUCTS WITHIN BUDGET:",
    withinBudget.length
  );

  /*
   * NEVER cross categories.
   */

  let candidates =
    withinBudget.length > 0
      ? withinBudget
      : categoryProducts;

  /* =================================================
     CHEAPER
  ================================================= */

  if (
    requirements.cheaper &&
    previousRequirements?.category
  ) {
    candidates =
      candidates.filter(
        (product) =>
          normalizeProductCategory(
            product.category
          ) ===
          previousRequirements.category
      );

    if (
      previousRequirements.budget
    ) {
      const cheaperCandidates =
        candidates.filter(
          (product) =>
            Number(product.price) <
            previousRequirements.budget!
        );

      if (
        cheaperCandidates.length
      ) {
        candidates =
          cheaperCandidates;
      }
    }
  }

  /* =================================================
     MORE EXPENSIVE
  ================================================= */

  if (
    requirements.moreExpensive &&
    previousRequirements?.category
  ) {
    candidates =
      candidates.filter(
        (product) =>
          normalizeProductCategory(
            product.category
          ) ===
          previousRequirements.category
      );

    if (
      previousRequirements.budget
    ) {
      const premiumCandidates =
        candidates.filter(
          (product) =>
            Number(product.price) >
            previousRequirements.budget!
        );

      if (
        premiumCandidates.length
      ) {
        candidates =
          premiumCandidates;
      }
    }
  }

  /* =================================================
     NO MATCH
  ================================================= */

  if (!candidates.length) {
    const categoryLabel =
      requirements.category ??
      "product";

    return {
      requirements,

      alternatives: [],

      message:
        requirements.cheaper
          ? `I couldn't find a cheaper ${categoryLabel} in the available products.`
          : requirements.moreExpensive
          ? `I couldn't find a more expensive ${categoryLabel} matching your request.`
          : `I couldn't find any ${categoryLabel} products matching your request.`,
    };
  }

  /* =================================================
     RANK PRODUCTS
  ================================================= */

  /* =================================================
   RANK PRODUCTS
================================================= */

const ranked =
  candidates
    .map((product) => {
      const baseScore =
        getProductMatchScore(
          product,
          toRivoGoal(requirements.goal)
        );

      const specs = analyzeSpecs(product);

      const weights =
        getPreferenceWeights(
          requirements.goal
        );

      /* ---------------------------------------------
         NORMAL PREFERENCE SCORE
      --------------------------------------------- */

      const preferenceScore =
        Object.entries(weights).reduce(
          (total, [key, weight]) => {
            if (key === "price") {
              const priceScore =
                getRelativePriceScore(
                  product,
                  candidates,
                  requirements
                );

              return (
                total +
                priceScore * weight
              );
            }

            const specValue =
              specs[
                key as keyof SpecAnalysis
              ] ?? 0;

            return (
              total +
              Number(specValue) * weight
            );
          },
          0
        );

      /* ---------------------------------------------
         REFINEMENT SCORE
      --------------------------------------------- */

      const refinementScore =
        getRefinementScore(
          product,
          candidates,
          requirements
        );

      /* ---------------------------------------------
         EXPLICIT PRIORITY
      --------------------------------------------- */

      let priorityScore = 0;

      const priorities =
        requirements.preferredPriorities ?? [];

      priorities
        .slice(0, 3)
        .forEach((priority, index) => {
          const value =
            specs[
              priority as keyof SpecAnalysis
            ];

          if (typeof value !== "number") {
            return;
          }

          const weight =
            index === 0
              ? 1
              : index === 1
              ? 0.55
              : 0.30;

          priorityScore +=
            value * weight;
        });

      /* ---------------------------------------------
         FIND MAX VALUE FOR PRIMARY REQUEST
      --------------------------------------------- */

      let primaryPriorityScore = 0;

      if (priorities.length > 0) {
        const primary =
          priorities[0] as keyof SpecAnalysis;

        const values = candidates
          .map((item) => {
            const itemSpecs =
              analyzeSpecs(item);

            const value =
              itemSpecs[primary];

            return typeof value === "number"
              ? value
              : 0;
          });

        const maxValue =
          Math.max(...values);

        const currentValue =
          specs[primary];

        if (
          typeof currentValue === "number" &&
          maxValue > 0
        ) {
          primaryPriorityScore =
            (currentValue / maxValue) * 100;
        }
      }

      /* ---------------------------------------------
         BRAND BONUS
      --------------------------------------------- */

      const brandBonus =
        requirements.preferredBrand ===
        product.brand
          ? 8
          : 0;

      /* ---------------------------------------------
         CATEGORY BONUS
      --------------------------------------------- */

      const categoryBonus =
        requirements.category &&
        normalizeProductCategory(
          product.category
        ) === requirements.category
          ? 10
          : 0;

      /* ---------------------------------------------
         BUDGET PENALTY
      --------------------------------------------- */

      const budgetPenalty =
        requirements.budget &&
        Number(product.price) >
          requirements.budget
          ? 15
          : 0;

      /* ---------------------------------------------
         CHEAPER BONUS
      --------------------------------------------- */

      let cheaperBonus = 0;

      if (requirements.cheaper) {
        const price =
          Number(product.price);

        if (
          previousRequirements?.budget &&
          price <
            previousRequirements.budget
        ) {
          const savingsPercent =
            ((previousRequirements.budget -
              price) /
              previousRequirements.budget) *
            100;

          cheaperBonus =
            Math.min(
              15,
              savingsPercent * 0.5
            );
        }
      }

      /* ---------------------------------------------
         PREMIUM BONUS
      --------------------------------------------- */

      let expensiveBonus = 0;

      if (requirements.moreExpensive) {
        const price =
          Number(product.price);

        if (
          previousRequirements?.budget &&
          price >
            previousRequirements.budget
        ) {
          const increasePercent =
            ((price -
              previousRequirements.budget) /
              previousRequirements.budget) *
            100;

          expensiveBonus =
            Math.min(
              12,
              increasePercent * 0.4
            );
        }
      }

      /* ---------------------------------------------
         FINAL SCORE
      --------------------------------------------- */

      let matchScore: number;

      /*
       * IMPORTANT:
       *
       * If the user explicitly asks for a refinement
       * such as:
       *
       * "more RAM"
       * "something faster"
       * "better battery"
       *
       * the requested specification becomes the
       * PRIMARY ranking signal.
       */

     if (priorities.length > 0) {
  const rawScore =
    primaryPriorityScore * 0.45 +
    refinementScore * 0.20 +
    preferenceScore * 0.15 +
    baseScore * 0.15 +
    priorityScore * 0.05;

  const bonusScore =
    brandBonus +
    cheaperBonus +
    expensiveBonus -
    budgetPenalty;

  matchScore = rawScore + bonusScore;
} else {
        /*
         * Normal shopping request.
         */

        matchScore =
          baseScore * 0.40 +
          preferenceScore * 0.40 +
          categoryBonus +
          brandBonus +
          cheaperBonus +
          expensiveBonus -
          budgetPenalty;
      }

      const finalScore =
        Math.max(
          1,
          Math.min(
            99,
            Math.round(matchScore)
          )
        );

      /* ---------------------------------------------
         DEBUG
      --------------------------------------------- */

      console.log(
        "🔎 RIVO PRODUCT SCORE:",
        product.name,
        {
          priority:
            priorities[0],
          priorityValue:
            priorities.length > 0
              ? specs[
                  priorities[0] as keyof SpecAnalysis
                ]
              : undefined,
          primaryPriorityScore,
          refinementScore,
          preferenceScore,
          baseScore,
          finalScore,
        }
      );

      return {
        product,
        matchScore: finalScore,
        reasons:
          buildReasons(
            product,
            requirements
          ),
      };
    })
    .sort((left, right) => {
      /*
       * First sort by match score.
       *
       * If scores are extremely close,
       * prefer the product with the stronger
       * requested specification.
       */

      if (
        right.matchScore !==
        left.matchScore
      ) {
        return (
          right.matchScore -
          left.matchScore
        );
      }

      return (
        Number(right.product.rating) -
          Number(left.product.rating) ||
        Number(left.product.price) -
          Number(right.product.price)
      );
    });
  /* =================================================
     BEST PRODUCT
  ================================================= */

  const recommendation =
    ranked[0];

  const categoryLabel =
    requirements.category
      ? `${requirements.category} `
      : "";

  /* =================================================
     MESSAGES
  ================================================= */

  const budgetNote =
    requirements.budget &&
    withinBudget.length === 0
      ? ` Nothing is currently within $${requirements.budget}, so I selected the closest ${categoryLabel}match.`
      : "";

  const refinementLabel =
    requirements.preferredPriorities?.[0];

  const refinementNote =
    previousRequirements &&
    refinementLabel &&
    !detectCategory(request)
      ? ` I kept your previous ${categoryLabel}shopping context and prioritized ${labels[
          refinementLabel as keyof SpecAnalysis
        ] ?? refinementLabel}.`
      : "";

  const cheaperNote =
    requirements.cheaper
      ? ` I kept your previous ${categoryLabel}shopping context and looked for a cheaper option.`
      : "";

  const expensiveNote =
    requirements.moreExpensive
      ? ` I kept your previous ${categoryLabel}shopping context and looked for a more premium option.`
      : "";

  return {
    requirements,

    recommendation,

    alternatives:
      ranked.slice(1, 3),

    message:
      `I found the best ${categoryLabel}match for ${requirements.goal} use: ` +
      `${recommendation.product.name} ` +
      `(${recommendation.matchScore}% match).` +
      budgetNote +
      refinementNote +
      cheaperNote +
      expensiveNote,
  };
}