import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import SearchBar from "../../components/SearchBar";
import { products } from "../../data/products";

export default function HomeScreen() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const router = useRouter();

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.brand.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });
  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>

        <Text style={styles.greeting}>👋 Welcome</Text>

        <Text style={styles.logo}>RIVO AI</Text>

        <SearchBar
          value={search}
          onChangeText={setSearch}
        />

        <Text style={styles.heading}>🔥 Categories</Text>

        <View style={styles.grid}>
          <TouchableOpacity
            style={styles.categoryCard}
            onPress={() => setSelectedCategory("All")}
          >
            <Text style={styles.categoryIcon}>🛍️</Text>
            <Text style={styles.categoryText}>All</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.categoryCard}
            onPress={() => setSelectedCategory("Laptop")}
          >
            <Text style={styles.categoryIcon}>💻</Text>
            <Text style={styles.categoryText}>Laptops</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.categoryCard}
            onPress={() => setSelectedCategory("Phone")}
          >
            <Text style={styles.categoryIcon}>📱</Text>
            <Text style={styles.categoryText}>Phones</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.categoryCard}
            onPress={() => setSelectedCategory("Headphones")}
          >
            <Text style={styles.categoryIcon}>🎧</Text>
            <Text style={styles.categoryText}>Audio</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.categoryCard}
            onPress={() => setSelectedCategory("Watch")}
          >
            <Text style={styles.categoryIcon}>⌚</Text>
            <Text style={styles.categoryText}>Watches</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.heading}>⭐ Trending Products</Text>

        {filteredProducts.map((product) => (
          <TouchableOpacity
            key={product.id}
            style={styles.productCard}
            onPress={() => {
              router.push({
                pathname: "/product",
                params: {
                  name: product.name,
                  price: `$${product.price}`,
                  icon: product.icon,
                },
              });
            }}
          >
            <Text style={styles.productIcon}>
              {product.icon}
            </Text>

            <View style={styles.productInfo}>
              <Text style={styles.productName}>
                {product.name}
              </Text>

              <Text style={styles.rating}>
                ⭐ {product.rating}
              </Text>

              <Text style={styles.productPrice}>
                ${product.price}
              </Text>

              <Text
                style={{
                  color: "#AAAAAA",
                  fontSize: 13,
                  marginTop: 4,
                }}
              >
                {product.brand}
              </Text>
            </View>

            <View style={{ alignItems: "center" }}>
  <Text style={styles.arrow}>→</Text>

  <TouchableOpacity
    style={{
      marginTop: 10,
      backgroundColor: "#00E5FF",
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 10,
    }}
    onPress={() => router.push("/compare")}
  >
    <Text
      style={{
        color: "#000",
        fontWeight: "700",
        fontSize: 12,
      }}
    >
      Compare
    </Text>
  </TouchableOpacity>
</View>
          </TouchableOpacity>
        ))}

        {filteredProducts.length === 0 && (
          <View
            style={{
              alignItems: "center",
              marginTop: 40,
            }}
          >
            <Text
              style={{
                color: "#888",
                fontSize: 18,
              }}
            >
              No products found 🔍
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#090909",
  },
  heading: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "700",
    marginTop: 30,
    marginBottom: 15,
  },

  content: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 40,
  },

  greeting: {
    color: "#AAAAAA",
    fontSize: 16,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  logo: {
    color: "#00E5FF",
    fontSize: 38,
    fontWeight: "bold",
    marginTop: 5,
  },

  tagline: {
    color: "#CCCCCC",
    fontSize: 16,
    marginTop: 5,
    marginBottom: 20,
  },

  sectionTitle: {
    color: "white",
    fontSize: 22,
    fontWeight: "700",
    marginTop: 25,
    marginBottom: 15,
  },

  categoryContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  categoryCard: {
    width: "48%",
    backgroundColor: "#171717",
    borderRadius: 18,
    padding: 20,
    alignItems: "center",
    marginBottom: 15,
  },

  categoryIcon: {
    fontSize: 40,
  },
  rating: {
    color: "#FFD700",
    fontSize: 14,
    marginTop: 5,
  },

  categoryText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
    marginTop: 10,
  },


  productCard: {
    backgroundColor: "#171717",
    borderRadius: 18,
    padding: 18,
    marginBottom: 15,
    flexDirection: "row",
    alignItems: "center",
  },

  productIcon: {
    fontSize: 45,
    marginRight: 15,
  },

  productInfo: {
    flex: 1,
  },

  productName: {
    color: "white",
    fontSize: 18,
    fontWeight: "700",
  },

  productPrice: {
    color: "#00E676",
    fontSize: 17,
    marginTop: 6,
    fontWeight: "600",
  },

  arrow: {
    color: "#00E5FF",
    fontSize: 28,
  },
});