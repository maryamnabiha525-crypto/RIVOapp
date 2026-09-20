import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { getRivoRecommendation } from "../../utils/rivoAI";

export default function ResultScreen() {
  const params = useLocalSearchParams();

  const parseProduct = (value: any) => {
    try {
      if (!value) return null;

      if (typeof value === "object") {
        return value;
      }

      return JSON.parse(decodeURIComponent(String(value)));
    } catch {
      try {
        return JSON.parse(String(value));
      } catch {
        return null;
      }
    }
  };

  const product1 = useMemo(
    () => parseProduct(params.product1),
    [params.product1]
  );

  const product2 = useMemo(
    () => parseProduct(params.product2),
    [params.product2]
  );

  const userGoal = String(
    params.userGoal || params.goal || "student"
  ) as any;

 const recommendation = useMemo(() => {
  console.log("🔥🔥🔥 RIVO RESULT SCREEN IS RUNNING 🔥🔥🔥");

  console.log("🔥 RIVO PRODUCT 1:", product1);
  console.log("🔥 RIVO PRODUCT 2:", product2);
  console.log("🔥 RIVO USER GOAL:", userGoal);

  if (!product1 || !product2) {
    console.log("❌ RIVO RESULT: PRODUCT MISSING");

    if (!product1) {
      console.log("❌ PRODUCT 1 IS MISSING");
    }

    if (!product2) {
      console.log("❌ PRODUCT 2 IS MISSING");
    }

    return null;
  }

  try {
    console.log("🔥 RIVO: STARTING PRODUCT ANALYSIS");

    console.log(
      "📦 Product 1:",
      product1?.name || "Unknown"
    );

    console.log(
      "📦 Product 2:",
      product2?.name || "Unknown"
    );

    console.log(
      "🎯 Goal:",
      userGoal
    );

    const result = getRivoRecommendation(
      product1,
      product2,
      userGoal
    );

    console.log("✅ RIVO: ANALYSIS COMPLETE");

    console.log(
      "🏆 Winner:",
      result?.winner?.name
    );

    console.log(
      "📊 Winner Score:",
      result?.winnerScore
    );

    console.log(
      "📊 Loser Score:",
      result?.loserScore
    );

    console.log(
      "🎯 Confidence:",
      result?.confidence
    );

    return result;

  } catch (error) {

    console.log(
      "❌❌❌ RIVO ANALYSIS ERROR ❌❌❌"
    );

    console.log(error);

    return null;
  }

}, [product1, product2, userGoal]);
if (!recommendation) {
  return (
    <View style={styles.errorContainer}>
      <Text style={styles.errorEmoji}>🤖</Text>

      <Text style={styles.errorTitle}>
        RIVO couldn't analyze the products
      </Text>

      <Text style={styles.errorText}>
        Please go back and select two products again.
      </Text>

      <Pressable
        style={styles.primaryButton}
        onPress={() => router.back()}
      >
        <Text style={styles.primaryButtonText}>
          ← Go Back
        </Text>
      </Pressable>
    </View>
  );
}
const {
  winner,
  loser,
  winnerScore,
  loserScore,
  confidence,
  verdict,
  reasons,
  bestFor,
  avoidIf,
  buyingAdvice,
  smartExplanation,
} = recommendation;

  const advantage = Math.abs(
    winnerScore - loserScore
  );

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backText}>‹</Text>
        </Pressable>

        <Text style={styles.headerTitle}>
          RIVO AI Verdict
        </Text>
        <View style={styles.recommendationBadge}>
  <Text style={styles.recommendationBadgeText}>
    ✨ RIVO'S TOP RECOMMENDATION
  </Text>
