import type { Metadata } from "next";
import { saveSections } from "@/actions/page";
import { PageTitle, SaveBar } from "@/components/dashboard/parts";
import { SectionPicker } from "@/components/dashboard/section-picker";
import { Form } from "@/components/form";
import type { ItemKind } from "@/db/schema";
import { requireAccount } from "@/lib/queries";
import { itemKind } from "@/db/schema";

export const metadata: Metadata = { title: "Sections" };

export default async function SectionsPage() {
  const { portfolio } = await requireAccount();
  const enabled = itemKind.enumValues.filter((kind) =>
    portfolio.sections.includes(kind),
  ) as ItemKind[];
  return (
    <div className="max-w-[52rem]">
      <PageTitle
        title="Sections"
        about="Choose the parts your page has. Everything you add stays saved, even while its section is off."
      />
      <Form action={saveSections} guard className="mt-9">
        <SectionPicker initial={enabled} />
        <SaveBar label="Save sections" />
      </Form>
    </div>
  );
}
