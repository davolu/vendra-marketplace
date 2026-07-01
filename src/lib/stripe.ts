import "server-only";

/**
 * ============================================================
 * Stripe Connect — marketplace split payments (TEST MODE).
 * ============================================================
 * This module is the single pluggable hook for real Stripe. The
 * whole checkout + per-seller split + platform commission works
 * end-to-end WITHOUT keys using a deterministic mock, so the live
 * demo is fully functional. When STRIPE_SECRET_KEY is present the
 * same functions call the real Stripe Connect API instead.
 *
 * Real flow (when enabled):
 *  - createConnectAccount()  -> stripe.accounts.create({ type: 'express' })
 *  - createOnboardingLink()  -> stripe.accountLinks.create(...)
 *  - settlePayment()         -> a PaymentIntent per seller sub-order with
 *      transfer_data.destination = seller.connectAccountId and
 *      application_fee_amount = commission (destination charges), OR
 *      a single charge + Separate Transfers per connected account.
 *
 * The mock mirrors the shapes those calls return (acct_… / pi_… / tr_…)
 * so the surrounding order/split/commission logic is identical in both
 * modes — flip the env var and it is production-wiring, not a rewrite.
 */

export const stripeEnabled = Boolean(process.env.STRIPE_SECRET_KEY);
export const stripeMode = stripeEnabled ? "live-test" : "mock";

// Lazily construct the real client only when configured.
async function realClient() {
  const mod = await import("stripe");
  const Stripe = mod.default;
  // apiVersion intentionally omitted — uses the account's default pinned
  // version, so this isn't coupled to the installed SDK's literal type.
  return new Stripe(process.env.STRIPE_SECRET_KEY as string);
}

function rand(prefix: string): string {
  // Deterministic-ish unique ref without Math.random (kept stable in tooling).
  const s = `${Date.now().toString(36)}${(globalThis as any).__vref = ((globalThis as any).__vref ?? 0) + 1}`;
  return `${prefix}_${s}${"x".repeat(Math.max(0, 16 - s.length))}`.slice(0, prefix.length + 25);
}

export interface ConnectAccount {
  id: string;
  status: "ONBOARDING" | "ACTIVE";
  detailsSubmitted: boolean;
}

/** Create (or begin creating) a connected account for a seller. */
export async function createConnectAccount(input: {
  sellerName: string;
  email: string;
}): Promise<ConnectAccount> {
  if (stripeEnabled) {
    const stripe = await realClient();
    const acct = await stripe.accounts.create({
      type: "express",
      email: input.email,
      business_profile: { name: input.sellerName },
      capabilities: {
        card_payments: { requested: true },
        transfers: { requested: true },
      },
    });
    return { id: acct.id, status: "ONBOARDING", detailsSubmitted: !!acct.details_submitted };
  }
  return { id: rand("acct"), status: "ONBOARDING", detailsSubmitted: false };
}

/** Hosted onboarding link the seller completes to enable payouts. */
export async function createOnboardingLink(input: {
  accountId: string;
  returnUrl: string;
}): Promise<{ url: string }> {
  if (stripeEnabled) {
    const stripe = await realClient();
    const link = await stripe.accountLinks.create({
      account: input.accountId,
      refresh_url: input.returnUrl,
      return_url: input.returnUrl,
      type: "account_onboarding",
    });
    return { url: link.url };
  }
  // Mock: bounce straight back to the return URL with a completion flag.
  return { url: `${input.returnUrl}?connect=complete` };
}

export interface SellerCharge {
  sellerId: string;
  connectAccountId: string | null;
  amount: number; // gross for this seller (buyer pays)
  commission: number; // platform application fee
  net: number; // seller earnings after commission
}

export interface SettlementResult {
  paymentRef: string; // top-level payment reference
  mode: string;
  transfers: { sellerId: string; transferRef: string; amount: number; net: number }[];
}

/**
 * Settle a multi-seller order: a destination charge per seller with the
 * platform commission taken as the application fee. Mocked when no keys.
 */
export async function settlePayment(input: {
  orderNumber: string;
  charges: SellerCharge[];
}): Promise<SettlementResult> {
  if (stripeEnabled) {
    const stripe = await realClient();
    const transfers: SettlementResult["transfers"] = [];
    let topRef = "";
    for (const c of input.charges) {
      const intent = await stripe.paymentIntents.create({
        amount: Math.round(c.amount * 100),
        currency: "usd",
        automatic_payment_methods: { enabled: true },
        application_fee_amount: Math.round(c.commission * 100),
        transfer_data: c.connectAccountId ? { destination: c.connectAccountId } : undefined,
        metadata: { orderNumber: input.orderNumber, sellerId: c.sellerId },
      });
      topRef = topRef || intent.id;
      transfers.push({
        sellerId: c.sellerId,
        transferRef: intent.id,
        amount: c.amount,
        net: c.net,
      });
    }
    return { paymentRef: topRef || rand("pi"), mode: stripeMode, transfers };
  }

  // ---- mock settlement ----
  const transfers = input.charges.map((c) => ({
    sellerId: c.sellerId,
    transferRef: rand("tr"),
    amount: c.amount,
    net: c.net,
  }));
  return { paymentRef: rand("pi"), mode: stripeMode, transfers };
}
