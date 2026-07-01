import Link from "next/link";
import { AlertTriangle, Wallet, ArrowRight, Store, Boxes, Clock } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { OrderStatusBadge, ConnectStatusBadge, SellerStatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { requireRole } from "@/lib/session";
import { getSellerByOwner, getSellerStats, getSubOrdersForSeller, getCommissionRate } from "@/lib/store";
import { formatCurrency, formatDate, pct } from "@/lib/utils";

export default async function SellerOverviewPage() {
  const user = await requireRole(["SELLER"]);
  const seller = (await getSellerByOwner(user.id))!;
  const [stats, subs, rate] = await Promise.all([
    getSellerStats(seller.id),
    getSubOrdersForSeller(seller.id),
    getCommissionRate(),
  ]);
  const effectiveRate = seller.commissionRate ?? rate;
  const recent = subs.slice(0, 5);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Welcome back, {seller.name}</h1>
          <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
            <SellerStatusBadge status={seller.status} />
            <ConnectStatusBadge status={seller.connectStatus} />
            <span>· {pct(effectiveRate)} commission</span>
          </p>
        </div>
        <Link href={`/sellers/${seller.slug}`}>
          <Button variant="outline" className="gap-2"><Store className="h-4 w-4" /> View my store</Button>
        </Link>
      </div>

      {/* Alerts */}
      {seller.status === "PENDING" && (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div className="text-sm">
            <p className="font-semibold text-amber-800">Your store is pending approval</p>
            <p className="text-amber-700">An admin is reviewing your application. Your products won&apos;t appear on the marketplace until you&apos;re approved.</p>
          </div>
        </div>
      )}
      {seller.connectStatus !== "ACTIVE" && (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-primary/20 bg-accent p-4">
          <Wallet className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <div className="flex-1 text-sm">
            <p className="font-semibold text-foreground">Finish setting up payouts</p>
            <p className="text-muted-foreground">Connect your Stripe account to receive your share of each sale automatically.</p>
          </div>
          <Link href="/seller/onboarding"><Button size="sm" className="gap-1.5">Set up <ArrowRight className="h-4 w-4" /></Button></Link>
        </div>
      )}

      {/* Earnings */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Net earnings" value={formatCurrency(stats.netEarnings)} icon="Wallet" tone="success" hint="After commission" />
        <StatCard label="Pending payout" value={formatCurrency(stats.pendingPayout)} icon="Clock" tone="amber" hint="Awaiting delivery" />
        <StatCard label="Gross revenue" value={formatCurrency(stats.grossRevenue)} icon="DollarSign" tone="default" hint={`${stats.orderCount} sub-orders`} />
        <StatCard label="Commission paid" value={formatCurrency(stats.commissionPaid)} icon="Percent" tone="gold" hint={`${pct(effectiveRate)} of sales`} />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <StatCard label="Products listed" value={String(stats.productCount)} icon="Package" hint={`${stats.activeProductCount} active`} />
        <StatCard label="Open orders" value={String(stats.openOrderCount)} icon="ShoppingCart" hint="Need fulfillment" />
        <StatCard label="Low stock" value={String(stats.lowStockCount)} icon="Boxes" tone="amber" hint="≤ 25 units" />
      </div>

      {/* Recent orders */}
      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recent orders</h2>
          <Link href="/seller/orders" className="text-sm font-medium text-primary hover:underline">View all</Link>
        </div>
        {recent.length === 0 ? (
          <div className="rounded-xl border bg-card p-10 text-center text-sm text-muted-foreground shadow-card">
            No orders yet — they&apos;ll appear here as buyers purchase your products.
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border bg-card shadow-card">
            <table className="w-full text-sm">
              <thead className="border-b bg-secondary/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-medium">Order</th>
                  <th className="px-5 py-3 font-medium">Buyer</th>
                  <th className="hidden px-5 py-3 font-medium sm:table-cell">Date</th>
                  <th className="px-5 py-3 text-right font-medium">You earn</th>
                  <th className="px-5 py-3 text-right font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {recent.map((o) => (
                  <tr key={o.id} className="hover:bg-muted/40">
                    <td className="px-5 py-3 font-medium">{o.orderNumber}</td>
                    <td className="px-5 py-3 text-muted-foreground">{o.buyerName}</td>
                    <td className="hidden px-5 py-3 text-muted-foreground sm:table-cell">{formatDate(o.orderCreatedAt)}</td>
                    <td className="px-5 py-3 text-right font-semibold text-emerald-600">{formatCurrency(o.sellerEarnings)}</td>
                    <td className="px-5 py-3 text-right"><OrderStatusBadge status={o.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
