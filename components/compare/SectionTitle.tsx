import React from "react";
import { Text } from "react-native";
import { styles } from "./styles";

type Props = {
  title: string;
};

export default function SectionTitle({ title }: Props) {
  return <Text style={styles.sectionTitle}>{title}</Text>;
}
