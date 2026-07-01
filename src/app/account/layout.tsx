import { requireRole } from "@/lib/session";
import { DashboardShell, type NavItem } from "@/components/dashboard-shell";

const nav: NavItem[] = [
  { href: "/account", label: "My orders", icon: "ShoppingBag", exact: true },
  { href: "/account/wishlist", label: "Wishlist", icon: "Heart" },
];

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole(["BUYER"]);
  return (
    <DashboardShell nav={nav} user={user} spaceLabel="Buyer account" spaceColor="#3730a3">
      {children}
    </DashboardShell>
  );
}
