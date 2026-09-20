import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { products } from "../data/products";
import { getProductInsights } from "../utils/productInsights";
import { getRivoRecommendation } from "../utils/rivoAI";

type Product = (typeof products)[number];

type Insight = {
  title: string;
  detail?: string;
};

type Recommendation = {
  winner: Product;
  confidence?: number;
  verdict?: string;
  bestFor: string[];
  avoidIf: string[];
  buyingAdvice?: string;
  reasons: string[];
};

const EXCLUDED_SPEC_KEYS = new Set([
  "id",
  "name",
  "title",
  "model",
  "price",
  "cost",
  "image",
  "imageurl",
  "icon",
  "description",
  "category",
  "brand",
  "rating",
  "reviews",
  "aiscore",
  "instock",
  "warranty",
  "usecases",
]);

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object"
    ? (value as Record<string, unknown>)
    : {};
}

function valueFor(
  product: Product,
  keys: string[]
): unknown {
  const record = asRecord(product);

  const match = Object.keys(record).find((key) =>
    keys.includes(key.toLowerCase())
  );

  return match ? record[match] : undefined;
}

function textFor(
  product: Product,
  keys: string[],
  fallback = "—"
): string {
  const value = valueFor(product, keys);

  if (
    value === undefined ||
    value === null ||
    value === ""
  ) {
    return fallback;
  }

  if (Array.isArray(value)) {
    return value.map(String).join(", ");
  }

  if (typeof value === "object") {
    return Object.values(
      value as Record<string, unknown>
    )
      .map(String)
      .join(", ");
  }

  return String(value);
}

function priceFor(product: Product): number | null {
  const rawPrice = valueFor(product, [
    "price",
    "cost",
  ]);

  const price =
    typeof rawPrice === "number"
      ? rawPrice
      : Number(rawPrice);

  return Number.isFinite(price)
    ? price
    : null;
}

function formatPrice(product: Product): string {
  const price = priceFor(product);

  if (price === null) {
    return "Price unavailable";
  }

  return price.toLocaleString(undefined, {
    style: "currency",
    currency: "USD",
  });
}

function displayName(product: Product): string {
  return textFor(
    product,
    ["name", "title", "model"],
    "Unnamed product"
  );
}

function labelFor(key: string): string {
  return key
    .replace(
      /([a-z])([A-Z])/g,
      "$1 $2"
    )
    .replace(/[_-]/g, " ")
    .replace(
      /\b\w/g,
      (letter) => letter.toUpperCase()
    );
}

function readableValue(
  value: unknown
): string | null {
  if (
    value === undefined ||
    value === null ||
    value === ""
  ) {
    return null;
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  if (Array.isArray(value)) {
    return value
      .map(String)
      .join(", ");
  }

  if (typeof value === "object") {
    return null;
  }

  return String(value);
}

function productSpecs(
  product: Product
): Array<{
  label: string;
  value: string;
}> {
  const record = asRecord(product);

  return Object.entries(record)
    .filter(([key, value]) => {
      const normalized =
        key.toLowerCase();

      return (
        !EXCLUDED_SPEC_KEYS.has(
          normalized
        ) &&
        readableValue(value) !== null
      );
    })
    .slice(0, 10)
    .map(([key, value]) => ({
      label: labelFor(key),
      value:
        readableValue(value) ?? "—",
    }));
}

function normalizeItems(
  value: unknown
): string[] {
  if (Array.isArray(value)) {
    return value
      .map(String)
      .filter(Boolean);
  }

  if (
    typeof value === "string" &&
    value.trim()
  ) {
    return [value];
  }

  return [];
}

function normalizeInsights(
  value: unknown
): Insight[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === "string") {
          return {
            title: item,
          };
        }

        const record =
          asRecord(item);

        const title = String(
          record.title ??
            record.label ??
            record.insight ??
            ""
        );

        const detail =
          record.detail ??
          record.description ??
          record.value;

        return title
          ? {
              title,
              detail:
                detail !== undefined &&
                detail !== null
                  ? String(detail)
                  : undefined,
            }
          : null;
      })
      .filter(
        (item): item is Insight =>
          item !== null
      );
  }

  const record =
    asRecord(value);

  return Object.entries(record)
    .map(([title, detail]) => ({
      title: labelFor(title),
      detail:
        readableValue(detail) ??
        undefined,
    }))
    .filter(
      (item) =>
        Boolean(item.title) ||
        Boolean(item.detail)
    );
}

