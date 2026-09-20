import React from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
} from "react-native";

import { useRouter } from "expo-router";
import { products } from "../data/products";

export default function CompareSelectScreen() {

  const router = useRouter();

  const chooseProduct = (product: any) => {

    console.log("Selected:", product.name);

    // temporary test
    router.back();

  };


  return (

    <ScrollView style={styles.container}>

      <Text style={styles.title}>
        Choose Product to Compare
      </Text>


      {products.map((product) => (

        <TouchableOpacity
          key={product.id}
          style={styles.card}
          onPress={() => chooseProduct(product)}
        >

          <Text style={styles.product}>
            {product.icon} {product.name}
          </Text>

          <Text style={styles.price}>
            ${product.price}
          </Text>

        </TouchableOpacity>

      ))}


    </ScrollView>

  );
}


const styles = StyleSheet.create({

  container:{
    flex:1,
    backgroundColor:"#090909",
    padding:20,
  },


  title:{
    color:"#00E5FF",
    fontSize:28,
    fontWeight:"bold",
    marginTop:60,
    marginBottom:30,
    textAlign:"center",
  },


  card:{
    backgroundColor:"#171717",
    padding:20,
    borderRadius:18,
    marginBottom:15,
  },


  product:{
    color:"white",
    fontSize:18,
    fontWeight:"700",
  },


  price:{
    color:"#00E676",
    fontSize:16,
    marginTop:8,
  },

});