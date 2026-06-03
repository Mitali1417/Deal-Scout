"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { trackDealGroup, trackBestDeal } from "@/app/deals/actions";
import { Button } from "@/components/ui/button";
import { Loader2, Bell, Layers } from "lucide-react";
import { toast } from "sonner";
import BestDealBanner from "./BestDealBanner";
import DealComparisonTable from "./DealComparisonTable";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function DealResults({ data }) {
  const router = useRouter();
  const [tracking, setTracking] = useState(null);

  if (data?.error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>{data.error}</AlertDescription>
      </Alert>
    );
  }

  if (!data?.success) return null;

  const { query, results, successfulDeals, bestDeal, failedCount } = data;

  const handleTrackAll = async () => {
    setTracking("all");
    const result = await trackDealGroup(successfulDeals, null, query);
    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success(result.message, {
        description: "We'll email you when any price drops.",
      });
      router.push(`/compare/${result.groupId}`);
    }
    setTracking(null);
  };

  const handleTrackBest = async () => {
    setTracking("best");
    const result = await trackBestDeal(bestDeal, query);
    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success(result.message, {
        description: "We'll email you when the price drops.",
      });
      router.push(`/compare/${result.groupId}`);
    }
    setTracking(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Results for &ldquo;{query}&rdquo;
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Found {successfulDeals.length} price{successfulDeals.length !== 1 ? "s" : ""} across platforms
            {failedCount > 0 && ` · ${failedCount} platform${failedCount > 1 ? "s" : ""} unavailable`}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {bestDeal && (
            <Button
              onClick={handleTrackBest}
              disabled={!!tracking}
              variant="outline"
              className="gap-1.5"
            >
              {tracking === "best" ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              ) : (
                <Bell className="h-4 w-4" aria-hidden />
              )}
              Track best deal
            </Button>
          )}
          {successfulDeals.length > 1 && (
            <Button onClick={handleTrackAll} disabled={!!tracking} className="gap-1.5">
              {tracking === "all" ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              ) : (
                <Layers className="h-4 w-4" aria-hidden />
              )}
              Track all platforms
            </Button>
          )}
        </div>
      </div>

      {bestDeal && <BestDealBanner bestDeal={bestDeal} allDeals={successfulDeals} />}

      <DealComparisonTable
        deals={[...successfulDeals, ...results.filter((r) => !r.success)]}
        bestDeal={bestDeal}
      />
    </div>
  );
}
