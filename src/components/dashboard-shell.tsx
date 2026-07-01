"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Wallet,
  Store,
  Users,
  Settings,
  Heart,
  ShoppingBag,
  Boxes,
  Menu,
  X,
  ExternalLink,
  type LucideProps,
} from "lucide-react";
import { Brand } from "@/components/brand";
import { SignOutButton } from "@/components/sign-out-button";
import { cn } from "@/lib/utils";
import type { Role } from "@/lib/types";

const ICONS: Record<string, React.ComponentType<LucideProps>> = {
  LayoutDashboard, Package, ShoppingCart, Wallet, Store, Users, Settings, Heart, ShoppingBag, Boxes,
};

export interface NavItem {
  href: string;
  label: string;
  icon: string;
  exact?: boolean;
}

export function DashboardShell({
  nav,
  user,
  spaceLabel,
  spaceColor,
  children,
}: {
  nav: NavItem[];
  user: { name: string; email: string; role: Role };
  spaceLabel: string;
  spaceColor?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (item: NavItem) =>
    item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(item.href + "/");

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center border-b px-5">
        <Link href="/" onClick={() => setOpen(false)}>
          <Brand markClass="h-8 w-8" className="[&_span]:text-lg" />
        </Link>
      </div>
      <div className="px-4 py-4">
        <div className="flex items-center gap-2 rounded-lg bg-secondary/60 px-3 py-2">
          <span className="grid h-8 w-8 place-items-center rounded-md text-xs font-bold text-white" style={{ backgroundColor: spaceColor ?? "#3730a3" }}>
            {user.name.charAt(0)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{spaceLabel}</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 space-y-1 px-4">
        {nav.map((item) => {
          const Icon = ICONS[item.icon] ?? LayoutDashboard;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive(item)
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4" /> {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-1 border-t p-4">
        <Link href="/" className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
          <ExternalLink className="h-4 w-4" /> View storefront
        </Link>
        <SignOutButton />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r bg-card lg:block">{sidebar}</aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-card px-4 lg:hidden">
        <Link href="/"><Brand markClass="h-8 w-8" className="[&_span]:text-lg" /></Link>
        <button onClick={() => setOpen(true)} className="grid h-10 w-10 place-items-center rounded-md" aria-label="Open menu">
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 bg-card shadow-xl">
            <button onClick={() => setOpen(false)} className="absolute right-3 top-4 grid h-9 w-9 place-items-center rounded-md" aria-label="Close">
              <X className="h-5 w-5" />
            </button>
            {sidebar}
          </div>
        </div>
      )}

      <main className="lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">{children}</div>
      </main>
    </div>
  );
}
