import { requireRole } from "@/lib/session";
import { getSellerByOwner, getSellerProducts, getCategories } from "@/lib/store";
import { ProductManager } from "@/components/seller/product-manager";

export default async function SellerProductsPage() {
  const user = await requireRole(["SELLER"]);
  const seller = (await getSellerByOwner(user.id))!;
  const [products, categories] = await Promise.all([
    getSellerProducts(seller.id),
    getCategories(),
  ]);
  return <ProductManager products={products} categories={categories} />;
}
