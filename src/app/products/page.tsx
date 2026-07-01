import { SearchX } from "lucide-react";
import Link from "next/link";
import { StoreHeader } from "@/components/store-header";
import { SiteFooter } from "@/components/site-footer";
import { ProductCard } from "@/components/product-card";
import { FilterBar } from "@/components/filter-bar";
import { Button } from "@/components/ui/button";
import {
  getCategories,
  getProducts,
  getSellers,
  getWishlistIds,
  type ProductQuery,
} from "@/lib/store";
import { getSessionUser } from "@/lib/session";

export const dynamic = "force-dynamic";

function num(v: string | undefined): number | undefined {
  if (v === undefined || v === "") return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Record<string, string | undefined>;
}) {
  const query: ProductQuery = {
    q: searchParams.q,
    category: searchParams.category,
    seller: searchParams.seller,
    minPrice: num(searchParams.minPrice),
    maxPrice: num(searchParams.maxPrice),
    minRating: num(searchParams.minRating),
    sort: (searchParams.sort as ProductQuery["sort"]) ?? "featured",
  };

  const [products, categories, sellers, user] = await Promise.all([
    getProducts(query),
    getCategories(),
    getSellers("APPROVED"),
    getSessionUser(),
  ]);
  const canWishlist = user?.role === "BUYER";
  const wishIds = canWishlist ? new Set(await getWishlistIds(user!.id)) : new Set<string>();

  const heading = searchParams.q
    ? `Results for “${searchParams.q}”`
    : "All products";

  return (
    <div className="min-h-screen">
      <StoreHeader />
      <div className="container py-8">
        <h1 className="text-2xl font-bold tracking-tight">{heading}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Shop across every store in one place.
        </p>

        <FilterBar categories={categories} sellers={sellers} total={products.length} />

        {products.length === 0 ? (
          <div className="mx-auto max-w-md py-24 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-muted">
              <SearchX className="h-8 w-8 text-muted-foreground" />
            </div>
            <h2 className="mt-5 text-lg font-semibold">No products match your filters</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Try widening your price range, clearing filters, or searching for something else.
            </p>
            <Link href="/products" className="mt-6 inline-block">
              <Button variant="outline">Reset filters</Button>
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} canWishlist={canWishlist} wishlisted={wishIds.has(p.id)} />
            ))}
          </div>
        )}
      </div>
      <SiteFooter />
    </div>
  );
}