export default function CompareScreen() {
  const {
    productName: rawProductName,
    secondProduct: rawSecondProduct,
    fromProduct: rawFromProduct,
  } =
    useLocalSearchParams<{
      productName?:
        | string
        | string[];
      secondProduct?:
        | string
        | string[];
      fromProduct?:
        | string
        | string[];
    }>();

  const productName = Array.isArray(
    rawProductName
  )
    ? rawProductName[0]
    : rawProductName;

  const secondProduct =
    Array.isArray(rawSecondProduct)
      ? rawSecondProduct[0]
      : rawSecondProduct;

  const fromProduct =
    Array.isArray(rawFromProduct)
      ? rawFromProduct[0]
      : rawFromProduct;

  const initialProduct =
    products.find(
      (product) =>
        displayName(product) ===
        productName
    ) ?? products[0];

  const initialSecondProduct =
    products.find(
      (product) =>
        displayName(product) ===
        secondProduct
    ) ?? null;

  const [product1, setProduct1] =
    useState<Product>(
      initialProduct
    );

  const [product2, setProduct2] =
    useState<Product | null>(
      initialSecondProduct
    );

  const [
    isPickerVisible,
    setIsPickerVisible,
  ] = useState(false);

  const [
    selectTarget,
    setSelectTarget,
  ] = useState<
    "first" | "second"
  >("second");

  const [
    isAnalyzing,
    setIsAnalyzing,
  ] = useState(false);

  useEffect(() => {
    if (fromProduct === "true") {
      setSelectTarget("second");
      setIsPickerVisible(true);
    }
  }, [fromProduct]);

  /*
   * RIVO AI recommendation
   */
  const recommendation =
    useMemo<Recommendation | null>(
      () => {
        if (!product2) {
          return null;
        }

        try {
          const result =
            asRecord(
              getRivoRecommendation(
                product1,
                product2
              )
            );

          const winner =
            result.winner ===
            product2
              ? product2
              : product1;

          const confidence =
            Number(
              result.confidence
            );

          return {
            winner,

            confidence:
              Number.isFinite(
                confidence
              )
                ? confidence
                : undefined,

            verdict:
              result.verdict
                ? String(
                    result.verdict
                  )
                : undefined,

            bestFor:
              normalizeItems(
                result.bestFor
              ),

            avoidIf:
              normalizeItems(
                result.avoidIf
              ),

            buyingAdvice:
              result.buyingAdvice
                ? String(
                    result.buyingAdvice
                  )
                : undefined,

            reasons:
              normalizeItems(
                result.reasons
              ),
          };
        } catch (error) {
          console.log(
            "❌ RIVO recommendation error:",
            error
          );

          return null;
        }
      },
      [product1, product2]
    );

  /*
   * Product insights
   */
  const insight1 =
    useMemo(
      () =>
        normalizeInsights(
          getProductInsights(
            product1
          )
        ),
      [product1]
    );

  const insight2 =
    useMemo(
      () =>
        product2
          ? normalizeInsights(
              getProductInsights(
                product2
              )
            )
          : [],
      [product2]
    );

  /*
   * Open product picker
   */
  const openPicker = (
    target:
      | "first"
      | "second"
  ) => {
    setSelectTarget(target);
    setIsPickerVisible(true);
  };

  /*
   * Select product
   */
  const selectProduct = (
    product: Product
  ) => {
    if (
      selectTarget === "first"
    ) {
      /*
       * Don't allow the same
       * product on both sides.
       */
      if (
        product2 &&
        displayName(
          product2
        ) === displayName(product)
      ) {
        setProduct2(null);
      }

      setProduct1(product);
    } else {
      /*
       * Don't allow product 1
       * to be selected again.
       */
      if (
        displayName(product1) ===
        displayName(product)
      ) {
        console.log(
          "⚠️ RIVO: Same product cannot be compared"
        );

        return;
      }

      setProduct2(product);
    }

    setIsPickerVisible(false);
  };

  /*
   * MAIN RIVO AI ACTION
   *
   * There is ONLY ONE
   * analyzeWithRivo function.
   */
  const analyzeWithRivo = () => {
    if (!product1 || !product2) {
      console.log(
        "❌ RIVO: Two products are required"
      );

      return;
    }

    if (isAnalyzing) {
      return;
    }

    console.log(
      "🔥 RIVO: Starting AI analysis..."
    );

    console.log(
      "📦 Product 1:",
      displayName(product1)
    );

    console.log(
      "📦 Product 2:",
      displayName(product2)
    );

    setIsAnalyzing(true);

    setTimeout(() => {
      setIsAnalyzing(false);

      console.log(
        "🤖 RIVO: Opening AI result screen..."
      );

      router.push({
        pathname:
          "/assistant/result",

        params: {
          product1:
            encodeURIComponent(
              JSON.stringify(
                product1
              )
            ),

          product2:
            encodeURIComponent(
              JSON.stringify(
                product2
              )
            ),

          userGoal:
            "student",
        },
      });
    }, 450);
  };

  /*
   * Generate another random pair
   */
  const compareAnother =
    () => {
      if (products.length < 2) {
        return;
      }

      const firstIndex =
        Math.floor(
          Math.random() *
            products.length
        );

      let secondIndex =
        Math.floor(
          Math.random() *
            products.length
        );

      while (
        secondIndex ===
        firstIndex
      ) {
        secondIndex =
          Math.floor(
            Math.random() *
              products.length
          );
      }

      setProduct1(
        products[firstIndex]
      );

      setProduct2(
        products[secondIndex]
      );
    };

  /*
   * Price calculations
   */
  const priceDifference =
    product2
      ? Math.abs(
          (priceFor(
            product1
          ) ?? 0) -
            (priceFor(
              product2
            ) ?? 0)
        )
      : 0;

  const lowerPricedProduct =
    product2
      ? (priceFor(
          product1
        ) ?? Infinity) <=
        (priceFor(
          product2
        ) ?? Infinity)
        ? product1
        : product2
      : null;

  /*
   * Empty state
   */
  if (!initialProduct) {
    return (
      <SafeAreaView
        style={styles.container}
      >
        <View
          style={
            styles.emptyState
          }
        >
          <Text
            style={
              styles.emptyTitle
            }
          >
            No products available
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top"]}
    >
      <ScrollView
        contentContainerStyle={
          styles.content
        }
        showsVerticalScrollIndicator={
          false
        }
      >
        {/* HEADER */}

        <Text
          style={styles.eyebrow}
        >
          RIVO AI
        </Text>

        <Text
          style={styles.title}
        >
          Compare products
        </Text>

        <Text
          style={styles.subtitle}
        >
          Compare specifications,
          price, insights and let
          RIVO AI find the better
          choice for you.
        </Text>

        {/* PRODUCT CARDS */}

        <View
          style={
            styles.productRow
          }
        >
          <ProductCard
            product={product1}
            onPress={() =>
              openPicker("first")
            }
            side="Product 1"
          />

          <View
            style={styles.vsBadge}
          >
            <Text
              style={styles.vsText}
            >
              VS
            </Text>
          </View>

          <ProductCard
            product={product2}
            onPress={() =>
              openPicker("second")
            }
            side="Product 2"
          />
        </View>

        {/* NO SECOND PRODUCT */}

        {!product2 ? (
          <Pressable
            style={
              styles.primaryButton
            }
            onPress={() =>
              openPicker(
                "second"
              )
            }
          >
            <Text
              style={
                styles.primaryButtonText
              }
            >
              + Choose product
              to compare
            </Text>
          </Pressable>
        ) : (
          <>
            {/* QUICK COMPARISON */}

            <Section
              title="Quick Comparison"
            >
              <ComparisonRow
                label="Price"
                first={formatPrice(
                  product1
                )}
                second={formatPrice(
                  product2
                )}
              />

              <ComparisonRow
                label="Brand"
                first={textFor(
                  product1,
                  ["brand"]
                )}
                second={textFor(
                  product2,
                  ["brand"]
                )}
              />

              <ComparisonRow
                label="Category"
                first={textFor(
                  product1,
                  [
                    "category",
                    "type",
                  ]
                )}
                second={textFor(
                  product2,
                  [
                    "category",
                    "type",
                  ]
                )}
              />

              <ComparisonRow
                label="Rating"
                first={textFor(
                  product1,
                  ["rating"]
                )}
                second={textFor(
                  product2,
                  ["rating"]
                )}
              />

              <ComparisonRow
                label="Reviews"
                first={textFor(
                  product1,
                  ["reviews"]
                )}
                second={textFor(
                  product2,
                  ["reviews"]
                )}
              />

              {priceDifference >
                0 &&
              lowerPricedProduct ? (
                <Text
                  style={
                    styles.comparisonNote
                  }
                >
                  💰{" "}
                  {displayName(
                    lowerPricedProduct
                  )}{" "}
                  is{" "}
                  {priceDifference.toLocaleString(
                    undefined,
                    {
                      style:
                        "currency",
                      currency:
                        "USD",
                    }
                  )}{" "}
                  cheaper.
                </Text>
              ) : null}
            </Section>

            {/* SPECIFICATIONS */}

            <Section
              title="Specifications"
            >
              <Specifications
                first={product1}
                second={product2}
              />
            </Section>

            {/* PRODUCT INSIGHTS */}

            <Section
              title="Product Insights"
            >
              <View
                style={
                  styles.insightColumns
                }
              >
                <InsightList
                  name={displayName(
                    product1
                  )}
                  insights={
                    insight1
                  }
                />

                <InsightList
                  name={displayName(
                    product2
                  )}
                  insights={
                    insight2
                  }
                />
              </View>
            </Section>

            {/* AI VERDICT */}

            {recommendation ? (
              <Verdict
                recommendation={
                  recommendation
                }
              />
            ) : null}

            {/* RIVO AI BUTTON */}

            <Pressable
              style={[
                styles.rivoButton,
                isAnalyzing &&
                  styles.rivoButtonDisabled,
              ]}
              onPress={
                analyzeWithRivo
              }
              disabled={
                isAnalyzing
              }
            >
              <Text
                style={
                  styles.rivoButtonText
                }
              >
                {isAnalyzing
                  ? "🤖 RIVO is analyzing..."
                  : "🤖 Analyze with RIVO AI"}
              </Text>
            </Pressable>

            {/* RANDOM COMPARISON */}

            <Pressable
              style={
                styles.secondaryButton
              }
              onPress={
                compareAnother
              }
            >
              <Text
                style={
                  styles.secondaryButtonText
                }
              >
                🔄 Compare Another Pair
              </Text>
            </Pressable>
          </>
        )}
      </ScrollView>

      {/* PRODUCT PICKER */}

      <ProductPicker
        visible={
          isPickerVisible
        }
        selectedName={displayName(
          selectTarget ===
            "first"
            ? product1
            : product2 ??
                product1
        )}
        title={
          selectTarget ===
          "first"
            ? "Choose first product"
            : "Choose second product"
        }
        onClose={() =>
          setIsPickerVisible(
            false
          )
        }
        onSelect={
          selectProduct
        }
      />
    </SafeAreaView>
  );
}

/* =========================================================
   PRODUCT CARD
========================================================= */

function ProductCard({
  product,
  onPress,
  side,
}: {
  product: Product | null;
  onPress: () => void;
  side: string;
}) {
  return (
    <Pressable
      style={styles.productCard}
      onPress={onPress}
    >
      <Text
        style={styles.cardLabel}
      >
        {side}
      </Text>

      {product ? (
        <>
          <Text
            style={
              styles.productName
            }
            numberOfLines={3}
          >
            {displayName(
              product
            )}
          </Text>

          <Text
            style={styles.price}
          >
            {formatPrice(
              product
            )}
          </Text>

          <Text
            style={
              styles.changeText
            }
          >
            Change
          </Text>
        </>
      ) : (
        <>
          <Text
            style={
              styles.addSymbol
            }
          >
            +
          </Text>

          <Text
            style={styles.addText}
          >
            Select product
          </Text>
        </>
      )}
    </Pressable>
  );
}

/* =========================================================
   SECTION
========================================================= */

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View
      style={styles.section}
    >
      <Text
        style={
          styles.sectionTitle
        }
      >
        {title}
      </Text>

      {children}
    </View>
  );
}

