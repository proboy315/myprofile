import type { Metadata } from "next";
import { AppearanceForm } from "@/components/dashboard/appearance-form";
import { PageTitle } from "@/components/dashboard/parts";
import { DEFAULT_LOOK, isLook, isTypeface } from "@/lib/looks";
import { requireAccount } from "@/lib/queries";

export const metadata: Metadata = { title: "Appearance" };

export default async function AppearancePage() {
  const { portfolio } = await requireAccount();
  return (
    <div className="max-w-[80rem]">
      <PageTitle
        title="Appearance"
        about="Try things out here. Your page only changes when you save."
      />
      <AppearanceForm
        name={portfolio.name}
        handle={portfolio.handle}
        initial={{
          look: isLook(portfolio.look) ? portfolio.look : DEFAULT_LOOK,
          accent: portfolio.accent,
          typeface: isTypeface(portfolio.typeface)
            ? portfolio.typeface
            : "grotesk",
        }}
      />
    </div>
  );
}
