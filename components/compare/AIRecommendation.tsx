import React from "react";
import { Text, View } from "react-native";
import RecommendationBlock from "./RecommendationBlock";
import RecommendationList from "./RecommendationList";
import { styles } from "./styles";

type Props = {
  recommendation: any;
};

export default function AIRecommendation({
  recommendation,
}: Props) {
  return (
    <View style={styles.aiBox}>
      <Text style={styles.aiTitle}>🧠 RIVO AI Verdict</Text>

      <Text style={styles.recommendedLabel}>
        Recommended choice
      </Text>

      <Text style={styles.recommendedProduct}>
        🏆 {recommendation.winner.name}
      </Text>

      <View style={styles.confidenceRow}>
        <Text style={styles.confidenceLabel}>
          AI confidence
        </Text>

        <Text style={styles.confidenceValue}>
          {recommendation.confidence}%
        </Text>
      </View>

      <RecommendationBlock
        title="Verdict"
        text={recommendation.verdict}
      />

      <RecommendationList
        title="Best for"
        items={recommendation.bestFor}
        icon="🎯"
      />

      <RecommendationList
        title="Avoid if"
        items={recommendation.avoidIf}
        icon="⚠️"
      />

      <RecommendationBlock
        title="Buying advice"
        text={recommendation.buyingAdvice}
      />

      <RecommendationList
        title="Why RIVO chose this"
        items={recommendation.reasons}
        icon="✓"
      />
    </View>
  );
}