"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/session";
import {
  getSellerByOwner,
  createProduct,
  updateProduct,
  deleteProduct,
  advanceSubOrder,
  beginSellerOnboarding,
  completeSellerOnboarding,
} from "@/lib/store";

async function mySeller() {
  const user = await requireRole(["SELLER"]);
  const seller = await getSellerByOwner(user.id);
  if (!seller) throw new Error("No seller profile found for this account.");
  return seller;
}

const productSchema = z.object({
  title: z.string().min(2, "Title is too short"),
  description: z.string().min(10, "Add a longer description"),
  price: z.coerce.number().positive("Price must be positive"),
  stock: z.coerce.number().int().min(0, "Stock can't be negative"),
  categoryId: z.string().min(1, "Choose a category"),
  image: z.string().url("Enter a valid image URL").or(z.literal("")),
  status: z.enum(["ACTIVE", "DRAFT"]),
});

export async function createProductAction(input: unknown) {
  const seller = await mySeller();
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: parsed.error.errors[0]?.message ?? "Invalid product" };
  await createProduct(seller.id, parsed.data);
  revalidatePath("/seller/products");
  revalidatePath("/seller");
  return { ok: true as const };
}

export async function updateProductAction(id: string, input: unknown) {
  const seller = await mySeller();
  const parsed = productSchema.partial().safeParse(input);
  if (!parsed.success) return { ok: false as const, error: parsed.error.errors[0]?.message ?? "Invalid product" };
  await updateProduct(id, seller.id, parsed.data);
  revalidatePath("/seller/products");
  revalidatePath("/seller");
  return { ok: true as const };
}

export async function deleteProductAction(id: string) {
  const seller = await mySeller();
  await deleteProduct(id, seller.id);
  revalidatePath("/seller/products");
  revalidatePath("/seller");
  return { ok: true as const };
}

export async function advanceOrderAction(subOrderId: string) {
  const seller = await mySeller();
  const next = await advanceSubOrder(subOrderId, seller.id);
  revalidatePath("/seller/orders");
  revalidatePath("/seller");
  return { ok: true as const, status: next };
}

export async function startOnboardingAction() {
  const seller = await mySeller();
  const res = await beginSellerOnboarding(seller.id);
  revalidatePath("/seller");
  revalidatePath("/seller/onboarding");
  return { ok: true as const, ...res };
}

export async function finishOnboardingAction() {
  const seller = await mySeller();
  await completeSellerOnboarding(seller.id);
  revalidatePath("/seller");
  revalidatePath("/seller/onboarding");
  return { ok: true as const };
}
