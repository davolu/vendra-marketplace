"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Store, Minus, Plus, Trash2, ShoppingBag, ArrowRight, Lock } from "lucide-react";
import { SmartImage } from "@/components/smart-image";
import { Button } from "@/components/ui/button";
import { useCart, type CartItem } from "@/components/cart-provider";
import { formatCurrency } from "@/lib/utils";

export function CartView() {
  const { items, setQty, remove, subtotal, hydrated } = useCart();

  const groups = useMemo(() => {
    const map: Record<string, { sellerId: string; sellerName: string; sellerSlug: string; items: CartItem[]; subtotal: number }> = {};
    for (const it of items) {
      const g = (map[it.sellerId] ??= { sellerId: it.sellerId, sellerName: it.sellerName, sellerSlug: it.sellerSlug, items: [], subtotal: 0 });
      g.items.push(it);
      g.subtotal += it.price * it.quantity;
    }
    return Object.values(map);
  }, [items]);

  const shipping = 0;

  if (!hydrated) {
    return <div className="container py-16"><div className="h-64 animate-pulse rounded-xl bg-muted" /></div>;
  }

  if (items.length === 0) {
    return (
      <div className="container">
        <div className="mx-auto max-w-md py-24 text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-muted">
            <ShoppingBag className="h-8 w-8 text-muted-foreground" />
          </div>
          <h1 className="mt-5 text-xl font-bold">Your cart is empty</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Discover products from every store in the marketplace.
          </p>
          <Link href="/products" className="mt-6 inline-block">
            <Button className="gap-2">Start shopping <ArrowRight className="h-4 w-4" /></Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <h1 className="text-2xl font-bold tracking-tight">Shopping cart</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {items.length} item{items.length === 1 ? "" : "s"} from {groups.length} store{groups.length === 1 ? "" : "s"} — checked out together, shipped separately.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Grouped items */}
        <div className="space-y-5">
          {groups.map((g) => (
            <div key={g.sellerId} className="overflow-hidden rounded-xl border bg-card shadow-card">
              <div className="flex items-center justify-between border-b bg-secondary/40 px-5 py-3">
                <Link href={`/sellers/${g.sellerSlug}`} className="flex items-center gap-2 text-sm font-semibold hover:text-primary">
                  <Store className="h-4 w-4 text-muted-foreground" /> {g.sellerName}
                </Link>
                <span className="text-sm text-muted-foreground">{formatCurrency(g.subtotal)}</span>
              </div>
              <div className="divide-y">
                {g.items.map((it) => (
                  <div key={it.productId} className="flex gap-4 p-5">
                    <Link href={`/products/${it.slug}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-lg border">
                      <SmartImage src={it.image} alt={it.title} label={it.title} className="h-full w-full" />
                    </Link>
                    <div className="flex flex-1 flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <Link href={`/products/${it.slug}`} className="line-clamp-2 text-sm font-semibold hover:text-primary">
                          {it.title}
                        </Link>
                        <button onClick={() => remove(it.productId)} className="text-muted-foreground hover:text-destructive" aria-label="Remove">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">{formatCurrency(it.price)} each</p>
                      <div className="mt-auto flex items-center justify-between pt-2">
                        <div className="flex h-9 items-center rounded-md border">
                          <button onClick={() => setQty(it.productId, it.quantity - 1)} className="grid h-full w-9 place-items-center text-muted-foreground hover:text-foreground" aria-label="Decrease">
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-8 text-center text-sm font-semibold tabular-nums">{it.quantity}</span>
                          <button onClick={() => setQty(it.productId, it.quantity + 1)} disabled={it.quantity >= it.stock} className="grid h-full w-9 place-items-center text-muted-foreground hover:text-foreground disabled:opacity-40" aria-label="Increase">
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-bold">{formatCurrency(it.price * it.quantity)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-xl border bg-card p-6 shadow-card">
            <h2 className="text-lg font-semibold">Order summary</h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal ({items.length} items)</dt>
                <dd className="font-medium">{formatCurrency(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Shipping</dt>
                <dd className="font-medium text-emerald-600">Free</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Stores</dt>
                <dd className="font-medium">{groups.length}</dd>
              </div>
              <div className="border-t pt-3">
                <div className="flex justify-between text-base font-bold">
                  <dt>Total</dt>
                  <dd>{formatCurrency(subtotal + shipping)}</dd>
                </div>
              </div>
            </dl>
            <Link href="/checkout" className="mt-5 block">
              <Button className="w-full gap-2" size="lg">
                <Lock className="h-4 w-4" /> Checkout
              </Button>
            </Link>
            <Link href="/products" className="mt-3 block text-center text-sm font-medium text-primary hover:underline">
              Continue shopping
            </Link>
            <p className="mt-4 text-center text-xs text-muted-foreground">
              Your order splits automatically — each store is paid its share via Stripe Connect, minus platform commission.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
