import { redirect } from "next/navigation";
import { requireRole } from "@/lib/session";
import { getSellerByOwner } from "@/lib/store";
import { DashboardShell, type NavItem } from "@/components/dashboard-shell";

const nav: NavItem[] = [
  { href: "/seller", label: "Overview", icon: "LayoutDashboard", exact: true },
  { href: "/seller/products", label: "Products", icon: "Package" },
  { href: "/seller/orders", label: "Orders", icon: "ShoppingCart" },
  { href: "/seller/onboarding", label: "Payouts", icon: "Wallet" },
];

export default async function SellerLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole(["SELLER"]);
  const seller = await getSellerByOwner(user.id);
  if (!seller) redirect("/sell");
  return (
    <DashboardShell nav={nav} user={user} spaceLabel={seller.name} spaceColor={seller.accent}>
      {children}
    </DashboardShell>
  );
}
