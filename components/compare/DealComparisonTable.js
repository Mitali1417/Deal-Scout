"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ExternalLink,
  TrendingDown,
  Star,
  AlertCircle,
  Trophy,
} from "lucide-react";
import { formatPrice } from "@/lib/format";
import PlatformBadge from "./PlatformBadge";

export default function DealComparisonTable({ deals, bestDeal, showRank = true }) {
  if (!deals?.length) return null;

  return (
    <div className="space-y-3">
      <div className="hidden md:block overflow-x-auto rounded-xl border border-border/60">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border/60 bg-muted/30">
              {showRank && (
                <th className="text-left p-4 font-medium text-muted-foreground w-16">Rank</th>
              )}
              <th className="text-left p-4 font-medium text-muted-foreground">Platform</th>
              <th className="text-left p-4 font-medium text-muted-foreground">Product</th>
              <th className="text-right p-4 font-medium text-muted-foreground">Price</th>
              <th className="text-right p-4 font-medium text-muted-foreground">MRP</th>
              <th className="text-right p-4 font-medium text-muted-foreground">Discount</th>
              <th className="text-right p-4 font-medium text-muted-foreground w-24">Action</th>
            </tr>
          </thead>
          <tbody>
            {deals.map((deal, idx) => (
              <DealRow
                key={`${deal.platform}-${idx}`}
                deal={deal}
                rank={idx + 1}
                isBest={bestDeal && deal.productUrl === bestDeal.productUrl}
                showRank={showRank}
                variant="table"
              />
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-3">
        {deals.map((deal, idx) => (
          <DealRow
            key={`${deal.platform}-mobile-${idx}`}
            deal={deal}
            rank={idx + 1}
            isBest={bestDeal && deal.productUrl === bestDeal.productUrl}
            showRank={showRank}
            variant="card"
          />
        ))}
      </div>
    </div>
  );
}

function DealRow({ deal, rank, isBest, showRank, variant }) {
  if (!deal.success) {
    if (variant === "card") {
      return (
        <Card className="border-border/60 opacity-70">
          <CardContent className="p-4 flex items-center gap-3">
            <PlatformBadge platform={deal.platform} platformName={deal.platformName} />
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden />
              {deal.error || "Could not fetch price"}
            </div>
          </CardContent>
        </Card>
      );
    }
    return (
      <tr className="border-b border-border/40 opacity-70">
        {showRank && <td className="p-4 text-muted-foreground">{rank}</td>}
        <td className="p-4">
          <PlatformBadge platform={deal.platform} platformName={deal.platformName} />
        </td>
        <td colSpan={4} className="p-4 text-muted-foreground">
          <span className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden />
            {deal.error || "Could not fetch price"}
          </span>
        </td>
        <td className="p-4" />
      </tr>
    );
  }

  if (variant === "card") {
    return (
      <Card className={isBest ? "border-primary/40 bg-primary/5" : "border-border/60"}>
        <CardContent className="p-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              {showRank && (
                <span className="text-xs font-bold text-muted-foreground">#{rank}</span>
              )}
              <PlatformBadge platform={deal.platform} platformName={deal.platformName} />
              {isBest && (
                <Badge className="bg-primary/10 text-primary border-primary/20 gap-1">
                  <Trophy className="h-3 w-3" aria-hidden />
                  Best
                </Badge>
              )}
            </div>
            {deal.rating && (
              <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden />
                {deal.rating}
              </span>
            )}
          </div>

          <p className="text-sm font-medium text-foreground line-clamp-2">{deal.productName}</p>

          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold text-primary">
              {formatPrice(deal.currentPrice, deal.currencyCode)}
            </span>
            {deal.originalPrice && (
              <span className="text-sm text-muted-foreground line-through">
                {formatPrice(deal.originalPrice, deal.currencyCode)}
              </span>
            )}
          </div>

          {deal.discountPercent > 0 && (
            <Badge variant="secondary" className="gap-1 text-green-600 dark:text-green-400">
              <TrendingDown className="h-3 w-3" aria-hidden />
              {deal.discountPercent}% off
            </Badge>
          )}

          {deal.productUrl && (
            <Button variant="outline" size="sm" asChild className="w-full gap-1.5">
              <Link href={deal.productUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                View on {deal.platformName || deal.platform}
              </Link>
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <tr
      className={`border-b border-border/40 transition-colors ${
        isBest ? "bg-primary/5" : "hover:bg-muted/20"
      }`}
    >
      {showRank && (
        <td className="p-4">
          <span className="flex items-center gap-1.5 font-medium text-muted-foreground">
            {isBest ? (
              <Trophy className="h-4 w-4 text-primary" aria-hidden />
            ) : (
              `#${rank}`
            )}
          </span>
        </td>
      )}
      <td className="p-4">
        <PlatformBadge platform={deal.platform} platformName={deal.platformName} />
      </td>
      <td className="p-4 max-w-xs">
        <p className="font-medium text-foreground line-clamp-2">{deal.productName}</p>
        {deal.rating && (
          <span className="flex items-center gap-0.5 text-xs text-muted-foreground mt-1">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden />
            {deal.rating}
          </span>
        )}
      </td>
      <td className="p-4 text-right">
        <span className={`font-bold ${isBest ? "text-primary text-lg" : "text-foreground"}`}>
          {formatPrice(deal.currentPrice, deal.currencyCode)}
        </span>
      </td>
      <td className="p-4 text-right text-muted-foreground">
        {deal.originalPrice
          ? formatPrice(deal.originalPrice, deal.currencyCode)
          : "—"}
      </td>
      <td className="p-4 text-right">
        {deal.discountPercent > 0 ? (
          <Badge variant="secondary" className="text-green-600 dark:text-green-400">
            {deal.discountPercent}% off
          </Badge>
        ) : (
          "—"
        )}
      </td>
      <td className="p-4 text-right">
        {deal.productUrl && (
          <Button variant="ghost" size="sm" asChild className="h-8 w-8 p-0">
            <Link
              href={deal.productUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View on ${deal.platformName || deal.platform}`}
            >
              <ExternalLink className="h-4 w-4" aria-hidden />
            </Link>
          </Button>
        )}
      </td>
    </tr>
  );
}
