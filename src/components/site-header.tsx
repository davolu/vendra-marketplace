"use client";

import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState } from "react";
import { signOut } from "next-auth/react";
import {
  Search,
  ShoppingCart,
  Heart,
  User as UserIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Store,
  ChevronDown,
} from "lucide-react";
import { Brand } from "@/components/brand";
import { CategoryIcon } from "@/components/category-icon";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useCart } from "@/components/cart-provider";
import { cn } from "@/lib/utils";
import type { Category, Role } from "@/lib/types";

interface HeaderUser {
  name: string;
  email: string;
  role: Role;
}

function dashHref(role: Role) {
  if (role === "SELLER") return "/seller";
  if (role === "ADMIN") return "/admin";
  return "/account";
}

export function SiteHeader({
  categories,
  user,
}: {
  categories: Category[];
  user: HeaderUser | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { count, hydrated } = useCart();
  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [mobileOpen, setMobileOpen] = useState(false);

  function onSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    router.push(`/products${params.toString() ? `?${params}` : ""}`);
  }

  return (
    <header className="sticky top-0 z-40 border-b bg-card/85 backdrop-blur-md">
      <div className="container flex h-16 items-center gap-4">
        <Link href="/" className="shrink-0">
          <Brand />
        </Link>

        {/* Search */}
        <form onSubmit={onSearch} className="relative hidden flex-1 md:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search products, brands and stores…"
            className="h-10 w-full rounded-full border border-input bg-background pl-10 pr-24 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <Button type="submit" size="sm" className="absolute right-1 top-1 h-8 rounded-full px-4">
            Search
          </Button>
        </form>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <Link href="/products" className="hidden md:block">
            <Button variant="ghost" size="sm" className="text-muted-foreground">
              Browse
            </Button>
          </Link>

          {user?.role === "BUYER" && (
            <Link href="/account/wishlist" aria-label="Wishlist">
              <Button variant="ghost" size="icon" className="relative">
                <Heart className="h-5 w-5" />
              </Button>
            </Link>
          )}

          <Link href="/cart" aria-label="Cart" className="relative">
            <Button variant="ghost" size="icon">
              <ShoppingCart className="h-5 w-5" />
            </Button>
            {hydrated && count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-[1.25rem] place-items-center rounded-full bg-gold px-1 text-[11px] font-bold text-gold-foreground shadow">
                {count}
              </span>
            )}
          </Link>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-2">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                    {user.name.charAt(0)}
                  </span>
                  <span className="hidden max-w-[8rem] truncate text-sm font-medium sm:inline">
                    {user.name.split(" ")[0]}
                  </span>
                  <ChevronDown className="hidden h-4 w-4 text-muted-foreground sm:inline" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>{user.email}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href={dashHref(user.role)}>
                    <LayoutDashboard className="h-4 w-4" />
                    {user.role === "BUYER" ? "My account" : "Dashboard"}
                  </Link>
                </DropdownMenuItem>
                {user.role === "BUYER" && (
                  <DropdownMenuItem asChild>
                    <Link href="/account/wishlist">
                      <Heart className="h-4 w-4" />
                      Wishlist
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => signOut({ callbackUrl: "/" })}>
                  <LogOut className="h-4 w-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-1.5">
              <Link href="/login">
                <Button variant="ghost" size="sm" className="gap-1.5">
                  <UserIcon className="h-4 w-4" /> Sign in
                </Button>
              </Link>
              <Link href="/sell" className="hidden sm:block">
                <Button size="sm" variant="outline" className="gap-1.5">
                  <Store className="h-4 w-4" /> Sell
                </Button>
              </Link>
            </div>
          )}

          <button
            className="ml-1 grid h-10 w-10 place-items-center rounded-md md:hidden"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Category nav */}
      <nav className="hidden border-t bg-card md:block">
        <div className="container flex h-11 items-center gap-1 overflow-x-auto no-scrollbar">
          <Link
            href="/products"
            className={cn(
              "flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground",
              pathname === "/products" && !searchParams.get("category") && "text-foreground"
            )}
          >
            All products
          </Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/category/${c.slug}`}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              <CategoryIcon name={c.icon} className="h-4 w-4" />
              {c.name}
            </Link>
          ))}
        </div>
      </nav>

      {/* Mobile search + nav */}
      {mobileOpen && (
        <div className="border-t bg-card p-4 md:hidden">
          <form onSubmit={onSearch} className="relative mb-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search…"
              className="h-10 w-full rounded-full border border-input bg-background pl-10 pr-4 text-sm"
            />
          </form>
          <div className="grid grid-cols-2 gap-1.5">
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/category/${c.slug}`}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent"
              >
                <CategoryIcon name={c.icon} className="h-4 w-4 text-muted-foreground" />
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
