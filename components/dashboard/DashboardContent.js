import { Suspense } from "react";
import { getProducts } from "@/app/actions";
import { getProductGroups } from "@/app/deals/actions";
import AddProductForm from "@/components/AddProductForm";
import ProductCard from "@/components/ProductCard";
import ProductGroupCard from "@/components/compare/ProductGroupCard";
import DashboardStats from "@/components/dashboard/DashboardStats";
import EmptyState from "@/components/dashboard/EmptyState";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";
import { PlusCircle, Package, Scale, Layers } from "lucide-react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import {
  StatsSkeleton,
  ProductCardSkeleton,
} from "@/components/skeletons/PageSkeletons";

function DashboardDataSkeleton() {
  return (
    <>
      <div className="space-y-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-80" />
      </div>
      <StatsSkeleton />
      <Separator className="opacity-50" />
      <Skeleton className="h-28 w-full rounded-2xl" />
      <Separator className="opacity-50" />
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-11 w-full rounded-md" />
      <Separator className="opacity-50" />
      <div className="grid gap-5 md:grid-cols-2">
        <ProductCardSkeleton />
        <ProductCardSkeleton />
      </div>
    </>
  );
}

async function DashboardData({ user, greeting, firstName }) {
  const [products, productGroups] = await Promise.all([
    getProducts(),
    getProductGroups(),
  ]);

  const hasAnyTracked = products.length > 0 || productGroups.length > 0;

  return (
    <>
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
          {greeting}, {firstName}! 👋
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Here&rsquo;s a snapshot of your tracked products and price activity.
        </p>
      </div>

      <DashboardStats products={products} productGroups={productGroups} />

      <Separator className="opacity-50" />

      <section className="rounded-2xl border border-primary/20 bg-primary/5 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <Scale className="h-5 w-5" aria-hidden />
            </div>
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Compare prices across platforms
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5 max-w-md">
                Search Amazon, Flipkart, Myntra & Ajio at once and track the best deal.
              </p>
            </div>
          </div>
          <Button asChild className="shrink-0 gap-1.5">
            <Link href={ROUTES.COMPARE}>
              <Scale className="h-4 w-4" aria-hidden />
              Find best deal
            </Link>
          </Button>
        </div>
      </section>

      <Separator className="opacity-50" />

      <section aria-labelledby="add-product-heading">
        <div className="flex items-center gap-2 mb-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <PlusCircle className="h-4 w-4" aria-hidden />
          </div>
          <div>
            <h2 id="add-product-heading" className="text-base font-semibold text-foreground">
              Track a new product
            </h2>
            <p className="text-xs text-muted-foreground">
              Paste any product URL — we extract the name, image, and price instantly.
            </p>
          </div>
        </div>
        <AddProductForm />
      </section>

      <Separator className="opacity-50" />

      {productGroups.length > 0 && (
        <>
          <section aria-labelledby="comparisons-heading">
            <div className="flex items-center justify-between gap-2 mb-6">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Layers className="h-4 w-4" aria-hidden />
                </div>
                <div>
                  <h2 id="comparisons-heading" className="text-base font-semibold text-foreground">
                    Multi-platform comparisons
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Products tracked across multiple stores — best price highlighted.
                  </p>
                </div>
              </div>
              <span className="text-sm font-medium text-muted-foreground tabular-nums">
                {productGroups.length}{" "}
                {productGroups.length === 1 ? "comparison" : "comparisons"}
              </span>
            </div>
            <div className="grid gap-5 md:grid-cols-2 items-start">
              {productGroups.map((group) => (
                <ProductGroupCard key={group.id} group={group} />
              ))}
            </div>
          </section>
          <Separator className="opacity-50" />
        </>
      )}

      <section aria-labelledby="products-heading">
        <div className="flex items-center justify-between gap-2 mb-6">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Package className="h-4 w-4" aria-hidden />
            </div>
            <div>
              <h2 id="products-heading" className="text-base font-semibold text-foreground">
                Your tracked products
              </h2>
              <p className="text-xs text-muted-foreground">
                Open a card to compare price history or visit the product page.
              </p>
            </div>
          </div>
          {products.length > 0 && (
            <span className="text-sm font-medium text-muted-foreground tabular-nums">
              {products.length} {products.length === 1 ? "product" : "products"}
            </span>
          )}
        </div>

        {products.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 items-start">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : !hasAnyTracked ? (
          <div className="rounded-2xl border border-dashed border-border bg-muted/20">
            <EmptyState />
          </div>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-8">
            No single-store products yet. Use the form above or{" "}
            <Link href={ROUTES.COMPARE} className="text-primary hover:underline">
              compare deals
            </Link>{" "}
            across platforms.
          </p>
        )}
      </section>
    </>
  );
}

export default function DashboardContent({ user, greeting, firstName }) {
  return (
    <Suspense
      fallback={
        <div className="space-y-8">
          <DashboardDataSkeleton />
        </div>
      }
    >
      <div className="space-y-8">
        <DashboardData user={user} greeting={greeting} firstName={firstName} />
      </div>
    </Suspense>
  );
}

export function ProductsGridSkeleton() {
  return (
    <div className="grid gap-5 md:grid-cols-2 items-start">
      <ProductCardSkeleton />
      <ProductCardSkeleton />
    </div>
  );
}