/* =========================================================
   COMPARISON ROW
========================================================= */

function ComparisonRow({
  label,
  first,
  second,
}: {
  label: string;
  first: string;
  second: string;
}) {
  return (
    <View
      style={
        styles.comparisonRow
      }
    >
      <Text
        style={
          styles.comparisonLabel
        }
      >
        {label}
      </Text>

      <Text
        style={
          styles.comparisonValue
        }
      >
        {first}
      </Text>

      <Text
        style={
          styles.comparisonValue
        }
      >
        {second}
      </Text>
    </View>
  );
}

/* =========================================================
   SPECIFICATIONS
========================================================= */

function Specifications({
  first,
  second,
}: {
  first: Product;
  second: Product;
}) {
  const firstSpecs =
    productSpecs(first);

  const secondSpecs =
    productSpecs(second);

  const labels =
    Array.from(
      new Set([
        ...firstSpecs.map(
          (item) =>
            item.label
        ),
        ...secondSpecs.map(
          (item) =>
            item.label
        ),
      ])
    );

  if (!labels.length) {
    return (
      <Text
        style={
          styles.mutedText
        }
      >
        Specifications are not
        available for these
        products.
      </Text>
    );
  }

  return (
    <View>
      {labels.map(
        (label) => (
          <ComparisonRow
            key={label}
            label={label}
            first={
              firstSpecs.find(
                (item) =>
                  item.label ===
                  label
              )?.value ?? "—"
            }
            second={
              secondSpecs.find(
                (item) =>
                  item.label ===
                  label
              )?.value ?? "—"
            }
          />
        )
      )}
    </View>
  );
}

