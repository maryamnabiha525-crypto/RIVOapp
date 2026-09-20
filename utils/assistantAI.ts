import { products } from "../data/products";

export function askRivo(question: string) {
  const q = question.toLowerCase();

  // Budget
  const budgetMatch = q.match(/\d+/);
  const budget = budgetMatch ? Number(budgetMatch[0]) : null;

  let filtered = [...products];

  if (budget) {
    filtered = filtered.filter((p) => p.price <= budget);
  }

  // Student
  if (q.includes("student")) {
    filtered = filtered.filter(
      (p) =>
        p.useCases?.some((u) =>
          u.toLowerCase().includes("student")
        )
    );
  }

  // Gaming
  if (q.includes("gaming")) {
    filtered = filtered.filter(
      (p) =>
        p.useCases?.some((u) =>
          u.toLowerCase().includes("gaming")
        )
    );
  }

  // Professional
  if (
    q.includes("office") ||
    q.includes("professional") ||
    q.includes("work")
  ) {
    filtered = filtered.filter(
      (p) =>
        p.useCases?.some((u) =>
          u.toLowerCase().includes("professional")
        )
    );
  }

  if (filtered.length === 0) {
    return {
      answer:
        "I couldn't find a product matching your request.",
      products: [],
    };
  }

  filtered.sort((a, b) => b.aiScore - a.aiScore);

  return {
    answer: `I recommend ${filtered[0].name}. It has the highest AI score for your request.`,
    products: filtered,
  };
}