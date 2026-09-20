import React from "react";
import { Text, View } from "react-native";
import { styles } from "./styles";

type Product = {
  id: string | number;
  icon: string;
  name: string;
  specs: string[];
};

export default function SpecificationCard({
  product,
}: {
  product: Product;
}) {
  return (
    <View style={styles.cardSurface}>
      <Text style={styles.cardTitle}>
        {product.icon} {product.name}
      </Text>

      {product.specs.map((spec, index) => (
        <Text
          key={`${product.id}-${index}`}
          style={styles.bullet}
        >
          • {spec}
        </Text>
      ))}
    </View>
  );
}