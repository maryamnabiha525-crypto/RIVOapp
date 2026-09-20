import { analyzeSpecs } from "./specAnalyzer";
import {
  PreferencePriority,
  UserGoal,
  UserPreference,
  getPriorityBoost,
} from "./userPreferenceEngine";

/* =====================================================
   TYPES
===================================================== */

interface Contributions {
  performance: number;
  gpu: number;
  memory: number;
  storage: number;
  display: number;
  battery: number;
  camera: number;
  audio: number;
  connectivity: number;
  price: number;
  rating: number;
}

interface ProductScore {
  score: number;
  specs: any;
  contributions: Contributions;
  weights: Contributions;
  priorityBoosts: Partial<Record<PreferencePriority, number>>;
}

/* =====================================================
   HELPERS
===================================================== */

function normalizeCategory(category: any) {
  const value = String(category || "")
    .toLowerCase()
    .trim();

  if (
    value === "laptop" ||
    value === "laptops" ||
    value === "notebook" ||
    value === "notebooks"
  ) {
    return "laptop";
  }

  if (
    value === "phone" ||
    value === "phones" ||
    value === "smartphone" ||
    value === "smartphones" ||
    value === "mobile"
  ) {
    return "phone";
  }

  if (
    value === "headphone" ||
    value === "headphones" ||
    value === "earphone" ||
    value === "earphones" ||
    value === "earbud" ||
    value === "earbuds"
  ) {
    return "headphones";
  }

  if (
    value === "watch" ||
    value === "watches" ||
    value === "smartwatch" ||
    value === "smartwatches"
  ) {
    return "watch";
  }

  return value;
}

/* =====================================================
   PRICE SCORE
===================================================== */

function getPriceScore(price: number) {
  const numericPrice = Number(price);

  if (!numericPrice || !Number.isFinite(numericPrice)) {
    return 50;
  }

  return Math.max(
    0,
    Math.min(
      100,
      100 - numericPrice / 20
    )
  );
}

/* =====================================================
   RATING SCORE
===================================================== */

function getRatingScore(rating: number) {
  return (
    Math.min(Number(rating) || 0, 5) / 5
  ) * 100;
}

/* =====================================================
   DEFAULT WEIGHTS
===================================================== */

function getWeights(
  goal: UserGoal,
  category: string
): Contributions {
  const normalizedCategory =
    normalizeCategory(category);

  /* ===================================================
     LAPTOP
  =================================================== */

  if (normalizedCategory === "laptop") {
    switch (goal) {
      /* -----------------------------------------------
         GAMING
      ----------------------------------------------- */

      case "gaming":
        return {
          /*
           * Gaming is now heavily GPU-driven.
           *
           * GPU + CPU = 70% of the decision.
           */
          performance: 0.30,
          gpu: 0.40,
          memory: 0.12,
          storage: 0.06,
          display: 0.07,
          battery: 0.01,
          camera: 0,
          audio: 0,
          connectivity: 0,
          price: 0,
          rating: 0.04,
        };

      /* -----------------------------------------------
         CODING
      ----------------------------------------------- */

      case "coding":
        return {
          performance: 0.30,
          gpu: 0.05,
          memory: 0.25,
          storage: 0.10,
          display: 0.10,
          battery: 0.10,
          camera: 0,
          audio: 0,
          connectivity: 0.02,
          price: 0.03,
          rating: 0.05,
        };

      /* -----------------------------------------------
         CREATOR
      ----------------------------------------------- */

      case "creator":
        return {
          performance: 0.25,
          gpu: 0.15,
          memory: 0.20,
          storage: 0.10,
          display: 0.20,
          battery: 0.05,
          camera: 0,
          audio: 0,
          connectivity: 0,
          price: 0,
          rating: 0.05,
        };

      /* -----------------------------------------------
         PROFESSIONAL / BUSINESS
      ----------------------------------------------- */

      case "professional":
      case "business":
        return {
          performance: 0.25,
          gpu: 0.05,
          memory: 0.20,
          storage: 0.10,
          display: 0.15,
          battery: 0.15,
          camera: 0,
          audio: 0,
          connectivity: 0.03,
          price: 0.02,
          rating: 0.05,
        };

      /* -----------------------------------------------
         BUDGET
      ----------------------------------------------- */

      case "budget":
        return {
          performance: 0.18,
          gpu: 0.03,
          memory: 0.12,
          storage: 0.08,
          display: 0.08,
          battery: 0.14,
          camera: 0,
          audio: 0,
          connectivity: 0,
          price: 0.30,
          rating: 0.07,
        };

      /* -----------------------------------------------
         DEFAULT / DAILY / STUDENT
      ----------------------------------------------- */

      default:
        return {
          performance: 0.20,
          gpu: 0.05,
          memory: 0.15,
          storage: 0.10,
          display: 0.10,
          battery: 0.20,
          camera: 0,
          audio: 0,
          connectivity: 0,
          price: 0.15,
          rating: 0.05,
        };
    }
  }

  /* ===================================================
     PHONE
  =================================================== */

  if (normalizedCategory === "phone") {
    switch (goal) {
      case "gaming":
        return {
          performance: 0.25,
          gpu: 0.30,
          memory: 0.15,
          storage: 0.05,
          display: 0.15,
          battery: 0.05,
          camera: 0,
          audio: 0.02,
          connectivity: 0.03,
          price: 0,
          rating: 0,
        };

      case "creator":
        return {
          performance: 0.15,
          gpu: 0.05,
          memory: 0.10,
          storage: 0.10,
          display: 0.15,
          battery: 0.10,
          camera: 0.25,
          audio: 0.03,
          connectivity: 0.02,
          price: 0,
          rating: 0.05,
        };

      case "budget":
        return {
          performance: 0.15,
          gpu: 0.05,
          memory: 0.10,
          storage: 0.10,
          display: 0.10,
          battery: 0.15,
          camera: 0.10,
          audio: 0,
          connectivity: 0.05,
          price: 0.15,
          rating: 0.05,
        };

      default:
        return {
          performance: 0.15,
          gpu: 0.05,
          memory: 0.10,
          storage: 0.10,
          display: 0.15,
          battery: 0.20,
          camera: 0.10,
          audio: 0.02,
          connectivity: 0.03,
          price: 0.05,
          rating: 0.05,
        };
    }
  }

  /* ===================================================
     HEADPHONES
  =================================================== */

  if (normalizedCategory === "headphones") {
    return {
      performance: 0.05,
      gpu: 0,
      memory: 0,
      storage: 0,
      display: 0,
      battery: 0.20,
      camera: 0,
      audio: 0.40,
      connectivity: 0.15,
      price: 0.15,
      rating: 0.05,
    };
  }

  /* ===================================================
     WATCH
  =================================================== */

  if (normalizedCategory === "watch") {
    return {
      performance: 0.10,
      gpu: 0,
      memory: 0.05,
      storage: 0.05,
      display: 0.15,
      battery: 0.25,
      camera: 0,
      audio: 0.05,
      connectivity: 0.20,
      price: 0.10,
      rating: 0.05,
    };
  }

  /* ===================================================
     FALLBACK
  =================================================== */

  return {
    performance: 0.20,
    gpu: 0.05,
    memory: 0.15,
    storage: 0.10,
    display: 0.10,
    battery: 0.20,
    camera: 0.05,
    audio: 0.05,
    connectivity: 0,
    price: 0.05,
    rating: 0.05,
  };
}

