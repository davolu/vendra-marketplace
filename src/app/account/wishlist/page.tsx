import Link from "next/link";
import { Heart, ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { requireRole } from "@/lib/session";
import { getWishlistProducts } from "@/lib/store";

export default async function WishlistPage() {
  const user = await requireRole(["BUYER"]);
  const products = await getWishlistProducts(user.id);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Wishlist</h1>
        <p className="mt-1 text-sm text-muted-foreground">Products you&apos;ve saved for later.</p>
      </div>

      {products.length === 0 ? (
        <div className="rounded-xl border bg-card py-20 text-center shadow-card">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-muted">
            <Heart className="h-7 w-7 text-muted-foreground" />
          </div>
          <h2 className="mt-4 text-lg font-semibold">Your wishlist is empty</h2>
          <p className="mt-1 text-sm text-muted-foreground">Tap the heart on any product to save it here.</p>
          <Link href="/products" className="mt-5 inline-block"><Button className="gap-2">Browse products <ArrowRight className="h-4 w-4" /></Button></Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} canWishlist wishlisted />
          ))}
        </div>
      )}
    </div>
  );
}
