import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CheckCircle2,
  Store,
  Package,
  ArrowRight,
  Receipt,
  Percent,
  MapPin,
} from "lucide-react";
import { StoreHeader } from "@/components/store-header";
import { SiteFooter } from "@/components/site-footer";
import { SmartImage } from "@/components/smart-image";
import { OrderStatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getOrderByNumber } from "@/lib/store";
import { formatCurrency, formatDate, pct } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function OrderConfirmationPage({ params }: { params: { number: string } }) {
  const order = await getOrderByNumber(params.number);
  if (!order) notFound();

  return (
    <div className="min-h-screen">
      <StoreHeader />
      <div className="container max-w-4xl py-10">
        {/* Success header */}
        <div className="rounded-2xl border bg-gradient-to-br from-emerald-50 to-card p-8 text-center shadow-card">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-100">
            <CheckCircle2 className="h-8 w-8 text-emerald-600" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight">Order confirmed!</h1>
          <p className="mt-1.5 text-muted-foreground">
            Thanks {order.buyerName.split(" ")[0]} — your payment was captured and split across {order.subOrders.length} store{order.subOrders.length === 1 ? "" : "s"}.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm">
            <Badge variant="outline" className="gap-1"><Receipt className="h-3.5 w-3.5" /> {order.number}</Badge>
            <Badge variant="outline"><MapPin className="mr-1 h-3.5 w-3.5" /> {order.shipCity}</Badge>
            <Badge variant={order.paymentMode === "mock" ? "muted" : "success"}>
              {order.paymentMode === "mock" ? "Stripe test · simulated" : "Stripe Connect"}
            </Badge>
            <span className="font-mono text-xs text-muted-foreground">{order.paymentRef}</span>
          </div>
        </div>

        {/* Split summary */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border bg-card p-5 shadow-card">
            <p className="text-xs font-medium text-muted-foreground">Order total (you paid)</p>
            <p className="mt-1 text-2xl font-bold">{formatCurrency(order.total)}</p>
          </div>
          <div className="rounded-xl border bg-card p-5 shadow-card">
            <p className="flex items-center gap-1 text-xs font-medium text-muted-foreground"><Percent className="h-3.5 w-3.5" /> Platform commission</p>
            <p className="mt-1 text-2xl font-bold text-amber-600">{formatCurrency(order.commissionTotal)}</p>
          </div>
          <div className="rounded-xl border bg-card p-5 shadow-card">
            <p className="text-xs font-medium text-muted-foreground">Paid to sellers</p>
            <p className="mt-1 text-2xl font-bold text-emerald-600">{formatCurrency(order.sellerNetTotal)}</p>
          </div>
        </div>

        {/* Per-seller sub-orders */}
        <h2 className="mb-3 mt-8 text-lg font-semibold">Sub-orders &amp; payout split</h2>
        <div className="space-y-4">
          {order.subOrders.map((sub) => (
            <div key={sub.id} className="overflow-hidden rounded-xl border bg-card shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-secondary/40 px-5 py-3">
                <Link href={`/sellers/${sub.seller.slug}`} className="flex items-center gap-2 text-sm font-semibold hover:text-primary">
                  <Store className="h-4 w-4 text-muted-foreground" /> {sub.seller.name}
                </Link>
                <div className="flex items-center gap-2">
                  <OrderStatusBadge status={sub.status} />
                  <span className="font-mono text-xs text-muted-foreground">{sub.transferRef}</span>
                </div>
              </div>

              <div className="divide-y">
                {sub.items.map((it) => (
                  <div key={it.id} className="flex items-center gap-4 px-5 py-3">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-md border">
                      <SmartImage src={it.image} alt={it.title} label={it.title} className="h-full w-full" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{it.title}</p>
                      <p className="text-xs text-muted-foreground">Qty {it.quantity} · {formatCurrency(it.price)}</p>
                    </div>
                    <span className="text-sm font-semibold">{formatCurrency(it.price * it.quantity)}</span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-px bg-border">
                <div className="bg-card p-4 text-center">
                  <p className="text-xs text-muted-foreground">Sub-order total</p>
                  <p className="mt-0.5 font-semibold">{formatCurrency(sub.subtotal)}</p>
                </div>
                <div className="bg-card p-4 text-center">
                  <p className="text-xs text-muted-foreground">Commission ({pct(sub.commissionRate)})</p>
                  <p className="mt-0.5 font-semibold text-amber-600">−{formatCurrency(sub.commissionAmount)}</p>
                </div>
                <div className="bg-card p-4 text-center">
                  <p className="text-xs text-muted-foreground">Seller earns</p>
                  <p className="mt-0.5 font-semibold text-emerald-600">{formatCurrency(sub.sellerEarnings)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/products"><Button className="gap-2">Continue shopping <ArrowRight className="h-4 w-4" /></Button></Link>
          <Link href="/account"><Button variant="outline" className="gap-2"><Package className="h-4 w-4" /> View my orders</Button></Link>
        </div>
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Ordered {formatDate(order.createdAt)} · A confirmation was sent to {order.buyerEmail}
        </p>
      </div>
      <SiteFooter />
    </div>
  );
}
