"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Percent, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { setCommissionRateAction } from "@/app/admin/actions";

export function CommissionControl({ currentRate, gmv }: { currentRate: number; gmv: number }) {
  const router = useRouter();
  const [value, setValue] = useState((currentRate * 100).toFixed(1));
  const [saving, setSaving] = useState(false);

  const preview = (Number(value) / 100) * gmv;

  async function save() {
    setSaving(true);
    const res = await setCommissionRateAction(Number(value) / 100);
    setSaving(false);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success(`Commission set to ${value}%`);
    router.refresh();
  }

  return (
    <div className="rounded-xl border bg-card p-6 shadow-card">
      <h2 className="flex items-center gap-2 text-lg font-semibold"><Percent className="h-5 w-5 text-primary" /> Platform commission</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        The percentage taken from every sub-order across the marketplace. Applies to all future orders.
      </p>

      <div className="mt-5 flex items-end gap-3">
        <div className="flex-1">
          <label className="text-sm font-medium">Commission rate</label>
          <div className="mt-1.5 flex items-center gap-2">
            <div className="relative flex-1">
              <Input
                value={value}
                onChange={(e) => setValue(e.target.value)}
                inputMode="decimal"
                className="pr-8 text-lg font-semibold"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">%</span>
            </div>
            <Button onClick={save} disabled={saving} className="gap-2">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save
            </Button>
          </div>
        </div>
      </div>

      {/* Quick presets */}
      <div className="mt-4 flex flex-wrap gap-2">
        {[5, 8, 10, 12, 15, 20].map((p) => (
          <button
            key={p}
            onClick={() => setValue(p.toFixed(1))}
            className="rounded-full border px-3 py-1 text-xs font-medium transition-colors hover:bg-accent"
          >
            {p}%
          </button>
        ))}
      </div>

      <div className="mt-6 rounded-lg border bg-secondary/40 p-4 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Est. commission on current GMV</span>
          <span className="font-bold text-primary">${preview.toFixed(2)}</span>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">Based on ${gmv.toFixed(2)} lifetime GMV at {value}%.</p>
      </div>
    </div>
  );
}
