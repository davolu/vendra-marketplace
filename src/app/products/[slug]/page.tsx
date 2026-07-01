import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Store,
  Truck,
  ShieldCheck,
  RotateCcw,
  ChevronRight,
  CheckCircle2,
  MapPin,
} from "lucide-react";
import { StoreHeader } from "@/components/store-header";
import { SiteFooter } from "@/components/site-footer";
import { ProductGallery } from "@/components/product-gallery";
import { ProductCard } from "@/components/product-card";
import { RatingStars } from "@/components/rating-stars";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { WishlistButton } from "@/components/wishlist-button";
import { Badge } from "@/components/ui/badge";
import {
  getProductBySlug,
  getRelatedProducts,
  getWishlistIds,
} from "@/lib/store";
import { getSessionUser } from "@/lib/session";
import { formatCurrency, formatNumber, formatDate, initials } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({ params }: { params: { slug: string } }) {
  const product = await getProductBySlug(params.slug);
  if (!product) notFound();

  const [related, user] = await Promise.all([
    getRelatedProducts(product),
    getSessionUser(),
  ]);
  const canWishlist = user?.role === "BUYER";
  const wishIds = canWishlist ? new Set(await getWishlistIds(user!.id)) : new Set<string>();

  const cartItem = {
    productId: product.id,
    slug: product.slug,
    title: product.title,
    image: product.image,
    price: product.price,
    stock: product.stock,
    sellerId: product.sellerId,
    sellerName: product.seller.name,
    sellerSlug: product.seller.slug,
  };

  const ratingBuckets = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: product.reviews.filter((r) => r.rating === star).length,
  }));

  return (
    <div className="min-h-screen">
      <StoreHeader />

      <div className="container py-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Link href="/products" className="hover:text-foreground">Products</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href={`/category/${product.category.slug}`} className="hover:text-foreground">{product.category.name}</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="truncate text-foreground">{product.title}</span>
        </nav>

        <div className="mt-6 grid gap-10 lg:grid-cols-2">
          <ProductGallery images={product.images.length ? product.images : [product.image]} title={product.title} />

          <div>
            <Link href={`/sellers/${product.seller.slug}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
              <Store className="h-4 w-4" /> {product.seller.name}
              <Badge variant="success" className="ml-1 h-5">Verified</Badge>
            </Link>

            <h1 className="mt-2 text-3xl font-bold tracking-tight">{product.title}</h1>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <span className="flex items-center gap-1.5">
                <RatingStars rating={product.rating} size={16} />
                <span className="text-sm font-semibold">{product.rating.toFixed(1)}</span>
              </span>
              <span className="text-sm text-muted-foreground">{formatNumber(product.reviewCount)} ratings</span>
              <span className="text-sm text-muted-foreground">· {formatNumber(product.sales)} sold</span>
            </div>

            <div className="mt-5 flex items-end gap-3">
              <span className="text-4xl font-bold tracking-tight">{formatCurrency(product.price)}</span>
              {product.featured && <Badge variant="gold" className="mb-1.5">Featured</Badge>}
            </div>

            <div className="mt-2 flex items-center gap-2 text-sm">
              {product.stock > 0 ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600">
                  <CheckCircle2 className="h-4 w-4" /> In stock
                  {product.stock <= 10 && <span className="text-amber-600">· only {product.stock} left</span>}
                </span>
              ) : (
                <span className="font-medium text-destructive">Currently sold out</span>
              )}
            </div>

            <p className="mt-5 leading-relaxed text-muted-foreground">{product.description}</p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <AddToCartButton item={cartItem} size="lg" variant="gold" withQuantity label="Add to cart" />
              <WishlistButton productId={product.id} initialSaved={wishIds.has(product.id)} canUse={canWishlist} variant="full" />
            </div>

            {/* Assurances */}
            <div className="mt-6 grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-3">
              {[
                { icon: Truck, title: "Free 2-day shipping", sub: "On this store" },
                { icon: RotateCcw, title: "30-day returns", sub: "Hassle-free" },
                { icon: ShieldCheck, title: "Buyer protection", sub: "Every order" },
              ].map((f) => (
                <div key={f.title} className="flex items-start gap-2.5">
                  <f.icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                  <div>
                    <p className="text-xs font-semibold">{f.title}</p>
                    <p className="text-xs text-muted-foreground">{f.sub}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Seller mini-card */}
            <Link href={`/sellers/${product.seller.slug}`} className="mt-4 flex items-center gap-3 rounded-xl border bg-card p-4 transition-colors hover:bg-accent">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-sm font-bold text-white" style={{ backgroundColor: product.seller.accent }}>
                {product.seller.name.charAt(0)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{product.seller.name}</p>
                <p className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="h-3 w-3" /> {product.seller.city}, {product.seller.state}</p>
              </div>
              <span className="text-sm font-medium text-primary">Visit store →</span>
            </Link>
          </div>
        </div>

        {/* Reviews */}
        <section className="mt-14 grid gap-10 lg:grid-cols-[280px_1fr]">
          <div>
            <h2 className="text-xl font-bold tracking-tight">Ratings & reviews</h2>
            <div className="mt-4 flex items-center gap-4">
              <span className="text-5xl font-bold">{product.rating.toFixed(1)}</span>
              <div>
                <RatingStars rating={product.rating} size={18} />
                <p className="mt-1 text-sm text-muted-foreground">{formatNumber(product.reviewCount)} ratings</p>
              </div>
            </div>
            <div className="mt-4 space-y-1.5">
              {ratingBuckets.map((b) => {
                const total = product.reviews.length || 1;
                const width = `${(b.count / total) * 100}%`;
                return (
                  <div key={b.star} className="flex items-center gap-2 text-xs">
                    <span className="w-6 text-muted-foreground">{b.star}★</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-amber-400" style={{ width }} />
                    </div>
                    <span className="w-6 text-right text-muted-foreground">{b.count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-4">
            {product.reviews.length === 0 ? (
              <p className="rounded-xl border bg-card p-8 text-center text-sm text-muted-foreground">
                No written reviews yet — be the first to share your thoughts.
              </p>
            ) : (
              product.reviews.map((r) => (
                <div key={r.id} className="rounded-xl border bg-card p-5 shadow-card">
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                      {initials(r.authorName)}
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{r.authorName}</p>
                      <div className="flex items-center gap-2">
                        <RatingStars rating={r.rating} size={12} />
                        <span className="text-xs text-muted-foreground">{formatDate(r.createdAt)}</span>
                      </div>
                    </div>
                    <Badge variant="success" className="ml-auto gap-1 text-[10px]"><CheckCircle2 className="h-3 w-3" /> Verified</Badge>
                  </div>
                  <h3 className="mt-3 text-sm font-semibold">{r.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{r.body}</p>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Related */}
        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-6 text-xl font-bold tracking-tight">More from {product.category.name}</h2>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} canWishlist={canWishlist} wishlisted={wishIds.has(p.id)} />
              ))}
            </div>
          </section>
        )}
      </div>

      <SiteFooter />
    </div>
  );
}
