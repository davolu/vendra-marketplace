"use server";

import { z } from "zod";
import { getSessionUser } from "@/lib/session";
import { createOrder } from "@/lib/store";

const schema = z.object({
  buyerName: z.string().min(1, "Name is required"),
  buyerEmail: z.string().email("Valid email required"),
  shipCity: z.string().min(1, "City is required"),
  lines: z
    .array(z.object({ productId: z.string(), quantity: z.number().int().positive() }))
    .min(1, "Your cart is empty"),
});

export async function placeOrderAction(input: unknown): Promise<
  | { ok: true; orderNumber: string; paymentMode: string }
  | { ok: false; error: string }
> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.errors[0]?.message ?? "Invalid checkout data" };
  }
  const user = await getSessionUser();
  try {
    const result = await createOrder({
      buyerId: user?.role === "BUYER" ? user.id : null,
      buyerName: parsed.data.buyerName,
      buyerEmail: parsed.data.buyerEmail,
      shipCity: parsed.data.shipCity,
      lines: parsed.data.lines,
    });
    return { ok: true, orderNumber: result.orderNumber, paymentMode: result.paymentMode };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Checkout failed" };
  }
}
