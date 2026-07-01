"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Category, Seller } from "@/lib/types";

const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "popular", label: "Best selling" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Top rated" },
];

export function FilterBar({
  categories,
  sellers,
  total,
  lockCategory = false,
  lockSeller = false,
}: {
  categories: Category[];
  sellers: Seller[];
  total: number;
  lockCategory?: boolean;
  lockSeller?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [openMobile, setOpenMobile] = useState(false);
  const [minPrice, setMinPrice] = useState(params.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(params.get("maxPrice") ?? "");

  const update = useCallback(
    (patch: Record<string, string | null>) => {
      const next = new URLSearchParams(params.toString());
      for (const [k, v] of Object.entries(patch)) {
        if (v === null || v === "" || v === "all") next.delete(k);
        else next.set(k, v);
      }
      router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    },
    [params, pathname, router]
  );

  const activeCount = ["category", "seller", "minPrice", "maxPrice", "minRating"].filter(
    (k) => params.get(k)
  ).length;

  const currentSort = params.get("sort") ?? "featured";

  return (
    <div className="sticky top-16 z-30 -mx-1 border-b bg-background/90 px-1 py-3 backdrop-blur md:top-[6.75rem]">
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setOpenMobile((o) => !o)}
          className="inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-medium lg:hidden"
        >
          <SlidersHorizontal className="h-4 w-4" /> Filters
          {activeCount > 0 && <Badge variant="gold" className="ml-1 h-5 px-1.5">{activeCount}</Badge>}
        </button>

        <p className="mr-auto hidden text-sm text-muted-foreground sm:block">
          <span className="font-semibold text-foreground">{total}</span> product{total === 1 ? "" : "s"}
        </p>

        {/* Desktop inline filters */}
        <div className="hidden flex-wrap items-center gap-2 lg:flex">
          {!lockCategory && (
            <Select value={params.get("category") ?? "all"} onValueChange={(v) => update({ category: v })}>
              <SelectTrigger className="h-9 w-[9.5rem]"><SelectValue placeholder="Category" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.slug}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {!lockSeller && (
            <Select value={params.get("seller") ?? "all"} onValueChange={(v) => update({ seller: v })}>
              <SelectTrigger className="h-9 w-[9.5rem]"><SelectValue placeholder="Seller" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All sellers</SelectItem>
                {sellers.map((s) => (
                  <SelectItem key={s.id} value={s.slug}>{s.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          <Select value={params.get("minRating") ?? "all"} onValueChange={(v) => update({ minRating: v })}>
            <SelectTrigger className="h-9 w-[8.5rem]"><SelectValue placeholder="Rating" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any rating</SelectItem>
              <SelectItem value="4.5">4.5★ & up</SelectItem>
              <SelectItem value="4">4★ & up</SelectItem>
              <SelectItem value="3">3★ & up</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex items-center gap-1.5">
            <Input
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              onBlur={() => update({ minPrice: minPrice })}
              onKeyDown={(e) => e.key === "Enter" && update({ minPrice })}
              placeholder="Min $"
              inputMode="numeric"
              className="h-9 w-20"
            />
            <span className="text-muted-foreground">–</span>
            <Input
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              onBlur={() => update({ maxPrice: maxPrice })}
              onKeyDown={(e) => e.key === "Enter" && update({ maxPrice })}
              placeholder="Max $"
              inputMode="numeric"
              className="h-9 w-20"
            />
          </div>

          {activeCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-9 gap-1 text-muted-foreground"
              onClick={() => {
                setMinPrice("");
                setMaxPrice("");
                update({ category: lockCategory ? params.get("category") : null, seller: lockSeller ? params.get("seller") : null, minPrice: null, maxPrice: null, minRating: null });
              }}
            >
              <X className="h-3.5 w-3.5" /> Clear
            </Button>
          )}
        </div>

        <Select value={currentSort} onValueChange={(v) => update({ sort: v === "featured" ? null : v })}>
          <SelectTrigger className="h-9 w-[11rem]"><SelectValue /></SelectTrigger>
          <SelectContent>
            {SORTS.map((s) => (
              <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Mobile filter drawer */}
      {openMobile && (
        <div className="mt-3 grid gap-3 rounded-lg border bg-card p-4 lg:hidden">
          {!lockCategory && (
            <Select value={params.get("category") ?? "all"} onValueChange={(v) => update({ category: v })}>
              <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {categories.map((c) => <SelectItem key={c.id} value={c.slug}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
          )}
          {!lockSeller && (
            <Select value={params.get("seller") ?? "all"} onValueChange={(v) => update({ seller: v })}>
              <SelectTrigger><SelectValue placeholder="Seller" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All sellers</SelectItem>
                {sellers.map((s) => <SelectItem key={s.id} value={s.slug}>{s.name}</SelectItem>)}
              </SelectContent>
            </Select>
          )}
          <Select value={params.get("minRating") ?? "all"} onValueChange={(v) => update({ minRating: v })}>
            <SelectTrigger><SelectValue placeholder="Rating" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any rating</SelectItem>
              <SelectItem value="4.5">4.5★ & up</SelectItem>
              <SelectItem value="4">4★ & up</SelectItem>
              <SelectItem value="3">3★ & up</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex items-center gap-2">
            <Input value={minPrice} onChange={(e) => setMinPrice(e.target.value)} onBlur={() => update({ minPrice })} placeholder="Min $" inputMode="numeric" />
            <span className="text-muted-foreground">–</span>
            <Input value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} onBlur={() => update({ maxPrice })} placeholder="Max $" inputMode="numeric" />
          </div>
        </div>
      )}
    </div>
  );
}
