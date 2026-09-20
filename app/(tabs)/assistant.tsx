import { router } from "expo-router";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

export default function AssistantScreen() {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#090909",
      }}
    >
      <Text
        style={{
          color: "#00E5FF",
          fontSize: 30,
          fontWeight: "bold",
          marginBottom: 30,
        }}
      >
        RIVO AI Assistant
      </Text>

      <TouchableOpacity
        onPress={() => router.push("/assistant/questions")}
        style={{
          backgroundColor: "#00E5FF",
          paddingHorizontal: 30,
          paddingVertical: 15,
          borderRadius: 15,
        }}
      >
        <Text
          style={{
            color: "#000",
            fontWeight: "700",
            fontSize: 18,
          }}
        >
          Start Assistant
        </Text>
      </TouchableOpacity>
    </View>
  );
}