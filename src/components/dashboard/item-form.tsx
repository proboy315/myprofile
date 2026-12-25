import { saveItem } from "@/actions/items";
import { DeleteItem } from "@/components/dashboard/delete-item";
import { ImageField } from "@/components/dashboard/image-field";
import { SaveBar } from "@/components/dashboard/parts";
import { Checkbox, Form, TextArea, TextField } from "@/components/form";
import type { Item } from "@/db/schema";
import type { Section, TextFieldName } from "@/lib/sections";

/** Short facts go beside the main text on wide screens. */
const SIDE: TextFieldName[] = ["period", "linkUrl", "sourceUrl"];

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
      <div className="grid gap-x-14 gap-y-9 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="grid h-fit grid-cols-1 gap-6">
          {names.filter((name) => !SIDE.includes(name)).map(render)}
        </div>
        <div className="grid h-fit grid-cols-1 gap-6">
          {section.image && (
            <ImageField
              name="imageId"
              label={section.image.label}
              help={section.image.help}
              defaultId={item?.imageId ?? null}
            />
          )}
          {names.filter((name) => SIDE.includes(name)).map(render)}
          {section.featured && (
            <Checkbox
              name="featured"
              label={section.featured.label}
              help={section.featured.help}
              defaultChecked={item?.featured ?? false}
            />
          )}
          <Checkbox
            name="published"
            label="Show on my page"
            help="Turn this off to keep it to yourself for now."
            defaultChecked={item?.published ?? true}
          />
        </div>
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
