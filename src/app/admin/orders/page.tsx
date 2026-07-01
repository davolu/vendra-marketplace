import { Store } from "lucide-react";
import { OrderStatusBadge } from "@/components/status-badge";
import { getAllOrders } from "@/lib/store";
import { formatCurrency, formatDate, pct } from "@/lib/utils";

export default async function AdminOrdersPage() {
  const orders = await getAllOrders();

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">All orders</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Every order, split into per-seller sub-orders with commission routed to the platform.
        </p>
      </div>

      <div className="space-y-4">
        {orders.map((o) => (
          <div key={o.id} className="overflow-hidden rounded-xl border bg-card shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-secondary/40 px-5 py-3">
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold">{o.number}</span>
                <span className="text-xs text-muted-foreground">{o.buyerName} · {formatDate(o.createdAt)}</span>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <span className="text-muted-foreground">Total <span className="font-semibold text-foreground">{formatCurrency(o.total)}</span></span>
                <span className="text-muted-foreground">Commission <span className="font-semibold text-amber-600">{formatCurrency(o.commissionTotal)}</span></span>
                <span className="hidden text-muted-foreground sm:inline">Sellers get <span className="font-semibold text-emerald-600">{formatCurrency(o.sellerNetTotal)}</span></span>
              </div>
            </div>
            <div className="divide-y">
              {o.subOrders.map((sub) => (
                <div key={sub.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-sm">
                  <span className="flex items-center gap-1.5 font-medium"><Store className="h-4 w-4 text-muted-foreground" /> {sub.seller.name}</span>
                  <div className="flex items-center gap-4">
                    <span className="text-muted-foreground">{formatCurrency(sub.subtotal)}</span>
                    <span className="text-xs text-amber-600">−{formatCurrency(sub.commissionAmount)} ({pct(sub.commissionRate)})</span>
                    <span className="text-xs font-medium text-emerald-600">+{formatCurrency(sub.sellerEarnings)}</span>
                    <OrderStatusBadge status={sub.status} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
