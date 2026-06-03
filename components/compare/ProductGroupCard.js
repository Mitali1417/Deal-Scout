"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { deleteProductGroup } from "@/app/deals/actions";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ExternalLink,
  Trash2,
  Trophy,
  ChevronRight,
  Layers,
} from "lucide-react";
import { formatPrice, formatRelativeDate } from "@/lib/format";
import PlatformBadge from "./PlatformBadge";
import { toast } from "sonner";

export default function ProductGroupCard({ group }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  const listings = group.listings || [];
  const bestListing = listings[0];
  const lastUpdated = formatRelativeDate(group.updated_at);

  const handleDelete = async () => {
    if (!confirm(`Stop tracking "${group.name}" across all platforms?`)) return;
    setDeleting(true);
    const result = await deleteProductGroup(group.id);
    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success("Comparison removed");
      router.refresh();
    }
    setDeleting(false);
  };

  return (
    <Card className="overflow-hidden border-border/60 hover:border-primary/30 hover:shadow-md hover:shadow-primary/5 transition-all duration-200">
      <CardContent className="p-0">
        <div className="flex gap-4 p-5">
          {group.image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={group.image_url}
              alt={group.name}
              className="h-20 w-20 shrink-0 rounded-xl object-cover border border-border/60"
            />
          )}

          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="secondary" className="text-xs gap-1">
                <Layers className="h-3 w-3" aria-hidden />
                {listings.length} platforms
              </Badge>
              {group.best_platform && (
                <Badge className="text-xs gap-1 bg-primary/10 text-primary border-primary/20">
                  <Trophy className="h-3 w-3" aria-hidden />
                  Best on {group.best_platform}
                </Badge>
              )}
            </div>

            <h3 className="font-semibold text-foreground text-sm leading-snug line-clamp-2">
              {group.name}
            </h3>

            {bestListing && (
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-primary">
                  {formatPrice(bestListing.current_price, bestListing.currency)}
                </span>
                <span className="text-xs text-muted-foreground">lowest price</span>
              </div>
            )}

            {lastUpdated && (
              <p className="text-xs text-muted-foreground">Updated {lastUpdated}</p>
            )}
          </div>
        </div>

        {/* Platform price strip */}
        {listings.length > 0 && (
          <div className="px-5 pb-3 flex flex-wrap gap-2">
            {listings.map((listing) => (
              <div
                key={listing.id}
                className="flex items-center gap-2 rounded-lg border border-border/50 bg-muted/20 px-2.5 py-1.5 text-xs"
              >
                <PlatformBadge platform={listing.platform} className="border-0 bg-transparent p-0" />
                <span className="font-semibold text-foreground">
                  {formatPrice(listing.current_price, listing.currency)}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center gap-1 px-5 pb-4 border-t border-border/50 pt-3">
          <Button variant="ghost" size="sm" asChild className="gap-1.5 h-8">
            <Link href={`/compare/${group.id}`}>
              <ChevronRight className="h-4 w-4" aria-hidden />
              View comparison
            </Link>
          </Button>

          {bestListing && (
            <Button variant="ghost" size="sm" asChild className="gap-1.5 h-8">
              <Link href={bestListing.url} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-4 w-4" aria-hidden />
                Best deal
              </Link>
            </Button>
          )}

          <div className="flex-1" />

          <Button
            variant="ghost"
            size="sm"
            onClick={handleDelete}
            disabled={deleting}
            className="gap-1.5 h-8 text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" aria-hidden />
            {deleting ? "Removing…" : "Remove"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
