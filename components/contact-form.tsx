"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { sendContact } from "@/app/contact-action";
import { limits, publicEmail } from "@/lib/contact";
import { Arrow } from "./arrow";

const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();
type Verification = "idle" | "checking" | "interactive" | "ready" | "failed";

export function ContactForm() {
  const [state, submit, pending] = useActionState(sendContact, { status: "idle" });
  const values = state.status === "error" ? state.values : undefined;
  const [editing, setEditing] = useState(false);
  const [length, setLength] = useState(0);
  const [check, setCheck] = useState<Verification>("idle");
  const widget = useRef<TurnstileInstance>(undefined);
  const sent = state.status === "sent" && !editing && !pending;
  const waiting = !!siteKey && check !== "ready";
  const failed = () => setCheck("failed");

  useEffect(() => {
    // Turnstile tokens are single use, including when email delivery fails.
    if (state.status === "error") widget.current?.reset();
  }, [state]);

  useEffect(() => {
    // A blocked script may never fire its load or error callbacks.
    if (check !== "checking" || pending || sent) return;
    const timeout = window.setTimeout(() => setCheck("failed"), 15000);
    return () => window.clearTimeout(timeout);
  }, [check, pending, sent]);

  function startCheck() {
    if (siteKey && check === "idle") setCheck("checking");
  }

  return (
    <form
      action={submit}
      className="contact-form"
      aria-label="Contact Tharindu"
      onFocus={startCheck}
      onInput={(event) => {
        startCheck();
        setEditing(true);
        const message = event.currentTarget.elements.namedItem("message");
        if (message instanceof HTMLTextAreaElement) setLength(message.value.length);
      }}
      onSubmit={() => {
        setEditing(false);
        if (siteKey) setCheck("checking");
      }}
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
        <span className="message-label">
          Message
          <span aria-hidden="true">
            {editing || pending ? length : (values?.message.length ?? 0)} / {limits.message}
          </span>
        </span>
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
      <div className="contact-actions">
        {siteKey && check !== "idle" && !sent && (
          <Turnstile
            ref={widget}
            siteKey={siteKey}
            className="contact-check"
            options={{
              action: "contact",
              appearance: "interaction-only",
              size: "compact",
              theme: "light",
            }}
            scriptOptions={{ onError: failed }}
            onSuccess={() => setCheck("ready")}
            onBeforeInteractive={() => setCheck("interactive")}
            onAfterInteractive={() =>
              setCheck((status) => (status === "interactive" ? "checking" : status))
            }
            onExpire={() => setCheck("checking")}
            onError={failed}
            onTimeout={failed}
            onUnsupported={failed}
          />
        )}
        <noscript>
          {siteKey && (
            <p>
              Verification needs JavaScript. <a href={`mailto:${publicEmail}`}>Email me directly</a>
            </p>
          )}
        </noscript>
        <div className="contact-send">
          <button
            className="button button-dark"
            type="submit"
            disabled={pending || waiting}
            aria-busy={pending}
          >
            {pending ? "Sending…" : "Send message"}
            {pending ? <span className="send-spinner" aria-hidden="true" /> : <Arrow />}
          </button>
          <div className="contact-feedback" aria-live="polite" aria-atomic="true">
            {sent ? (
              <p className="contact-success">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="m6 12 4 4 8-8"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Message sent. Thank you!
              </p>
            ) : check === "failed" ? (
              <p className="accent">
                Couldn’t verify your browser.{" "}
                <a href={`mailto:${publicEmail}`}>Email me directly</a>
              </p>
            ) : !pending && !editing && state.status === "error" ? (
              <p className="accent">
                {state.error} <a href={`mailto:${publicEmail}`}>Email me directly</a>
              </p>
            ) : (
              !pending &&
              check !== "idle" && (
                <p className="contact-verification">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M12 2 4 5v6q0 7 8 11 8-4 8-11V5Z" />
                    {check === "ready" && <path d="m9 12 2 2 4-5" />}
                  </svg>
                  {check === "ready"
                    ? "Verified"
                    : check === "interactive"
                      ? "Complete the check above"
                      : "Checking your browser…"}
                </p>
              )
            )}
          </div>
        </div>
      </div>
    </form>
  );
}
