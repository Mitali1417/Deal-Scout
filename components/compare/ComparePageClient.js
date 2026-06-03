"use client";

import { useState } from "react";
import DealSearchForm from "@/components/compare/DealSearchForm";
import DealResults from "@/components/compare/DealResults";
import ProductGroupCard from "@/components/compare/ProductGroupCard";
import { DealResultsSkeleton } from "@/components/skeletons/PageSkeletons";
import { Card, CardContent } from "@/components/ui/card";
import { PLATFORM_LIST } from "@/lib/platforms";
import { Scale, History } from "lucide-react";

export default function ComparePageClient({ productGroups, recentSearches }) {
  const [searchResults, setSearchResults] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [prefillQuery, setPrefillQuery] = useState("");

  const handleSearchStart = () => {
    setIsSearching(true);
    setSearchResults(null);
  };

  const handleResults = (result) => {
    setIsSearching(false);
    setSearchResults(result);
  };

  const handleRecentSearch = (query) => {
    setPrefillQuery(query);
    setSearchResults(null);
    setIsSearching(false);
  };

  return (
    <div className="space-y-8">
      <Card className="border-border/60">
        <CardContent className="p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Scale className="h-5 w-5" aria-hidden />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">Find the best deal</h2>
              <p className="text-sm text-muted-foreground">
                Compare prices across {PLATFORM_LIST.map((p) => p.name).join(", ")}
              </p>
            </div>
          </div>

          <DealSearchForm
            key={prefillQuery}
            initialQuery={prefillQuery}
            onSearchStart={handleSearchStart}
            onResults={handleResults}
          />

          <div className="flex flex-wrap gap-2 mt-5 pt-5 border-t border-border/50">
            {PLATFORM_LIST.map((p) => (
              <span
                key={p.id}
                className={`text-xs font-medium px-3 py-1 rounded-full border ${p.bgClass}`}
              >
                {p.name}
              </span>
            ))}
          </div>
        </CardContent>
      </Card>

      {isSearching && <DealResultsSkeleton />}

      {!isSearching && searchResults && <DealResults data={searchResults} />}

      {!isSearching && !searchResults && recentSearches?.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-4">
            <History className="h-4 w-4 text-muted-foreground" aria-hidden />
            <h3 className="text-sm font-medium text-muted-foreground">Recent searches</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {recentSearches.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => handleRecentSearch(s.query)}
                className="text-sm px-3 py-1.5 rounded-full border border-border/60 bg-muted/20 text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors"
              >
                {s.query}
              </button>
            ))}
          </div>
        </section>
      )}

      {productGroups?.length > 0 && (
        <section aria-labelledby="tracked-comparisons-heading">
          <h2
            id="tracked-comparisons-heading"
            className="text-base font-semibold text-foreground mb-4"
          >
            Your tracked comparisons
          </h2>
          <div className="grid gap-5 md:grid-cols-2 items-start">
            {productGroups.map((group) => (
              <ProductGroupCard key={group.id} group={group} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
