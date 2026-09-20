import React from "react";
import { Text, View } from "react-native";
import { styles } from "./styles";

type Props = {
  title: string;
  text?: string;
};

export default function RecommendationBlock({
  title,
  text,
}: Props) {
  if (!text) return null;

  return (
    <View style={styles.recommendationBlock}>
      <Text style={styles.recommendationTitle}>
        {title}
      </Text>

      <Text style={styles.aiText}>
        {text}
      </Text>
    </View>
  );
}