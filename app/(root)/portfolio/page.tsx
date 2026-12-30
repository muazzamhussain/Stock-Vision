import { redirect } from "next/navigation";
import { getPortfolioWithPnL } from "@/lib/actions/portfolio.actions";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PortfolioClient } from "@/components/PortfolioClient";

export const dynamic = "force-dynamic";

export default async function PortfolioPage() {
  const data = await getPortfolioWithPnL();
  if (!data) redirect("/sign-in");

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: "Portfolio" }]} />
      <PortfolioClient holdings={data.holdings} summary={data.summary} />
    </div>
  );
}
