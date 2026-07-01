import Link from "next/link";
import { Package, Store, ArrowRight, ShoppingBag } from "lucide-react";
import { SmartImage } from "@/components/smart-image";
import { OrderStatusBadge } from "@/components/status-badge";
import { StatCard } from "@/components/stat-card";
import { Button } from "@/components/ui/button";
import { requireRole } from "@/lib/session";
import { getOrdersForBuyer } from "@/lib/store";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function AccountOrdersPage() {
  const user = await requireRole(["BUYER"]);
  const orders = await getOrdersForBuyer(user.id);

  const totalSpent = orders.reduce((s, o) => s + o.total, 0);
  const itemCount = orders.reduce((s, o) => s + o.subOrders.reduce((a, sub) => a + sub.items.reduce((b, i) => b + i.quantity, 0), 0), 0);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">My orders</h1>
        <p className="mt-1 text-sm text-muted-foreground">Track everything you&apos;ve bought across the marketplace.</p>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Orders" value={String(orders.length)} icon="ShoppingCart" tone="default" />
        <StatCard label="Items purchased" value={String(itemCount)} icon="Package" tone="gold" />
        <StatCard label="Total spent" value={formatCurrency(totalSpent)} icon="DollarSign" tone="success" />
      </div>

      {orders.length === 0 ? (
        <div className="rounded-xl border bg-card py-20 text-center shadow-card">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-muted">
            <ShoppingBag className="h-7 w-7 text-muted-foreground" />
          </div>
          <h2 className="mt-4 text-lg font-semibold">No orders yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">Your purchases will appear here.</p>
          <Link href="/products" className="mt-5 inline-block"><Button className="gap-2">Start shopping <ArrowRight className="h-4 w-4" /></Button></Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="overflow-hidden rounded-xl border bg-card shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-secondary/40 px-5 py-3">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1.5 text-sm font-semibold"><Package className="h-4 w-4 text-muted-foreground" /> {order.number}</span>
                  <span className="text-xs text-muted-foreground">{formatDate(order.createdAt)}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold">{formatCurrency(order.total)}</span>
                  <Link href={`/orders/${order.number}`} className="text-sm font-medium text-primary hover:underline">Details</Link>
                </div>
              </div>
              <div className="divide-y">
                {order.subOrders.map((sub) => (
                  <div key={sub.id} className="px-5 py-3">
                    <div className="mb-2 flex items-center justify-between">
                      <Link href={`/sellers/${sub.seller.slug}`} className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary">
                        <Store className="h-3.5 w-3.5" /> {sub.seller.name}
                      </Link>
                      <OrderStatusBadge status={sub.status} />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {sub.items.map((it) => (
                        <div key={it.id} className="flex items-center gap-2 rounded-lg border bg-background px-2 py-1.5">
                          <div className="h-9 w-9 overflow-hidden rounded-md border">
                            <SmartImage src={it.image} alt={it.title} label={it.title} className="h-full w-full" />
                          </div>
                          <div className="max-w-[10rem]">
                            <p className="truncate text-xs font-medium">{it.title}</p>
                            <p className="text-xs text-muted-foreground">Qty {it.quantity}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
