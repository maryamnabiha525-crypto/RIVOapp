import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import {
  ParsedRequirements,
  Product,
  recommendForRequirements,
} from "../../utils/requirementRecommendation";

import {
  analyzeUserRequest,
  UserPreference,
} from "../../utils/userPreferenceEngine";

type ChatMessage = {
  id: string;
  sender: "ai" | "user";
  text: string;
  product?: Product;
  alternatives?: Product[];
  preference?: UserPreference;
};

const suggestions = [
  "I need a laptop for university and coding under $800",
  "Best gaming phone under $900",
  "I want noise-cancelling headphones for work under $400",
  "Recommend a smartwatch for fitness under $350",
];

export default function ChatScreen() {
  const router = useRouter();

  const scrollViewRef =
    useRef<ScrollView>(null);

  const [message, setMessage] =
    useState("");

  const [isThinking, setIsThinking] =
    useState(false);

  /*
   * =====================================================
   * RIVO SHOPPING MEMORY
   * =====================================================
   *
   * This stores the current shopping context.
   *
   * Example:
   *
   * First message:
   * "I need a laptop for university under $800"
   *
   * shopping context becomes:
   * category = laptop
   * goal = student
   * budget = 800
   *
   * Then:
   * "something cheaper"
   *
   * RIVO can keep:
   * category = laptop
   * goal = student
   *
   * instead of searching every product.
   */

  const [
    previousRequirements,
    setPreviousRequirements,
  ] =
    useState<
      ParsedRequirements | undefined
    >(undefined);

  const [messages, setMessages] =
    useState<ChatMessage[]>([
      {
        id: "welcome",
        sender: "ai",
        text:
          "👋 Hello! I’m RIVO, your AI shopping assistant.\n\n" +
          "Tell me what you need, how you will use it, " +
          "and your budget.\n\n" +
          "Example: “I need a laptop for university and coding under $800.”",
      },
    ]);

  /* =====================================================
     SCROLL
  ===================================================== */

  const scrollToEnd = () => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({
        animated: true,
      });
    }, 80);
  };

  /* =====================================================
     SEND MESSAGE
  ===================================================== */

  const sendMessage = () => {
  const request = message.trim();

  if (!request || isThinking) {
    return;
  }

  const userMessage: ChatMessage = {
    id: `user-${Date.now()}`,
    sender: "user",
    text: request,
  };

  setMessages((current) => [
    ...current,
    userMessage,
  ]);

  setMessage("");
  setIsThinking(true);

  scrollToEnd();

  setTimeout(() => {
    try {
      console.log(
        "🔥🔥🔥 RIVO CHAT ANALYSIS START 🔥🔥🔥"
      );

      console.log(
        "📝 USER REQUEST:",
        request
      );

      console.log(
        "🧠 PREVIOUS SHOPPING CONTEXT:",
        previousRequirements
      );

      /* =================================================
         STEP 1 — ANALYZE USER REQUEST
      ================================================= */

      const preference =
        analyzeUserRequest(request);

      console.log(
        "🎯 RIVO PREFERENCE:",
        preference
      );

      /* =================================================
         STEP 2 — RECOMMEND PRODUCT
         
         IMPORTANT:
         Pass previous shopping context.
      ================================================= */

      const result =
        recommendForRequirements(
          request,
          previousRequirements
        );

      console.log(
        "📦 RIVO REQUIREMENT RESULT:",
        result
      );

      console.log(
        "📦 FINAL CATEGORY:",
        result.requirements.category
      );

      /* =================================================
         STEP 3 — UPDATE SHOPPING MEMORY
      ================================================= */

      setPreviousRequirements(
        result.requirements
      );

      console.log(
        "💾 UPDATED SHOPPING CONTEXT:",
        result.requirements
      );

      /* =================================================
         STEP 4 — BEST PRODUCT
      ================================================= */

      const best =
        result.recommendation;

      /* =================================================
         STEP 5 — EXPLANATION
      ================================================= */

      let explanation =
        result.message;

      if (best) {
        explanation +=
          "\n\nWhy it fits:\n" +
          best.reasons
            .map(
              (reason) =>
                `• ${reason}`
            )
            .join("\n");
      }

      /* =================================================
         STEP 6 — UNDERSTANDING
      ================================================= */

      const understanding =
        buildUnderstandingText(
          preference,
          result.requirements,
          previousRequirements
        );

      explanation +=
        `\n\n🧠 What I understood:\n${understanding}`;

      /* =================================================
         STEP 7 — AI MESSAGE
      ================================================= */

      setMessages((current) => [
        ...current,
        {
          id: `rivo-${Date.now()}`,
          sender: "ai",
          text: explanation,
          product: best?.product,
          alternatives:
            result.alternatives.map(
              (item) =>
                item.product
            ),
          preference,
        },
      ]);

      console.log(
        "🏆 RIVO RECOMMENDED:",
        best?.product.name
      );

      console.log(
        "🏷️ RIVO CATEGORY:",
        best?.product.category
      );

      console.log(
        "✅ RIVO CHAT ANALYSIS COMPLETE"
      );
    } catch (error) {
      console.log(
        "❌ RIVO CHAT ERROR:",
        error
      );

      setMessages((current) => [
        ...current,
        {
          id: `rivo-error-${Date.now()}`,
          sender: "ai",
          text:
            "🤖 I had trouble understanding that request. " +
            "Try telling me the product type, what you need it for, " +
            "and your budget.",
        },
      ]);
    }

    setIsThinking(false);

    scrollToEnd();
  }, 650);
};
  /* =====================================================
     PRODUCT NAVIGATION
  ===================================================== */

  const openProduct = (
    product: Product
  ) => {
    router.push({
      pathname: "/product",
      params: {
        name: product.name,
      },
    });
  };

  /* =====================================================
     COMPARE PRODUCT
  ===================================================== */

  const compareProduct = (
    product: Product
  ) => {
    router.push({
      pathname: "/compare",
      params: {
        productName:
          product.name,
        fromProduct: "true",
      },
    });
  };

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <KeyboardAvoidingView
      style={styles.keyboard}
      behavior={
        Platform.OS === "ios"
          ? "padding"
          : undefined
      }
    >
      <View
        style={styles.container}
      >
        {/* =================================================
            HEADER
        ================================================= */}

        <View
          style={styles.header}
        >
          <Text
            style={styles.logo}
          >
            RIVO AI
          </Text>

          <Text
            style={styles.subtitle}
          >
            Your personal AI shopping assistant
          </Text>

          {previousRequirements?.category && (
            <View
              style={
                styles.contextBadge
              }
            >
              <Text
                style={
                  styles.contextBadgeText
                }
              >
                🛍️ Shopping for{" "}
                {
                  previousRequirements.category
                }
                {previousRequirements.budget
                  ? ` • Under $${previousRequirements.budget}`
                  : ""}
              </Text>
            </View>
          )}
        </View>

        {/* =================================================
            CHAT
        ================================================= */}

        <ScrollView
          ref={scrollViewRef}
          style={styles.chatArea}
          contentContainerStyle={
            styles.chatContent
          }
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={
            scrollToEnd
          }
          showsVerticalScrollIndicator={
            false
          }
        >
          {messages.map(
            (item) => (
              <View
                key={item.id}
                style={[
                  styles.message,
                  item.sender ===
                  "user"
                    ? styles.userMessage
                    : styles.aiMessage,
                ]}
              >
                {item.sender ===
                  "ai" && (
                  <Text
                    style={
                      styles.aiName
                    }
                  >
                    RIVO
                  </Text>
                )}

                <Text
                  style={[
                    styles.text,
                    item.sender ===
                      "user" &&
                      styles.userText,
                  ]}
                >
                  {item.text}
                </Text>

                {/* ======================================
                    UNDERSTANDING CARD
                ====================================== */}

                {item.preference && (
                  <PreferenceCard
                    preference={
                      item.preference
                    }
                  />
                )}

                {/* ======================================
                    PRODUCT RECOMMENDATION
                ====================================== */}

                {item.product && (
                  <View
                    style={
                      styles.recommendationCard
                    }
                  >
                    <Text
                      style={
                        styles.productName
                      }
                    >
                      {
                        item.product
                          .icon
                      }{" "}
                      {
                        item.product
                          .name
                      }
                    </Text>

                    <Text
                      style={
                        styles.productMeta
                      }
                    >
                      ★{" "}
                      {
                        item.product
                          .rating
                      }
                      {"  •  "}
                      $
                      {
                        item.product
                          .price
                      }
                      {"  •  "}
                      AI score{" "}
                      {
                        item.product
                          .aiScore
                      }
                      /10
                    </Text>

                    <TouchableOpacity
                      style={
                        styles.primaryButton
                      }
                      onPress={() =>
                        openProduct(
                          item.product!
                        )
                      }
                    >
                      <Text
                        style={
                          styles.primaryButtonText
                        }
                      >
                        View product
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={
                        styles.secondaryButton
                      }
                      onPress={() =>
                        compareProduct(
                          item.product!
                        )
                      }
                    >
                      <Text
                        style={
                          styles.secondaryButtonText
                        }
                      >
                        Compare product
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}

                {/* ======================================
                    ALTERNATIVES
                ====================================== */}

                {!!item
                  .alternatives
                  ?.length && (
                  <View
                    style={
                      styles.alternatives
                    }
                  >
                    <Text
                      style={
                        styles.alternativeTitle
                      }
                    >
                      Alternatives
                    </Text>

                    {item.alternatives.map(
                      (
                        product
                      ) => (
                        <TouchableOpacity
                          key={
                            product.id
                          }
                          style={
                            styles.alternative
                          }
                          onPress={() =>
                            openProduct(
                              product
                            )
                          }
                        >
                          <Text
                            style={
                              styles.alternativeText
                            }
                          >
                            {
                              product.icon
                            }{" "}
                            {
                              product.name
                            }
                          </Text>

                          <Text
                            style={
                              styles.alternativePrice
                            }
                          >
                            $
                            {
                              product.price
                            }
                          </Text>
                        </TouchableOpacity>
                      )
                    )}
                  </View>
                )}
              </View>
            )
          )}

          {/* =================================================
              THINKING
          ================================================= */}

          {isThinking && (
            <View
              style={[
                styles.message,
                styles.aiMessage,
              ]}
            >
              <Text
                style={
                  styles.aiName
                }
              >
                RIVO
              </Text>

              <Text
                style={
                  styles.thinking
                }
              >
                🤖 Understanding your requirements...
              </Text>
            </View>
          )}

          {/* =================================================
              SUGGESTIONS
          ================================================= */}

          <Text
            style={
              styles.suggestionTitle
            }
          >
            Try a request
          </Text>

          {suggestions.map(
            (suggestion) => (
              <TouchableOpacity
                key={
                  suggestion
                }
                style={
                  styles.suggestion
                }
                onPress={() =>
                  setMessage(
                    suggestion
                  )
                }
              >
                <Text
                  style={
                    styles.suggestionText
                  }
                >
                  {suggestion}
                </Text>
              </TouchableOpacity>
            )
          )}
        </ScrollView>

        {/* =================================================
            INPUT
        ================================================= */}

        <View
          style={styles.bottom}
        >
          <TextInput
            placeholder="Tell RIVO what you need..."
            placeholderTextColor="#777"
            value={message}
            onChangeText={
              setMessage
            }
            onSubmitEditing={
              sendMessage
            }
            returnKeyType="send"
            style={styles.input}
            multiline={false}
          />

          <TouchableOpacity
            style={[
              styles.send,
              !message.trim() &&
                styles.sendDisabled,
            ]}
            onPress={
              sendMessage
            }
            disabled={
              !message.trim() ||
              isThinking
            }
          >
            <Ionicons
              name="arrow-up"
              size={26}
              color="white"
            />
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

/* =====================================================
   UNDERSTANDING TEXT
===================================================== */

function buildUnderstandingText(
  preference: UserPreference,
  currentRequirements: ParsedRequirements,
  previousRequirements?: ParsedRequirements
): string {
  const parts: string[] = [];

  /* ---------------------------------------------
     CATEGORY
  --------------------------------------------- */

  if (
    currentRequirements.category
  ) {
    parts.push(
      `📦 Category: ${currentRequirements.category}`
    );
  }

  /* ---------------------------------------------
     GOAL
  --------------------------------------------- */

  if (
    currentRequirements.goal
  ) {
    parts.push(
      `🎯 Goal: ${currentRequirements.goal}`
    );
  }

  /* ---------------------------------------------
     BUDGET
  --------------------------------------------- */

  if (
    currentRequirements.budget
  ) {
    parts.push(
      `💰 Budget: $${currentRequirements.budget}`
    );
  }

  /* ---------------------------------------------
     CHEAPER REQUEST
  --------------------------------------------- */

  if (
    currentRequirements.cheaper
  ) {
    parts.push(
      "💵 Looking for a cheaper option"
    );
  }

  /* ---------------------------------------------
     MORE EXPENSIVE
  --------------------------------------------- */

  if (
    currentRequirements.moreExpensive
  ) {
    parts.push(
      "💎 Looking for a more premium option"
    );
  }

  /* ---------------------------------------------
     PRIORITIES
  --------------------------------------------- */

  if (
    preference.priorities &&
    preference.priorities.length
  ) {
    parts.push(
      `⭐ Priorities: ${preference.priorities
        .slice(0, 5)
        .join(", ")}`
    );
  }

  /* ---------------------------------------------
     KEYWORDS
  --------------------------------------------- */

  if (
    preference.keywords &&
    preference.keywords.length
  ) {
    parts.push(
      `🔑 Keywords: ${preference.keywords.join(
        ", "
      )}`
    );
  }

  /* ---------------------------------------------
     AVOID
  --------------------------------------------- */

  if (
    preference.avoid &&
    preference.avoid.length
  ) {
    parts.push(
      `⚠️ Avoid: ${preference.avoid.join(
        ", "
      )}`
    );
  }

  /* ---------------------------------------------
     CONTEXT RETAINED
  --------------------------------------------- */

  if (
    previousRequirements &&
    !detectNewCategory(
      currentRequirements,
      previousRequirements
    )
  ) {
    if (
      previousRequirements.category &&
      currentRequirements.category ===
        previousRequirements.category
    ) {
      parts.push(
        `🧠 Kept your ${previousRequirements.category} shopping context`
      );
    }
  }

  if (!parts.length) {
    return "I understood your request and will use it to find the best match.";
  }

  return parts.join("\n");
}

/* =====================================================
   DETECT NEW CATEGORY
===================================================== */

function detectNewCategory(
  current: ParsedRequirements,
  previous: ParsedRequirements
): boolean {
  return (
    !!current.category &&
    current.category !==
      previous.category
  );
}

/* =====================================================
   PREFERENCE CARD
===================================================== */

function PreferenceCard({
  preference,
}: {
  preference: UserPreference;
}) {
  return (
    <View
      style={
        styles.preferenceCard
      }
    >
      <Text
        style={
          styles.preferenceTitle
        }
      >
        🧠 RIVO understood
      </Text>

      {preference.category && (
        <PreferenceRow
          icon="📦"
          label="Category"
          value={
            preference.category
          }
        />
      )}

      <PreferenceRow
        icon="🎯"
        label="Goal"
        value={
          preference.goal
        }
      />

      {preference.budget && (
        <PreferenceRow
          icon="💰"
          label="Budget"
          value={`$${preference.budget}`}
        />
      )}

      {!!preference
        .priorities
        ?.length && (
        <PreferenceRow
          icon="⭐"
          label="Priority"
          value={preference.priorities
            .slice(0, 3)
            .join(", ")}
        />
      )}
    </View>
  );
}

/* =====================================================
   PREFERENCE ROW
===================================================== */

function PreferenceRow({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: string;
}) {
  return (
    <View
      style={
        styles.preferenceRow
      }
    >
      <Text
        style={
          styles.preferenceLabel
        }
      >
        {icon} {label}
      </Text>

      <Text
        style={
          styles.preferenceValue
        }
      >
        {value}
      </Text>
    </View>
  );
}

/* =====================================================
   STYLES
===================================================== */

const styles = StyleSheet.create({
  keyboard: {
    flex: 1,
  },

  container: {
    flex: 1,
    backgroundColor: "#090909",
  },

  header: {
    paddingTop: 60,
    paddingHorizontal: 25,
    paddingBottom: 20,
  },

  logo: {
    fontSize: 34,
    color: "#00E5FF",
    fontWeight: "bold",
  },

  subtitle: {
    color: "#999",
    fontSize: 15,
    marginTop: 6,
  },

  /* =================================================
     SHOPPING CONTEXT BADGE
  ================================================= */

  contextBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#101E20",
    borderWidth: 1,
    borderColor: "#164A50",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginTop: 12,
  },

  contextBadgeText: {
    color: "#00E5FF",
    fontSize: 12,
    fontWeight: "700",
  },

  chatArea: {
    flex: 1,
    paddingHorizontal: 20,
  },

  chatContent: {
    paddingBottom: 28,
  },

  message: {
    padding: 18,
    borderRadius: 22,
    marginBottom: 15,
    maxWidth: "92%",
  },

  aiMessage: {
    backgroundColor: "#171717",
    alignSelf: "flex-start",
  },

  userMessage: {
    backgroundColor: "#00BFD4",
    alignSelf: "flex-end",
  },

  aiName: {
    color: "#00E5FF",
    fontSize: 17,
    fontWeight: "700",
    marginBottom: 8,
  },

  text: {
    color: "#FFF",
    fontSize: 16,
    lineHeight: 24,
  },

  userText: {
    color: "#001D22",
  },

  thinking: {
    color: "#AAA",
    fontSize: 16,
  },

  /* =================================================
     PREFERENCE CARD
  ================================================= */

  preferenceCard: {
    backgroundColor: "#101E20",
    borderWidth: 1,
    borderColor: "#164A50",
    borderRadius: 16,
    padding: 14,
    marginTop: 15,
  },

  preferenceTitle: {
    color: "#00E5FF",
    fontSize: 15,
    fontWeight: "800",
    marginBottom: 10,
  },

  preferenceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 5,
  },

  preferenceLabel: {
    color: "#AAA",
    fontSize: 13,
    fontWeight: "600",
  },

  preferenceValue: {
    color: "#FFF",
    fontSize: 13,
    fontWeight: "700",
    flexShrink: 1,
    textAlign: "right",
    marginLeft: 10,
  },

  /* =================================================
     PRODUCT CARD
  ================================================= */

  recommendationCard: {
    backgroundColor: "#202020",
    borderRadius: 15,
    padding: 14,
    marginTop: 15,
  },

  productName: {
    color: "#FFF",
    fontSize: 17,
    fontWeight: "700",
  },

  productMeta: {
    color: "#C9C9C9",
    fontSize: 14,
    marginTop: 8,
    lineHeight: 20,
  },

  primaryButton: {
    backgroundColor: "#00E5FF",
    paddingVertical: 11,
    borderRadius: 11,
    alignItems: "center",
    marginTop: 14,
  },

  primaryButtonText: {
    color: "#001D22",
    fontSize: 15,
    fontWeight: "700",
  },

  secondaryButton: {
    borderWidth: 1,
    borderColor: "#00E5FF",
    paddingVertical: 10,
    borderRadius: 11,
    alignItems: "center",
    marginTop: 9,
  },

  secondaryButtonText: {
    color: "#00E5FF",
    fontSize: 15,
    fontWeight: "700",
  },

  /* =================================================
     ALTERNATIVES
  ================================================= */

  alternatives: {
    marginTop: 16,
  },

  alternativeTitle: {
    color: "#AAA",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 8,
  },

  alternative: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 9,
    borderTopWidth: 1,
    borderTopColor: "#2A2A2A",
  },

  alternativeText: {
    color: "#FFF",
    flex: 1,
    fontSize: 14,
  },

  alternativePrice: {
    color: "#00E676",
    fontSize: 14,
    fontWeight: "700",
  },

  /* =================================================
     SUGGESTIONS
  ================================================= */

  suggestionTitle: {
    color: "#AAA",
    fontSize: 17,
    marginTop: 18,
    marginBottom: 12,
    fontWeight: "600",
  },

  suggestion: {
    backgroundColor: "#171717",
    padding: 15,
    borderRadius: 15,
    marginBottom: 10,
  },

  suggestionText: {
    color: "#FFF",
    fontSize: 15,
  },

  /* =================================================
     INPUT
  ================================================= */

  bottom: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 25,
    backgroundColor: "#090909",
    borderTopWidth: 1,
    borderColor: "#1A1A1A",
  },

  input: {
    flex: 1,
    height: 56,
    backgroundColor: "#171717",
    borderRadius: 30,
    color: "white",
    paddingHorizontal: 22,
    fontSize: 16,
  },

  send: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#00E5FF",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 12,
  },

  sendDisabled: {
    opacity: 0.45,
  },
});