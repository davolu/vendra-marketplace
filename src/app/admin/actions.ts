"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/session";
import { setSellerStatus, setCommissionRate } from "@/lib/store";
import type { SellerStatus } from "@/lib/types";

export async function setSellerStatusAction(sellerId: string, status: SellerStatus) {
  await requireRole(["ADMIN"]);
  await setSellerStatus(sellerId, status);
  revalidatePath("/admin/sellers");
  revalidatePath("/admin");
  return { ok: true as const };
}

const rateSchema = z.coerce.number().min(0).max(0.5);

export async function setCommissionRateAction(ratePercent: unknown) {
  await requireRole(["ADMIN"]);
  const parsed = rateSchema.safeParse(ratePercent);
  if (!parsed.success) return { ok: false as const, error: "Rate must be between 0% and 50%" };
  await setCommissionRate(parsed.data);
  revalidatePath("/admin/settings");
  revalidatePath("/admin");
  return { ok: true as const, rate: parsed.data };
}