/* =========================================================
   INSIGHT LIST
========================================================= */

function InsightList({
  name,
  insights,
}: {
  name: string;
  insights: Insight[];
}) {
  return (
    <View
      style={
        styles.insightList
      }
    >
      <Text
        style={
          styles.insightName
        }
        numberOfLines={2}
      >
        {name}
      </Text>

      {insights.length ? (
        insights
          .slice(0, 5)
          .map(
            (
              insight,
              index
            ) => (
              <View
                key={`${insight.title}-${index}`}
                style={
                  styles.insightItem
                }
              >
                <Text
                  style={
                    styles.insightBullet
                  }
                >
                  •
                </Text>

                <View
                  style={
                    styles.insightCopy
                  }
                >
                  <Text
                    style={
                      styles.insightTitle
                    }
                  >
                    {
                      insight.title
                    }
                  </Text>

                  {insight.detail ? (
                    <Text
                      style={
                        styles.insightDetail
                      }
                    >
                      {
                        insight.detail
                      }
                    </Text>
                  ) : null}
                </View>
              </View>
            )
          )
      ) : (
        <Text
          style={
            styles.mutedText
          }
        >
          No insights available.
        </Text>
      )}
    </View>
  );
}

/* =========================================================
   RIVO VERDICT
========================================================= */

