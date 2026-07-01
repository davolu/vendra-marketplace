"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Wallet,
  CheckCircle2,
  Loader2,
  ArrowRight,
  Building2,
  Landmark,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { startOnboardingAction, finishOnboardingAction } from "@/app/seller/actions";
import type { ConnectStatus } from "@/lib/types";
import { pct } from "@/lib/utils";

export function OnboardingFlow({
  connectStatus,
  connectAccountId,
  stripeMode,
  commissionRate,
  netEarnings,
  pendingPayout,
}: {
  connectStatus: ConnectStatus;
  connectAccountId: string | null;
  stripeMode: string;
  commissionRate: number;
  netEarnings: number;
  pendingPayout: number;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [acct, setAcct] = useState(connectAccountId);
  const status = connectStatus;

  function begin() {
    start(async () => {
      const res = await startOnboardingAction();
      if (res.ok) {
        setAcct(res.accountId);
        toast.success("Connect account created");
        router.refresh();
      }
    });
  }
  function finish() {
    start(async () => {
      const res = await finishOnboardingAction();
      if (res.ok) {
        toast.success("Payouts enabled");
        router.refresh();
      }
    });
  }

  const steps = [
    { icon: Building2, label: "Create connected account", done: status !== "NONE" },
    { icon: Landmark, label: "Verify details & bank", done: status === "ACTIVE" },
    { icon: ShieldCheck, label: "Enabled for payouts", done: status === "ACTIVE" },
  ];

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Payouts &amp; Stripe Connect</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Get paid your share of every sale automatically — the platform commission ({pct(commissionRate)}) is deducted and the rest is transferred to your connected account.
        </p>
      </div>

      <div className="rounded-xl border bg-card p-6 shadow-card">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 font-semibold"><Wallet className="h-5 w-5 text-primary" /> Connect status</span>
          <Badge variant={status === "ACTIVE" ? "success" : status === "ONBOARDING" ? "warning" : "muted"}>
            {status === "ACTIVE" ? "Active" : status === "ONBOARDING" ? "Onboarding" : "Not connected"}
          </Badge>
        </div>

        {/* Steps */}
        <ol className="mt-6 space-y-3">
          {steps.map((s, i) => (
            <li key={i} className="flex items-center gap-3">
              <span className={`grid h-9 w-9 place-items-center rounded-full ${s.done ? "bg-emerald-100 text-emerald-600" : "bg-muted text-muted-foreground"}`}>
                {s.done ? <CheckCircle2 className="h-5 w-5" /> : <s.icon className="h-5 w-5" />}
              </span>
              <span className={`text-sm ${s.done ? "font-medium text-foreground" : "text-muted-foreground"}`}>{s.label}</span>
            </li>
          ))}
        </ol>

        {acct && (
          <div className="mt-5 rounded-lg border bg-secondary/40 px-4 py-3 text-sm">
            <span className="text-muted-foreground">Connected account</span>
            <span className="ml-2 font-mono text-xs">{acct}</span>
          </div>
        )}

        <div className="mt-6">
          {status === "NONE" && (
            <Button onClick={begin} disabled={pending} className="w-full gap-2" size="lg">
              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wallet className="h-4 w-4" />}
              Set up Stripe payouts
            </Button>
          )}
          {status === "ONBOARDING" && (
            <Button onClick={finish} disabled={pending} className="w-full gap-2" size="lg">
              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
              Complete onboarding
            </Button>
          )}
          {status === "ACTIVE" && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
              <p className="flex items-center gap-2 font-semibold"><CheckCircle2 className="h-4 w-4" /> You&apos;re all set</p>
              <p className="mt-1 text-emerald-700">Sale proceeds are transferred to your account after each order is delivered.</p>
            </div>
          )}
        </div>

        <p className="mt-4 text-center text-xs text-muted-foreground">
          {stripeMode === "mock"
            ? "Demo mode — the Connect flow is fully wired but simulated (no live Stripe keys). Add STRIPE_SECRET_KEY to switch to real test-mode API calls."
            : "Live test mode — using your Stripe test keys."}
        </p>
      </div>

      {/* Earnings snapshot */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border bg-card p-5 shadow-card">
          <p className="text-sm text-muted-foreground">Lifetime net earnings</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">${netEarnings.toFixed(2)}</p>
        </div>
        <div className="rounded-xl border bg-card p-5 shadow-card">
          <p className="text-sm text-muted-foreground">Pending payout</p>
          <p className="mt-1 text-2xl font-bold text-amber-600">${pendingPayout.toFixed(2)}</p>
        </div>
      </div>
    </div>
  );
}
