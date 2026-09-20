import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  productCard: {
    width: "43%",
    minHeight: 192,
    backgroundColor: "#161616",
    borderWidth: 1,
    borderColor: "#303030",
    borderRadius: 20,
    padding: 14,
    alignItems: "center",
    justifyContent: "center",
  },

  winningCard: {
    borderColor: "#FFD700",
    shadowColor: "#FFD700",
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 5,
  },

  icon: {
    fontSize: 52,
    marginBottom: 8,
  },

  name: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
    minHeight: 40,
  },

  price: {
    color: "#00E676",
    fontSize: 17,
    fontWeight: "800",
    marginTop: 8,
    textAlign: "center",
  },

  winnerBadge: {
    overflow: "hidden",
    color: "#111",
    backgroundColor: "#FFD700",
    fontSize: 11,
    fontWeight: "900",
    paddingVertical: 5,
    paddingHorizontal: 9,
    borderRadius: 12,
    marginTop: 10,
  },
  row: {
  flexDirection: "row",
  alignItems: "center",
  paddingVertical: 12,
},

rowBorder: {
  borderBottomWidth: StyleSheet.hairlineWidth,
  borderBottomColor: "#333",
},

rowValue: {
  width: "35%",
  color: "#FFFFFF",
  fontSize: 13,
},

rightValue: {
  textAlign: "right",
},

rowLabel: {
  width: "30%",
  textAlign: "center",
  color: "#00E5FF",
  fontSize: 12,
  fontWeight: "800",
},
sectionTitle: {
  color: "#FFFFFF",
  fontSize: 21,
  fontWeight: "900",
  marginTop: 28,
  marginBottom: 12,
},
cardSurface: {
  backgroundColor: "#171717",
  padding: 18,
  borderRadius: 18,
  marginBottom: 12,
},

cardTitle: {
  color: "#00E5FF",
  fontSize: 17,
  fontWeight: "900",
  marginBottom: 10,
},

bullet: {
  color: "#EEEEEE",
  fontSize: 14,
  lineHeight: 22,
  marginTop: 5,
},
miniTitle: {
  color: "#00E5FF",
  fontWeight: "900",
  marginTop: 14,
  marginBottom: 5,
  fontSize: 12,
  textTransform: "uppercase",
},
recommendationBlock: {
  marginTop: 18,
},

recommendationTitle: {
  color: "#00E5FF",
  fontSize: 14,
  fontWeight: "900",
  marginBottom: 6,
  textTransform: "uppercase",
},

aiText: {
  color: "#FFFFFF",
  fontSize: 15,
  lineHeight: 23,
},
meter: {
  marginBottom: 18,
},

meterHeading: {
  flexDirection: "row",
  justifyContent: "space-between",
  marginBottom: 7,
},

meterName: {
  color: "#FFFFFF",
  fontWeight: "700",
  flex: 1,
},

meterValue: {
  fontWeight: "900",
},

progressBackground: {
  height: 10,
  backgroundColor: "#303030",
  borderRadius: 10,
  overflow: "hidden",
},

progressFill: {
  height: "100%",
  borderRadius: 10,
},
aiBox: {
  marginTop: 18,
  backgroundColor: "#101817",
  borderLeftWidth: 5,
  borderLeftColor: "#00E676",
  padding: 18,
  borderRadius: 20,
},

aiTitle: {
  color: "#00E5FF",
  fontSize: 23,
  fontWeight: "900",
},

recommendedLabel: {
  color: "#AAAAAA",
  marginTop: 18,
  fontSize: 12,
  fontWeight: "700",
  textTransform: "uppercase",
},

recommendedProduct: {
  color: "#FFFFFF",
  fontSize: 23,
  fontWeight: "900",
  marginTop: 5,
},

confidenceRow: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  marginTop: 15,
  padding: 12,
  borderRadius: 12,
  backgroundColor: "#182420",
},

confidenceLabel: {
  color: "#FFFFFF",
  fontWeight: "700",
},

confidenceValue: {
  color: "#00E676",
  fontSize: 20,
  fontWeight: "900",
},
});