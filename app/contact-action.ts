"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { after } from "next/server";
import { limits, publicEmail, type Inquiry } from "@/lib/contact";
import { confirmationEmail, contactEmail } from "@/lib/contact-email";

export type ContactState =
  { status: "idle" | "sent" } | { status: "error"; error: string; values: Inquiry };

const hash = (value: string) => createHash("sha256").update(value).digest("hex");

// A small per-process guard for bursts. Only hashes and timestamps live in memory.
const attempts: { sender: string; client?: string; time: number }[] = [];
function rateLimited(email: string, ip: string | null) {
  const time = Date.now();
  const sender = hash(email.toLowerCase());
  const client = ip ? hash(ip) : undefined;
  while (attempts.length && time - attempts[0].time >= 10 * 60_000) attempts.shift();
  if (
    attempts.length >= 20 ||
    attempts.filter((entry) => entry.sender === sender).length >= 3 ||
    (client && attempts.filter((entry) => entry.client === client).length >= 6)
  ) {
    return true;
  }
  attempts.push({ sender, client, time });
  return false;
}

function field(data: FormData, key: string) {
  const entries = data.getAll(key);
  return entries.length === 1 && typeof entries[0] === "string"
    ? entries[0].trim().replace(/\r\n?/g, "\n")
    : "";
}

async function verifyTurnstile(token: string, hostname: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();
  if (!siteKey && !secret) return true;
  if (!siteKey || !secret || !token || token.length > 2048) return false;

  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
    });
    if (!response.ok) return false;
    const result = await response.json();
    return result?.success === true && result.action === "contact" && result.hostname === hostname;
  } catch {
    return false;
  }
}

async function sendEmail(key: string, body: string, idempotencyKey: string) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey,
    },
    body,
    signal: AbortSignal.timeout(10000),
  });
  const result = await response.json().catch(() => null);
  return {
    accepted: response.ok && !!result?.id,
    status: response.status,
    message: result?.message,
  };
}

export async function sendContact(_: ContactState, data: FormData): Promise<ContactState> {
  if (!(data instanceof FormData) || data.getAll("website").some(Boolean))
    return { status: "sent" };

  const name = field(data, "name");
  const email = field(data, "email");
  const message = field(data, "message");
  // Bound the draft sent back to the browser even if native maxlength checks were skipped.
  const values = {
    name: name.slice(0, limits.name),
    email: email.slice(0, limits.email),
    message: message.slice(0, limits.message),
  };
  const fail = (error: string): ContactState => ({ status: "error", error, values });

  const request = await headers();
  // Next checks Origin against the request host when present. Require it for this browser form.
  const origin = request.get("origin");
  if (!origin || !URL.canParse(origin) || !/^https?:\/\//i.test(origin)) {
    return fail("Please reload the page and try again.");
  }
  if (!name || name.length > limits.name || /[\p{Cc}\p{Zl}\p{Zp}\p{Bidi_Control}]/u.test(name)) {
    return fail(`Enter your name on one line, up to ${limits.name} characters.`);
  }
  if (
    email.length > limits.email ||
    email.startsWith(".") ||
    email.includes(".@") ||
    email.includes("..") ||
    !/^[a-z0-9_+%.'-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email)
  ) {
    return fail("Enter a valid email address so I can reply.");
  }
  if (!message || message.length > limits.message) {
    return fail(`Write a message of up to ${limits.message} characters.`);
  }

  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) return fail("The form is temporarily unavailable.");
  if (!(await verifyTurnstile(field(data, "cf-turnstile-response"), new URL(origin).hostname))) {
    return fail("Verification failed. Please try again.");
  }
  // Only trust a proxy-provided address on the platform that sets it.
  const ip = process.env.VERCEL === "1" ? request.get("x-vercel-forwarded-for") : null;
  if (rateLimited(email, ip))
    return fail("Please wait a few minutes before sending another message.");

  const sender = process.env.RESEND_FROM_EMAIL?.trim() || "onboarding@resend.dev";
  const from = `Tharindu Portfolio <${sender}>`;
  const body = JSON.stringify({
    from,
    to: [process.env.CONTACT_TO_EMAIL?.trim() || publicEmail],
    reply_to: email,
    ...contactEmail(values),
  });

  const inquiryId = hash(body);
  try {
    const result = await sendEmail(key, body, `contact/${inquiryId}`);
    if (result.accepted) {
      // A receipt failure must never invite a duplicate submission.
      after(async () => {
        const receipt = JSON.stringify({
          from,
          to: [email],
          reply_to: publicEmail,
          ...confirmationEmail(),
        });
        try {
          const confirmation = await sendEmail(key, receipt, `confirmation/${inquiryId}`);
          if (!confirmation.accepted) {
            console.error("Resend did not accept the visitor confirmation", confirmation.status);
          }
        } catch {
          console.error("Could not reach Resend for the visitor confirmation");
        }
      });
      return { status: "sent" };
    }
    if (result.status === 403) {
      // Resend includes the account email in this error. Keep it out of logs and the UI.
      const reason = /testing emails to your own email address/i.test(result?.message)
        ? "Set CONTACT_TO_EMAIL to the Resend account email or use a verified sender."
        : /domain is not verified/i.test(result?.message)
          ? "Verify the RESEND_FROM_EMAIL domain in Resend."
          : "Check the key permissions and sender in the Resend logs.";
      console.error("Resend denied the contact email (403).", reason);
      return fail("The form is temporarily unavailable.");
    }
    console.error("Resend did not accept the contact email", result.status);
  } catch {
    console.error("Could not confirm the contact email with Resend");
  }
  return fail("I couldn’t confirm delivery. Please try again.");
}