</View>

        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HERO */}
        <View style={styles.hero}>
          <Text style={styles.brain}>🧠</Text>

          <Text style={styles.heroTitle}>
            RIVO AI Verdict
          </Text>

          <Text style={styles.heroSubtitle}>
            Personalized recommendation based on
            your shopping preferences.
          </Text>
        </View>

        {/* REQUIREMENTS */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            🎯 Your Requirements
          </Text>

          <Text style={styles.requirementText}>
            {winner?.category || "Product"} • {userGoal}
          </Text>
        </View>

        {/* WINNER */}
        <View style={styles.winnerCard}>
          <Text style={styles.sectionTitle}>
            🏆 Recommended Choice
          </Text>

          <Text style={styles.productEmoji}>
            💻
          </Text>

          <Text style={styles.winnerName}>
            {winner?.name || "Unknown Product"}
          </Text>

          <Text style={styles.brand}>
            {winner?.brand || "Unknown Brand"}
          </Text>

          <Text style={styles.price}>
            {winner?.price !== undefined
              ? `$${Number(winner.price).toLocaleString()}`
              : "Price unavailable"}
          </Text>

          <View style={styles.scoreRow}>
            <View style={styles.scoreBox}>
              <Text style={styles.scoreNumber}>
                {winnerScore}
              </Text>

              <Text style={styles.scoreLabel}>
                RIVO Match
              </Text>
            </View>

            <View style={styles.scoreBox}>
              <Text style={styles.confidenceNumber}>
                {confidence}%
              </Text>

              <Text style={styles.scoreLabel}>
                Confidence
              </Text>
            </View>
          </View>
        </View>

        {/* COMPARISON */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            ⚔️ Winner vs Alternative
          </Text>

          <View style={styles.comparisonRow}>
            <View style={styles.productBox}>
              <Text style={styles.medal}>
                🥇
              </Text>

              <Text style={styles.productName}>
                {winner?.name || "Winner"}
              </Text>

              <Text style={styles.productScore}>
                {winnerScore}
              </Text>

              <Text style={styles.muted}>
                Match Score
              </Text>
            </View>

            <Text style={styles.vs}>
              VS
            </Text>

            <View style={styles.productBox}>
              <Text style={styles.medal}>
                🥈
              </Text>

              <Text style={styles.productName}>
                {loser?.name || "Alternative"}
              </Text>

              <Text style={styles.productScore}>
                {loserScore}
              </Text>

              <Text style={styles.muted}>
                Match Score
              </Text>
            </View>
          </View>

          <View style={styles.advantageBox}>
            <Text style={styles.advantageTitle}>
              RIVO Advantage: +{advantage} points
            </Text>

            <Text style={styles.advantageText}>
              RIVO found a meaningful advantage.
            </Text>
          </View>
        </View>

        {/* WHY WINNER WON */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            🔎 Why RIVO Chose It
          </Text>

          {reasons?.map(
            (reason: string, index: number) => (
              <Text
                key={`${reason}-${index}`}
                style={styles.reason}
              >
                {reason}
              </Text>
            )
          )}
        </View>
                  {/* SMART AI EXPLANATION */}
        <View style={styles.smartExplanationCard}>
          <Text style={styles.sectionTitle}>
            🧠 Why RIVO Chose This
          </Text>

          <Text style={styles.smartExplanationText}>
            {smartExplanation ||
              "RIVO selected this product because it provides the strongest overall balance for your requirements."}
          </Text>
        </View>

        {/* RIVO REASONING */}
        <View style={styles.reasoningCard}>
          <Text style={styles.sectionTitle}>
            🤖 RIVO's Reasoning
          </Text>

          <Text style={styles.reasoningText}>
            You prioritized {userGoal}. RIVO compared
            the products based on the factors that
            matter most for this type of purchase.
          </Text>

          <Text style={styles.reasoningText}>
            {winner?.name || "The recommended product"}{" "}
            scored {winnerScore}/100 compared with{" "}
            {loser?.name || "the alternative"} at{" "}
            {loserScore}/100.
          </Text>
        </View>

        {/* BEST FOR */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            🎯 Best For
          </Text>

          {bestFor?.map(
            (item: string, index: number) => (
              <Text
                key={`${item}-${index}`}
                style={styles.bullet}
              >
                • {item}
              </Text>
            )
          )}
        </View>

        {/* PRODUCT DETAILS */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            📦 Product Details
          </Text>

          {winner?.description && (
            <Text style={styles.description}>
              {winner.description}
            </Text>
          )}

          <DetailRow
            label="Brand"
            value={winner?.brand}
          />

          <DetailRow
            label="Category"
            value={winner?.category}
          />

          <DetailRow
            label="Rating"
            value={
              winner?.rating !== undefined
                ? `${winner.rating}/5`
                : undefined
            }
          />

          <DetailRow
            label="Stock"
            value={winner?.stock}
          />

          {winner?.discount !== undefined && (
            <DetailRow
              label="Discount"
              value={`${winner.discount}%`}
            />
          )}

          {winner?.weight !== undefined && (
            <DetailRow
              label="Weight"
              value={winner.weight}
            />
          )}
        </View>

        {/* AVOID IF */}
        <View style={styles.warningCard}>
          <Text style={styles.sectionTitle}>
            ⚠️ Avoid If
          </Text>

          {avoidIf?.map(
            (item: string, index: number) => (
              <Text
                key={`${item}-${index}`}
                style={styles.warningBullet}
              >
                • {item}
              </Text>
            )
          )}
        </View>

        {/* BUYING ADVICE */}
        <View style={styles.adviceCard}>
          <Text style={styles.sectionTitle}>
            💰 RIVO Buying Advice
          </Text>

          <Text style={styles.adviceText}>
            {buyingAdvice}
          </Text>
        </View>

        {/* FINAL VERDICT */}
        <View style={styles.verdictCard}>
          <Text style={styles.sectionTitle}>
            📝 AI Summary
          </Text>

          <Text style={styles.verdictText}>
            {verdict}
          </Text>
        </View>

        {/* BUTTON */}
        <Pressable
          style={styles.primaryButton}
          onPress={() => router.back()}
        >
          <Text style={styles.primaryButtonText}>
            🔄 Ask RIVO Again
          </Text>
        </Pressable>

        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
}

/* =====================================================
   DETAIL ROW
===================================================== */

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: any;
}) {
  if (
    value === undefined ||
    value === null ||
    value === ""
  ) {
    return null;
  }

  let displayValue = value;

  if (typeof value === "object") {
    displayValue = JSON.stringify(value);
  }

  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailText}>
        ✓ {label}
      </Text>

      <Text style={styles.detailValue}>
        {String(displayValue)}
      </Text>
    </View>
  );
}

