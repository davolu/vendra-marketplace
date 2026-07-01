import Link from "next/link";
import { Store } from "lucide-react";
import { SmartImage } from "@/components/smart-image";
import { RatingStars } from "@/components/rating-stars";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { WishlistButton } from "@/components/wishlist-button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatCompact } from "@/lib/utils";
import type { ProductView } from "@/lib/types";

export function ProductCard({
  product,
  wishlisted = false,
  canWishlist = false,
}: {
  product: ProductView;
  wishlisted?: boolean;
  canWishlist?: boolean;
}) {
  const lowStock = product.stock > 0 && product.stock <= 10;
  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl border bg-card shadow-card card-hover">
      <div className="absolute right-2.5 top-2.5 z-10">
        <WishlistButton productId={product.id} initialSaved={wishlisted} canUse={canWishlist} />
      </div>

      <Link href={`/products/${product.slug}`} className="block">
        <div className="relative aspect-square overflow-hidden">
          <SmartImage
            src={product.image}
            alt={product.title}
            label={product.title}
            className="h-full w-full"
            imgClassName="transition-transform duration-500 group-hover:scale-105"
          />
          {product.featured && (
            <Badge variant="gold" className="absolute left-2.5 top-2.5 shadow-sm">
              Featured
            </Badge>
          )}
          {product.stock <= 0 && (
            <div className="absolute inset-0 grid place-items-center bg-background/60 backdrop-blur-[1px]">
              <Badge variant="muted">Sold out</Badge>
            </div>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <Link
          href={`/sellers/${product.seller.slug}`}
          className="mb-1.5 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-primary"
        >
          <Store className="h-3 w-3" />
          {product.seller.name}
        </Link>

        <Link href={`/products/${product.slug}`} className="line-clamp-2 text-sm font-semibold leading-snug text-foreground hover:text-primary">
          {product.title}
        </Link>

        <div className="mt-1.5 flex items-center gap-1.5">
          <RatingStars rating={product.rating} />
          <span className="text-xs text-muted-foreground">
            {product.rating.toFixed(1)} · {formatCompact(product.reviewCount)}
          </span>
        </div>

        <div className="mt-auto flex items-end justify-between pt-3">
          <div>
            <p className="text-lg font-bold text-foreground">{formatCurrency(product.price)}</p>
            {lowStock && <p className="text-xs font-medium text-amber-600">Only {product.stock} left</p>}
          </div>
          <AddToCartButton
            size="sm"
            label="Add"
            item={{
              productId: product.id,
              slug: product.slug,
              title: product.title,
              image: product.image,
              price: product.price,
              stock: product.stock,
              sellerId: product.sellerId,
              sellerName: product.seller.name,
              sellerSlug: product.seller.slug,
            }}
          />
        </div>
      </div>
    </div>
  );
}
