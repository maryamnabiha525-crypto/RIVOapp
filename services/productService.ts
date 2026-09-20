import { products as localProducts } from "../data/products";

/*
 * =========================================================
 * RIVO PRODUCT SERVICE
 * =========================================================
 *
 * Responsibilities:
 *
 * 1. Fetch products from DummyJSON
 * 2. Normalize API products
 * 3. Normalize categories
 * 4. Match questionnaire categories safely
 * 5. Support aliases such as:
 *      Laptop -> laptops
 *      Phone -> smartphones
 *      Smartwatch -> mens-watches
 *      Audio -> mobile-accessories
 * 6. Provide local fallback
 * 7. Provide product icons
 * 8. Provide product images
 * 9. Never crash RIVO if API fails
 *
 * =========================================================
 */

/*
 * =========================================================
 * API
 * =========================================================
 */

const PRODUCT_API_URL =
  process.env.EXPO_PUBLIC_PRODUCT_API_URL ??
  "";
  const PRODUCT_API_TIMEOUT = 3000;
  /*
 * =========================================================
 * PRODUCT CACHE
 * =========================================================
 *
 * Prevents RIVO from fetching the same products repeatedly.
 *
 * The first call loads the products.
 * Later calls reuse the cached result.
 *
 * =========================================================
 */


console.log(
  "🔥 RIVO PRODUCT API URL:",
  PRODUCT_API_URL
);
/*
 * =========================================================
 * PRODUCT TYPE
 * =========================================================
 */

export interface RivoProduct {
  id: string;

  icon: string;

  image?: string;

  name: string;

  brand: string;

  category: string;

  price: number;

  rating: number;

  reviews: number;

  aiScore: number;

  inStock: boolean;

  warranty: string;

  useCases: string[];

  description: string;

  specs: string[];

  discountPercentage: number;
}

/*
 * =========================================================
 * CATEGORY NORMALIZATION
 * =========================================================
 *
 * Converts API/questionnaire category names into the
 * categories understood by RIVO.
 *
 * Examples:
 *
 * laptop
 * laptops
 * notebook
 *
 *       ↓
 *
 * laptops
 *
 * smartphone
 * phone
 * phones
 *
 *       ↓
 *
 * smartphones
 *
 * watch
 * smartwatch
 * mens-watches
 *
 *       ↓
 *
 * mens-watches
 *
 * headphones
 * earbuds
 * audio
 * mobile-accessories
 *
 *       ↓
 *
 * mobile-accessories
 *
 * =========================================================
 */
/*
 * =========================================================
 * PRODUCT CACHE
 * =========================================================
 */

let productCache: RivoProduct[] | null = null;

let productLoadingPromise:
  Promise<RivoProduct[]> | null = null;

export function normalizeCategory(
  category: string
): string {
  const value = String(category ?? "")
    .toLowerCase()
    .trim();

  switch (value) {
    /*
     * LAPTOPS
     */
    case "laptop":
    case "laptops":
    case "notebook":
    case "notebooks":
      return "laptops";

    /*
     * SMARTPHONES
     */
    case "phone":
    case "phones":
    case "smartphone":
    case "smartphones":
    case "mobile":
    case "mobile-phone":
    case "mobile-phones":
      return "smartphones";

    /*
     * WATCHES
     */
    case "watch":
    case "watches":
    case "smartwatch":
    case "smartwatches":
    case "mens-watch":
    case "mens-watches":
      return "mens-watches";

    /*
     * AUDIO
     */
    case "audio":
    case "headphone":
    case "headphones":
    case "earphone":
    case "earphones":
    case "earbud":
    case "earbuds":
    case "mobile-accessory":
    case "mobile-accessories":
      return "mobile-accessories";

    /*
     * Keep unknown categories.
     */
    default:
      return value;
  }
}

/*
 * =========================================================
 * CATEGORY MATCHING
 * =========================================================
 *
 * IMPORTANT:
 *
 * We compare NORMALIZED categories instead of raw API
 * categories.
 *
 * This prevents:
 *
 * Smartwatch
 *       vs
 * mens-watches
 *
 * from incorrectly returning false.
 *
 * =========================================================
 */

