import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { StoreHeader } from "@/components/store-header";
import { SiteFooter } from "@/components/site-footer";
import { CheckoutForm } from "@/components/checkout-form";
import { getCommissionRate } from "@/lib/store";
import { getSessionUser } from "@/lib/session";
import { stripeMode } from "@/lib/stripe";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const [commissionRate, user] = await Promise.all([getCommissionRate(), getSessionUser()]);
  return (
    <div className="min-h-screen">
      <StoreHeader />
      <div className="container py-8">
        <Link href="/cart" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft className="h-4 w-4" /> Back to cart
        </Link>
        <h1 className="mb-6 text-2xl font-bold tracking-tight">Checkout</h1>
        <CheckoutForm
          commissionRate={commissionRate}
          stripeMode={stripeMode}
          prefill={{ name: user?.role === "BUYER" ? user.name : "", email: user?.role === "BUYER" ? user.email : "" }}
        />
      </div>
      <SiteFooter />
    </div>
  );
}
