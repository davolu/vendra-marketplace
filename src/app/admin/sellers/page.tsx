import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { SellerStatusBadge, ConnectStatusBadge } from "@/components/status-badge";
import { SellerActions } from "@/components/admin/seller-actions";
import { RatingStars } from "@/components/rating-stars";
import { getSellersWithStats } from "@/lib/store";
import { formatCurrency } from "@/lib/utils";

export default async function AdminSellersPage() {
  const sellers = await getSellersWithStats();

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Sellers</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Approve applicants, suspend bad actors, and monitor every store&apos;s performance.
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card shadow-card">
        <table className="w-full text-sm">
          <thead className="border-b bg-secondary/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-5 py-3 font-medium">Store</th>
              <th className="hidden px-5 py-3 font-medium md:table-cell">Payouts</th>
              <th className="hidden px-5 py-3 text-right font-medium sm:table-cell">Products</th>
              <th className="px-5 py-3 text-right font-medium">GMV</th>
              <th className="hidden px-5 py-3 text-right font-medium lg:table-cell">Commission</th>
              <th className="px-5 py-3 text-center font-medium">Status</th>
              <th className="px-5 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {sellers.map((s) => (
              <tr key={s.id} className="hover:bg-muted/40">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-sm font-bold text-white" style={{ backgroundColor: s.accent }}>{s.name.charAt(0)}</span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold">{s.name}</span>
                        {s.status === "APPROVED" && (
                          <Link href={`/sellers/${s.slug}`} className="text-muted-foreground hover:text-primary"><ExternalLink className="h-3.5 w-3.5" /></Link>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{s.ownerName} · {s.city}, {s.state}</p>
                      <div className="mt-0.5"><RatingStars rating={s.rating} size={11} /></div>
                    </div>
                  </div>
                </td>
                <td className="hidden px-5 py-3 md:table-cell"><ConnectStatusBadge status={s.connectStatus} /></td>
                <td className="hidden px-5 py-3 text-right sm:table-cell">{s.productCount}</td>
                <td className="px-5 py-3 text-right font-semibold">{formatCurrency(s.grossRevenue)}</td>
                <td className="hidden px-5 py-3 text-right text-amber-600 lg:table-cell">{formatCurrency(s.commissionGenerated)}</td>
                <td className="px-5 py-3 text-center"><SellerStatusBadge status={s.status} /></td>
                <td className="px-5 py-3"><SellerActions sellerId={s.id} status={s.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
