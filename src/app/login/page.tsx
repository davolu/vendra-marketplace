"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Loader2, ShoppingBag, Store, ShieldCheck, ArrowRight } from "lucide-react";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const DEMO = [
  { label: "Buyer", sub: "Maya Chen", email: "buyer@vendra.shop", password: "buyer2026", icon: ShoppingBag, home: "/" },
  { label: "Seller", sub: "VoltEdge Audio", email: "seller@vendra.shop", password: "seller2026", icon: Store, home: "/seller" },
  { label: "Admin", sub: "Marketplace ops", email: "admin@vendra.shop", password: "admin2026", icon: ShieldCheck, home: "/admin" },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent, creds?: { email: string; password: string; home: string }) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await signIn("credentials", {
      email: creds?.email ?? email,
      password: creds?.password ?? password,
      redirect: false,
    });
    if (res?.error) {
      setLoading(false);
      setError("Invalid email or password.");
      toast.error("Invalid email or password.");
      return;
    }
    toast.success("Signed in");
    router.push(creds?.home ?? "/");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen">
      {/* Left brand panel */}
      <div className="hero-mesh relative hidden w-1/2 flex-col justify-between p-12 text-white lg:flex">
        <Link href="/"><Brand className="[&_span]:text-white" markClass="bg-white/15" /></Link>
        <div>
          <h2 className="text-balance text-3xl font-bold leading-tight">
            The marketplace where every seller shines.
          </h2>
          <p className="mt-4 max-w-sm text-white/80">
            One cart across every store. Split checkout, per-seller payouts, and a commission model built in — all in one demo.
          </p>
        </div>
        <p className="text-sm text-white/60">© 2026 Vendra · multi-vendor marketplace</p>
      </div>

      {/* Right form */}
      <div className="flex w-full items-center justify-center px-4 py-12 lg:w-1/2">
        <div className="w-full max-w-md">
          <Link href="/" className="mb-8 flex justify-center lg:hidden">
            <Brand />
          </Link>

          <div className="rounded-xl border bg-card p-7 shadow-card">
            <h1 className="text-xl font-semibold text-card-foreground">Welcome back</h1>
            <p className="mt-1 text-sm text-muted-foreground">Sign in to shop, sell or manage the marketplace.</p>

            <form onSubmit={(e) => submit(e)} className="mt-6 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Sign in
              </Button>
            </form>
          </div>

          <div className="mt-5 rounded-xl border bg-card p-5 shadow-card">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              One-tap demo logins
            </p>
            <div className="mt-3 grid gap-2">
              {DEMO.map((d) => (
                <button
                  key={d.email}
                  onClick={(e) => submit(e, d)}
                  disabled={loading}
                  className="flex items-center gap-3 rounded-lg border bg-secondary/40 px-3 py-2.5 text-left text-sm transition-colors hover:bg-secondary disabled:opacity-60"
                >
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary">
                    <d.icon className="h-4 w-4" />
                  </span>
                  <span className="flex-1">
                    <span className="font-semibold text-foreground">{d.label}</span>
                    <span className="block text-xs text-muted-foreground">{d.sub} · {d.email}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                </button>
              ))}
            </div>
          </div>

          <p className="mt-5 text-center text-sm text-muted-foreground">
            New here?{" "}
            <Link href="/sell" className="font-medium text-primary hover:underline">Become a seller</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
