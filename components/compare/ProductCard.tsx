import React from "react";
import { Text, TouchableOpacity } from "react-native";
import { styles } from "./styles";

interface Product {
  id: string;
  name: string;
  price: number;
  icon: string;
}

interface Props {
  product: Product | null;
  isWinner: boolean;
  onPress: () => void;
}

export default function ProductCard({
  product,
  isWinner,
  onPress,
}: Props) {
  return (
    <TouchableOpacity
      style={[
        styles.productCard,
        isWinner && styles.winningCard,
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Text style={styles.icon}>
        {product?.icon ?? "❓"}
      </Text>

      <Text
        style={styles.name}
        numberOfLines={2}
      >
        {product?.name ?? "Choose Product"}
      </Text>

      <Text style={styles.price}>
        {product ? `$${product.price}` : "Tap to choose"}
      </Text>

      {isWinner && (
        <Text style={styles.winnerBadge}>
          🏆 WINNER
        </Text>
      )}
    </TouchableOpacity>
  );
}