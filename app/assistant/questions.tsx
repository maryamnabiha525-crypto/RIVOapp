import { router } from "expo-router";
import React, { useState } from "react";
import {
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity
} from "react-native";

const questions = [
  {
    key: "category",
    title: "What are you shopping for?",
    options: ["Laptop", "Phone", "Headphones", "Smartwatch"],
  },
  {
    key: "budget",
    title: "Choose your budget",
    options: [
      "Under $500",
      "$500-$1000",
      "$1000-$2000",
      "No Limit",
    ],
  },
  {
    key: "priority",
    title: "What's most important?",
    options: [
      "Gaming",
      "Battery",
      "Performance",
      "Camera",
      "Office Work",
      "Best Value",
    ],
  },
  {
    key: "brand",
    title: "Preferred brand",
    options: [
      "Apple",
      "Samsung",
      "Dell",
      "HP",
      "Lenovo",
      "ASUS",
      "Any",
    ],
  },
];

export default function Questions() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<any>({});

  const current = questions[step];

  const selectOption = (option: string) => {
    const updated = {
      ...answers,
      [current.key]: option,
    };

    setAnswers(updated);

    if (step < questions.length - 1) {
      setStep(step + 1);
    } else {
      router.push({
        pathname: "/assistant/loading",
        params: updated,
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.progress}>
        Step {step + 1} / {questions.length}
      </Text>

      <Text style={styles.title}>{current.title}</Text>

      {current.options.map((option) => (
        <TouchableOpacity
          key={option}
          style={styles.button}
          onPress={() => selectOption(option)}
        >
          <Text style={styles.buttonText}>{option}</Text>
        </TouchableOpacity>
      ))}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#090909",
    padding: 24,
    justifyContent: "center",
  },
  progress: {
    color: "#00E5FF",
    marginBottom: 20,
    fontSize: 16,
  },
  title: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 30,
  },
  button: {
    backgroundColor: "#171717",
    padding: 18,
    borderRadius: 18,
    marginBottom: 15,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    textAlign: "center",
  },
});