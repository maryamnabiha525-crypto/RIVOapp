import React from "react";
import { Text, View } from "react-native";
import { styles } from "./styles";

type Insight = {
  useCases: string[];
  pros: string[];
  cons: string[];
};

type Product = {
  name: string;
};

function MiniList({
  title,
  items,
}: {
  title: string;
  items: string[];
}) {
  return (
    <View>
      <Text style={styles.miniTitle}>{title}</Text>

      {items.map((item, index) => (
        <Text
          key={`${title}-${index}`}
          style={styles.bullet}
        >
          • {item}
        </Text>
      ))}
    </View>
  );
}

export default function InsightCard({
  product,
  insight,
}: {
  product: Product;
  insight: Insight;
}) {
  return (
    <View style={styles.cardSurface}>
      <Text style={styles.cardTitle}>
        🧠 {product.name}
      </Text>

      <MiniList title="Best for" items={insight.useCases} />
      <MiniList title="Pros" items={insight.pros} />
      <MiniList title="Cons" items={insight.cons} />
    </View>
  );
}