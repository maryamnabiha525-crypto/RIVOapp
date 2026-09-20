import React from "react";
import { Text, View } from "react-native";
import { styles } from "./styles";

type Props = {
  name: string;
  score: number;
  color: string;
};

export default function MatchMeter({
  name,
  score,
  color,
}: Props) {
  const percent = Math.max(0, Math.min(100, score));

  return (
    <View style={styles.meter}>
      <View style={styles.meterHeading}>
        <Text style={styles.meterName}>{name}</Text>
        <Text style={[styles.meterValue, { color }]}>
          {percent}%
        </Text>
      </View>

      <View style={styles.progressBackground}>
        <View
          style={[
            styles.progressFill,
            {
              backgroundColor: color,
              width: `${percent}%`,
            },
          ]}
        />
      </View>
    </View>
  );
}