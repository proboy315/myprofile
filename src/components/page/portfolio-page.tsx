import type { ReactNode } from "react";
import { ContactForm } from "@/components/page/contact-form";
import { Hero } from "@/components/page/hero";
import { AuraPage } from "@/components/page/aura-page";
import { PageShell } from "@/components/page/page-shell";
import {
  About,
  Credentials,
  Experience,
  Projects,
  Questions,
  Services,
  Toolkit,
} from "@/components/page/sections";
import { Strip } from "@/components/page/strip";
import { cx } from "@/lib/cx";
import { canContact, firstName, stripWords, type PageData } from "@/lib/page";
import type { FormState } from "@/lib/validation";

type SendAction = (state: FormState, form: FormData) => Promise<FormState>;

function Contact({ data, send }: { data: PageData; send?: SendAction }) {
  if (!canContact(data)) return null;
  return (
    <section id="contact" className="loud section">
      <div className="shell grid gap-12 lg:grid-cols-12">
        <div className={data.contactForm ? "lg:col-span-6" : "lg:col-span-12"}>
          <h2 className="display text-[clamp(2.75rem,7vw,5.75rem)]">
            {data.headings.contact}
          </h2>
          {data.contactEmail && (
            <p
              className={cx(
                "mt-7",
                data.contactForm ? "text-xl" : "text-[clamp(1.25rem,3vw,2rem)]",
              )}
            >
              {data.contactForm && "Or write to "}
              <a href={`mailto:${data.contactEmail}`} className="link font-semibold">
                {data.contactEmail}
              </a>
            </p>
          )}
        </div>
        {data.contactForm && (
          <div className="glass base rounded-2xl p-6 sm:p-9 lg:col-span-6">
            <ContactForm
              action={send}
              ownerName={firstName(data.name)}
              topics={data.sections.service.map((service) => service.title)}
            />
          </div>
        )}
      </div>
    </section>
  );
}

export function PortfolioPage({
  data,
  bar,
  send,
}: {
  data: PageData;
  bar?: ReactNode;
  send?: SendAction;
}) {
  // The Aura look is its own profile template (aura-page.tsx), ported
  // from the owner's AuraTool reference design. Every other look keeps
  // the classic portfolio sections below.
  if (data.look === "aura")
    return <AuraPage data={data} bar={bar} send={send} />;
  return (
    <PageShell data={data} bar={bar}>
      <Hero data={data} />
      <Strip words={stripWords(data)} />
      <About data={data} />
      <Projects data={data} />
      <Services data={data} />
      <Experience data={data} />
      <Toolkit data={data} />
      <Credentials data={data} />
      <Questions data={data} />
      <Contact data={data} send={send} />
    </PageShell>
  );
}
