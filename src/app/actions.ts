"use server";

import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/session";
import { toggleWishlist } from "@/lib/store";

/** Toggle a product in the current buyer's wishlist. Returns saved state. */
export async function toggleWishlistAction(
  productId: string
): Promise<{ ok: boolean; saved: boolean; reason?: string }> {
  const user = await getSessionUser();
  if (!user) return { ok: false, saved: false, reason: "auth" };
  if (user.role !== "BUYER") return { ok: false, saved: false, reason: "role" };
  const saved = await toggleWishlist(user.id, productId);
  revalidatePath("/account/wishlist");
  return { ok: true, saved };
}
