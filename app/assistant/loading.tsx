import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  getProducts,
  normalizeCategory,
  type RivoProduct,
} from "../../services/productService";

import { getProductMatchScore } from "../../utils/rivoAI";

export default function LoadingScreen() {
  const params = useLocalSearchParams();
  

  const messages = [
    "📦 Reading product specifications...",
    "⭐ Checking customer ratings...",
    "💰 Comparing prices...",
    "🧠 Comparing technical features...",
    "🤖 Running RIVO AI reasoning...",
    "🎯 Finding the best match...",
    "🏆 Preparing recommendation...",
  ];

  const [step, setStep] = useState(0);
  const [analysisDone, setAnalysisDone] = useState(false);

  /*
   * =====================================================
   * USER ANSWERS
   * =====================================================
   */

  const category = String(params.category ?? "");
  const budget = String(params.budget ?? "");
  const priority = String(params.priority ?? "");
  const brand = String(params.brand ?? "");

  /*
   * =====================================================
   * CONVERT PRIORITY → RIVO AI GOAL
   * =====================================================
   */

  const getUserGoal = (priorityValue: string) => {
    switch (priorityValue.toLowerCase()) {
      case "gaming":
        return "gaming";

      case "performance":
        return "coding";

      case "battery":
        return "daily";

      case "camera":
        return "creator";

      case "office work":
        return "professional";

      case "best value":
        return "budget";

      default:
        return "student";
    }
  };

  /*
   * =====================================================
   * BUDGET FILTER
   * =====================================================
   */

  const isWithinBudget = (
    price: number,
    budgetValue: string
  ) => {
    const normalized = budgetValue.toLowerCase();

    if (normalized.includes("under $500")) {
      return price < 500;
    }

    if (normalized.includes("$500-$1000")) {
      return price >= 500 && price <= 1000;
    }

    if (normalized.includes("$1000-$2000")) {
      return price >= 1000 && price <= 2000;
    }

    if (normalized.includes("no limit")) {
      return true;
    }

    return true;
  };

  /*
   * =====================================================
   * PRODUCT ANALYSIS
   * =====================================================
   */

  useEffect(() => {
    let cancelled = false;

    const analyzeProducts = async () => {
      try {
        console.log("🔥🔥🔥 RIVO LOADING ANALYSIS STARTED 🔥🔥🔥");

        console.log("🎯 CATEGORY:", category);
        console.log("💰 BUDGET:", budget);
        console.log("⚡ PRIORITY:", priority);
        console.log("🏷️ BRAND:", brand);

        /*
         * -------------------------------------------------
         * 1. LOAD PRODUCTS
         * -------------------------------------------------
         */

        console.log("🔥 RIVO: Fetching products...");

        const products = await getProducts();

        console.log(
          "🔥 RIVO: TOTAL PRODUCTS RECEIVED:",
          products.length
        );

        /*
         * -------------------------------------------------
         * 2. CATEGORY FILTER
         * -------------------------------------------------
         */

        const normalizedCategory =
          normalizeCategory(category);

        let matchingProducts = products.filter(
          (product: RivoProduct) =>
            normalizeCategory(product.category) ===
            normalizedCategory
        );

        console.log(
          "🔥 RIVO: AFTER CATEGORY FILTER:",
          matchingProducts.length
        );

        /*
         * -------------------------------------------------
         * 3. BUDGET FILTER
         * -------------------------------------------------
         */

        const budgetProducts =
          matchingProducts.filter(
            (product: RivoProduct) =>
              isWithinBudget(
                Number(product.price),
                budget
              )
          );

        console.log(
          "🔥 RIVO: AFTER BUDGET FILTER:",
          budgetProducts.length
        );

        /*
         * If budget gives zero products, keep category
         * products instead of showing an empty result.
         */

        if (budgetProducts.length > 0) {
          matchingProducts = budgetProducts;
        }

        /*
         * -------------------------------------------------
         * 4. BRAND FILTER
         * -------------------------------------------------
         */

        if (
          brand &&
          brand.toLowerCase() !== "any"
        ) {
          const brandProducts =
            matchingProducts.filter(
              (product: RivoProduct) =>
                product.brand
                  ?.toLowerCase()
                  .includes(
                    brand.toLowerCase()
                  )
            );

          console.log(
            "🔥 RIVO: AFTER BRAND FILTER:",
            brandProducts.length
          );

          /*
           * Only apply brand filter if it actually
           * finds products.
           */

          if (brandProducts.length > 0) {
            matchingProducts =
              brandProducts;
          }
        }

        /*
         * -------------------------------------------------
         * 5. FALLBACK
         * -------------------------------------------------
         */

        if (matchingProducts.length === 0) {
          console.log(
            "⚠️ RIVO: No exact matches found."
          );

          console.log(
            "🔥 RIVO: Using category products as fallback."
          );

          matchingProducts = products.filter(
            (product: RivoProduct) =>
              normalizeCategory(
                product.category
              ) === normalizedCategory
          );
        }

        /*
         * -------------------------------------------------
         * 6. FINAL FALLBACK
         * -------------------------------------------------
         */

        if (matchingProducts.length === 0) {
          console.log(
            "⚠️ RIVO: No category products found."
          );

          /*
           * Last resort: use the first available products.
           */

          matchingProducts =
            products.slice(0, 2);
        }

        console.log(
          "🔥 RIVO: FINAL MATCHING PRODUCTS:",
          matchingProducts.length
        );

        console.log(
          "🔥 RIVO MATCHES:",
          matchingProducts.map(
            (product) =>
              `${product.name} | ${product.brand} | $${product.price}`
          )
        );

        /*
         * -------------------------------------------------
         * 7. CONVERT PRIORITY TO AI GOAL
         * -------------------------------------------------
         */

        const userGoal =
          getUserGoal(priority);

        console.log(
          "🎯 RIVO USER GOAL:",
          userGoal
        );

        /*
         * -------------------------------------------------
         * 8. RANK PRODUCTS USING RIVO AI SCORE
         * -------------------------------------------------
         */

        const rankedProducts =
          matchingProducts
            .map((product: RivoProduct) => {
              let score = 50;

              try {
                score =
                  getProductMatchScore(
                    product,
                    userGoal as any
                  );
              } catch (error) {
                console.log(
                  "⚠️ RIVO SCORE ERROR:",
                  error
                );

                /*
                 * Safe fallback score
                 */

                score =
                  Number(product.rating || 0) *
                    10;
              }

              return {
                product,
                score,
              };
            })
            .sort(
              (a, b) =>
                b.score - a.score
            );

        console.log(
          "🔥 RIVO RANKED PRODUCTS:",
          rankedProducts.map(
            (item) =>
              `${item.product.name} → ${item.score}`
          )
        );

        /*
         * -------------------------------------------------
         * 9. SELECT TOP TWO
         * -------------------------------------------------
         */

        let product1 =
          rankedProducts[0]?.product;

        let product2 =
          rankedProducts[1]?.product;

        /*
         * If there is only one product,
         * duplicate it so ResultScreen can still
         * perform its current two-product analysis.
         */

        if (
          product1 &&
          !product2
        ) {
          product2 =
            product1;
        }

        /*
         * -------------------------------------------------
         * 10. SAFETY CHECK
         * -------------------------------------------------
         */

        if (!product1 || !product2) {
          console.log(
            "❌ RIVO: COULD NOT FIND TWO PRODUCTS"
          );

          setAnalysisDone(true);
          return;
        }

        console.log(
          "🏆 RIVO PRODUCT 1:",
          product1.name
        );

        console.log(
          "🥈 RIVO PRODUCT 2:",
          product2.name
        );

        /*
         * -------------------------------------------------
         * 11. ENCODE PRODUCTS FOR EXPO ROUTER
         * -------------------------------------------------
         */

        const product1Param =
          encodeURIComponent(
            JSON.stringify(product1)
          );

        const product2Param =
          encodeURIComponent(
            JSON.stringify(product2)
          );

        /*
         * -------------------------------------------------
         * 12. SEND EVERYTHING TO RESULT SCREEN
         * -------------------------------------------------
         */

        if (!cancelled) {
          console.log(
            "🚀 RIVO: SENDING PRODUCTS TO RESULT SCREEN"
          );

          router.replace({
            pathname:
              "/assistant/result",

            params: {
              category,
              budget,
              priority,
              brand,

              userGoal,

              product1:
                product1Param,

              product2:
                product2Param,
            },
          });
        }
      } catch (error) {
        console.log(
          "❌❌❌ RIVO LOADING ERROR ❌❌❌"
        );

        console.log(error);

        /*
         * If something goes wrong, still allow
         * the loading screen to finish instead
         * of crashing the app.
         */

        if (!cancelled) {
          setAnalysisDone(true);
        }
      }
    };

    analyzeProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  /*
   * =====================================================
   * LOADING ANIMATION
   * =====================================================
   */

  useEffect(() => {
    if (step >= messages.length) {
      return;
    }

    const timer =
      setTimeout(() => {
        setStep(
          (prev) => prev + 1
        );
      }, 450);

    return () =>
      clearTimeout(timer);
  }, [step]);

  /*
   * =====================================================
   * FALLBACK IF ANALYSIS FAILED
   * =====================================================
   */

  useEffect(() => {
    if (
      analysisDone &&
      step >= messages.length
    ) {
      console.log(
        "❌ RIVO: Analysis could not complete."
      );
    }
  }, [analysisDone, step]);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.logo}>
        🤖
      </Text>

      <Text style={styles.title}>
        RIVO AI
      </Text>

      <Text style={styles.subtitle}>
        Our AI is analyzing products based on
        your preferences.
      </Text>

      <ActivityIndicator
        size="large"
        color="#00E5FF"
        style={{
          marginBottom: 35,
        }}
      />

      <View style={styles.box}>
        {messages.map(
          (msg, index) => {
            const done =
              index < step;

            const current =
              index === step;

            return (
              <Text
                key={index}
                style={[
                  styles.message,
                  {
                    opacity:
                      done ||
                      current
                        ? 1
                        : 0.3,
                  },
                ]}
              >
                {done
                  ? "✅"
                  : current
                  ? "🔄"
                  : "⏳"}{" "}
                {msg}
              </Text>
            );
          }
        )}
      </View>

      <Text style={styles.footer}>
        AI Confidence Engine • Version 2
      </Text>
    </SafeAreaView>
  );
}

/*
 * =====================================================
 * STYLES
 * =====================================================
 */

const styles =
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor:
        "#090909",
      justifyContent:
        "center",
      alignItems:
        "center",
      padding: 24,
    },

    logo: {
      fontSize: 70,
      marginBottom: 12,
    },

    title: {
      color: "#00E5FF",
      fontSize: 34,
      fontWeight: "800",
    },

    subtitle: {
      color: "#BBBBBB",
      fontSize: 16,
      textAlign:
        "center",
      marginTop: 12,
      marginBottom: 35,
      lineHeight: 24,
    },

    box: {
      width: "100%",
      backgroundColor:
        "#171717",
      borderRadius: 18,
      padding: 20,
    },

    message: {
      color: "#FFFFFF",
      fontSize: 16,
      marginBottom: 18,
      lineHeight: 22,
    },

    footer: {
      marginTop: 35,
      color: "#666",
      fontSize: 13,
    },
  });