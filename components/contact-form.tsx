"use client";

import { useActionState, useState } from "react";
import { sendContact } from "@/app/contact-action";
import { limits, publicEmail } from "@/lib/contact";
import { Arrow } from "./arrow";

export function ContactForm() {
  const [state, submit, pending] = useActionState(sendContact, { status: "idle" });
  const values = state.status === "error" ? state.values : undefined;
  const [editing, setEditing] = useState(false);

  return (
    <form
      action={submit}
      className="contact-form"
      aria-label="Contact Tharindu"
      onInput={() => setEditing(true)}
      onSubmit={() => setEditing(false)}
    >
      <input name="website" type="text" hidden autoComplete="off" tabIndex={-1} />
      <div className="contact-fields">
        <label>
          Your name
          <input
            name="name"
            autoComplete="name"
            placeholder="Full name"
            maxLength={limits.name}
            defaultValue={values?.name ?? ""}
            readOnly={pending}
            required
          />
        </label>
        <label>
          Email address
          <input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            maxLength={limits.email}
            defaultValue={values?.email ?? ""}
            readOnly={pending}
            required
          />
        </label>
      </div>
      <label>
        Message
        <textarea
          name="message"
          rows={4}
          placeholder="What do you have in mind?"
          data-lenis-prevent
          maxLength={limits.message}
          defaultValue={values?.message ?? ""}
          readOnly={pending}
          required
        />
      </label>
      <div className="contact-send">
        <button className="button button-dark" type="submit" disabled={pending}>
          {pending ? "Sending…" : "Send message"} <Arrow />
        </button>
        <div className="contact-feedback" aria-live="polite" aria-atomic="true">
          {!pending && !editing && state.status === "sent" && (
            <p>Message sent. Thanks for getting in touch!</p>
          )}
          {!pending && !editing && state.status === "error" && (
            <p className="accent">
              {state.error} <a href={`mailto:${publicEmail}`}>Email me directly</a>
            </p>
          )}
        </div>
      </div>
    </form>
  );
}
