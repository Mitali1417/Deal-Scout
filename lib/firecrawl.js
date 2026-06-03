import FirecrawlApp from "@mendable/firecrawl-js";
import {
  buildPlatformSearchUrls,
  getPlatformById,
  calcDiscountPercent,
} from "@/lib/platforms";

const firecrawl = new FirecrawlApp({
  apiKey: process.env.FIRECRAWL_API_KEY,
});

const PRODUCT_EXTRACT_SCHEMA = {
  type: "object",
  properties: {
    productName: { type: "string" },
    currentPrice: { type: "number" },
    originalPrice: { type: "number" },
    currencyCode: { type: "string" },
    productImageUrl: { type: "string" },
    discountPercent: { type: "number" },
    inStock: { type: "boolean" },
  },
  required: ["productName", "currentPrice"],
};

const SEARCH_EXTRACT_SCHEMA = {
  type: "object",
  properties: {
    products: {
      type: "array",
      items: {
        type: "object",
        properties: {
          productName: { type: "string" },
          currentPrice: { type: "number" },
          originalPrice: { type: "number" },
          currencyCode: { type: "string" },
          productImageUrl: { type: "string" },
          productUrl: { type: "string" },
          discountPercent: { type: "number" },
          rating: { type: "number" },
        },
        required: ["productName", "currentPrice", "productUrl"],
      },
    },
  },
  required: ["products"],
};

export async function scrapeProduct(url) {
  try {
    const result = await firecrawl.scrapeUrl(url, {
      formats: ["extract"],
      extract: {
        prompt:
          "Extract the product name as 'productName', current selling price as a number as 'currentPrice', original/MRP price as 'originalPrice' if shown, currency code (INR for ₹, USD for $) as 'currencyCode', product image URL as 'productImageUrl', discount percentage as 'discountPercent' if shown, and whether in stock as 'inStock'",
        schema: PRODUCT_EXTRACT_SCHEMA,
      },
    });

    const extractedData = result.extract;

    if (!extractedData || !extractedData.productName) {
      throw new Error("No data extracted from URL");
    }

    if (!extractedData.discountPercent && extractedData.originalPrice) {
      extractedData.discountPercent = calcDiscountPercent(
        extractedData.currentPrice,
        extractedData.originalPrice
      );
    }

    if (!extractedData.currencyCode) {
      extractedData.currencyCode = "INR";
    }

    return extractedData;
  } catch (error) {
    console.error("Firecrawl scrape error:", error);
    throw new Error(`Failed to scrape product: ${error.message}`);
  }
}

export async function scrapePlatformSearch(searchUrl, platformId) {
  const platform = getPlatformById(platformId);
  const platformName = platform?.name || platformId;

  try {
    const result = await firecrawl.scrapeUrl(searchUrl, {
      formats: ["extract"],
      extract: {
        prompt: `This is a ${platformName} search results page. Extract the top 3 most relevant product listings as an array 'products'. For each product get: productName, currentPrice (number only, no currency symbols), originalPrice/MRP if shown, currencyCode (use INR for Indian sites), productImageUrl, full productUrl (absolute URL to the product page), discountPercent if shown, and rating if available. Only include products with a valid price and URL.`,
        schema: SEARCH_EXTRACT_SCHEMA,
      },
    });

    const products = result.extract?.products || [];
    const topProduct = products[0];

    if (!topProduct?.productName || !topProduct?.currentPrice) {
      return {
        platform: platformId,
        platformName,
        success: false,
        error: "No products found on this platform",
      };
    }

    const discountPercent =
      topProduct.discountPercent ??
      calcDiscountPercent(topProduct.currentPrice, topProduct.originalPrice);

    return {
      platform: platformId,
      platformName,
      success: true,
      productName: topProduct.productName,
      currentPrice: topProduct.currentPrice,
      originalPrice: topProduct.originalPrice || null,
      currencyCode: topProduct.currencyCode || "INR",
      productImageUrl: topProduct.productImageUrl || null,
      productUrl: topProduct.productUrl,
      discountPercent,
      rating: topProduct.rating || null,
      searchUrl,
    };
  } catch (error) {
    console.error(`Firecrawl search error (${platformId}):`, error);
    return {
      platform: platformId,
      platformName,
      success: false,
      error: error.message || "Failed to fetch results",
    };
  }
}

export async function compareDealsAcrossPlatforms(query) {
  const searchTargets = buildPlatformSearchUrls(query);

  const results = await Promise.all(
    searchTargets.map(({ platform, searchUrl }) =>
      scrapePlatformSearch(searchUrl, platform)
    )
  );

  return results;
}

export async function resolveSearchQuery(input) {
  const trimmed = input.trim();

  if (!trimmed) {
    throw new Error("Please enter a product name or URL");
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      const productData = await scrapeProduct(trimmed);
      return {
        query: productData.productName,
        sourceUrl: trimmed,
        sourceProduct: productData,
      };
    }
  } catch {
    /* not a URL — treat as product name */
  }

  return { query: trimmed, sourceUrl: null, sourceProduct: null };
}
