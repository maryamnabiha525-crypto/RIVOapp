import React from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type ProductCardProps = {
  icon: string;
  name: string;
  price: string;
  rating: string;

  onCompare: () => void;
};

export default function ProductCard({
  icon,
  name,
  price,
  rating,
  onCompare,
}: 
 ProductCardProps) {
  return (
    <View style={styles.card}>
     <Text style={styles.name}>
  {icon} {name}
</Text>
      <Text style={styles.rating}>
        ⭐ {rating}
      </Text>

      <Text style={styles.price}>
        💲 {price}
      </Text>

     <TouchableOpacity style={styles.viewButton}>
  <Text style={styles.viewText}>
    View Product →
  </Text>
</TouchableOpacity>


<TouchableOpacity
  style={styles.compareButton}
  onPress={onCompare}
>
  <Text style={styles.compareText}>
    ⚖️ Add to Compare
  </Text>
</TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#1A1A1A",
    borderRadius: 18,
    padding: 16,
    marginTop: 15,
  },

  name: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },

  rating: {
    color: "#FFD700",
    fontSize: 16,
    marginTop: 8,
    textAlign: "center",
  },

  price: {
    color: "#00E676",
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 8,
    textAlign: "center",
  },

    viewButton: {
    marginTop: 18,
    backgroundColor: "#00E5FF",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },

  viewText: {
    color: "#000",
    fontWeight: "700",
    fontSize: 17,
  },
  compareButton: {
  marginTop: 12,
  backgroundColor: "#171717",
  borderWidth: 1,
  borderColor: "#00E5FF",
  paddingVertical: 12,
  borderRadius: 14,
  alignItems: "center",
},

compareText: {
  color: "#00E5FF",
  fontWeight: "700",
  fontSize: 16,
},

});