function Verdict({
  recommendation,
}: {
  recommendation: Recommendation;
}) {
  const confidence =
    recommendation.confidence !==
      undefined &&
    Number.isFinite(
      recommendation.confidence
    )
      ? `${Math.round(
          recommendation.confidence
        )}% confidence`
      : null;

  return (
    <View
      style={styles.verdict}
    >
      <Text
        style={
          styles.verdictEyebrow
        }
      >
        RIVO AI VERDICT
      </Text>

      <Text
        style={
          styles.verdictTitle
        }
      >
        🏆{" "}
        {displayName(
          recommendation.winner
        )}{" "}
        is the better fit
      </Text>

      {confidence ? (
        <Text
          style={
            styles.confidence
          }
        >
          {confidence}
        </Text>
      ) : null}

      {recommendation.verdict ? (
        <Text
          style={
            styles.verdictText
          }
        >
          {
            recommendation.verdict
          }
        </Text>
      ) : null}

      {recommendation.reasons
        .length > 0 ? (
        <View
          style={
            styles.reasonBox
          }
        >
          <Text
            style={
              styles.reasonHeading
            }
          >
            Why RIVO picked it
          </Text>

          {recommendation.reasons.map(
            (
              reason,
              index
            ) => (
              <Text
                key={`${reason}-${index}`}
                style={
                  styles.reason
                }
              >
                ✓ {reason}
              </Text>
            )
          )}
        </View>
      ) : null}

      {recommendation.bestFor
        .length > 0 ? (
        <Text
          style={styles.advice}
        >
          <Text
            style={
              styles.adviceLabel
            }
          >
            Best for:{" "}
          </Text>

          {recommendation.bestFor.join(
            ", "
          )}
        </Text>
      ) : null}

      {recommendation.avoidIf
        .length > 0 ? (
        <Text
          style={styles.advice}
        >
          <Text
            style={
              styles.adviceLabel
            }
          >
            Consider the other
            option if:{" "}
          </Text>

          {recommendation.avoidIf.join(
            ", "
          )}
        </Text>
      ) : null}

      {recommendation.buyingAdvice ? (
        <Text
          style={styles.advice}
        >
          💡{" "}
          {
            recommendation.buyingAdvice
          }
        </Text>
      ) : null}
    </View>
  );
}

