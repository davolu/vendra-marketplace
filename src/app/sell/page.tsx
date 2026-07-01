import Link from "next/link";
import {
  Store,
  Wallet,
  Percent,
  BarChart3,
  Package,
  Truck,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { StoreHeader } from "@/components/store-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getCommissionRate, getMarketplaceStats } from "@/lib/store";
import { formatCurrency, formatNumber, pct } from "@/lib/utils";
import { BRAND } from "@/data/seed-data";

export const dynamic = "force-dynamic";

export default async function SellPage() {
  const [rate, stats] = await Promise.all([getCommissionRate(), getMarketplaceStats()]);

  const steps = [
    { icon: Store, title: "Open your store", body: "Create a branded storefront with your logo, bio and products in minutes." },
    { icon: Package, title: "List your products", body: "Add products, set prices and manage inventory from one dashboard." },
    { icon: Wallet, title: "Connect payouts", body: "Onboard with Stripe Connect once — we route your earnings automatically." },
    { icon: Truck, title: "Fulfill & get paid", body: "Ship orders, mark them fulfilled, and receive your share after commission." },
  ];

  return (
    <div className="min-h-screen">
      <StoreHeader />

      <section className="hero-mesh text-white">
        <div className="container grid gap-10 py-20 md:grid-cols-2 md:items-center">
          <div>
            <Badge className="mb-5 border-white/20 bg-white/10 text-white">For sellers</Badge>
            <h1 className="text-balance text-4xl font-bold leading-tight tracking-tight md:text-5xl">
              Sell to thousands of buyers on {BRAND.name}
            </h1>
            <p className="mt-5 max-w-md text-lg text-white/80">
              Launch a storefront, reach shoppers across every category, and get paid automatically — keep{" "}
              <span className="font-semibold text-white">{pct(1 - rate)}</span> of every sale.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/login">
                <Button size="lg" variant="gold" className="gap-2">Start selling <ArrowRight className="h-4 w-4" /></Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white">
                  Try the seller demo
                </Button>
              </Link>
            </div>
            <p className="mt-4 text-sm text-white/60">Demo login: seller@vendra.shop · seller2026</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { label: "Active buyers", value: `${formatNumber(4900)}+` },
              { label: "Commission", value: pct(rate) },
              { label: "GMV to date", value: formatCurrency(stats.gmv) },
              { label: "Paid to sellers", value: formatCurrency(stats.sellerPayouts) },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl border border-white/10 bg-white/10 p-6 backdrop-blur">
                <p className="text-3xl font-bold">{s.value}</p>
                <p className="mt-1 text-sm text-white/70">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight">How it works</h2>
          <p className="mt-2 text-muted-foreground">From sign-up to your first payout in four steps.</p>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-4">
          {steps.map((s, i) => (
            <div key={s.title} className="rounded-xl border bg-card p-6 shadow-card">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary"><s.icon className="h-5 w-5" /></span>
              <p className="mt-4 text-xs font-semibold text-muted-foreground">Step {i + 1}</p>
              <h3 className="mt-1 font-semibold">{s.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container pb-16">
        <div className="grid gap-6 rounded-2xl border bg-card p-8 shadow-card md:grid-cols-2 md:p-12">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Transparent, fair economics</h2>
            <p className="mt-3 text-muted-foreground">
              One flat commission of <span className="font-semibold text-foreground">{pct(rate)}</span> per sale — no listing fees, no monthly minimums. The rest is yours, transferred straight to your Stripe account.
            </p>
            <ul className="mt-5 space-y-2.5 text-sm">
              {[
                "Commission taken automatically off the top",
                "Per-seller payouts via Stripe Connect",
                "Real-time earnings & payout dashboard",
                "You keep full control of pricing & inventory",
              ].map((f) => (
                <li key={f} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> {f}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border bg-secondary/40 p-6">
            <div className="flex items-center gap-2 text-sm font-semibold"><Percent className="h-4 w-4 text-primary" /> Example: a $100 sale</div>
            <div className="mt-4 space-y-3">
              <div className="flex justify-between text-sm"><span className="text-muted-foreground">Buyer pays</span><span className="font-semibold">{formatCurrency(100)}</span></div>
              <div className="flex justify-between text-sm"><span className="text-muted-foreground">Platform commission ({pct(rate)})</span><span className="text-amber-600">−{formatCurrency(100 * rate)}</span></div>
              <div className="flex justify-between border-t pt-3 text-base font-bold"><span>You receive</span><span className="text-emerald-600">{formatCurrency(100 * (1 - rate))}</span></div>
            </div>
            <Link href="/login" className="mt-6 block">
              <Button className="w-full gap-2"><BarChart3 className="h-4 w-4" /> Open your dashboard</Button>
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