export function categoriesMatch(
  requestedCategory: string,
  productCategory: string
): boolean {
  const requested =
    normalizeCategory(requestedCategory);

  const product =
    normalizeCategory(productCategory);

  /*
   * Empty categories should never match.
   */
  if (!requested || !product) {
    return false;
  }

  /*
   * Direct normalized match.
   */
  if (requested === product) {
    return true;
  }

  /*
   * Explicit category groups.
   */
  const categoryGroups: Record<
    string,
    string[]
  > = {
    laptops: [
      "laptops",
    ],

    smartphones: [
      "smartphones",
    ],

    "mens-watches": [
      "mens-watches",
    ],

    "mobile-accessories": [
      "mobile-accessories",
    ],
  };

  const accepted =
    categoryGroups[requested];

  if (!accepted) {
    return false;
  }

  return accepted.includes(product);
}

/*
 * =========================================================
 * PRODUCT ICON
 * =========================================================
 */

function getProductIcon(
  category: string
): string {
  const normalized =
    normalizeCategory(category);

  switch (normalized) {
    case "laptops":
      return "💻";

    case "smartphones":
      return "📱";

    case "mens-watches":
      return "⌚";

    case "mobile-accessories":
      return "🎧";

    default:
      return "📦";
  }
}

/*
 * =========================================================
 * SAFE NUMBER
 * =========================================================
 *
 * Prevents NaN values from entering the AI engine.
 * =========================================================
 */

function safeNumber(
  value: unknown,
  fallback = 0
): number {
  const number =
    Number(value);

  return Number.isFinite(number)
    ? number
    : fallback;
}

/*
 * =========================================================
 * NORMALIZE API PRODUCT
 * =========================================================
 */

export function normalizeProduct(
  product: any
): RivoProduct {
  /*
   * =====================================================
   * CATEGORY
   * =====================================================
   */

  const rawCategory =
    String(
      product?.category ?? "Unknown"
    );

  const category =
    normalizeCategory(
      rawCategory
    );

  /*
   * =====================================================
   * BRAND
   * =====================================================
   */

  const brand =
    String(
      product?.brand ??
      "Unknown"
    );

  /*
   * =====================================================
   * PRICE
   * =====================================================
   */

  const price =
    safeNumber(
      product?.price,
      0
    );

  /*
   * =====================================================
   * RATING
   * =====================================================
   */

  const rating =
    safeNumber(
      product?.rating,
      0
    );

  /*
   * =====================================================
   * REVIEWS
   * =====================================================
   */

  const reviews =
    safeNumber(
      product?.reviews ??
      product?.reviewCount ??
      product?.reviewsCount,
      0
    );

  /*
   * =====================================================
   * STOCK
   * =====================================================
   */

  const stock =
    safeNumber(
      product?.stock,
      product?.inStock ? 1 : 0
    );

  /*
   * =====================================================
   * DISCOUNT
   * =====================================================
   */

  const discountPercentage =
    safeNumber(
      product?.discountPercentage,
      0
    );

  /*
   * =====================================================
   * AI SCORE
   *
   * IMPORTANT:
   *
   * Supabase/API uses:
   *
   * aiScore
   *
   * while raw database data uses:
   *
   * ai_score
   *
   * Support both.
   * =====================================================
   */

  const aiScore =
    safeNumber(
      product?.aiScore ??
      product?.ai_score,
      0
    );

  /*
   * =====================================================
   * DESCRIPTION
   * =====================================================
   */

  const description =
    String(
      product?.description ??
      "No description available."
    );

  /*
   * =====================================================
   * NAME
   * =====================================================
   */

  const name =
    String(
      product?.title ??
      product?.name ??
      "Unknown Product"
    );

  /*
   * =====================================================
   * SPECS
   *
   * IMPORTANT:
   *
   * Use the real API specifications first.
   *
   * Example:
   *
   * [
   *   "Intel Core i7",
   *   "16GB RAM",
   *   "512GB SSD"
   * ]
   *
   * Only generate fallback specs when the API
   * doesn't provide them.
   * =====================================================
   */

  let specs: string[] = [];

  if (
    Array.isArray(
      product?.specs
    )
  ) {
    specs =
      product.specs
        .map(
          (spec: unknown) =>
            String(spec)
        )
        .filter(
          (spec: string) =>
            spec.trim() !== ""
        );
  }

  /*
   * Fallback specs
   */

  if (
    specs.length === 0
  ) {
    if (
      brand &&
      brand !== "Unknown"
    ) {
      specs.push(
        `Brand: ${brand}`
      );
    }

    if (
      category &&
      category !== "unknown"
    ) {
      specs.push(
        `Category: ${category}`
      );
    }

    if (
      product?.stock !== undefined
    ) {
      specs.push(
        `Stock: ${product.stock}`
      );
    }

    if (
      product?.discountPercentage !==
      undefined
    ) {
      specs.push(
        `Discount: ${discountPercentage}%`
      );
    }
  }

  /*
   * =====================================================
   * USE CASES
   *
   * Preserve backend use cases.
   * =====================================================
   */

  const useCases: string[] =
    Array.isArray(
      product?.useCases
    )
      ? product.useCases
          .map(
            (useCase: unknown) =>
              String(useCase)
          )
          .filter(
            (useCase: string) =>
              useCase.trim() !== ""
          )
      : [];

  /*
   * =====================================================
   * WARRANTY
   * =====================================================
   */

  const warranty =
    String(
      product?.warrantyInformation ??
      product?.warranty ??
      "Unknown"
    );

  /*
   * =====================================================
   * IMAGE
   * =====================================================
   */

  const image =
    typeof product?.image ===
      "string"
      ? product.image
      : typeof product?.thumbnail ===
          "string"
      ? product.thumbnail
      : Array.isArray(
          product?.images
        ) &&
        typeof product.images[0] ===
          "string"
      ? product.images[0]
      : undefined;

  /*
   * =====================================================
   * RETURN NORMALIZED PRODUCT
   * =====================================================
   */

  return {
    id: String(
      product?.id ?? ""
    ),

    icon:
      getProductIcon(
        category
      ),

    image,

    name,

    brand,

    category,

    price,

    rating,

    reviews,

    /*
     * Preserve the AI score coming from
     * Supabase/API.
     */

    aiScore,

    inStock:
      typeof product?.inStock ===
      "boolean"
        ? product.inStock
        : stock > 0,

    warranty,

    useCases,

    description,

    specs,

    discountPercentage,
  };
}

