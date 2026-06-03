import { Suspense } from "react";
import { getProductGroups, getRecentSearches } from "@/app/deals/actions";
import ComparePageClient from "@/components/compare/ComparePageClient";
import { Scale } from "lucide-react";
import { ComparePageSkeleton } from "@/components/skeletons/PageSkeletons";

async function CompareData() {
  const [productGroups, recentSearches] = await Promise.all([
    getProductGroups(),
    getRecentSearches(),
  ]);

  return (
    <ComparePageClient
      productGroups={productGroups}
      recentSearches={recentSearches}
    />
  );
}

export default function ComparePageContent() {
  return (
    <>
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Scale className="h-5 w-5" aria-hidden />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
            Compare Deals
          </h1>
        </div>
        <p className="text-muted-foreground text-sm max-w-2xl">
          Search for any product and instantly compare prices across India&apos;s top
          shopping platforms. We highlight the cheapest option so you never overpay.
        </p>
      </div>

      <Suspense fallback={<ComparePageSkeleton />}>
        <CompareData />
      </Suspense>
    </>
  );
}
