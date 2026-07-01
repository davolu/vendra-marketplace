import { requireRole } from "@/lib/session";
import { getSellerByOwner, getSellerStats, getCommissionRate } from "@/lib/store";
import { OnboardingFlow } from "@/components/seller/onboarding-flow";
import { stripeMode } from "@/lib/stripe";

export default async function SellerOnboardingPage() {
  const user = await requireRole(["SELLER"]);
  const seller = (await getSellerByOwner(user.id))!;
  const [stats, rate] = await Promise.all([getSellerStats(seller.id), getCommissionRate()]);
  return (
    <OnboardingFlow
      connectStatus={seller.connectStatus}
      connectAccountId={seller.connectAccountId}
      stripeMode={stripeMode}
      commissionRate={seller.commissionRate ?? rate}
      netEarnings={stats.netEarnings}
      pendingPayout={stats.pendingPayout}
    />
  );
}
