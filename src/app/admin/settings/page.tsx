import { Info } from "lucide-react";
import { CommissionControl } from "@/components/admin/commission-control";
import { getMarketplaceStats } from "@/lib/store";
import { stripeMode } from "@/lib/stripe";
import { pct } from "@/lib/utils";

export default async function AdminSettingsPage() {
  const stats = await getMarketplaceStats();

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Commission &amp; settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">Control the platform take rate and review payment configuration.</p>
      </div>

      <CommissionControl currentRate={stats.commissionRate} gmv={stats.gmv} />

      <div className="mt-4 rounded-xl border bg-card p-6 shadow-card">
        <h2 className="text-lg font-semibold">Payments configuration</h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex items-center justify-between">
            <dt className="text-muted-foreground">Stripe Connect mode</dt>
            <dd className="font-medium">{stripeMode === "mock" ? "Simulated (no keys)" : "Live test keys"}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-muted-foreground">Current commission</dt>
            <dd className="font-medium">{pct(stats.commissionRate)}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-muted-foreground">Split model</dt>
            <dd className="font-medium">Destination charge per seller</dd>
          </div>
        </dl>
        <p className="mt-4 flex items-start gap-1.5 rounded-lg bg-secondary/50 p-3 text-xs text-muted-foreground">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Commission is applied as the Stripe <span className="font-medium">application_fee_amount</span> on each seller&apos;s destination charge. Set <span className="font-mono">STRIPE_SECRET_KEY</span> in the environment to switch from simulated to real test-mode API calls — no code changes required.
        </p>
      </div>
    </div>
  );
}
