"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { refreshGroupPrices, deleteProductGroup } from "@/app/deals/actions";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  ExternalLink,
  RefreshCw,
  Trash2,
  Trophy,
  TrendingDown,
} from "lucide-react";
import { formatPrice, formatRelativeDate } from "@/lib/format";
import PlatformBadge from "@/components/compare/PlatformBadge";
import PriceChart from "@/components/PriceChart";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function GroupComparisonView({ group }) {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [expandedChart, setExpandedChart] = useState(null);

  const listings = group.listings || [];
  const bestListing = listings[0];

  const handleRefresh = async () => {
    setRefreshing(true);
    const result = await refreshGroupPrices(group.id);
    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success("Prices updated");
      router.refresh();
    }
    setRefreshing(false);
  };

  const handleDelete = async () => {
    if (!confirm(`Stop tracking "${group.name}"?`)) return;
    setDeleting(true);
    const result = await deleteProductGroup(group.id);
    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success("Comparison removed");
      router.push("/compare");
    }
    setDeleting(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 sm:items-start">
        {group.image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={group.image_url}
            alt={group.name}
            className="h-28 w-28 shrink-0 rounded-2xl object-cover border border-border/60"
          />
        )}

        <div className="flex-1 space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="secondary">
              {listings.length} platforms tracked
            </Badge>
            {group.best_platform && (
              <Badge className="bg-primary/10 text-primary border-primary/20 gap-1">
                <Trophy className="h-3 w-3" aria-hidden />
                Cheapest on {group.best_platform}
              </Badge>
            )}
          </div>

          <h1 className="text-xl sm:text-2xl font-bold text-foreground leading-snug">
            {group.name}
          </h1>

          {bestListing && (
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-primary">
                {formatPrice(bestListing.current_price, bestListing.currency)}
              </span>
              <span className="text-sm text-muted-foreground">
                best current price
              </span>
            </div>
          )}

          {group.updated_at && (
            <p className="text-xs text-muted-foreground">
              Last updated {formatRelativeDate(group.updated_at)}
            </p>
          )}
        </div>

        <div className="flex gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing}
            className="gap-1.5"
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
              aria-hidden
            />
            Refresh prices
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDelete}
            disabled={deleting}
            className="gap-1.5 text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" aria-hidden />
            Remove
          </Button>
        </div>
      </div>

      {/* Platform comparison cards */}
      <div
        className={cn(
          "grid gap-4 sm:grid-cols-2 relative",
          refreshing && "pointer-events-none",
        )}
      >
        {refreshing && (
          <div
            className="absolute inset-0 z-10 rounded-xl bg-background/60 backdrop-blur-[1px]"
            aria-hidden
          />
        )}
        {listings.map((listing, idx) => {
          const isBest = idx === 0;
          const priceDiff =
            bestListing && !isBest
              ? Number(listing.current_price) -
                Number(bestListing.current_price)
              : null;

          return (
            <Card
              key={listing.id}
              className={
                isBest ? "border-primary/40 bg-primary/5" : "border-border/60"
              }
            >
              <CardContent className="p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <PlatformBadge platform={listing.platform} />
                    {isBest && (
                      <Badge className="mt-1 bg-primary text-primary-foreground text-xs gap-1">
                        <Trophy className="h-3 w-3" aria-hidden />
                        Best price
                      </Badge>
                    )}
                  </div>
                  {!isBest && priceDiff > 0 && (
                    <span className="text-xs text-muted-foreground">
                      +{formatPrice(priceDiff, listing.currency)} vs best
                    </span>
                  )}
                </div>

                <div>
                  {refreshing ? (
                    <Skeleton className="h-8 w-28" />
                  ) : (
                    <>
                      <p className="text-2xl font-bold text-foreground">
                        {formatPrice(listing.current_price, listing.currency)}
                      </p>
                      {listing.original_price && (
                        <p className="text-sm text-muted-foreground line-through mt-0.5">
                          MRP{" "}
                          {formatPrice(
                            listing.original_price,
                            listing.currency,
                          )}
                        </p>
                      )}
                    </>
                  )}
                  {listing.discount_percent > 0 && (
                    <Badge
                      variant="secondary"
                      className="mt-2 gap-1 text-green-600 dark:text-green-400"
                    >
                      <TrendingDown className="h-3 w-3" aria-hidden />
                      {listing.discount_percent}% off
                    </Badge>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    asChild
                    className="flex-1 gap-1.5"
                  >
                    <Link
                      href={listing.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                      Buy now
                    </Link>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setExpandedChart(
                        expandedChart === listing.id ? null : listing.id,
                      )
                    }
                    className="text-xs"
                  >
                    {expandedChart === listing.id
                      ? "Hide chart"
                      : "Price chart"}
                  </Button>
                </div>

                {expandedChart === listing.id && (
                  <div className="pt-2 border-t border-border/50">
                    <PriceChart
                      productId={listing.id}
                      currency={listing.currency}
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Button variant="ghost" size="sm" asChild className="gap-1.5 -ml-2">
        <Link href="/compare">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to compare
        </Link>
      </Button>
    </div>
  );
}
