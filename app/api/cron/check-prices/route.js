import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { scrapeProduct } from "@/lib/firecrawl";
import { sendPriceDropAlert, sendBestDealAlert } from "@/lib/email";

export async function POST(request) {
  try {
    const authHeader = request.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    const { data: products, error: productsError } = await supabase
      .from("products")
      .select("*");

    if (productsError) throw productsError;

    const productList = Array.isArray(products) ? products : [];

    console.log(`Found ${productList.length} products to check`);

    const results = {
      total: productList.length,
      updated: 0,
      failed: 0,
      priceChanges: 0,
      alertsSent: 0,
      groupsUpdated: 0,
    };

    const groupUpdates = new Map();

    for (const product of productList) {
      try {
        const productData = await scrapeProduct(product.url);

        if (!productData.currentPrice) {
          results.failed++;
          continue;
        }

        const newPrice = parseFloat(productData.currentPrice);
        const oldPrice = parseFloat(product.current_price);

        await supabase
          .from("products")
          .update({
            current_price: newPrice,
            currency: productData.currencyCode || product.currency,
            name: productData.productName || product.name,
            image_url: productData.productImageUrl || product.image_url,
            original_price: productData.originalPrice
              ? parseFloat(productData.originalPrice)
              : product.original_price,
            discount_percent: productData.discountPercent || product.discount_percent,
            updated_at: new Date().toISOString(),
          })
          .eq("id", product.id);

        if (oldPrice !== newPrice) {
          const { error: historyInsertError } = await supabase.from("price_history").insert({
            product_id: product.id,
            price: newPrice,
            currency: productData.currencyCode || product.currency,
          });

          if (historyInsertError) {
            console.error(`Price history insert failed for product ${product.id}:`, historyInsertError);
          }

          results.priceChanges++;

          // Track group updates for best-deal alerts
          if (product.group_id) {
            if (!groupUpdates.has(product.group_id)) {
              groupUpdates.set(product.group_id, []);
            }
            groupUpdates.get(product.group_id).push({
              product,
              oldPrice,
              newPrice,
              dropped: newPrice < oldPrice,
            });
          } else if (newPrice < oldPrice) {
            await sendDropAlert(supabase, product, oldPrice, newPrice, results);
          }
        }

        results.updated++;
      } catch (error) {
        console.error(`Error processing product ${product.id}:`, error);
        results.failed++;
      }
    }

    // Process group best-deal alerts
    for (const [groupId, changes] of groupUpdates) {
      try {
        const { data: group } = await supabase
          .from("product_groups")
          .select("*")
          .eq("id", groupId)
          .single();

        if (!group) continue;

        const { data: listings } = await supabase
          .from("products")
          .select("*")
          .eq("group_id", groupId)
          .order("current_price", { ascending: true });

        if (!listings?.length) continue;

        const bestListing = listings[0];
        const prevBestPrice = parseFloat(group.best_price);
        const newBestPrice = parseFloat(bestListing.current_price);

        await supabase
          .from("product_groups")
          .update({
            best_price: newBestPrice,
            best_platform: bestListing.platform,
            updated_at: new Date().toISOString(),
          })
          .eq("id", groupId);

        results.groupsUpdated++;

        const anyDrop = changes.some((c) => c.dropped);
        const bestPriceDropped = newBestPrice < prevBestPrice;

        if (anyDrop || bestPriceDropped) {
          const userLookupResult = await supabase.auth.admin.getUserById(group.user_id);
          const userEmail = userLookupResult?.data?.user?.email;

          if (userEmail) {
            const droppedListing = changes.find((c) => c.dropped);
            const emailResult = await sendBestDealAlert(
              userEmail,
              group,
              listings,
              prevBestPrice,
              newBestPrice,
              droppedListing?.product || bestListing
            );

            if (emailResult.success) {
              results.alertsSent++;
            }
          }
        }
      } catch (e) {
        console.error(`Group update failed for ${groupId}:`, e);
      }
    }

    return NextResponse.json({
      success: true,
      message: "Price check completed",
      results,
    });
  } catch (error) {
    console.error("Cron job error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

async function sendDropAlert(supabase, product, oldPrice, newPrice, results) {
  try {
    const userLookupResult = await supabase.auth.admin.getUserById(product.user_id);
    const userEmail = userLookupResult?.data?.user?.email;

    if (userEmail) {
      const emailResult = await sendPriceDropAlert(
        userEmail,
        product,
        oldPrice,
        newPrice
      );

      if (emailResult.success) {
        results.alertsSent++;
      }
    }
  } catch (e) {
    console.error(`User lookup failed for product ${product.id}:`, e.message);
  }
}

export async function GET() {
  return NextResponse.json({
    message: "Price check endpoint is working. Use POST to trigger.",
  });
}