/* =====================================================
   PRIORITY → SCORE FIELD
===================================================== */

function priorityToField(
  priority: PreferencePriority
): keyof Contributions {
  switch (priority) {
    case "performance":
      return "performance";

    case "gpu":
      return "gpu";

    case "memory":
      return "memory";

    case "storage":
      return "storage";

    case "display":
      return "display";

    case "battery":
      return "battery";

    case "camera":
      return "camera";

    case "audio":
      return "audio";

    case "connectivity":
      return "connectivity";

    case "price":
      return "price";

    case "rating":
      return "rating";

    default:
      return "performance";
  }
}

/* =====================================================
   PRIORITY BOOST CALCULATION
===================================================== */

function calculatePriorityBoosts(
  preference?: UserPreference
): Partial<Record<PreferencePriority, number>> {
  if (
    !preference?.priorities ||
    preference.priorities.length === 0
  ) {
    return {};
  }

  const boosts: Partial<
    Record<PreferencePriority, number>
  > = {};

  preference.priorities
    .slice(0, 5)
    .forEach((priority, index) => {
      const baseBoost =
        getPriorityBoost(priority);

      const positionMultiplier =
        Math.max(
          0.65,
          1 - index * 0.08
        );

      boosts[priority] =
        baseBoost * positionMultiplier;
    });

  return boosts;
}

/* =====================================================
   PRIORITY-ADJUSTED WEIGHTS
===================================================== */

function applyPriorityWeights(
  weights: Contributions,
  preference?: UserPreference
): {
  weights: Contributions;
  boosts: Partial<Record<PreferencePriority, number>>;
} {
  const boosts =
    calculatePriorityBoosts(preference);

  if (!preference?.priorities?.length) {
    return {
      weights,
      boosts,
    };
  }

  const adjusted = {
    ...weights,
  };

  preference.priorities
    .slice(0, 5)
    .forEach((priority) => {
      const field =
        priorityToField(priority);

      const boost =
        boosts[priority] ?? 1;

      adjusted[field] =
        adjusted[field] * boost;
    });

  const total =
    Object.values(adjusted).reduce(
      (sum, value) => sum + value,
      0
    );

  if (total > 0) {
    (
      Object.keys(adjusted) as Array<
        keyof Contributions
      >
    ).forEach((key) => {
      adjusted[key] =
        adjusted[key] / total;
    });
  }

  return {
    weights: adjusted,
    boosts,
  };
}

/* =====================================================
   PERSONALIZED SCORE
===================================================== */

