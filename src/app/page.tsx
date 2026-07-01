import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  BadgeCheck,
  Store,
  Sparkles,
} from "lucide-react";
import { StoreHeader } from "@/components/store-header";
import { SiteFooter } from "@/components/site-footer";
import { ProductCard } from "@/components/product-card";
import { SmartImage } from "@/components/smart-image";
import { CategoryIcon } from "@/components/category-icon";
import { RatingStars } from "@/components/rating-stars";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  getCategoriesWithCounts,
  getFeaturedProducts,
  getProducts,
  getSellers,
  getWishlistIds,
} from "@/lib/store";
import { getSessionUser } from "@/lib/session";
import { formatNumber } from "@/lib/utils";
import { BRAND } from "@/data/seed-data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, featured, trending, sellers, user] = await Promise.all([
    getCategoriesWithCounts(),
    getFeaturedProducts(8),
    getProducts({ sort: "popular", limit: 10 }),
    getSellers("APPROVED"),
    getSessionUser(),
  ]);
  const canWishlist = user?.role === "BUYER";
  const wishIds = canWishlist ? new Set(await getWishlistIds(user!.id)) : new Set<string>();

  return (
    <div className="min-h-screen">
      <StoreHeader />

      {/* Hero */}
      <section className="hero-mesh text-white">
        <div className="container grid gap-10 py-16 md:grid-cols-2 md:items-center md:py-24">
          <div className="animate-fade-up">
            <Badge className="mb-5 border-white/20 bg-white/10 text-white backdrop-blur">
              <Sparkles className="mr-1 h-3.5 w-3.5" /> {sellers.length} independent stores · one checkout
            </Badge>
            <h1 className="text-balance text-4xl font-bold leading-[1.1] tracking-tight md:text-5xl lg:text-6xl">
              One cart.<br />Every seller.
            </h1>
            <p className="mt-5 max-w-md text-lg text-white/80">
              {BRAND.blurb}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/products">
                <Button size="lg" variant="gold" className="gap-2">
                  Shop the marketplace <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/sell">
                <Button size="lg" variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white">
                  <Store className="h-4 w-4" /> Start selling
                </Button>
              </Link>
            </div>
            <div className="mt-10 flex items-center gap-8 text-sm text-white/70">
              <div>
                <p className="text-2xl font-bold text-white">{formatNumber(4900)}+</p>
                <p>happy buyers</p>
              </div>
              <div className="h-10 w-px bg-white/20" />
              <div>
                <p className="text-2xl font-bold text-white">4.8★</p>
                <p>avg. seller rating</p>
              </div>
              <div className="h-10 w-px bg-white/20" />
              <div>
                <p className="text-2xl font-bold text-white">2-day</p>
                <p>fast shipping</p>
              </div>
            </div>
          </div>

          {/* Hero product collage */}
          <div className="relative hidden md:block">
            <div className="grid grid-cols-2 gap-4">
              {featured.slice(0, 4).map((p, i) => (
                <Link
                  key={p.id}
                  href={`/products/${p.slug}`}
                  className={`overflow-hidden rounded-2xl border border-white/10 shadow-2xl transition-transform hover:-translate-y-1 ${i % 2 === 1 ? "mt-8" : ""}`}
                >
                  <SmartImage src={p.image} alt={p.title} label={p.title} className="aspect-[4/5] w-full" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Trust bar */}
      <section className="border-b bg-card">
        <div className="container grid grid-cols-2 gap-6 py-6 md:grid-cols-4">
          {[
            { icon: ShieldCheck, title: "Buyer protection", sub: "Every order covered" },
            { icon: Truck, title: "Fast, tracked shipping", sub: "From every store" },
            { icon: BadgeCheck, title: "Verified sellers", sub: "Vetted & rated" },
            { icon: Sparkles, title: "Split securely", sub: "Stripe Connect payouts" },
          ].map((f) => (
            <div key={f.title} className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-accent text-primary">
                <f.icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-foreground">{f.title}</p>
                <p className="text-xs text-muted-foreground">{f.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="container py-14">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Shop by category</h2>
            <p className="mt-1 text-sm text-muted-foreground">Curated goods from independent makers.</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/category/${c.slug}`}
              className="group relative flex flex-col overflow-hidden rounded-xl border bg-card shadow-card card-hover"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <SmartImage src={c.image} alt={c.name} label={c.name} className="h-full w-full" imgClassName="transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <span className="absolute left-3 top-3 grid h-9 w-9 place-items-center rounded-lg bg-white/90 text-primary shadow">
                  <CategoryIcon name={c.icon} className="h-5 w-5" />
                </span>
              </div>
              <div className="p-3">
                <p className="text-sm font-semibold text-foreground">{c.name}</p>
                <p className="text-xs text-muted-foreground">{c.productCount} products</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="container py-6">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Featured this week</h2>
            <p className="mt-1 text-sm text-muted-foreground">Editor picks across all stores.</p>
          </div>
          <Link href="/products" className="hidden sm:block">
            <Button variant="outline" size="sm" className="gap-1.5">
              View all <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} canWishlist={canWishlist} wishlisted={wishIds.has(p.id)} />
          ))}
        </div>
      </section>

      {/* Seller spotlight */}
      <section className="container py-14">
        <div className="mb-6">
          <h2 className="text-2xl font-bold tracking-tight">Meet the sellers</h2>
          <p className="mt-1 text-sm text-muted-foreground">Independent stores, all under one roof.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {sellers.slice(0, 6).map((s) => (
            <Link
              key={s.id}
              href={`/sellers/${s.slug}`}
              className="group overflow-hidden rounded-xl border bg-card shadow-card card-hover"
            >
              <div className="relative h-28 overflow-hidden">
                <SmartImage src={s.bannerImage} alt={s.name} label={s.name} className="h-full w-full" imgClassName="transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
              </div>
              <div className="flex items-center gap-3 p-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-sm font-bold text-white shadow" style={{ backgroundColor: s.accent }}>
                  {s.name.charAt(0)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">{s.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{s.tagline}</p>
                </div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <RatingStars rating={s.rating} size={12} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Trending */}
      <section className="container pb-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold tracking-tight">Trending now</h2>
          <p className="mt-1 text-sm text-muted-foreground">What buyers are loving across the marketplace.</p>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {trending.slice(0, 5).map((p) => (
            <ProductCard key={p.id} product={p} canWishlist={canWishlist} wishlisted={wishIds.has(p.id)} />
          ))}
        </div>
      </section>

      {/* Seller CTA */}
      <section className="container pb-16 pt-4">
        <div className="hero-mesh overflow-hidden rounded-3xl px-8 py-14 text-center text-white md:px-16">
          <h2 className="mx-auto max-w-2xl text-balance text-3xl font-bold tracking-tight md:text-4xl">
            Turn your store into a storefront on {BRAND.name}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-white/80">
            List products, manage inventory and get paid automatically — commission is taken off the top and the rest lands in your account via Stripe Connect.
          </p>
          <Link href="/sell" className="mt-8 inline-block">
            <Button size="lg" variant="gold" className="gap-2">
              Become a seller <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
