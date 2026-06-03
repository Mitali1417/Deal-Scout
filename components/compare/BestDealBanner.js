"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, TrendingDown } from "lucide-react";
import { formatPrice } from "@/lib/format";
import PlatformBadge from "./PlatformBadge";

export default function BestDealBanner({ bestDeal, allDeals }) {
  if (!bestDeal) return null;

  const savings =
    bestDeal.originalPrice && bestDeal.currentPrice
      ? Number(bestDeal.originalPrice) - Number(bestDeal.currentPrice)
      : null;

  const nextBest = allDeals?.[1];
  const priceDiff =
    nextBest && bestDeal.currentPrice && nextBest.currentPrice
      ? Number(nextBest.currentPrice) - Number(bestDeal.currentPrice)
      : null;

  return (
    <Card className="border-primary/30 bg-gradient-to-br from-primary/5 via-background to-primary/5 overflow-hidden">
      <CardContent className="p-6">
        <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary">
            <Trophy className="h-7 w-7" aria-hidden />
          </div>

          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge className="bg-primary text-primary-foreground font-semibold">
                Best Deal
              </Badge>
              <PlatformBadge
                platform={bestDeal.platform}
                platformName={bestDeal.platformName}
              />
              {bestDeal.discountPercent > 0 && (
                <Badge variant="secondary" className="gap-1 text-green-600 dark:text-green-400">
                  <TrendingDown className="h-3 w-3" aria-hidden />
                  {bestDeal.discountPercent}% off
                </Badge>
              )}
            </div>

            <h3 className="font-semibold text-foreground text-base leading-snug line-clamp-2">
              {bestDeal.productName}
            </h3>

            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="text-3xl font-bold text-primary">
                {formatPrice(bestDeal.currentPrice, bestDeal.currencyCode)}
              </span>
              {bestDeal.originalPrice && (
                <span className="text-lg text-muted-foreground line-through">
                  {formatPrice(bestDeal.originalPrice, bestDeal.currencyCode)}
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
              {savings > 0 && (
                <span>You save {formatPrice(savings, bestDeal.currencyCode)}</span>
              )}
              {priceDiff > 0 && nextBest && (
                <span>
                  {formatPrice(priceDiff, bestDeal.currencyCode)} cheaper than{" "}
                  {nextBest.platformName || nextBest.platform}
                </span>
              )}
            </div>
          </div>

          {bestDeal.productImageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={bestDeal.productImageUrl}
              alt={bestDeal.productName}
              className="h-24 w-24 shrink-0 rounded-xl object-cover border border-border/60 hidden sm:block"
            />
          )}
        </div>
      </CardContent>
    </Card>
  );
}