function calculatePersonalizedScore(
  product: any,
  goal: UserGoal,
  preference?: UserPreference
): ProductScore {
  const specs =
    analyzeSpecs(product);

  const baseWeights =
    getWeights(
      goal,
      String(product?.category || "")
    );

  const {
    weights,
    boosts: priorityBoosts,
  } =
    applyPriorityWeights(
      baseWeights,
      preference
    );

  const priceScore =
    getPriceScore(product?.price);

  const ratingScore =
    getRatingScore(product?.rating);

  const contributions: Contributions = {
    performance: Math.round(
      (specs.processor ?? 0) *
        weights.performance
    ),

    gpu: Math.round(
      (specs.gpu ?? 0) *
        weights.gpu
    ),

    memory: Math.round(
      (specs.memory ?? 0) *
        weights.memory
    ),

    storage: Math.round(
      (specs.storage ?? 0) *
        weights.storage
    ),

    display: Math.round(
      (specs.display ?? 0) *
        weights.display
    ),

    battery: Math.round(
      (specs.battery ?? 0) *
        weights.battery
    ),

    camera: Math.round(
      (specs.camera ?? 0) *
        weights.camera
    ),

    audio: Math.round(
      (specs.audio ?? 0) *
        weights.audio
    ),

    connectivity: Math.round(
      (specs.connectivity ?? 0) *
        weights.connectivity
    ),

    price: Math.round(
      priceScore *
        weights.price
    ),

    rating: Math.round(
      ratingScore *
        weights.rating
    ),
  };

  const finalScore =
    (specs.processor ?? 0) *
      weights.performance +

    (specs.gpu ?? 0) *
      weights.gpu +

    (specs.memory ?? 0) *
      weights.memory +

    (specs.storage ?? 0) *
      weights.storage +

    (specs.display ?? 0) *
      weights.display +

    (specs.battery ?? 0) *
      weights.battery +

    (specs.camera ?? 0) *
      weights.camera +

    (specs.audio ?? 0) *
      weights.audio +

    (specs.connectivity ?? 0) *
      weights.connectivity +

    priceScore *
      weights.price +

    ratingScore *
      weights.rating;

  return {
    score: Math.max(
      1,
      Math.min(
        99,
        Math.round(finalScore)
      )
    ),

    specs,
    contributions,
    weights,
    priorityBoosts,
  };
}

/* =====================================================
   PUBLIC MATCH SCORE
===================================================== */

export function getProductMatchScore(
  product: any,
  goal: UserGoal = "student",
  preference?: UserPreference
) {
  return calculatePersonalizedScore(
    product,
    goal,
    preference
  ).score;
}

