import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { saveHeading } from "@/actions/page";
import { ItemList } from "@/components/dashboard/item-list";
import { PageTitle } from "@/components/dashboard/parts";
import { Form, FormMessage, SubmitButton, TextField } from "@/components/form";
import { Plus } from "@/components/icons";
import type { Item } from "@/db/schema";
import { imageSrc } from "@/lib/images";
import { listItems, requireAccount } from "@/lib/queries";
import { sectionBySlug } from "@/lib/sections";

type Props = PageProps<"/dashboard/[section]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: sectionBySlug((await params).section)?.label };
}

/** The line under each title in the list. */
const detail = (item: Item) =>
  [item.subtitle, item.period].filter(Boolean).join(", ") ||
  item.summary ||
  item.tags.join(", ") ||
  item.body;

export default async function SectionPage({ params }: Props) {
  const section = sectionBySlug((await params).section);
  if (!section) notFound();
  const { portfolio } = await requireAccount();
  const rows = await listItems(portfolio.id, section.kind);

  const add = (
    <Link href={`/dashboard/${section.slug}/new`} className="btn btn-ink">
      <Plus aria-hidden weight="bold" />
      Add {section.singular}
    </Link>
  );

  return (
    <div className="max-w-[60rem]">
      <PageTitle title={section.label} about={section.about}>
        {rows.length > 0 && add}
      </PageTitle>

      {!portfolio.sections.includes(section.kind) && (
        <p className="mt-9 rounded-2xl border-2 border-dashed border-edge px-6 py-5 text-lg">
          This section is switched off, so nothing here shows on your page.{" "}
          <Link href="/dashboard/sections" className="link font-semibold">
            Switch it on
          </Link>
        </p>
      )}
      {rows.length === 0 ? (
        <div className="mt-9 rounded-2xl bg-wash px-6 py-14 text-center sm:px-12">
          <p className="mx-auto max-w-[30em] text-lg">{section.empty}</p>
          <div className="mt-6">{add}</div>
        </div>
      ) : (
        <>
          <ItemList
            rows={rows.map((item) => ({
              id: item.id,
              title: item.title,
              detail: detail(item),
              image: item.imageId && imageSrc(item.imageId),
              published: item.published,
              featured: item.featured,
            }))}
            slug={section.slug}
            singular={section.singular}
            showThumbs={section.kind === "project"}
          />
          <Form
            action={saveHeading.bind(null, section.slug)}
            className="mt-12 flex max-w-[36rem] flex-wrap items-end gap-3"
          >
            <TextField
              name="heading"
              label="Heading on your page"
              defaultValue={
                portfolio.headings[section.kind] ?? section.heading
              }
              placeholder={section.heading}
              maxLength={60}
              className="min-w-52 flex-1"
            />
            <SubmitButton pendingLabel="Saving" className="btn btn-line">
              Save heading
            </SubmitButton>
            <FormMessage className="basis-full" />
          </Form>
        </>
      )}
    </div>
  );
}