/* =====================================================
   STYLES
===================================================== */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#050505",
  },

  header: {
    height: 70,
    backgroundColor: "#111111",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#222222",
  },

  backButton: {
    width: 45,
    height: 45,
    justifyContent: "center",
    alignItems: "center",
  },

  headerSpacer: {
    width: 45,
  },

  backText: {
    color: "#FFFFFF",
    fontSize: 42,
    fontWeight: "300",
    lineHeight: 42,
  },

  headerTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
  },

  scrollContent: {
    padding: 18,
    paddingTop: 25,
  },

  hero: {
    alignItems: "center",
    paddingVertical: 25,
  },

  brain: {
    fontSize: 72,
    marginBottom: 8,
  },

  heroTitle: {
    color: "#00D9FF",
    fontSize: 34,
    fontWeight: "800",
    textAlign: "center",
  },

  heroSubtitle: {
    color: "#AAAAAA",
    fontSize: 16,
    lineHeight: 25,
    textAlign: "center",
    marginTop: 10,
    maxWidth: 350,
  },

  card: {
    backgroundColor: "#151515",
    borderRadius: 28,
    padding: 24,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#282828",
  },

  winnerCard: {
    backgroundColor: "#151515",
    borderRadius: 28,
    padding: 25,
    marginBottom: 18,
    borderWidth: 2,
    borderColor: "#00D9FF",
  },

  reasoningCard: {
    backgroundColor: "#0D0D0D",
    borderRadius: 28,
    padding: 25,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#303030",
  },

  warningCard: {
    backgroundColor: "#211900",
    borderRadius: 28,
    padding: 25,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#403200",
  },

  adviceCard: {
    backgroundColor: "#082119",
    borderRadius: 28,
    padding: 25,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#0C4635",
  },

  verdictCard: {
    backgroundColor: "#151515",
    borderRadius: 28,
    padding: 25,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#303030",
  },

  sectionTitle: {
    color: "#00D9FF",
    fontSize: 25,
    fontWeight: "800",
    marginBottom: 18,
  },

  requirementText: {
    color: "#FFFFFF",
    fontSize: 18,
    lineHeight: 28,
    textTransform: "capitalize",
  },

  productEmoji: {
    fontSize: 62,
    marginTop: 5,
    marginBottom: 10,
  },

  winnerName: {
    color: "#FFFFFF",
    fontSize: 30,
    lineHeight: 38,
    fontWeight: "800",
  },

  brand: {
    color: "#999999",
    fontSize: 18,
    marginTop: 5,
  },

  price: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "800",
    marginTop: 15,
  },

  scoreRow: {
    flexDirection: "row",
    marginTop: 22,
  },

  scoreBox: {
    flex: 1,
    backgroundColor: "#202020",
    borderRadius: 20,
    padding: 18,
    alignItems: "center",
    marginHorizontal: 7,
  },

  scoreNumber: {
    color: "#00D9FF",
    fontSize: 38,
    fontWeight: "800",
  },

  confidenceNumber: {
    color: "#00E676",
    fontSize: 38,
    fontWeight: "800",
  },

  scoreLabel: {
    color: "#999999",
    fontSize: 14,
    marginTop: 4,
    textAlign: "center",
  },

  comparisonRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  productBox: {
    flex: 1,
    backgroundColor: "#202020",
    borderRadius: 22,
    padding: 18,
    alignItems: "center",
    minHeight: 200,
    justifyContent: "center",
  },

  medal: {
    fontSize: 34,
    marginBottom: 8,
  },

  productName: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
    textAlign: "center",
    lineHeight: 23,
  },

  productScore: {
    color: "#00D9FF",
    fontSize: 34,
    fontWeight: "800",
    marginTop: 12,
  },

  muted: {
    color: "#888888",
    fontSize: 13,
    marginTop: 4,
  },

  vs: {
    color: "#777777",
    fontSize: 18,
    fontWeight: "800",
    marginHorizontal: 8,
  },

  advantageBox: {
    backgroundColor: "#08251A",
    borderRadius: 20,
    padding: 20,
    marginTop: 22,
    alignItems: "center",
  },

  advantageTitle: {
    color: "#00E676",
    fontSize: 21,
    fontWeight: "800",
    textAlign: "center",
  },

  advantageText: {
    color: "#AAAAAA",
    fontSize: 14,
    marginTop: 7,
  },

  reason: {
    color: "#FFFFFF",
    fontSize: 17,
    lineHeight: 28,
    marginBottom: 10,
  },

  reasoningText: {
    color: "#CCCCCC",
    fontSize: 17,
    lineHeight: 29,
    marginBottom: 15,
  },

  bullet: {
    color: "#FFFFFF",
    fontSize: 17,
    lineHeight: 28,
    marginBottom: 8,
  },

  description: {
    color: "#EEEEEE",
    fontSize: 17,
    lineHeight: 29,
    marginBottom: 20,
  },

  detailRow: {
    marginBottom: 13,
  },

  detailText: {
    color: "#00E676",
    fontSize: 16,
    lineHeight: 25,
  },

  detailValue: {
    color: "#FFFFFF",
    fontSize: 16,
    lineHeight: 25,
    marginLeft: 27,
  },

  warningBullet: {
    color: "#FFFFFF",
    fontSize: 17,
    lineHeight: 29,
    marginBottom: 8,
  },

  adviceText: {
    color: "#FFFFFF",
    fontSize: 18,
    lineHeight: 30,
  },

  verdictText: {
    color: "#FFFFFF",
    fontSize: 18,
    lineHeight: 30,
  },

  primaryButton: {
    backgroundColor: "#00D9FF",
    borderRadius: 24,
    paddingVertical: 20,
    alignItems: "center",
    marginTop: 5,
  },

  primaryButtonText: {
    color: "#000000",
    fontSize: 19,
    fontWeight: "800",
  },

  bottomSpace: {
    height: 50,
  },

  errorContainer: {
    flex: 1,
    backgroundColor: "#050505",
    justifyContent: "center",
    alignItems: "center",
    padding: 30,
  },

  errorEmoji: {
    fontSize: 65,
    marginBottom: 20,
  },

  errorTitle: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "800",
    textAlign: "center",
  },

  errorText: {
    color: "#999999",
    fontSize: 17,
    textAlign: "center",
    lineHeight: 26,
    marginTop: 12,
    marginBottom: 25,
  },
    smartExplanationCard: {
    backgroundColor: "#071B20",
    borderRadius: 28,
    padding: 25,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#00D9FF",
  },

  smartExplanationText: {
    color: "#FFFFFF",
    fontSize: 18,
    lineHeight: 30,
  },
  recommendationBadge: {
  alignSelf: "center",
  borderWidth: 1,
  borderColor: "#00E5FF",
  borderRadius: 20,
  paddingHorizontal: 16,
  paddingVertical: 8,
  marginTop: 10,
  marginBottom: 18,
},

recommendationBadgeText: {
  color: "#00E5FF",
  fontSize: 12,
  fontWeight: "800",
  letterSpacing: 1,
},
});