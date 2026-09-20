import React from "react";
import { StyleSheet, Text, View } from "react-native";

type ChatBubbleProps = {
  message: string;
  sender: "user" | "bot";
};

export default function ChatBubble({
  message,
  sender,
}: ChatBubbleProps) {
  const isUser = sender === "user";

  return (
    <View
      style={[
        styles.container,
        isUser ? styles.userContainer : styles.botContainer,
      ]}
    >
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    maxWidth: "80%",
    padding: 14,
    borderRadius: 18,
    marginVertical: 8,
  },

  userContainer: {
    alignSelf: "flex-end",
    backgroundColor: "#00E5FF",
  },

  botContainer: {
    alignSelf: "flex-start",
    backgroundColor: "#1E1E1E",
  },

  text: {
    color: "#FFFFFF",
    fontSize: 16,
    lineHeight: 22,
  },
});