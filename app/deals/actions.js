"use server";

import { createClient } from "@/utils/supabase/server";
import {
  compareDealsAcrossPlatforms,
  resolveSearchQuery,
  scrapeProduct,
} from "@/lib/firecrawl";
import { findBestDeal, sortDealsByPrice } from "@/lib/platforms";
import { revalidatePath } from "next/cache";

export async function searchDeals(input) {
  if (!input?.trim()) {
    return { error: "Please enter a product name or URL" };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Not authenticated" };
    }

    const { query, sourceUrl, sourceProduct } = await resolveSearchQuery(input);
    const platformResults = await compareDealsAcrossPlatforms(query);

    // If user pasted a URL, include that source listing in results
    if (sourceUrl && sourceProduct) {
      const sourcePlatform = new URL(sourceUrl).hostname.replace("www.", "");
      const existingIdx = platformResults.findIndex(
        (r) => r.success && r.productUrl?.includes(sourcePlatform.split(".")[0])
      );

      const sourceDeal = {
        platform: "source",
        platformName: sourcePlatform,
        success: true,
        productName: sourceProduct.productName,
        currentPrice: sourceProduct.currentPrice,
        originalPrice: sourceProduct.originalPrice || null,
        currencyCode: sourceProduct.currencyCode || "INR",
        productImageUrl: sourceProduct.productImageUrl || null,
        productUrl: sourceUrl,
        discountPercent: sourceProduct.discountPercent || null,
        rating: null,
        isSource: true,
      };

      if (existingIdx >= 0) {
        platformResults[existingIdx] = sourceDeal;
      } else {
        platformResults.unshift(sourceDeal);
      }
    }

    const successfulDeals = platformResults.filter((r) => r.success);
    const bestDeal = findBestDeal(successfulDeals);

    // Save search history
    await supabase.from("deal_searches").insert({
      user_id: user.id,
      query,
      results: platformResults,
    });

    return {
      success: true,
      query,
      results: platformResults,
      successfulDeals: sortDealsByPrice(successfulDeals),
      bestDeal,
      failedCount: platformResults.filter((r) => !r.success).length,
    };
  } catch (error) {
    console.error("Search deals error:", error);
    return { error: error.message || "Failed to search deals" };
  }
}

export async function trackDealGroup(deals, groupName, searchQuery) {
  if (!deals?.length) {
    return { error: "No deals to track" };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Not authenticated" };
    }

    const validDeals = deals.filter((d) => d.success && d.productUrl);
    if (!validDeals.length) {
      return { error: "No valid deals to track" };
    }

    const bestDeal = findBestDeal(validDeals);
    const name = groupName || validDeals[0].productName;
    const imageUrl = bestDeal?.productImageUrl || validDeals[0].productImageUrl;

    const { data: group, error: groupError } = await supabase
      .from("product_groups")
      .insert({
        user_id: user.id,
        name,
        search_query: searchQuery || name,
        image_url: imageUrl,
        best_price: bestDeal?.currentPrice,
        best_platform: bestDeal?.platform,
      })
      .select()
      .single();

    if (groupError) throw groupError;

    for (const deal of validDeals) {
      const platform = deal.platform === "source" ? deal.platformName : deal.platform;
      const newPrice = parseFloat(deal.currentPrice);
      const currency = deal.currencyCode || "INR";

      const { data: product, error: productError } = await supabase
        .from("products")
        .insert({
          user_id: user.id,
          group_id: group.id,
          url: deal.productUrl,
          name: deal.productName,
          current_price: newPrice,
          currency,
          image_url: deal.productImageUrl,
          platform,
          original_price: deal.originalPrice ? parseFloat(deal.originalPrice) : null,
          discount_percent: deal.discountPercent,
        })
        .select()
        .single();

      if (productError) {
        console.error(`Failed to track ${platform}:`, productError);
        continue;
      }

      await supabase.from("price_history").insert({
        product_id: product.id,
        price: newPrice,
        currency,
      });
    }

    revalidatePath("/dashboard");
    revalidatePath("/compare");
    revalidatePath(`/compare/${group.id}`);

    return {
      success: true,
      groupId: group.id,
      message: `Now tracking ${validDeals.length} platform${validDeals.length > 1 ? "s" : ""} for "${name}"`,
    };
  } catch (error) {
    console.error("Track deal group error:", error);
    return { error: error.message || "Failed to track deals" };
  }
}

