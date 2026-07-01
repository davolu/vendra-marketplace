import { notFound } from "next/navigation";
import { SearchX } from "lucide-react";
import { StoreHeader } from "@/components/store-header";
import { SiteFooter } from "@/components/site-footer";
import { ProductCard } from "@/components/product-card";
import { FilterBar } from "@/components/filter-bar";
import { SmartImage } from "@/components/smart-image";
import { CategoryIcon } from "@/components/category-icon";
import {
  getCategories,
  getCategoryBySlug,
  getProducts,
  getSellers,
  getWishlistIds,
  type ProductQuery,
} from "@/lib/store";
import { getSessionUser } from "@/lib/session";

export const dynamic = "force-dynamic";

function num(v: string | undefined) {
  if (!v) return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: Record<string, string | undefined>;
}) {
  const category = await getCategoryBySlug(params.slug);
  if (!category) notFound();

  const query: ProductQuery = {
    category: params.slug,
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

  return (
    <div className="min-h-screen">
      <StoreHeader />

      <section className="relative overflow-hidden border-b">
        <SmartImage src={category.image} alt={category.name} label={category.name} className="absolute inset-0 h-full w-full" imgClassName="scale-105" />
        <div className="absolute inset-0 bg-gradient-to-r from-primary/90 to-primary/60" />
        <div className="container relative py-14 text-white">
          <div className="mb-3 inline-grid h-12 w-12 place-items-center rounded-xl bg-white/15 backdrop-blur">
            <CategoryIcon name={category.icon} className="h-6 w-6" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{category.name}</h1>
          <p className="mt-2 max-w-lg text-white/80">{category.blurb}</p>
        </div>
      </section>

      <div className="container py-6">
        <FilterBar categories={categories} sellers={sellers} total={products.length} lockCategory />

        {products.length === 0 ? (
          <div className="mx-auto max-w-md py-24 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-muted">
              <SearchX className="h-8 w-8 text-muted-foreground" />
            </div>
            <h2 className="mt-5 text-lg font-semibold">Nothing here yet</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">Try adjusting your filters.</p>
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
