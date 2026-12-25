import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ItemForm } from "@/components/dashboard/item-form";
import { PageTitle } from "@/components/dashboard/parts";
import { ArrowRight } from "@/components/icons";
import { getItem, requireAccount } from "@/lib/queries";
import { sectionBySlug } from "@/lib/sections";
import { isId } from "@/lib/validation";

type Props = PageProps<"/dashboard/[section]/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const section = sectionBySlug((await params).section);
  return { title: section && `Edit ${section.singular}` };
}

export default async function EditItemPage({ params }: Props) {
  const { section: slug, id } = await params;
  const section = sectionBySlug(slug);
  if (!section || !isId(id)) notFound();
  const { portfolio } = await requireAccount();
  const item = await getItem(portfolio.id, section.kind, id);
  if (!item) notFound();

  return (
    <div className="max-w-[64rem]">
      <PageTitle title={`Edit ${section.singular}`}>
        {item.slug && item.published && (
          <Link
            href={`/${portfolio.handle}/${item.slug}`}
            className="btn btn-line"
          >
            View project page
            <ArrowRight aria-hidden weight="bold" />
          </Link>
        )}
      </PageTitle>
      <ItemForm key={item.updatedAt.toISOString()} section={section} item={item} />
    </div>
  );
}