export async function trackBestDeal(deal, searchQuery) {
  if (!deal?.success || !deal?.productUrl) {
    return { error: "Invalid deal" };
  }
  return trackDealGroup([deal], deal.productName, searchQuery);
}

export async function getProductGroups() {
  try {
    const supabase = await createClient();
    const { data: groups, error } = await supabase
      .from("product_groups")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    if (!groups?.length) return [];

    const groupIds = groups.map((g) => g.id);
    const { data: listings, error: listingsError } = await supabase
      .from("products")
      .select("*")
      .in("group_id", groupIds)
      .order("current_price", { ascending: true });

    if (listingsError) throw listingsError;

    return groups.map((group) => ({
      ...group,
      listings: listings.filter((l) => l.group_id === group.id),
    }));
  } catch (error) {
    console.error("Get product groups error:", error);
    return [];
  }
}

export async function getProductGroup(groupId) {
  try {
    const supabase = await createClient();
    const { data: group, error } = await supabase
      .from("product_groups")
      .select("*")
      .eq("id", groupId)
      .single();

    if (error) throw error;

    const { data: listings, error: listingsError } = await supabase
      .from("products")
      .select("*")
      .eq("group_id", groupId)
      .order("current_price", { ascending: true });

    if (listingsError) throw listingsError;

    return { ...group, listings: listings || [] };
  } catch (error) {
    console.error("Get product group error:", error);
    return null;
  }
}

export async function deleteProductGroup(groupId) {
  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("product_groups")
      .delete()
      .eq("id", groupId);

    if (error) throw error;

    revalidatePath("/dashboard");
    revalidatePath("/compare");
    return { success: true };
  } catch (error) {
    return { error: error.message };
  }
}

export async function refreshGroupPrices(groupId) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Not authenticated" };
    }

    const group = await getProductGroup(groupId);
    if (!group) {
      return { error: "Product group not found" };
    }

    const updates = [];
    for (const listing of group.listings) {
      try {
        const productData = await scrapeProduct(listing.url);
        if (!productData.currentPrice) continue;

        const newPrice = parseFloat(productData.currentPrice);
        const oldPrice = parseFloat(listing.current_price);
        const currency = productData.currencyCode || listing.currency;

        await supabase
          .from("products")
          .update({
            current_price: newPrice,
            currency,
            name: productData.productName || listing.name,
            image_url: productData.productImageUrl || listing.image_url,
            original_price: productData.originalPrice
              ? parseFloat(productData.originalPrice)
              : listing.original_price,
            discount_percent: productData.discountPercent || listing.discount_percent,
            updated_at: new Date().toISOString(),
          })
          .eq("id", listing.id);

        if (oldPrice !== newPrice) {
          await supabase.from("price_history").insert({
            product_id: listing.id,
            price: newPrice,
            currency,
          });
        }

        updates.push({ platform: listing.platform, newPrice, oldPrice });
      } catch (err) {
        console.error(`Refresh failed for ${listing.platform}:`, err);
      }
    }

    // Recalculate best price
    const refreshedGroup = await getProductGroup(groupId);
    const bestListing = refreshedGroup?.listings?.[0];

    if (bestListing) {
      await supabase
        .from("product_groups")
        .update({
          best_price: bestListing.current_price,
          best_platform: bestListing.platform,
          updated_at: new Date().toISOString(),
        })
        .eq("id", groupId);
    }

    revalidatePath(`/compare/${groupId}`);
    revalidatePath("/dashboard");

    return { success: true, updates };
  } catch (error) {
    return { error: error.message };
  }
}

export async function getRecentSearches(limit = 5) {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("deal_searches")
      .select("id, query, created_at")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  } catch {
    return [];
  }
}
