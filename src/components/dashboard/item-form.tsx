import { saveItem } from "@/actions/items";
import { DeleteItem } from "@/components/dashboard/delete-item";
import { ImageField } from "@/components/dashboard/image-field";
import { SaveBar } from "@/components/dashboard/parts";
import { Checkbox, Form, TextArea, TextField } from "@/components/form";
import type { Item } from "@/lib/store";
import type { Section, TextFieldName } from "@/lib/sections";

/** Short facts go beside the main text on wide screens. */
const SIDE: TextFieldName[] = ["period", "linkUrl", "sourceUrl"];

/**
 * Fields most people never touch. They stay in the form (so existing values
 * are kept) but inside a collapsed "More options" — the Carrd/Linktree
 * rule: the common path is three fields, the rest is one tap away.
 */
const ADVANCED: TextFieldName[] = ["subtitle", "period", "tags", "highlights", "sourceUrl"];

const isWebAddress = (name: TextFieldName) =>
  name === "linkUrl" || name === "sourceUrl";

function valueOf(item: Item | undefined, name: TextFieldName) {
  if (!item) return "";
  if (name === "tags") return item.tags.join(", ");
  if (name === "highlights") return item.highlights.join("\n");
  return item[name] ?? "";
}

/** Creates or edits any kind of item, using the fields its section defines. */
export function ItemForm({ section, item }: { section: Section; item?: Item }) {
  const names = Object.keys(section.fields) as TextFieldName[];
  const advanced = names.filter((name) => ADVANCED.includes(name));
  const main = names.filter((name) => !ADVANCED.includes(name) && !SIDE.includes(name));
  const sideMain = names.filter(
    (name) => !ADVANCED.includes(name) && SIDE.includes(name),
  );

  const render = (name: TextFieldName) => {
    const field = section.fields[name]!;
    const shared = {
      name,
      label: field.label,
      help: field.help,
      placeholder: field.placeholder,
      optional: !field.required,
      maxLength: field.max,
      defaultValue: valueOf(item, name),
    };
    return field.rows ? (
      <TextArea key={name} {...shared} rows={field.rows} />
    ) : (
      <TextField
        key={name}
        {...shared}
        inputMode={isWebAddress(name) ? "url" : undefined}
        autoCapitalize={isWebAddress(name) ? "none" : undefined}
      />
    );
  };

  return (
    <Form
      action={saveItem.bind(null, section.slug, item?.id ?? null)}
      guard
      className="mt-9"
    >
      <p className="-mt-2 mb-8 max-w-[36em] text-muted">
        Just the essentials — a title and a line or two is a complete entry.
        Anything you leave empty simply doesn&rsquo;t show.
      </p>
      <div className="grid gap-x-14 gap-y-9 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="grid h-fit grid-cols-1 gap-6">{main.map(render)}</div>
        <div className="grid h-fit grid-cols-1 gap-6">
          {section.image && (
            <ImageField
              name="imageId"
              label={section.image.label}
              help={section.image.help}
              defaultId={item?.imageId ?? null}
            />
          )}
          {sideMain.map(render)}
        </div>
      </div>

      {(advanced.length > 0 || section.featured) && (
        <details className="group mt-10 rounded-2xl border border-line bg-wash p-6">
          <summary className="cursor-pointer font-semibold marker:text-muted">
            More options{" "}
            <span className="font-normal text-muted">
              (optional details — most people skip these)
            </span>
          </summary>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {advanced.map(render)}
            {section.featured && (
              <Checkbox
                name="featured"
                label={section.featured.label}
                help={section.featured.help}
                defaultChecked={item?.featured ?? false}
              />
            )}
          </div>
        </details>
      )}

      <div className="mt-8">
        <Checkbox
          name="published"
          label="Show on my page"
          help="Turn this off to keep it to yourself for now."
          defaultChecked={item?.published ?? true}
        />
      </div>

      <SaveBar
        label={item ? "Save changes" : `Add ${section.singular}`}
        cancelHref={`/dashboard/${section.slug}`}
      >
        {item && (
          <DeleteItem
            id={item.id}
            title={item.title}
            singular={section.singular}
          />
        )}
      </SaveBar>
    </Form>
  );
}