/* =========================================================
   PRODUCT PICKER
========================================================= */

function ProductPicker({
  visible,
  title,
  selectedName,
  onClose,
  onSelect,
}: {
  visible: boolean;
  title: string;
  selectedName: string;
  onClose: () => void;
  onSelect: (
    product: Product
  ) => void;
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={
        onClose
      }
    >
      <View
        style={
          styles.modalBackdrop
        }
      >
        <Pressable
          style={
            StyleSheet.absoluteFill
          }
          onPress={
            onClose
          }
        />

        <View
          style={
            styles.modalSheet
          }
        >
          <View
            style={
              styles.modalHeader
            }
          >
            <View>
              <Text
                style={
                  styles.modalTitle
                }
              >
                {title}
              </Text>

              <Text
                style={
                  styles.modalSubtitle
                }
              >
                Select a product
              </Text>
            </View>

            <Pressable
              onPress={
                onClose
              }
            >
              <Text
                style={
                  styles.closeText
                }
              >
                Close
              </Text>
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={
              false
            }
          >
            {products.map(
              (product) => {
                const selected =
                  displayName(
                    product
                  ) ===
                  selectedName;

                return (
                  <Pressable
                    key={displayName(
                      product
                    )}
                    style={[
                      styles.pickerItem,
                      selected &&
                        styles.pickerItemSelected,
                    ]}
                    onPress={() =>
                      onSelect(
                        product
                      )
                    }
                  >
                    <View
                      style={
                        styles.pickerInfo
                      }
                    >
                      <Text
                        style={
                          styles.pickerName
                        }
                      >
                        {displayName(
                          product
                        )}
                      </Text>

                      <Text
                        style={
                          styles.pickerMeta
                        }
                      >
                        {textFor(
                          product,
                          [
                            "brand",
                            "category",
                          ],
                          "Product"
                        )}{" "}
                        ·{" "}
                        {formatPrice(
                          product
                        )}
                      </Text>
                    </View>

                    {selected ? (
                      <Text
                        style={
                          styles.selectedText
                        }
                      >
                        ✓ Selected
                      </Text>
                    ) : null}
                  </Pressable>
                );
              }
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

/* =========================================================
   STYLES
========================================================= */

const styles =
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor:
        "#F7F8FC",
    },

    content: {
      padding: 20,
      paddingBottom: 50,
    },

    eyebrow: {
      color: "#5B52E8",
      fontSize: 12,
      fontWeight: "800",
      letterSpacing: 1.5,
    },

    title: {
      color: "#151526",
      fontSize: 30,
      fontWeight: "800",
      marginTop: 4,
    },

    subtitle: {
      color: "#686A7A",
      fontSize: 15,
      lineHeight: 22,
      marginTop: 8,
      marginBottom: 22,
    },

    productRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },

    productCard: {
      flex: 1,
      minHeight: 156,
      backgroundColor:
        "#FFFFFF",
      borderRadius: 18,
      padding: 14,
      justifyContent:
        "space-between",
      shadowColor:
        "#1C1C3A",
      shadowOpacity: 0.06,
      shadowRadius: 10,
      elevation: 2,
    },

    cardLabel: {
      color: "#77798B",
      fontSize: 11,
      fontWeight: "700",
      textTransform:
        "uppercase",
      letterSpacing: 0.7,
    },

    productName: {
      color: "#1A1A2B",
      fontSize: 16,
      fontWeight: "800",
      lineHeight: 21,
      marginTop: 8,
    },

    price: {
      color: "#5B52E8",
      fontSize: 14,
      fontWeight: "800",
      marginTop: 5,
    },

    changeText: {
      color: "#5B52E8",
      fontSize: 13,
      fontWeight: "700",
      marginTop: 8,
    },

    vsBadge: {
      width: 34,
      height: 34,
      backgroundColor:
        "#272544",
      borderRadius: 17,
      alignItems: "center",
      justifyContent:
        "center",
      marginHorizontal: -5,
      zIndex: 1,
    },

    vsText: {
      color: "#FFFFFF",
      fontSize: 11,
      fontWeight: "800",
    },

    addSymbol: {
      color: "#5B52E8",
      fontSize: 32,
      fontWeight: "400",
      textAlign: "center",
      marginTop: 15,
    },

    addText: {
      color: "#5B52E8",
      fontSize: 13,
      fontWeight: "700",
      textAlign: "center",
      marginBottom: 15,
    },

    primaryButton: {
      backgroundColor:
        "#5B52E8",
      paddingVertical: 16,
      borderRadius: 14,
      alignItems: "center",
      marginTop: 20,
    },

    primaryButtonText: {
      color: "#FFFFFF",
      fontSize: 15,
      fontWeight: "800",
    },

    section: {
      backgroundColor:
        "#FFFFFF",
      borderRadius: 18,
      padding: 16,
      marginTop: 20,
    },

    sectionTitle: {
      color: "#1B1B2E",
      fontSize: 18,
      fontWeight: "800",
      marginBottom: 12,
    },

    comparisonRow: {
      flexDirection: "row",
      borderTopWidth: 1,
      borderTopColor:
        "#EEF0F5",
      paddingVertical: 11,
      alignItems: "center",
    },

    comparisonLabel: {
      width: "31%",
      color: "#77798B",
      fontSize: 12,
      fontWeight: "700",
    },

    comparisonValue: {
      width: "34.5%",
      color: "#303044",
      fontSize: 12,
      fontWeight: "600",
      paddingRight: 6,
    },

    comparisonNote: {
      backgroundColor:
        "#F1F0FF",
      color: "#454074",
      fontSize: 12,
      lineHeight: 18,
      padding: 10,
      borderRadius: 10,
      marginTop: 6,
    },

    insightColumns: {
      flexDirection: "row",
      gap: 12,
    },

    insightList: {
      flex: 1,
    },

    insightName: {
      color: "#4B458E",
      fontSize: 13,
      fontWeight: "800",
      minHeight: 35,
      marginBottom: 7,
    },

    insightItem: {
      flexDirection: "row",
      marginBottom: 9,
    },

    insightBullet: {
      color: "#5B52E8",
      marginRight: 5,
      fontSize: 14,
    },

    insightCopy: {
      flex: 1,
    },

    insightTitle: {
      color: "#303044",
      fontSize: 12,
      fontWeight: "700",
      lineHeight: 17,
    },

    insightDetail: {
      color: "#747588",
      fontSize: 11,
      lineHeight: 16,
      marginTop: 1,
    },

    mutedText: {
      color: "#8B8D9E",
      fontSize: 12,
      lineHeight: 18,
    },

    verdict: {
      backgroundColor:
        "#272544",
      borderRadius: 18,
      padding: 18,
      marginTop: 20,
    },

    verdictEyebrow: {
      color: "#B8B2FF",
      fontSize: 11,
      fontWeight: "800",
      letterSpacing: 1,
    },

    verdictTitle: {
      color: "#FFFFFF",
      fontSize: 21,
      lineHeight: 27,
      fontWeight: "800",
      marginTop: 7,
    },

    confidence: {
      color: "#C6C1FF",
      fontSize: 12,
      fontWeight: "700",
      marginTop: 6,
    },

    verdictText: {
      color: "#E2E1EE",
      fontSize: 14,
      lineHeight: 21,
      marginTop: 13,
    },

    reasonBox: {
      backgroundColor:
        "#383658",
      borderRadius: 12,
      padding: 12,
      marginTop: 14,
    },

    reasonHeading: {
      color: "#FFFFFF",
      fontSize: 13,
      fontWeight: "800",
      marginBottom: 5,
    },

    reason: {
      color: "#E3E2F0",
      fontSize: 12,
      lineHeight: 19,
      marginBottom: 3,
    },

    advice: {
      color: "#E3E2F0",
      fontSize: 12,
      lineHeight: 19,
      marginTop: 10,
    },

    adviceLabel: {
      color: "#FFFFFF",
      fontWeight: "800",
    },

    rivoButton: {
      backgroundColor:
        "#00D9FF",
      paddingVertical: 17,
      borderRadius: 14,
      alignItems: "center",
      marginTop: 20,
      shadowColor:
        "#00D9FF",
      shadowOpacity: 0.25,
      shadowRadius: 10,
      elevation: 4,
    },

    rivoButtonDisabled: {
      opacity: 0.65,
    },

    rivoButtonText: {
      color: "#000000",
      fontSize: 16,
      fontWeight: "800",
    },

    secondaryButton: {
      borderWidth: 1.5,
      borderColor:
        "#5B52E8",
      paddingVertical: 15,
      borderRadius: 14,
      alignItems: "center",
      marginTop: 20,
    },

    secondaryButtonText: {
      color: "#5B52E8",
      fontSize: 15,
      fontWeight: "800",
    },

    modalBackdrop: {
      flex: 1,
      justifyContent:
        "flex-end",
      backgroundColor:
        "rgba(16, 15, 35, 0.42)",
    },

    modalSheet: {
      maxHeight: "78%",
      backgroundColor:
        "#FFFFFF",
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      padding: 20,
      paddingBottom: 34,
    },

    modalHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent:
        "space-between",
      marginBottom: 14,
    },

    modalTitle: {
      color: "#191929",
      fontSize: 20,
      fontWeight: "800",
    },

    modalSubtitle: {
      color: "#858696",
      fontSize: 12,
      marginTop: 3,
    },

    closeText: {
      color: "#5B52E8",
      fontSize: 14,
      fontWeight: "800",
    },

    pickerItem: {
      paddingVertical: 15,
      borderBottomWidth: 1,
      borderBottomColor:
        "#EEF0F5",
      flexDirection: "row",
      justifyContent:
        "space-between",
      alignItems: "center",
    },

    pickerItemSelected: {
      backgroundColor:
        "#F3F2FF",
      marginHorizontal: -8,
      paddingHorizontal: 8,
      borderRadius: 10,
    },

    pickerInfo: {
      flex: 1,
      paddingRight: 10,
    },

    pickerName: {
      color: "#242436",
      fontSize: 15,
      fontWeight: "700",
    },

    pickerMeta: {
      color: "#7A7B8C",
      fontSize: 12,
      marginTop: 4,
    },

    selectedText: {
      color: "#5B52E8",
      fontSize: 11,
      fontWeight: "800",
    },

    emptyState: {
      flex: 1,
      alignItems: "center",
      justifyContent:
        "center",
    },

    emptyTitle: {
      color: "#242436",
      fontSize: 18,
      fontWeight: "800",
    },
  });