import React from "react";
import { Text, View } from "react-native";
import { styles } from "./styles";

type Props = {
  title: string;
  items?: string[];
  icon: string;
};

export default function RecommendationList({
  title,
  items,
  icon,
}: Props) {
  if (!items?.length) return null;

  return (
    <View style={styles.recommendationBlock}>
      <Text style={styles.recommendationTitle}>
        {icon} {title}
      </Text>

      {items.map((item, index) => (
        <Text
          key={`${title}-${index}`}
          style={styles.aiText}
        >
          • {item}
        </Text>
      ))}
    </View>
  );
}