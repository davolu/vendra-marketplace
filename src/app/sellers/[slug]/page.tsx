import { notFound } from "next/navigation";
import { MapPin, Star, PackageCheck, CalendarDays } from "lucide-react";
import { StoreHeader } from "@/components/store-header";
import { SiteFooter } from "@/components/site-footer";
import { ProductCard } from "@/components/product-card";
import { FilterBar } from "@/components/filter-bar";
import { SmartImage } from "@/components/smart-image";
import { RatingStars } from "@/components/rating-stars";
import { Badge } from "@/components/ui/badge";
import {
  getCategories,
  getProducts,
  getSellerBySlug,
  getSellers,
  getWishlistIds,
  type ProductQuery,
} from "@/lib/store";
import { getSessionUser } from "@/lib/session";
import { formatNumber, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

function num(v: string | undefined) {
  if (!v) return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

export default async function SellerPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: Record<string, string | undefined>;
}) {
  const seller = await getSellerBySlug(params.slug);
  if (!seller || seller.status !== "APPROVED") notFound();

  const query: ProductQuery = {
    seller: params.slug,
    category: searchParams.category,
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

      {/* Store banner */}
      <section className="relative h-52 overflow-hidden border-b md:h-64">
        <SmartImage src={seller.bannerImage} alt={seller.name} label={seller.name} className="absolute inset-0 h-full w-full" imgClassName="scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
      </section>

      <div className="container">
        <div className="-mt-14 flex flex-col gap-4 md:flex-row md:items-end">
          <span
            className="grid h-24 w-24 shrink-0 place-items-center rounded-2xl border-4 border-card text-3xl font-bold text-white shadow-lg"
            style={{ backgroundColor: seller.accent }}
          >
            {seller.name.charAt(0)}
          </span>
          <div className="flex-1 pb-1">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight">{seller.name}</h1>
              <Badge variant="success" className="gap-1"><PackageCheck className="h-3 w-3" /> Verified</Badge>
            </div>
            <p className="mt-1 text-muted-foreground">{seller.tagline}</p>
          </div>
          <div className="flex items-center gap-6 pb-1 text-sm">
            <div className="flex items-center gap-1.5">
              <RatingStars rating={seller.rating} />
              <span className="font-semibold">{seller.rating.toFixed(1)}</span>
              <span className="text-muted-foreground">({formatNumber(seller.ratingCount)})</span>
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-4 rounded-xl border bg-card p-5 shadow-card md:grid-cols-[1fr_auto]">
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">{seller.bio}</p>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground md:flex-col md:gap-2">
            <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {seller.city}, {seller.state}</span>
            <span className="inline-flex items-center gap-1.5"><Star className="h-4 w-4" /> {seller.rating.toFixed(1)} seller rating</span>
            <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4" /> Since {formatDate(seller.createdAt)}</span>
          </div>
        </div>

        <div className="pb-6 pt-2">
          <FilterBar categories={categories} sellers={sellers} total={products.length} lockSeller />
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} canWishlist={canWishlist} wishlisted={wishIds.has(p.id)} />
            ))}
          </div>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
