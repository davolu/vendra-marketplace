import { StoreHeader } from "@/components/store-header";
import { SiteFooter } from "@/components/site-footer";
import { CartView } from "@/components/cart-view";

export const dynamic = "force-dynamic";

export default function CartPage() {
  return (
    <div className="min-h-screen">
      <StoreHeader />
      <CartView />
      <SiteFooter />
    </div>
  );
}
