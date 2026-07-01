"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, Ban, RotateCcw, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { setSellerStatusAction } from "@/app/admin/actions";
import type { SellerStatus } from "@/lib/types";

export function SellerActions({ sellerId, status }: { sellerId: string; status: SellerStatus }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  function set(next: SellerStatus, label: string) {
    start(async () => {
      const res = await setSellerStatusAction(sellerId, next);
      if (res.ok) {
        toast.success(label);
        router.refresh();
      }
    });
  }

  return (
    <div className="flex items-center justify-end gap-1.5">
      {pending && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
      {status === "PENDING" && (
        <Button size="sm" className="gap-1.5" disabled={pending} onClick={() => set("APPROVED", "Seller approved")}>
          <Check className="h-4 w-4" /> Approve
        </Button>
      )}
      {status === "APPROVED" && (
        <Button size="sm" variant="outline" className="gap-1.5 text-destructive hover:text-destructive" disabled={pending} onClick={() => set("SUSPENDED", "Seller suspended")}>
          <Ban className="h-4 w-4" /> Suspend
        </Button>
      )}
      {status === "SUSPENDED" && (
        <Button size="sm" variant="outline" className="gap-1.5" disabled={pending} onClick={() => set("APPROVED", "Seller reinstated")}>
          <RotateCcw className="h-4 w-4" /> Reinstate
        </Button>
      )}
    </div>
  );
}
