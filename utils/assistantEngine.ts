export interface UserPreferences {
  category: string;
  budget: number;
  priority: string;
  brand?: string;
}

export function getRecommendation(
  products: any[],
  preferences: UserPreferences
) {
  const scoredProducts = products.map((product) => {
    let score = 0;

    // Category
    if (product.category === preferences.category) {
      score += 40;
    }

    // Budget
    if (product.price <= preferences.budget) {
      score += 20;
    }

    // Brand
    if (
      preferences.brand &&
      preferences.brand !== "Any" &&
      product.brand === preferences.brand
    ) {
      score += 15;
    }

    // AI Score
    score += product.aiScore * 2;

    // Rating
    score += product.rating * 4;

    // Stock
    if (product.inStock) {
      score += 10;
    }

    return {
      ...product,
      recommendationScore: score,
    };
  });

  scoredProducts.sort(
    (a, b) => b.recommendationScore - a.recommendationScore
  );

  return {
    recommended: scoredProducts[0],
    alternatives: scoredProducts.slice(1, 4),
  };
}