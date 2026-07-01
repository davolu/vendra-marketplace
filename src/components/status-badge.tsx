import { Badge } from "@/components/ui/badge";
import type { SubOrderStatus, SellerStatus, ConnectStatus } from "@/lib/types";

const SUBORDER: Record<SubOrderStatus, { label: string; variant: "muted" | "warning" | "default" | "success" | "danger" }> = {
  PLACED: { label: "Placed", variant: "warning" },
  FULFILLED: { label: "Fulfilled", variant: "default" },
  SHIPPED: { label: "Shipped", variant: "default" },
  DELIVERED: { label: "Delivered", variant: "success" },
  CANCELLED: { label: "Cancelled", variant: "danger" },
};

export function OrderStatusBadge({ status }: { status: SubOrderStatus }) {
  const s = SUBORDER[status];
  return <Badge variant={s.variant}>{s.label}</Badge>;
}

const SELLER: Record<SellerStatus, { label: string; variant: "warning" | "success" | "danger" }> = {
  PENDING: { label: "Pending approval", variant: "warning" },
  APPROVED: { label: "Approved", variant: "success" },
  SUSPENDED: { label: "Suspended", variant: "danger" },
};

export function SellerStatusBadge({ status }: { status: SellerStatus }) {
  const s = SELLER[status];
  return <Badge variant={s.variant}>{s.label}</Badge>;
}

const CONNECT: Record<ConnectStatus, { label: string; variant: "muted" | "warning" | "success" }> = {
  NONE: { label: "Not connected", variant: "muted" },
  ONBOARDING: { label: "Onboarding", variant: "warning" },
  ACTIVE: { label: "Payouts active", variant: "success" },
};

export function ConnectStatusBadge({ status }: { status: ConnectStatus }) {
  const s = CONNECT[status];
  return <Badge variant={s.variant}>{s.label}</Badge>;
}
