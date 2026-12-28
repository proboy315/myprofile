import type { Metadata } from "next";
import { saveProfile } from "@/actions/page";
import { ImageField } from "@/components/dashboard/image-field";
import { FieldGroup, PageTitle, SaveBar } from "@/components/dashboard/parts";
import { RowFields } from "@/components/dashboard/row-fields";
import { Checkbox, Form, TextArea, TextField } from "@/components/form";
import { requireAccount } from "@/lib/queries";
import { FIXED_HEADINGS } from "@/lib/sections";
import { MAX_LINKS, MAX_STATS } from "@/lib/validation";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const { portfolio } = await requireAccount();
  return (
    <div className="max-w-[60rem]">
      <PageTitle
        title="Profile"
        about="The top of your page, the part about you, and how people reach you."
      />
      <Form action={saveProfile} guard className="mt-10 grid gap-12">
        <FieldGroup
          title="Introduction"
          about="The first thing people see."
        >
          <TextField
            name="name"
            label="Name"
            defaultValue={portfolio.name}
            maxLength={80}
            autoComplete="name"
          />
          <TextField
            name="role"
            label="What you do"
            optional
            placeholder="Full-stack developer"
            defaultValue={portfolio.role}
            maxLength={80}
          />
          <TextArea
            name="intro"
            label="Introduction"
            optional
            help="One or two sentences about what you make and who for."
            defaultValue={portfolio.intro}
            maxLength={300}
            rows={3}
          />
          <ImageField
            name="photoId"
            label="Photo"
            help="Fills half of the opening screen. A portrait with space above your head works best."
            defaultId={portfolio.photoId}
            tall
          />
          <TextField
            name="location"
            label="Based in"
            optional
            defaultValue={portfolio.location}
            placeholder="Burewala, Pakistan"
            maxLength={80}
          />
          <Checkbox
            name="available"
            label="Show that I’m available"
            help="Adds a green dot and a short note above your name."
            defaultChecked={portfolio.available}
          />
          <TextField
            name="availabilityNote"
            label="Availability note"
            optional
            defaultValue={portfolio.availabilityNote}
            placeholder="Available for work"
            maxLength={60}
          />
        </FieldGroup>

        <FieldGroup
          id="links"
          title="Links"
          about="Your profiles elsewhere. Shown under your introduction."
        >
          <RowFields
            group="links"
            noun="link"
            max={MAX_LINKS}
            initial={portfolio.links}
            columns={[
              {
                name: "label",
                label: "Name",
                placeholder: "GitHub",
                max: 30,
                suggestions: [
                  "GitHub",
                  "LinkedIn",
                  "WhatsApp",
                  "Instagram",
                  "X",
                  "YouTube",
                  "Behance",
                  "Dribbble",
                  "Telegram",
                  "Blog",
                ],
              },
              {
                name: "url",
                label: "Address",
                placeholder: "https://github.com/you",
                max: 500,
                type: "url",
              },
            ]}
          />
        </FieldGroup>

        <details className="rounded-2xl border border-line bg-wash p-6">
          <summary className="cursor-pointer font-semibold marker:text-muted">
            About you, numbers &amp; contact{" "}
            <span className="font-normal text-muted">(optional — most people fill this in later)</span>
          </summary>
          <div className="mt-8 grid gap-12">
        <FieldGroup id="about" title="About you">
          <TextField
            name="aboutHeading"
            label="Heading"
            optional
            defaultValue={portfolio.headings.about ?? FIXED_HEADINGS.about}
            maxLength={60}
          />
          <TextField
            name="statement"
            label="Opening line"
            optional
            help="Set larger than the rest. One sentence you’d stand behind."
            defaultValue={portfolio.statement}
            maxLength={200}
          />
          <TextArea
            name="about"
            label="Your story"
            optional
            help="Leave a blank line between paragraphs."
            defaultValue={portfolio.about}
            maxLength={5000}
            rows={8}
          />
          <div>
            <h3 className="font-semibold">
              Numbers{" "}
              <span className="font-normal text-muted">(optional)</span>
            </h3>
            <p className="mt-0.5 mb-4 text-[0.9375rem] text-muted">
              Up to four, read as a phrase: “12” “apps shipped”.
            </p>
            <RowFields
              group="stats"
              noun="number"
              max={MAX_STATS}
              initial={portfolio.stats}
              columns={[
                { name: "value", label: "Number", placeholder: "12", max: 12 },
                {
                  name: "label",
                  label: "What it counts",
                  placeholder: "apps shipped",
                  max: 40,
                },
              ]}
            />
          </div>
        </FieldGroup>


        <FieldGroup title="Contact">
          <TextField
            name="contactHeading"
            label="Heading"
            optional
            defaultValue={portfolio.headings.contact ?? FIXED_HEADINGS.contact}
            maxLength={60}
          />
          <Checkbox
            name="contactForm"
            label="Show a contact form"
            help="Messages arrive in your dashboard. Your email stays private."
            defaultChecked={portfolio.contactForm}
          />
          <TextField
            name="contactEmail"
            label="Public email"
            optional
            help="Anyone can see this one. Leave it empty to use only the form."
            type="email"
            defaultValue={portfolio.contactEmail}
            placeholder="you@example.com"
            maxLength={254}
          />
        </FieldGroup>
          </div>
        </details>

        <SaveBar label="Save profile" />
      </Form>
    </div>
  );
}
