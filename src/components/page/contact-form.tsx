"use client";

import { useId } from "react";
import {
  Form,
  FormMessage,
  SubmitButton,
  TextArea,
  TextField,
  useForm,
} from "@/components/form";
import { contactSchema, invalid, readFields, saved, type FormState } from "@/lib/validation";

type Props = {
  /** Missing on the sample page, where nothing is sent. */
  action?: (state: FormState, form: FormData) => Promise<FormState>;
  ownerName: string;
  topics: string[];
};

const pretend = async (_state: FormState, form: FormData) => {
  const parsed = contactSchema.safeParse(readFields(form, ["name", "email", "topic", "body"]));
  return parsed.success ? saved() : invalid(parsed.error);
};

export function ContactForm({ action, ownerName, topics }: Props) {
  return (
    <Form action={action ?? pretend}>
      <Fields sample={!action} ownerName={ownerName} topics={topics} />
    </Form>
  );
}

function Fields({
  sample,
  ownerName,
  topics,
}: Omit<Props, "action"> & { sample: boolean }) {
  const { state } = useForm();
  const topicId = useId();

  if (state.status === "saved") {
    return (
      <div
        ref={(node) => node?.focus()}
        tabIndex={-1}
        className="py-6 outline-none"
      >
        <h3 className="heading text-3xl">
          {sample ? "This is where it would go" : "Message sent"}
        </h3>
        <p className="mt-3 text-lg text-muted">
          {sample
            ? "This is a sample page, so nothing was sent. On your own page, messages arrive in your dashboard."
            : `${ownerName} has it now, along with your email address for the reply.`}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <TextField name="name" label="Your name" autoComplete="name" />
        <TextField
          name="email"
          label="Your email"
          type="email"
          autoComplete="email"
        />
      </div>
      {topics.length > 0 && (
        <div>
          <label htmlFor={topicId} className="block font-semibold">
            What&rsquo;s it about?
          </label>
          <select id={topicId} name="topic" className="input mt-2">
            {topics.map((topic) => (
              <option key={topic}>{topic}</option>
            ))}
            <option>Something else</option>
          </select>
        </div>
      )}
      <TextArea name="body" label="Your message" rows={5} maxLength={4000} />
      <div className="hidden" aria-hidden>
        <input name="leave_this_empty" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <SubmitButton pendingLabel="Sending" className="btn btn-accent min-h-13 px-7">
          Send message
        </SubmitButton>
        <FormMessage />
      </div>
    </div>
  );
}
