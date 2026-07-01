import { StoreHeader } from "@/components/store-header";
import { ProductGridSkeleton } from "@/components/skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="min-h-screen">
      <StoreHeader />
      <div className="container py-8">
        <Skeleton className="h-8 w-52" />
        <Skeleton className="mt-2 h-4 w-64" />
        <div className="my-6 h-12" />
        <ProductGridSkeleton count={12} />
      </div>
    </div>
  );
}
