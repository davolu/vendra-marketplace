"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import {
  Store,
  Lock,
  Loader2,
  CreditCard,
  Percent,
  Wallet,
  ShoppingBag,
  Info,
} from "lucide-react";
import { SmartImage } from "@/components/smart-image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useCart, type CartItem } from "@/components/cart-provider";
import { placeOrderAction } from "@/app/checkout/actions";
import { formatCurrency, pct } from "@/lib/utils";

function money(n: number) {
  return Math.round(n * 100) / 100;
}

export function CheckoutForm({
  commissionRate,
  stripeMode,
  prefill,
}: {
  commissionRate: number;
  stripeMode: string;
  prefill: { name: string; email: string };
}) {
  const router = useRouter();
  const { items, subtotal, clear, hydrated } = useCart();
  const [name, setName] = useState(prefill.name);
  const [email, setEmail] = useState(prefill.email);
  const [city, setCity] = useState("Seattle, WA");
  const [loading, setLoading] = useState(false);

  const groups = useMemo(() => {
    const map: Record<string, { sellerId: string; sellerName: string; items: CartItem[]; subtotal: number }> = {};
    for (const it of items) {
      const g = (map[it.sellerId] ??= { sellerId: it.sellerId, sellerName: it.sellerName, items: [], subtotal: 0 });
      g.items.push(it);
      g.subtotal = money(g.subtotal + it.price * it.quantity);
    }
    return Object.values(map).map((g) => {
      const commission = money(g.subtotal * commissionRate);
      return { ...g, commission, net: money(g.subtotal - commission) };
    });
  }, [items, commissionRate]);

  const commissionTotal = money(groups.reduce((s, g) => s + g.commission, 0));
  const netTotal = money(groups.reduce((s, g) => s + g.net, 0));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0) return;
    setLoading(true);
    const res = await placeOrderAction({
      buyerName: name,
      buyerEmail: email,
      shipCity: city,
      lines: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
    });
    if (!res.ok) {
      setLoading(false);
      toast.error(res.error);
      return;
    }
    toast.success("Payment captured & split across sellers");
    clear();
    router.push(`/orders/${res.orderNumber}`);
  }

  if (hydrated && items.length === 0) {
    return (
      <div className="mx-auto max-w-md py-24 text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-muted">
          <ShoppingBag className="h-8 w-8 text-muted-foreground" />
        </div>
        <h1 className="mt-5 text-xl font-bold">Nothing to check out</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">Add a few products first.</p>
        <Link href="/products" className="mt-6 inline-block"><Button>Browse products</Button></Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_400px]">
      {/* Left: details + payment */}
      <div className="space-y-6">
        <section className="rounded-xl border bg-card p-6 shadow-card">
          <h2 className="flex items-center gap-2 text-lg font-semibold"><Wallet className="h-5 w-5 text-primary" /> Contact & shipping</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="name">Full name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="city">Ship to (city, state)</Label>
              <Input id="city" value={city} onChange={(e) => setCity(e.target.value)} required />
            </div>
          </div>
        </section>

        <section className="rounded-xl border bg-card p-6 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-semibold"><CreditCard className="h-5 w-5 text-primary" /> Payment</h2>
            <Badge variant={stripeMode === "mock" ? "muted" : "success"}>
              {stripeMode === "mock" ? "Stripe test · simulated" : "Stripe Connect · live-test"}
            </Badge>
          </div>
          <div className="mt-4 rounded-lg border bg-secondary/40 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-14 items-center justify-center rounded-md bg-white text-xs font-bold shadow-sm">VISA</div>
              <div className="text-sm">
                <p className="font-medium">•••• •••• •••• 4242</p>
                <p className="text-xs text-muted-foreground">Test card · exp 12/34 · any CVC</p>
              </div>
            </div>
          </div>
          <p className="mt-3 flex items-start gap-1.5 text-xs text-muted-foreground">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            One charge is split into a destination transfer per seller. The platform commission is deducted as the application fee; each store receives the remainder.
          </p>
        </section>

        {/* Per-seller split preview */}
        <section className="rounded-xl border bg-card p-6 shadow-card">
          <h2 className="flex items-center gap-2 text-lg font-semibold"><Percent className="h-5 w-5 text-primary" /> Payment split · {pct(commissionRate)} commission</h2>
          <div className="mt-4 space-y-3">
            {groups.map((g) => (
              <div key={g.sellerId} className="rounded-lg border p-4">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm font-semibold"><Store className="h-4 w-4 text-muted-foreground" /> {g.sellerName}</span>
                  <span className="text-sm font-semibold">{formatCurrency(g.subtotal)}</span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
                  <div className="rounded-md bg-secondary/50 p-2">
                    <p className="text-muted-foreground">Sub-order</p>
                    <p className="font-semibold">{formatCurrency(g.subtotal)}</p>
                  </div>
                  <div className="rounded-md bg-secondary/50 p-2">
                    <p className="text-muted-foreground">Commission</p>
                    <p className="font-semibold text-amber-600">−{formatCurrency(g.commission)}</p>
                  </div>
                  <div className="col-span-2 rounded-md bg-emerald-50 p-2 sm:col-span-1">
                    <p className="text-emerald-700/70">Seller receives</p>
                    <p className="font-semibold text-emerald-700">{formatCurrency(g.net)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Right: summary */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-xl border bg-card p-6 shadow-card">
          <h2 className="text-lg font-semibold">Order total</h2>
          <div className="mt-4 space-y-2 max-h-56 overflow-auto pr-1">
            {items.map((it) => (
              <div key={it.productId} className="flex items-center gap-3">
                <div className="h-11 w-11 shrink-0 overflow-hidden rounded-md border">
                  <SmartImage src={it.image} alt={it.title} label={it.title} className="h-full w-full" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium">{it.title}</p>
                  <p className="text-xs text-muted-foreground">Qty {it.quantity}</p>
                </div>
                <span className="text-xs font-semibold">{formatCurrency(it.price * it.quantity)}</span>
              </div>
            ))}
          </div>
          <dl className="mt-4 space-y-2 border-t pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd className="font-medium">{formatCurrency(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Shipping</dt><dd className="font-medium text-emerald-600">Free</dd></div>
            <div className="flex justify-between text-xs"><dt className="text-muted-foreground">→ Platform commission</dt><dd className="text-amber-600">{formatCurrency(commissionTotal)}</dd></div>
            <div className="flex justify-between text-xs"><dt className="text-muted-foreground">→ To sellers</dt><dd className="text-emerald-600">{formatCurrency(netTotal)}</dd></div>
            <div className="flex justify-between border-t pt-3 text-base font-bold"><dt>You pay</dt><dd>{formatCurrency(subtotal)}</dd></div>
          </dl>
          <Button type="submit" size="lg" variant="gold" className="mt-5 w-full gap-2" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
            {loading ? "Processing…" : `Pay ${formatCurrency(subtotal)}`}
          </Button>
          <p className="mt-3 text-center text-xs text-muted-foreground">Secured checkout · no real charge in test mode</p>
        </div>
      </div>
    </form>
  );
}
