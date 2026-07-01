"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, PackageCheck, Truck, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { advanceOrderAction } from "@/app/seller/actions";
import type { SubOrderStatus } from "@/lib/types";

const NEXT: Record<SubOrderStatus, { label: string; icon: typeof Truck } | null> = {
  PLACED: { label: "Mark fulfilled", icon: PackageCheck },
  FULFILLED: { label: "Mark shipped", icon: Truck },
  SHIPPED: { label: "Mark delivered", icon: CheckCircle2 },
  DELIVERED: null,
  CANCELLED: null,
};

export function OrderAdvanceButton({ subOrderId, status }: { subOrderId: string; status: SubOrderStatus }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const next = NEXT[status];

  if (!next) {
    return <span className="text-xs font-medium text-emerald-600">✓ Completed</span>;
  }

  const Icon = next.icon;
  return (
    <Button
      size="sm"
      variant="outline"
      className="gap-1.5"
      disabled={pending}
      onClick={() =>
        start(async () => {
          const res = await advanceOrderAction(subOrderId);
          if (res.ok) {
            toast.success(`Order ${res.status?.toLowerCase()}`);
            router.refresh();
          }
        })
      }
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Icon className="h-4 w-4" />}
      {next.label}
    </Button>
  );
}
