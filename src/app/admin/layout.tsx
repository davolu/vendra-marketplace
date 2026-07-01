import { requireRole } from "@/lib/session";
import { DashboardShell, type NavItem } from "@/components/dashboard-shell";

const nav: NavItem[] = [
  { href: "/admin", label: "Overview", icon: "LayoutDashboard", exact: true },
  { href: "/admin/sellers", label: "Sellers", icon: "Store" },
  { href: "/admin/orders", label: "Orders", icon: "ShoppingCart" },
  { href: "/admin/categories", label: "Categories", icon: "Boxes" },
  { href: "/admin/settings", label: "Commission", icon: "Settings" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole(["ADMIN"]);
  return (
    <DashboardShell nav={nav} user={user} spaceLabel="Marketplace admin" spaceColor="#0f766e">
      {children}
    </DashboardShell>
  );
}
