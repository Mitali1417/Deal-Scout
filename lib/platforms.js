/**
 * Supported e-commerce platforms for multi-store price comparison.
 */

export const PLATFORMS = {
  amazon: {
    id: "amazon",
    name: "Amazon",
    domains: ["amazon.in", "amazon.com", "amazon.co.uk", "amazon.de"],
    color: "#FF9900",
    bgClass: "bg-[#FF9900]/10 text-[#FF9900] border-[#FF9900]/20",
    searchUrl: (query, region = "in") =>
      region === "in"
        ? `https://www.amazon.in/s?k=${encodeURIComponent(query)}`
        : `https://www.amazon.com/s?k=${encodeURIComponent(query)}`,
  },
  flipkart: {
    id: "flipkart",
    name: "Flipkart",
    domains: ["flipkart.com"],
    color: "#2874F0",
    bgClass: "bg-[#2874F0]/10 text-[#2874F0] border-[#2874F0]/20",
    searchUrl: (query) =>
      `https://www.flipkart.com/search?q=${encodeURIComponent(query)}`,
  },
  myntra: {
    id: "myntra",
    name: "Myntra",
    domains: ["myntra.com"],
    color: "#FF3F6C",
    bgClass: "bg-[#FF3F6C]/10 text-[#FF3F6C] border-[#FF3F6C]/20",
    searchUrl: (query) =>
      `https://www.myntra.com/${encodeURIComponent(query.replace(/\s+/g, "-").toLowerCase())}`,
  },
  ajio: {
    id: "ajio",
    name: "Ajio",
    domains: ["ajio.com"],
    color: "#866528",
    bgClass: "bg-[#866528]/10 text-[#866528] border-[#866528]/20",
    searchUrl: (query) =>
      `https://www.ajio.com/search/?text=${encodeURIComponent(query)}`,
  },
};

export const PLATFORM_LIST = Object.values(PLATFORMS);

export function getPlatformFromUrl(url) {
  try {
    const hostname = new URL(url).hostname.replace(/^www\./, "").toLowerCase();
    for (const platform of PLATFORM_LIST) {
      if (platform.domains.some((d) => hostname === d || hostname.endsWith(`.${d}`))) {
        return platform;
      }
    }
  } catch {
    /* invalid URL */
  }
  return null;
}

export function getPlatformById(id) {
  return PLATFORMS[id] || null;
}

export function isProductUrl(input) {
  try {
    const parsed = new URL(input.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function buildPlatformSearchUrls(query) {
  return PLATFORM_LIST.map((platform) => ({
    platform: platform.id,
    platformName: platform.name,
    searchUrl: platform.searchUrl(query),
  }));
}

export function sortDealsByPrice(deals) {
  return [...deals]
    .filter((d) => d.currentPrice != null && Number.isFinite(Number(d.currentPrice)))
    .sort((a, b) => Number(a.currentPrice) - Number(b.currentPrice));
}

export function findBestDeal(deals) {
  const sorted = sortDealsByPrice(deals);
  return sorted[0] || null;
}

export function calcDiscountPercent(currentPrice, originalPrice) {
  const current = Number(currentPrice);
  const original = Number(originalPrice);
  if (!Number.isFinite(current) || !Number.isFinite(original) || original <= current) {
    return null;
  }
  return Math.round(((original - current) / original) * 100);
}