/* =====================================================
   RIVO RECOMMENDATION
===================================================== */
export function getRivoRecommendation(
  product1: any,
  product2: any,
  userGoal: UserGoal = "student",
  preference?: UserPreference
) {
  const result1 =
    calculatePersonalizedScore(
      product1,
      userGoal,
      preference
    );

  const result2 =
    calculatePersonalizedScore(
      product2,
      userGoal,
      preference
    );

  /* ===================================================
   RELATIVE VALUE INTELLIGENCE
   Performance-per-Dollar Analysis
=================================================== */

const price1 = Number(product1?.price || 0);
const price2 = Number(product2?.price || 0);

const cheaperPrice = Math.min(price1, price2);
const moreExpensivePrice = Math.max(price1, price2);

const priceDifference =
  moreExpensivePrice - cheaperPrice;

const pricePremiumPercent =
  cheaperPrice > 0
    ? Math.round(
        (priceDifference / cheaperPrice) * 100
      )
    : 0;

/*
 * Start with the normal AI scores.
 * We only modify these for Best Value.
 */
let finalScore1 = result1.score;
let finalScore2 = result2.score;

let relativeValueAdjustment1 = 0;
let relativeValueAdjustment2 = 0;

let relativeValueDecision =
  "Both products provide a similar level of value.";

if (
  userGoal === "budget" &&
  price1 > 0 &&
  price2 > 0 &&
  priceDifference > 0
) {
  const cheaperIs1 = price1 < price2;

  const cheaperScore =
    cheaperIs1
      ? result1.score
      : result2.score;

  const expensiveScore =
    cheaperIs1
      ? result2.score
      : result1.score;

  /*
   * Positive means the expensive product has a
   * performance advantage.
   */
  const expensiveScoreAdvantage =
    expensiveScore - cheaperScore;

  /*
   * How much more money are we paying?
   *
   * Example:
   * $679 -> $849
   * premium = 25%
   */
  const premiumPercent =
    cheaperPrice > 0
      ? (priceDifference / cheaperPrice) * 100
      : 0;

  /*
   * Determine how much extra performance is needed
   * to justify the additional price.
   */
  let requiredScoreGain = 3;

  if (premiumPercent > 30) {
    requiredScoreGain = 10;
  } else if (premiumPercent > 20) {
    requiredScoreGain = 8;
  } else if (premiumPercent > 10) {
    requiredScoreGain = 5;
  }

  /*
   * -------------------------------------------------
   * CASE 1:
   * Expensive product is actually better.
   * -------------------------------------------------
   */
  if (
    expensiveScoreAdvantage >=
    requiredScoreGain
  ) {
    /*
     * Extra performance genuinely justifies
     * the additional money.
     */
    const justificationStrength =
      Math.min(
        6,
        Math.max(
          2,
          Math.round(
            expensiveScoreAdvantage * 0.35
          )
        )
      );

    if (cheaperIs1) {
      relativeValueAdjustment1 =
        -justificationStrength;

      relativeValueAdjustment2 =
        justificationStrength;

      finalScore1 =
        result1.score +
        relativeValueAdjustment1;

      finalScore2 =
        result2.score +
        relativeValueAdjustment2;
    } else {
      relativeValueAdjustment1 =
        justificationStrength;

      relativeValueAdjustment2 =
        -justificationStrength;

      finalScore1 =
        result1.score +
        relativeValueAdjustment1;

      finalScore2 =
        result2.score +
        relativeValueAdjustment2;
    }

    relativeValueDecision =
      `The higher-priced product earns its premium because it provides a meaningful performance advantage.`;
  }

  /*
   * -------------------------------------------------
   * CASE 2:
   * Expensive product is only slightly better.
   * -------------------------------------------------
   */
  else if (
    expensiveScoreAdvantage > 0
  ) {
    /*
     * The expensive product has an advantage,
     * but not enough to justify the premium.
     *
     * Give the cheaper product a modest value edge.
     */
    const valueAdvantage =
      Math.min(
        5,
        Math.max(
          2,
          Math.round(
            premiumPercent * 0.12
          )
        )
      );

    if (cheaperIs1) {
      relativeValueAdjustment1 =
        valueAdvantage;

      relativeValueAdjustment2 =
        -valueAdvantage;

      finalScore1 =
        result1.score +
        relativeValueAdjustment1;

      finalScore2 =
        result2.score +
        relativeValueAdjustment2;
    } else {
      relativeValueAdjustment1 =
        -valueAdvantage;

      relativeValueAdjustment2 =
        valueAdvantage;

      finalScore1 =
        result1.score +
        relativeValueAdjustment1;

      finalScore2 =
        result2.score +
        relativeValueAdjustment2;
    }

    relativeValueDecision =
      `The cheaper product offers better value because the extra performance does not justify the higher price.`;
  }

  /*
   * -------------------------------------------------
   * CASE 3:
   * Expensive product is equal or worse.
   * -------------------------------------------------
   */
  else {
    /*
     * This is the strongest Best Value scenario.
     *
     * If the cheaper product performs equally well
     * or better, it should win clearly.
     */
    const valueAdvantage =
      Math.min(
        6,
        Math.max(
          2,
          Math.round(
            premiumPercent * 0.15
          )
        )
      );

    if (cheaperIs1) {
      relativeValueAdjustment1 =
        valueAdvantage;

      relativeValueAdjustment2 =
        -valueAdvantage;

      finalScore1 =
        result1.score +
        relativeValueAdjustment1;

      finalScore2 =
        result2.score +
        relativeValueAdjustment2;
    } else {
      relativeValueAdjustment1 =
        -valueAdvantage;

      relativeValueAdjustment2 =
        valueAdvantage;

      finalScore1 =
        result1.score +
        relativeValueAdjustment1;

      finalScore2 =
        result2.score +
        relativeValueAdjustment2;
    }

    relativeValueDecision =
      `The cheaper product is the stronger value because it delivers equal or better overall capability for less money.`;
  }

  /*
   * Keep scores inside RIVO's normal range.
   */
  finalScore1 = Math.max(
    1,
    Math.min(
      99,
      Math.round(finalScore1)
    )
  );

  finalScore2 = Math.max(
    1,
    Math.min(
      99,
      Math.round(finalScore2)
    )
  );
}

/*
 * Every non-Best-Value mode keeps the original
 * personalized AI scores.
 */
if (userGoal !== "budget") {
  finalScore1 = result1.score;
  finalScore2 = result2.score;
}

/* ===================================================
   WINNER
=================================================== */

  // =========================================================
  // 🧠 RIVO SMART TIE-BREAK
  // Used only when two products have the exact same score.
  // =========================================================

  let tieBreakUsed = false;
  let tieBreakWinnerIs1 = true;
  let tieBreakFactor = "";
  let tieBreakReason = "";

  if (finalScore1 === finalScore2) {
    tieBreakUsed = true;

    const preferredPriority = preference?.priorities?.[0];

    const tieBreakOrder: Array<keyof Contributions> =
      preferredPriority
        ? [
            priorityToField(preferredPriority),
            "memory",
            "storage",
            "price",
            "rating",
          ]
        : userGoal === "gaming"
        ? ["gpu", "performance", "memory", "display", "rating"]
        : userGoal === "coding"
        ? ["performance", "memory", "price", "storage", "rating"]
        : userGoal === "creator"
        ? ["display", "performance", "memory", "storage", "rating"]
        : userGoal === "professional" || userGoal === "business"
        ? ["performance", "memory", "battery", "storage", "rating"]
        : userGoal === "budget"
        ? ["price", "performance", "battery", "memory", "rating"]
        : userGoal === "student"
        ? ["battery", "memory", "price", "storage", "rating"]
        : ["battery", "performance", "price", "memory", "rating"];

    const fields = [...new Set(tieBreakOrder)];

    for (const field of fields) {
      let value1 = 0;
      let value2 = 0;

      // Price: lower is better
      if (field === "price") {
        value1 = Number(product1?.price);
        value2 = Number(product2?.price);

        if (
          !Number.isFinite(value1) ||
          !Number.isFinite(value2) ||
          value1 === value2
        ) {
          continue;
        }

        const cheaperProductIs1 = value1 < value2;

        tieBreakWinnerIs1 = cheaperProductIs1;
        tieBreakFactor = "price";

        const winnerName = cheaperProductIs1
          ? product1.name
          : product2.name;

        const cheaperPrice = Math.min(value1, value2);
        const expensivePrice = Math.max(value1, value2);
        const savings = Math.round(expensivePrice - cheaperPrice);
        const savingsPercent =
          cheaperPrice > 0
            ? Math.round((savings / expensivePrice) * 100)
            : 0;

        tieBreakReason =
          `Both products have the same RIVO score. ${winnerName} gets the edge because it saves about $${savings} (${savingsPercent}%) while remaining competitive for ${userGoal} use.`;

        break;
      }

      // Rating: higher is better
      if (field === "rating") {
        value1 = getRatingScore(product1?.rating);
        value2 = getRatingScore(product2?.rating);

        if (value1 === value2) {
          continue;
        }

        tieBreakWinnerIs1 = value1 > value2;
        tieBreakFactor = "rating";

        const winnerName = tieBreakWinnerIs1
          ? product1.name
          : product2.name;

        tieBreakReason =
          `Both products have the same RIVO score. ${winnerName} gets the edge with the stronger customer rating.`;

        break;
      }

      // Map RIVO fields to analyzed specification values
      if (field === "performance") {
        value1 = Number(result1.specs?.processor ?? 50);
        value2 = Number(result2.specs?.processor ?? 50);
      } else {
        value1 = Number(result1.specs?.[field] ?? 50);
        value2 = Number(result2.specs?.[field] ?? 50);
      }

      // Ignore tiny differences
      if (Math.abs(value1 - value2) < 3) {
        continue;
      }

      tieBreakWinnerIs1 = value1 > value2;
      tieBreakFactor = field;

      const winnerName = tieBreakWinnerIs1
        ? product1.name
        : product2.name;

      const factorLabels: Record<string, string> = {
        performance: "processor performance",
        gpu: "graphics performance",
        memory: "memory",
        storage: "storage",
        display: "display quality",
        battery: "battery",
        camera: "camera",
        audio: "audio",
        connectivity: "connectivity",
      };

      const factorLabel =
        factorLabels[field] || field;

      tieBreakReason =
        `Both products have the same RIVO score. ${winnerName} gets the edge because it has the stronger ${factorLabel}, which gives it a slight advantage for ${userGoal} use.`;

      break;
    }

    // If everything is effectively identical, preserve original ranking.
    if (!tieBreakReason) {
      tieBreakWinnerIs1 = true;
      tieBreakFactor = "original-ranking";

      tieBreakReason =
        `Both products are effectively tied. RIVO keeps the original ranking because neither product has a meaningful advantage.`;
    }
  }

  const product1Wins =
    finalScore1 > finalScore2 ||
    (finalScore1 === finalScore2 && tieBreakWinnerIs1);

  const winner = product1Wins ? product1 : product2;
  const loser = product1Wins ? product2 : product1;

  const winnerData = product1Wins ? result1 : result2;
  const loserData = product1Wins ? result2 : result1;

  const winnerFinalScore = product1Wins
    ? finalScore1
    : finalScore2;

  const loserFinalScore = product1Wins
    ? finalScore2
    : finalScore1;

  /* ===================================================
     CONTRIBUTION DIFFERENCES
  =================================================== */

  const contributionDifferences: Contributions = {
    performance:
      winnerData.contributions.performance -
      loserData.contributions.performance,

    gpu:
      winnerData.contributions.gpu -
      loserData.contributions.gpu,

    memory:
      winnerData.contributions.memory -
      loserData.contributions.memory,

    storage:
      winnerData.contributions.storage -
      loserData.contributions.storage,

    display:
      winnerData.contributions.display -
      loserData.contributions.display,

    battery:
      winnerData.contributions.battery -
      loserData.contributions.battery,

    camera:
      winnerData.contributions.camera -
      loserData.contributions.camera,

    audio:
      winnerData.contributions.audio -
      loserData.contributions.audio,

    connectivity:
      winnerData.contributions.connectivity -
      loserData.contributions.connectivity,

    price:
      winnerData.contributions.price -
      loserData.contributions.price,

    rating:
      winnerData.contributions.rating -
      loserData.contributions.rating,
  };

  /* ===================================================
     SCORE DIFFERENCE
  =================================================== */

  const scoreDifference =
    Math.abs(
      winnerFinalScore -
      loserFinalScore
    );

  /* ===================================================
     DATA QUALITY
  =================================================== */

  const knownSpecs1 =
    Object.values(
      result1.specs || {}
    ).filter(
      (value) =>
        typeof value === "number" &&
        value !== 50
    ).length;

  const knownSpecs2 =
    Object.values(
      result2.specs || {}
    ).filter(
      (value) =>
        typeof value === "number" &&
        value !== 50
    ).length;

  const knownSpecsTotal =
    knownSpecs1 + knownSpecs2;

  const dataQuality =
    knownSpecsTotal >= 12
      ? 10
      : knownSpecsTotal >= 8
      ? 8
      : knownSpecsTotal >= 4
      ? 6
      : 4;

  /* ===================================================
     CONFIDENCE
  =================================================== */

  const confidence =
    Math.min(
      99,
      Math.round(
        70 +
        scoreDifference * 1.5 +
        dataQuality
      )
    );

  /* ===================================================
     REASONS
  =================================================== */

  const reasons: string[] = [];

  if (
    winnerData.specs.processor >
    loserData.specs.processor
  ) {
    reasons.push(
      "⚡ Stronger processor performance"
    );
  }

  if (
    winnerData.specs.gpu >
    loserData.specs.gpu
  ) {
    reasons.push(
      "🎮 Stronger graphics performance"
    );
  }

  if (
    winnerData.specs.memory >
    loserData.specs.memory
  ) {
    reasons.push(
      "🧠 Better multitasking capability"
    );
  }

  if (
    winnerData.specs.storage >
    loserData.specs.storage
  ) {
    reasons.push(
      "💾 Better storage capacity"
    );
  }

  if (
    winnerData.specs.display >
    loserData.specs.display
  ) {
    reasons.push(
      "📺 Better display technology"
    );
  }

  if (
    winnerData.specs.battery >
    loserData.specs.battery
  ) {
    reasons.push(
      "🔋 Longer battery endurance"
    );
  }

  if (
    (winnerData.specs.camera ?? 0) >
    (loserData.specs.camera ?? 0)
  ) {
    reasons.push(
      "📷 Better camera capabilities"
    );
  }

  if (
    (winnerData.specs.audio ?? 0) >
    (loserData.specs.audio ?? 0)
  ) {
    reasons.push(
      "🎧 Better audio experience"
    );
  }

  if (
    (winnerData.specs.connectivity ?? 0) >
    (loserData.specs.connectivity ?? 0)
  ) {
    reasons.push(
      "📡 Better connectivity"
    );
  }

  if (
    Number(winner?.rating || 0) >
    Number(loser?.rating || 0)
  ) {
    reasons.push(
      "⭐ Better customer rating"
    );
  }

  if (
    Number(winner?.price || Infinity) <
    Number(loser?.price || Infinity)
  ) {
    reasons.push(
      "💰 Better value for money"
    );
  }

  /* ===================================================
     RELATIVE VALUE REASON
  =================================================== */

  if (
    userGoal === "budget" &&
    priceDifference > 0
  ) {
    const winnerPrice =
      Number(winner?.price || 0);

    const loserPrice =
      Number(loser?.price || 0);

    const winnerIsCheaper =
      winnerPrice < loserPrice;

    if (winnerIsCheaper) {
      const savings =
        loserPrice -
        winnerPrice;

      const savingsPercent =
        loserPrice > 0
          ? Math.round(
              (savings /
                loserPrice) *
                100
            )
          : 0;

      if (
        savingsPercent >= 15
      ) {
        reasons.unshift(
          `💰 Saves $${savings} while keeping strong overall capability`
        );
      } else {
        reasons.unshift(
          `💰 Costs $${savings} less while remaining highly competitive`
        );
      }
    } else {
      /*
       * The expensive product can still win Best Value
       * when its performance advantage is meaningful.
       */

      const winnerScoreAdvantage =
        winnerData.score -
        loserData.score;

      if (
        winnerScoreAdvantage >= 8
      ) {
        reasons.unshift(
          "📈 Higher price is justified by a meaningful performance advantage"
        );
      }
    }
  }
  /* ===================================================
   SMART AI EXPLANATION
=================================================== */

const smartExplanationParts: string[] = [];

const winnerProcessor =
  Number(winnerData.specs.processor || 0);

const loserProcessor =
  Number(loserData.specs.processor || 0);

const winnerMemory =
  Number(winnerData.specs.memory || 0);

const loserMemory =
  Number(loserData.specs.memory || 0);

const winnerStorage =
  Number(winnerData.specs.storage || 0);

const loserStorage =
  Number(loserData.specs.storage || 0);

const winnerGpu =
  Number(winnerData.specs.gpu || 0);

const loserGpu =
  Number(loserData.specs.gpu || 0);

const winnerBattery =
  Number(winnerData.specs.battery || 0);

const loserBattery =
  Number(loserData.specs.battery || 0);

/*
 * Processor advantage
 */
if (
  winnerProcessor >
  loserProcessor + 5
) {
  smartExplanationParts.push(
    `${winner?.name || "The winner"} has a noticeably stronger processor, giving it an advantage for demanding workloads and multitasking.`
  );
}

/*
 * Memory advantage
 */
if (
  winnerMemory >
  loserMemory + 5
) {
  smartExplanationParts.push(
    `It also provides better memory capacity, which can help when running multiple applications at the same time.`
  );
}

/*
 * Storage advantage
 */
if (
  winnerStorage >
  loserStorage + 5
) {
  smartExplanationParts.push(
    `Its larger storage capacity gives you more room for applications, files and media.`
  );
}

/*
 * GPU advantage
 */
if (
  winnerGpu >
  loserGpu + 5
) {
  smartExplanationParts.push(
    `The stronger graphics capability makes it better suited for gaming and GPU-heavy workloads.`
  );
}

/*
 * Battery advantage
 */
if (
  winnerBattery >
  loserBattery + 5
) {
  smartExplanationParts.push(
    `Its stronger battery performance also makes it better suited to longer sessions away from a charger.`
  );
}

/*
 * Price advantage
 */
const winnerPriceForExplanation =
  Number(winner?.price || 0);

const loserPriceForExplanation =
  Number(loser?.price || 0);

if (
  winnerPriceForExplanation > 0 &&
  loserPriceForExplanation > 0 &&
  winnerPriceForExplanation <
    loserPriceForExplanation
) {
  const savings =
    loserPriceForExplanation -
    winnerPriceForExplanation;

  const savingsPercent =
    Math.round(
      (savings /
        loserPriceForExplanation) *
        100
    );

  if (
    savingsPercent >= 10
  ) {
    smartExplanationParts.push(
      `It also saves you $${savings}, or about ${savingsPercent}% compared with the alternative.`
    );
  }
}

/*
 * If the winner is more expensive, explain why.
 */
if (
  winnerPriceForExplanation >
    loserPriceForExplanation &&
  winnerData.score >
    loserData.score
) {
  const premium =
    winnerPriceForExplanation -
    loserPriceForExplanation;

  smartExplanationParts.push(
    `Although it costs $${premium} more, RIVO considers the additional capability worthwhile for your selected use case.`
  );
}

/*
 * Fallback explanation
 */
if (
  smartExplanationParts.length === 0
) {
  smartExplanationParts.push(
    `${winner?.name || "The winner"} provides the strongest overall balance for your selected requirements.`
  );
}

const smartExplanation =
  smartExplanationParts
    .slice(0, 4)
    .join(" ");

  /* ===================================================
     GAMING-SPECIFIC REASON
  =================================================== */

  if (
    userGoal === "gaming" &&
    winnerData.specs.gpu >
      loserData.specs.gpu
  ) {
    reasons.unshift(
      "🎮 Best gaming choice because of stronger graphics performance"
    );
  }

  /* ===================================================
     USER PRIORITY REASONS
  =================================================== */

  if (
    preference?.priorities?.length
  ) {
    const priorityLabels: Record<
      PreferencePriority,
      string
    > = {
      performance: "⚡ performance",
      gpu: "🎮 graphics",
      memory: "🧠 memory",
      storage: "💾 storage",
      display: "📺 display",
      battery: "🔋 battery life",
      camera: "📷 camera",
      audio: "🎧 audio",
      connectivity: "📡 connectivity",
      price: "💰 price",
      rating: "⭐ rating",
    };

    const topPriority =
      preference.priorities[0];

    if (
      topPriority &&
      priorityLabels[topPriority]
    ) {
      reasons.unshift(
        `🎯 Strong match for your priority: ${priorityLabels[topPriority]}`
      );
    }
  }

  if (reasons.length === 0) {
    reasons.push(
      "🏆 Better overall balance"
    );
  }

  /* ===================================================
     BEST FOR
  =================================================== */

  const bestFor =
    userGoal === "gaming"
      ? [
          "Gaming",
          "High-performance games",
          "Heavy applications",
          "GPU-intensive workloads",
        ]
      : userGoal === "coding"
      ? [
          "Programming",
          "Software development",
          "Multitasking",
          "Development tools",
        ]
      : userGoal === "creator"
      ? [
          "Content creation",
          "Photo and video editing",
          "Creative workloads",
        ]
      : userGoal === "professional" ||
        userGoal === "business"
      ? [
          "Office work",
          "Business",
          "Professional productivity",
        ]
      : userGoal === "budget"
      ? [
          "Best value",
          "Budget-conscious buyers",
          "Strong performance for the price",
        ]
      : userGoal === "student"
      ? [
          "Study",
          "Research",
          "Daily productivity",
        ]
      : [
          "Everyday usage",
          "Entertainment",
          "General users",
        ];

  /* ===================================================
     CATEGORY SCORE BREAKDOWN
  =================================================== */

  const categoryScores = {
    performance: {
      winner:
        winnerData.specs.processor ?? 0,
      loser:
        loserData.specs.processor ?? 0,
      weight:
        winnerData.weights.performance,
    },

    gpu: {
      winner:
        winnerData.specs.gpu ?? 0,
      loser:
        loserData.specs.gpu ?? 0,
      weight:
        winnerData.weights.gpu,
    },

    memory: {
      winner:
        winnerData.specs.memory ?? 0,
      loser:
        loserData.specs.memory ?? 0,
      weight:
        winnerData.weights.memory,
    },

    storage: {
      winner:
        winnerData.specs.storage ?? 0,
      loser:
        loserData.specs.storage ?? 0,
      weight:
        winnerData.weights.storage,
    },

    display: {
      winner:
        winnerData.specs.display ?? 0,
      loser:
        loserData.specs.display ?? 0,
      weight:
        winnerData.weights.display,
    },

    battery: {
      winner:
        winnerData.specs.battery ?? 0,
      loser:
        loserData.specs.battery ?? 0,
      weight:
        winnerData.weights.battery,
    },

    camera: {
      winner:
        winnerData.specs.camera ?? 0,
      loser:
        loserData.specs.camera ?? 0,
      weight:
        winnerData.weights.camera,
    },

    audio: {
      winner:
        winnerData.specs.audio ?? 0,
      loser:
        loserData.specs.audio ?? 0,
      weight:
        winnerData.weights.audio,
    },

    connectivity: {
      winner:
        winnerData.specs.connectivity ?? 0,
      loser:
        loserData.specs.connectivity ?? 0,
      weight:
        winnerData.weights.connectivity,
    },

    price: {
      winner:
        getPriceScore(winner?.price),
      loser:
        getPriceScore(loser?.price),
      weight:
        winnerData.weights.price,
    },

    rating: {
      winner:
        getRatingScore(winner?.rating),
      loser:
        getRatingScore(loser?.rating),
      weight:
        winnerData.weights.rating,
    },
  };

  /* ===================================================
     RELATIVE VALUE ANALYSIS OBJECT
  =================================================== */

  const winnerPrice =
    Number(winner?.price || 0);

  const loserPrice =
    Number(loser?.price || 0);

  const winnerIsCheaper =
    winnerPrice < loserPrice;

  const winnerSavings =
    winnerIsCheaper
      ? loserPrice - winnerPrice
      : 0;

  const winnerSavingsPercent =
    winnerIsCheaper &&
    loserPrice > 0
      ? Math.round(
          (winnerSavings /
            loserPrice) *
            100
        )
      : 0;

  const winnerBaseScore =
    winnerData.score;

  const loserBaseScore =
    loserData.score;

  const baseScoreDifference =
    winnerBaseScore -
    loserBaseScore;

  let relativeValueMessage =
    "Both products offer a similar level of value.";

  if (
    userGoal === "budget" &&
    winnerIsCheaper
  ) {
    if (
      winnerSavingsPercent >= 15 &&
      Math.abs(
        baseScoreDifference
      ) <= 8
    ) {
      relativeValueMessage =
        `RIVO recommends ${winner?.name || "this product"} because it saves $${winnerSavings} (${winnerSavingsPercent}%) while staying close in overall capability.`;
    } else if (
      winnerSavingsPercent >= 10
    ) {
      relativeValueMessage =
        `RIVO considers ${winner?.name || "this product"} the stronger value because it costs $${winnerSavings} less while remaining competitive.`;
    } else {
      relativeValueMessage =
        `${winner?.name || "This product"} offers a lower purchase price while maintaining competitive performance.`;
    }
  }

  if (
    userGoal === "budget" &&
    !winnerIsCheaper &&
    baseScoreDifference >= 8
  ) {
    relativeValueMessage =
      `The higher price of ${winner?.name || "this product"} is justified by its stronger overall capability.`;
  }

  /* ===================================================
     VERDICT
  =================================================== */

  let verdict =
    `${winner?.name || "This product"} is recommended by RIVO AI for ${userGoal} users because it delivers the strongest combination of performance, value and reliability.`;

  if (userGoal === "gaming") {
    if (
      winnerData.specs.gpu >
      loserData.specs.gpu
    ) {
      verdict =
        `${winner?.name || "This product"} is recommended by RIVO AI for gaming because its stronger graphics performance gives it an advantage for demanding games and GPU-intensive workloads.`;
    } else {
      verdict =
        `${winner?.name || "This product"} is recommended by RIVO AI for gaming because it provides the strongest overall gaming balance between processor performance, graphics, memory and display.`;
    }
  }

  if (userGoal === "budget") {
    verdict =
      relativeValueMessage;
  }

  if (
    preference?.priorities?.length
  ) {
    const topPriority =
      preference.priorities[0];

    verdict =
      `${winner?.name || "This product"} is recommended by RIVO AI because it best matches your ${topPriority} priority for ${userGoal} use.`;

    /*
     * Keep the stronger Best Value explanation
     * when the user explicitly selected Best Value.
     */
    if (
      userGoal === "budget"
    ) {
      verdict =
        relativeValueMessage;
    }
  }

  /* ===================================================
     RETURN
  =================================================== */

  return {
    winner,
    loser,

    confidence,
    smartExplanation,

    winnerScore:
      winnerFinalScore,

    loserScore:
      loserFinalScore,

    verdict,

    reasons,

    bestFor,

    avoidIf: [
      "Extreme budget limitations",
      "Users needing a specific ecosystem",
    ],

    buyingAdvice:
      userGoal === "gaming"
        ? "Best choice for users who prioritize gaming and graphics performance."
        : userGoal === "budget"
        ? relativeValueMessage
        : Number(winner?.price || Infinity) <
          Number(loser?.price || Infinity)
        ? "Best choice because it offers stronger value."
        : "Best choice for users who prioritize performance.",

    categoryScores,

    contributions: {
      winner:
        winnerData.contributions,

      loser:
        loserData.contributions,
    },

    contributionDifferences,

    priorityBoosts: {
      winner:
        winnerData.priorityBoosts,

      loser:
        loserData.priorityBoosts,
    },

    userPriorities:
      preference?.priorities || [],

    specs: {
      winner:
        winnerData.specs,

      loser:
        loserData.specs,
    },

    priceAnalysis: {
      winner:
        Number(winner?.price || 0),

      loser:
        Number(loser?.price || 0),

      difference:
        Math.abs(
          Number(winner?.price || 0) -
          Number(loser?.price || 0)
        ),

      winnerIsCheaper:
        Number(winner?.price || Infinity) <
        Number(loser?.price || Infinity),
    },

    /* =================================================
       NEW: RELATIVE VALUE DATA
    ================================================= */

    relativeValue: {
      enabled:
        userGoal === "budget",

      winnerPrice,

      loserPrice,

      savings:
        winnerSavings,

      savingsPercent:
        winnerSavingsPercent,

      pricePremiumPercent,

      baseScoreDifference,

      winnerBaseScore,

      loserBaseScore,

      message:
        relativeValueMessage,
    },

    userGoal,
  };
}