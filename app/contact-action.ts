"use server";

import { createHash } from "node:crypto";
import { limits, publicEmail, type Inquiry } from "@/lib/contact";
import { contactEmail } from "@/lib/contact-email";

export type ContactState =
  { status: "idle" | "sent" } | { status: "error"; error: string; values: Inquiry };

const hash = (value: string) => createHash("sha256").update(value).digest("hex");

// A small per-process guard for bursts. Only hashes and timestamps live in memory.
let attempts: { sender: string; time: number }[] = [];
function rateLimited(email: string) {
  const time = Date.now();
  const sender = hash(email.toLowerCase());
  attempts = attempts.filter((entry) => time - entry.time < 10 * 60_000);
  if (attempts.length >= 20 || attempts.filter((entry) => entry.sender === sender).length >= 3) {
    return true;
  }
  attempts.push({ sender, time });
  return false;
}

function field(data: FormData, key: string) {
  const value = data.get(key);
  return typeof value === "string" ? value.trim().replace(/\r\n?/g, "\n") : "";
}

export async function sendContact(_: ContactState, data: FormData): Promise<ContactState> {
  if (data.get("website")) return { status: "sent" };

  const name = field(data, "name");
  const email = field(data, "email");
  const message = field(data, "message");
  const values = { name, email, message };
  const fail = (error: string): ContactState => ({ status: "error", error, values });

  if (!name || name.length > limits.name || /\p{Cc}/u.test(name)) {
    return fail(`Enter your name on one line, up to ${limits.name} characters.`);
  }
  if (
    email.length > limits.email ||
    !/^[a-z0-9_+%.'-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email)
  ) {
    return fail("Enter a valid email address so I can reply.");
  }
  if (!message || message.length > limits.message) {
    return fail(`Write a message of up to ${limits.message} characters.`);
  }

  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) return fail("The form is temporarily unavailable.");
  if (rateLimited(email)) return fail("Please wait a few minutes before sending another message.");

  const from = process.env.RESEND_FROM_EMAIL?.trim() || "onboarding@resend.dev";
  const body = JSON.stringify({
    from: `Tharindu Portfolio <${from}>`,
    to: [process.env.CONTACT_TO_EMAIL?.trim() || publicEmail],
    reply_to: email,
    ...contactEmail(values),
  });

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `contact/${hash(body)}`,
      },
      body,
      signal: AbortSignal.timeout(10000),
    });
    const result = await response.json().catch(() => null);
    if (response.ok && result?.id) return { status: "sent" };
    if (response.status === 403) {
      // Resend includes the account email in this error. Keep it out of logs and the UI.
      const reason = /testing emails to your own email address/i.test(result?.message)
        ? "Set CONTACT_TO_EMAIL to the Resend account email or use a verified sender."
        : /domain is not verified/i.test(result?.message)
          ? "Verify the RESEND_FROM_EMAIL domain in Resend."
          : "Check the key permissions and sender in the Resend logs.";
      console.error("Resend denied the contact email (403).", reason);
      return fail("The form is temporarily unavailable.");
    }
    console.error("Resend did not accept the contact email", response.status);
  } catch {
    console.error("Could not confirm the contact email with Resend");
  }
  return fail("I couldn’t confirm delivery. Please try again.");
}
