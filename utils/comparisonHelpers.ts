export function toScore(value: unknown): number {
  const numberValue = Number(value);

  return Number.isFinite(numberValue)
    ? Math.max(0, Math.min(100, numberValue))
    : 0;
}

export function categoryRows(categoryScores: any) {
  if (!categoryScores) return [];

  if (Array.isArray(categoryScores)) {
    return categoryScores.map((score: any) => ({
      label: score.label,
      left: toScore(score.left),
      right: toScore(score.right),
    }));
  }

  return Object.entries(categoryScores).map(([label, score]: any) => {
    if (typeof score === "number") {
      return {
        label,
        left: toScore(score),
        right: toScore(score),
      };
    }

    return {
      label,
      left: toScore(score.left ?? score.product1),
      right: toScore(score.right ?? score.product2),
    };
  });
}