export function getProductInsights(product: any) {
  const pros: string[] = [];
  const cons: string[] = [];

  // Price
  if (product.price < 800)
    pros.push("💰 Excellent value for money");
  else
    cons.push("💸 Premium price");

  // Rating
  if (product.rating >= 4.8)
    pros.push("⭐ Excellent customer reviews");

  // AI Score
  if (product.aiScore >= 9.5)
    pros.push("🤖 Outstanding AI score");

  // Display
  if (
    product.specs.some((s: string) => s.includes("15.6"))
  )
    pros.push("🖥 Large display");

  if (
    product.specs.some((s: string) => s.includes("13.4"))
  )
    pros.push("👜 Compact and portable");

  // Processor
  if (
    product.specs.some((s: string) => s.includes("Ultra"))
  )
    pros.push("⚡ Latest generation processor");

  if (
    product.specs.some((s: string) => s.includes("i7"))
  )
    pros.push("🚀 Fast performance");

  // Stock
  if (!product.inStock)
    cons.push("❌ Currently out of stock");

  // Default
  if (pros.length === 0)
    pros.push("👍 Reliable everyday performance");

  if (cons.length === 0)
    cons.push("✅ No major drawbacks");

  return {
    pros,
    cons,
    useCases: product.useCases,
  };
}