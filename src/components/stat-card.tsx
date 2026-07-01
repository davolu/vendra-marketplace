import { cn } from "@/lib/utils";
import {
  DollarSign,
  Percent,
  Package,
  ShoppingCart,
  Store,
  Users,
  Wallet,
  TrendingUp,
  Boxes,
  Clock,
  type LucideProps,
} from "lucide-react";

const ICONS: Record<string, React.ComponentType<LucideProps>> = {
  DollarSign, Percent, Package, ShoppingCart, Store, Users, Wallet, TrendingUp, Boxes, Clock,
};

export function StatCard({
  label,
  value,
  icon,
  hint,
  tone = "default",
}: {
  label: string;
  value: string;
  icon: string;
  hint?: string;
  tone?: "default" | "gold" | "success" | "amber";
}) {
  const Icon = ICONS[icon] ?? TrendingUp;
  const tones: Record<string, string> = {
    default: "bg-primary/10 text-primary",
    gold: "bg-amber-100 text-amber-600",
    success: "bg-emerald-100 text-emerald-600",
    amber: "bg-amber-100 text-amber-600",
  };
  return (
    <div className="rounded-xl border bg-card p-5 shadow-card">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <span className={cn("grid h-9 w-9 place-items-center rounded-lg", tones[tone])}>
          <Icon className="h-[18px] w-[18px]" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-bold tracking-tight">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