/*
 * =========================================================
 * GET PRODUCTS
 * =========================================================
 */

export async function getProducts(): Promise<
  RivoProduct[]
> {

  /*
   * -----------------------------------------------------
   * CACHE HIT
   * -----------------------------------------------------
   *
   * If products were already loaded, return them
   * immediately without another API request.
   */

  if (productCache) {
    console.log(
      "⚡ RIVO: Using cached products:",
      productCache.length
    );

    return productCache;
  }

  /*
   * -----------------------------------------------------
   * REQUEST ALREADY IN PROGRESS
   * -----------------------------------------------------
   *
   * Prevents multiple screens/components from creating
   * duplicate API requests at the same time.
   */

  if (productLoadingPromise) {
    console.log(
      "⚡ RIVO: Waiting for existing product request..."
    );

    return productLoadingPromise;
  }

  /*
   * -----------------------------------------------------
   * CREATE SINGLE PRODUCT REQUEST
   * -----------------------------------------------------
   */

  productLoadingPromise =
    loadProductsFromSource();

  try {
    const products =
      await productLoadingPromise;

    /*
     * Save successful result.
     */

    productCache = products;

    return products;

  } finally {

    /*
     * Request is finished.
     */

    productLoadingPromise = null;
  }
}
/*
 * =========================================================
 * LOAD PRODUCTS FROM SOURCE
 * =========================================================
 */

async function loadProductsFromSource(): Promise<
  RivoProduct[]
