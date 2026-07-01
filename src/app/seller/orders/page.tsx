import { ShoppingCart, MapPin } from "lucide-react";
import { SmartImage } from "@/components/smart-image";
import { OrderStatusBadge } from "@/components/status-badge";
import { OrderAdvanceButton } from "@/components/seller/order-advance-button";
import { requireRole } from "@/lib/session";
import { getSellerByOwner, getSubOrdersForSeller } from "@/lib/store";
import { formatCurrency, formatDate, pct } from "@/lib/utils";

export default async function SellerOrdersPage() {
  const user = await requireRole(["SELLER"]);
  const seller = (await getSellerByOwner(user.id))!;
  const subs = await getSubOrdersForSeller(seller.id);

  const open = subs.filter((s) => s.status === "PLACED" || s.status === "FULFILLED");

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {subs.length} order{subs.length === 1 ? "" : "s"} · {open.length} awaiting fulfillment. Advance each order as you pack and ship it.
        </p>
      </div>

      {subs.length === 0 ? (
        <div className="rounded-xl border bg-card py-20 text-center shadow-card">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-muted">
            <ShoppingCart className="h-7 w-7 text-muted-foreground" />
          </div>
          <h2 className="mt-4 text-lg font-semibold">No orders yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">Orders appear here when buyers purchase your products.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {subs.map((sub) => (
            <div key={sub.id} className="overflow-hidden rounded-xl border bg-card shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-secondary/40 px-5 py-3">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold">{sub.orderNumber}</span>
                  <span className="text-xs text-muted-foreground">{formatDate(sub.orderCreatedAt)}</span>
                  <OrderStatusBadge status={sub.status} />
                </div>
                <OrderAdvanceButton subOrderId={sub.id} status={sub.status} />
              </div>

              <div className="grid gap-4 p-5 md:grid-cols-[1fr_240px]">
                <div className="space-y-2">
                  {sub.items.map((it) => (
                    <div key={it.id} className="flex items-center gap-3">
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-md border">
                        <SmartImage src={it.image} alt={it.title} label={it.title} className="h-full w-full" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{it.title}</p>
                        <p className="text-xs text-muted-foreground">Qty {it.quantity} · {formatCurrency(it.price)}</p>
                      </div>
                      <span className="text-sm font-semibold">{formatCurrency(it.price * it.quantity)}</span>
                    </div>
                  ))}
                  <p className="flex items-center gap-1.5 pt-1 text-xs text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" /> Ship to {sub.buyerName} · {sub.shipCity}
                  </p>
                </div>

                <div className="rounded-lg border bg-secondary/30 p-4 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Sub-order</span><span className="font-medium">{formatCurrency(sub.subtotal)}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Commission ({pct(sub.commissionRate)})</span><span className="text-amber-600">−{formatCurrency(sub.commissionAmount)}</span></div>
                  <div className="mt-1 flex justify-between border-t pt-2 font-semibold"><span>You earn</span><span className="text-emerald-600">{formatCurrency(sub.sellerEarnings)}</span></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
