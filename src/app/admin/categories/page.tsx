import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { SmartImage } from "@/components/smart-image";
import { CategoryIcon } from "@/components/category-icon";
import { getCategoriesWithCounts } from "@/lib/store";

export default async function AdminCategoriesPage() {
  const categories = await getCategoriesWithCounts();

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Categories</h1>
        <p className="mt-1 text-sm text-muted-foreground">The taxonomy buyers browse and sellers list into.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <div key={c.id} className="overflow-hidden rounded-xl border bg-card shadow-card">
            <div className="relative h-24 overflow-hidden">
              <SmartImage src={c.image} alt={c.name} label={c.name} className="h-full w-full" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              <span className="absolute left-3 top-3 grid h-9 w-9 place-items-center rounded-lg bg-white/90 text-primary shadow">
                <CategoryIcon name={c.icon} className="h-5 w-5" />
              </span>
            </div>
            <div className="flex items-center justify-between p-4">
              <div>
                <p className="font-semibold">{c.name}</p>
                <p className="text-xs text-muted-foreground">{c.productCount} products · {c.blurb}</p>
              </div>
              <Link href={`/category/${c.slug}`} className="text-muted-foreground hover:text-primary">
                <ExternalLink className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
