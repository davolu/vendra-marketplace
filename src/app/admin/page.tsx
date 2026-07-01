import Link from "next/link";
import { Store, ArrowRight, TrendingUp } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { OrderStatusBadge, SellerStatusBadge } from "@/components/status-badge";
import { SellerActions } from "@/components/admin/seller-actions";
import { getMarketplaceStats, getSellersWithStats, getAllOrders } from "@/lib/store";
import { formatCurrency, formatDate, formatNumber, pct } from "@/lib/utils";

export default async function AdminOverviewPage() {
  const [stats, sellers, orders] = await Promise.all([
    getMarketplaceStats(),
    getSellersWithStats(),
    getAllOrders(),
  ]);
  const pending = sellers.filter((s) => s.status === "PENDING");
  const recentOrders = orders.slice(0, 6);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Marketplace overview</h1>
        <p className="mt-1 text-sm text-muted-foreground">Health of the whole platform at a glance.</p>
      </div>

      {/* Primary stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="GMV (gross merch. value)" value={formatCurrency(stats.gmv)} icon="TrendingUp" tone="default" hint={`${stats.orderCount} orders`} />
        <StatCard label="Commission earned" value={formatCurrency(stats.commissionEarned)} icon="Percent" tone="gold" hint={`at ${pct(stats.commissionRate)}`} />
        <StatCard label="Paid to sellers" value={formatCurrency(stats.sellerPayouts)} icon="Wallet" tone="success" hint="Net of commission" />
        <StatCard label="Sub-orders routed" value={formatNumber(stats.subOrderCount)} icon="ShoppingCart" hint="Across all sellers" />
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Sellers" value={String(stats.sellerCount)} icon="Store" hint={`${stats.approvedSellerCount} approved`} />
        <StatCard label="Pending approval" value={String(stats.pendingSellerCount)} icon="Clock" tone="amber" hint="Awaiting review" />
        <StatCard label="Buyers" value={formatNumber(stats.buyerCount)} icon="Users" hint="Registered" />
        <StatCard label="Products" value={formatNumber(stats.productCount)} icon="Package" hint="Listed" />
      </div>

      {/* Pending sellers */}
      {pending.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-3 text-lg font-semibold">Sellers awaiting approval</h2>
          <div className="overflow-hidden rounded-xl border bg-card shadow-card">
            {pending.map((s) => (
              <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 border-b p-4 last:border-0">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-lg text-sm font-bold text-white" style={{ backgroundColor: s.accent }}>{s.name.charAt(0)}</span>
                  <div>
                    <p className="text-sm font-semibold">{s.name}</p>
                    <p className="text-xs text-muted-foreground">{s.ownerName} · {s.city}, {s.state} · {s.productCount} products</p>
                  </div>
                </div>
                <SellerActions sellerId={s.id} status={s.status} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent orders */}
      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recent orders</h2>
          <Link href="/admin/orders" className="flex items-center gap-1 text-sm font-medium text-primary hover:underline">All orders <ArrowRight className="h-3.5 w-3.5" /></Link>
        </div>
        <div className="overflow-hidden rounded-xl border bg-card shadow-card">
          <table className="w-full text-sm">
            <thead className="border-b bg-secondary/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-5 py-3 font-medium">Order</th>
                <th className="px-5 py-3 font-medium">Buyer</th>
                <th className="hidden px-5 py-3 font-medium sm:table-cell">Stores</th>
                <th className="px-5 py-3 text-right font-medium">Total</th>
                <th className="px-5 py-3 text-right font-medium">Commission</th>
                <th className="hidden px-5 py-3 text-right font-medium md:table-cell">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {recentOrders.map((o) => (
                <tr key={o.id} className="hover:bg-muted/40">
                  <td className="px-5 py-3 font-medium">{o.number}</td>
                  <td className="px-5 py-3 text-muted-foreground">{o.buyerName}</td>
                  <td className="hidden px-5 py-3 text-muted-foreground sm:table-cell">{o.subOrders.length}</td>
                  <td className="px-5 py-3 text-right font-semibold">{formatCurrency(o.total)}</td>
                  <td className="px-5 py-3 text-right text-amber-600">{formatCurrency(o.commissionTotal)}</td>
                  <td className="hidden px-5 py-3 text-right text-muted-foreground md:table-cell">{formatDate(o.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
