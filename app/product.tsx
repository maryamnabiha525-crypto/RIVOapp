import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { products } from "../data/products";

export default function ProductScreen() {
  const router = useRouter();
  const { name } = useLocalSearchParams();

  const product = products.find((item) => item.name === name);

  if (!product) {
    return (
      <View style={styles.container}>
        <Text style={styles.notFound}>
          Product not found
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.image}>
        {product.icon}
      </Text>

      <Text style={styles.title}>
        {product.name}
      </Text>

      <Text style={styles.brand}>
        {product.brand}
      </Text>

      <Text style={styles.rating}>
        ⭐ {product.rating} ({product.reviews} Reviews)
      </Text>

      <Text style={styles.price}>
        ${product.price}
      </Text>

      <View
        style={[
          styles.stockBox,
          {
            backgroundColor: product.inStock
              ? "#0E3D22"
              : "#4A1111",
          },
        ]}
      >
        <Text style={styles.stockText}>
          {product.inStock ? "✅ In Stock" : "❌ Out of Stock"}
        </Text>
      </View>

      <Text style={styles.descriptionTitle}>
        Description
      </Text>

      <Text style={styles.description}>
        {product.description}
      </Text>

      <View style={styles.specs}>
        <Text style={styles.specHeading}>
          Specifications
        </Text>

        {product.specs.map((spec, index) => (
          <Text
            key={index}
            style={styles.spec}
          >
            • {spec}
          </Text>
        ))}
      </View>

      <TouchableOpacity style={styles.buyButton}>
        <Text style={styles.buyText}>
          Buy Now
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
  style={styles.compareButton}
  onPress={() =>
  router.push({
    pathname: "/compare",
    params: {
      productName: product.name,
      fromProduct: "true",
    },
  })
}
>
  <Text style={styles.compareText}>
    Compare Product
  </Text>
</TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#090909",
  },

  content: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 40,
    alignItems: "center",
  },

  image: {
    fontSize: 110,
  },

  title: {
    color: "#FFF",
    fontSize: 30,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 10,
  },

  brand: {
    color: "#00E5FF",
    fontSize: 18,
    marginTop: 8,
  },

  rating: {
    color: "#FFD700",
    fontSize: 18,
    marginTop: 12,
  },

  price: {
    color: "#00E676",
    fontSize: 36,
    fontWeight: "bold",
    marginTop: 15,
  },

  stockBox: {
    marginTop: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },

  stockText: {
    color: "white",
    fontWeight: "700",
  },

  descriptionTitle: {
    color: "#FFF",
    fontSize: 22,
    fontWeight: "700",
    alignSelf: "flex-start",
    marginTop: 30,
  },

  description: {
    color: "#CCC",
    fontSize: 16,
    marginTop: 10,
    lineHeight: 24,
    alignSelf: "flex-start",
  },

  specs: {
    width: "100%",
    marginTop: 30,
    backgroundColor: "#171717",
    borderRadius: 18,
    padding: 20,
  },

  specHeading: {
    color: "#00E5FF",
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 15,
  },

  spec: {
    color: "#FFF",
    fontSize: 17,
    marginBottom: 10,
  },

  buyButton: {
    width: "100%",
    backgroundColor: "#00E5FF",
    padding: 18,
    borderRadius: 18,
    marginTop: 30,
  },

  buyText: {
    color: "#000",
    textAlign: "center",
    fontSize: 20,
    fontWeight: "bold",
  },

  notFound: {
    color: "white",
    fontSize: 22,
    marginTop: 100,
    textAlign: "center",
  },
  compareButton: {
  width: "100%",
  backgroundColor: "#171717",
  padding: 18,
  borderRadius: 18,
  marginTop: 15,
},

compareText: {
  color: "#FFFFFF",
  textAlign: "center",
  fontSize: 18,
  fontWeight: "700",
},
});