> {

  try {

    /*
     * -----------------------------------------------------
     * API REQUEST
     * -----------------------------------------------------
     */

    if (
      PRODUCT_API_URL.trim() !== ""
    ) {

      console.log(
        "🔥 RIVO: Loading products from API..."
      );

      const controller =
  new AbortController();

const timeoutId =
  setTimeout(
    () => controller.abort(),
    PRODUCT_API_TIMEOUT
  );

let response;

try {

  response =
    await fetch(
      PRODUCT_API_URL,
      {
        signal:
          controller.signal,
      }
    );

} finally {

  clearTimeout(
    timeoutId
  );

}

      if (!response.ok) {
        throw new Error(
          `Product API error: ${response.status}`
        );
      }

      const data =
        await response.json();

      console.log(
        "🔥 RIVO API RESPONSE RECEIVED"
      );

      /*
       * Support:
       *
       * [...]
       *
       * and:
       *
       * {
       *   products: [...]
       * }
       */

      const apiProducts: any[] =
        Array.isArray(data)
          ? data
          : Array.isArray(
              data?.products
            )
          ? data.products
          : [];

      console.log(
        "🔥 RIVO API PRODUCT COUNT:",
        apiProducts.length
      );

      /*
       * ---------------------------------------------------
       * EMPTY API → LOCAL FALLBACK
       * ---------------------------------------------------
       */

      if (
        apiProducts.length === 0
      ) {

        console.log(
          "⚠️ RIVO: API returned 0 products."
        );

        console.log(
          "🔥 RIVO: Falling back to local products."
        );

        return localProducts.map(
          (
            product: any
          ) =>
            normalizeProduct(
              product
            )
        );
      }

      /*
       * ---------------------------------------------------
       * NORMALIZE API PRODUCTS
       * ---------------------------------------------------
       */

      const normalized: RivoProduct[] =
        apiProducts.map(
          (
            product: any
          ) =>
            normalizeProduct(
              product
            )
        );

      console.log(
        "🔥🔥 USING API PRODUCTS 🔥🔥"
      );

      /*
       * DEBUG CATEGORIES
       */

      console.log(
        "🔥 RIVO API CATEGORIES:",
        normalized
          .slice(0, 20)
          .map(
            (
              product: RivoProduct
            ) =>
              `${product.name} → ${product.category}`
          )
      );

      /*
       * DEBUG CATEGORY COUNTS
       */

      const categoryCounts: Record<
        string,
        number
      > = {};

      normalized.forEach(
        (
          product: RivoProduct
        ) => {

          categoryCounts[
            product.category
          ] =
            (
              categoryCounts[
                product.category
              ] ?? 0
            ) + 1;
        }
      );

      console.log(
        "🔥 RIVO CATEGORY COUNTS:",
        categoryCounts
      );

      return normalized;
    }

    /*
     * -----------------------------------------------------
     * LOCAL PRODUCTS
     * -----------------------------------------------------
     */

    console.log(
      "🔥 RIVO: Using local products."
    );

    return localProducts.map(
      (
        product: any
      ) =>
        normalizeProduct(
          product
        )
    );

  } catch (error) {

    /*
     * -----------------------------------------------------
     * API FAILURE → LOCAL FALLBACK
     * -----------------------------------------------------
     */

    console.error(
      "🔥 RIVO PRODUCT API ERROR:",
      error
    );

    console.log(
      "🔥 RIVO: Falling back to local products."
    );

    return localProducts.map(
      (
        product: any
      ) =>
        normalizeProduct(
          product
        )
    );
  }
}

/*
 * =========================================================
 * GET PRODUCTS BY CATEGORY
 * =========================================================
 */

export async function getProductsByCategory(
  category: string
): Promise<RivoProduct[]> {
  const requested =
    normalizeCategory(
      category
    );

  console.log(
    `🔥 RIVO: Searching category "${category}"`
  );

  console.log(
    `🔥 RIVO: Normalized category "${requested}"`
  );

  const apiProducts =
    await getProducts();

  const filtered =
    apiProducts.filter(
      (
        product: RivoProduct
      ) =>
        categoriesMatch(
          requested,
          product.category
        )
    );

  console.log(
    `🔥 RIVO: Category "${category}" returned ${filtered.length} products`
  );

  console.log(
    "🔥 RIVO CATEGORY RESULTS:",
    filtered
      .slice(0, 20)
      .map(
        (
          product: RivoProduct
        ) =>
          `${product.name} → ${product.category} → $${product.price}`
      )
  );

  return filtered;
}