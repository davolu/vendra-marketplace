import Link from "next/link";
import { Brand } from "@/components/brand";
import { BRAND } from "@/data/seed-data";
import { getCategories } from "@/lib/store";

export async function SiteFooter() {
  const categories = await getCategories();
  return (
    <footer className="mt-20 border-t bg-card">
      <div className="container grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-1">
          <Brand />
          <p className="mt-4 max-w-xs text-sm text-muted-foreground">{BRAND.blurb}</p>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-foreground">Shop</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            {categories.slice(0, 5).map((c) => (
              <li key={c.id}>
                <Link href={`/category/${c.slug}`} className="hover:text-foreground">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-foreground">Sell on {BRAND.name}</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            <li><Link href="/sell" className="hover:text-foreground">Become a seller</Link></li>
            <li><Link href="/login" className="hover:text-foreground">Seller sign in</Link></li>
            <li><Link href="/sell" className="hover:text-foreground">Payouts &amp; commission</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-foreground">Company</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            <li><Link href="/" className="hover:text-foreground">About</Link></li>
            <li><Link href="/" className="hover:text-foreground">Help center</Link></li>
            <li><Link href="/" className="hover:text-foreground">Trust &amp; safety</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t">
        <div className="container flex flex-col items-center justify-between gap-2 py-6 text-xs text-muted-foreground sm:flex-row">
          <p>© 2026 {BRAND.name}. A multi-vendor marketplace demo.</p>
          <p>Secured checkout · Split payouts via Stripe Connect</p>
        </div>
      </div>
    </footer>
  );
}
