"use client";

import { useState } from "react";
import { searchDeals } from "@/app/deals/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Search, Link2 } from "lucide-react";
import { PLATFORM_LIST } from "@/lib/platforms";

export default function DealSearchForm({
  onResults,
  onSearchStart,
  initialQuery = "",
}) {
  const [query, setQuery] = useState(initialQuery);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim() || loading) return;

    setLoading(true);
    onSearchStart?.();

    try {
      const result = await searchDeals(query.trim());

      if (result?.error) {
        onResults?.({ error: result.error });
      } else {
        onResults?.(result);
      }
    } catch (err) {
      onResults?.({ error: err.message || "Search failed" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none"
              aria-hidden
            />
            <Input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='e.g. "iPhone 15" or paste a product URL'
              className="pl-9 h-12 text-sm"
              required
              disabled={loading}
              aria-label="Product name or URL"
            />
          </div>

          <Button
            type="submit"
            disabled={loading || !query.trim()}
            className="h-12 px-8 font-semibold shrink-0"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                Comparing…
              </>
            ) : (
              <>
                <Search className="h-4 w-4" aria-hidden />
                Find best deal
              </>
            )}
          </Button>
        </div>

        <p className="text-xs text-muted-foreground leading-relaxed flex items-start gap-1.5">
          <Link2 className="h-3.5 w-3.5 mt-0.5 shrink-0" aria-hidden />
          Enter a product name to search all platforms, or paste a URL from any store.
        </p>
      </form>

      {loading && (
        <div className="flex flex-wrap gap-2 pt-1" aria-live="polite">
          {PLATFORM_LIST.map((p) => (
            <div
              key={p.id}
              className="flex items-center gap-2 rounded-full border border-border/60 bg-muted/30 px-3 py-1.5 text-xs text-muted-foreground"
            >
              <Loader2 className="h-3 w-3 animate-spin" aria-hidden />
              Checking {p.name}…
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
