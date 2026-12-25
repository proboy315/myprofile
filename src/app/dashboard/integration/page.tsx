import type { Metadata } from "next";
import { headers } from "next/headers";
import { PageTitle } from "@/components/dashboard/parts";
import { IntegrationGuide } from "@/components/dashboard/integration-guide";
import { BRAND } from "@/lib/brand";
import { dashboardSecret } from "@/lib/dashboard-token";
import { requireAccount } from "@/lib/queries";
import { siteOrigin } from "@/lib/request";
import { storageMode } from "@/lib/store";

export const metadata: Metadata = { title: "Integration guide", robots: { index: false } };

export default async function IntegrationPage() {
  await requireAccount();
  const origin = await siteOrigin();
  const list = await headers();
  const host = list.get("x-forwarded-host") ?? list.get("host") ?? "";
  const fallbackOrigin = host ? `${list.get("x-forwarded-proto") ?? "http"}://${host}` : origin;

  return (
    <div className="max-w-[76rem]">
      <PageTitle
        title="Integration"
        about="Apni main website ke admin panel ko is Portfolio dashboard se connect karne ki complete, copy-ready guide."
      />
      <IntegrationGuide
        origin={origin || fallbackOrigin}
        repo={process.env.GITHUB_REPO?.trim() || "owner/name"}
        branch={process.env.GITHUB_BRANCH?.trim() || "main"}
        dataDir={process.env.GITHUB_DATA_DIR?.trim() || "data"}
        siteDir={process.env.GITHUB_SITE_DIR?.trim() || "site"}
        secretReady={Boolean(dashboardSecret())}
        storage={storageMode()}
        mainSite={BRAND.site}
      />
    </div>
  );
}
