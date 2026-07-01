import { Suspense } from "react";
import { getCategories } from "@/lib/store";
import { getSessionUser } from "@/lib/session";
import { SiteHeader } from "@/components/site-header";

export async function StoreHeader() {
  const [categories, user] = await Promise.all([getCategories(), getSessionUser()]);
  return (
    <Suspense fallback={<div className="h-16 border-b bg-card" />}>
      <SiteHeader
        categories={categories}
        user={user ? { name: user.name, email: user.email, role: user.role } : null}
      />
    </Suspense>
  );
}
