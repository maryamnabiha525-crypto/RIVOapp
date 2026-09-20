import React from "react";
import { Text, View } from "react-native";
import { styles } from "./styles";

type Props = {
  label: string;
  left: string;
  right: string;
  last?: boolean;
};

export default  function ComparisonRow({
  label,
  left,
  right,
  last = false,
}: Props) {
  return (
    <View style={[styles.row, !last && styles.rowBorder]}>
      <Text style={styles.rowValue}>{left}</Text>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, styles.rightValue]}>
        {right}
      </Text>
    </View>
  );
}