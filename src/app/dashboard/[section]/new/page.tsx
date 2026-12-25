import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ItemForm } from "@/components/dashboard/item-form";
import { PageTitle } from "@/components/dashboard/parts";
import { requireAccount } from "@/lib/queries";
import { sectionBySlug } from "@/lib/sections";

type Props = PageProps<"/dashboard/[section]/new">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const section = sectionBySlug((await params).section);
  return { title: section && `New ${section.singular}` };
}

export default async function NewItemPage({ params }: Props) {
  const section = sectionBySlug((await params).section);
  if (!section) notFound();
  await requireAccount();
  return (
    <div className="max-w-[64rem]">
      <PageTitle title={`New ${section.singular}`} />
      <ItemForm section={section} />
    </div>
  );
}
