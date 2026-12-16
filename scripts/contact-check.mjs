import { createServer } from "node:http";
import { once } from "node:events";
import { chromium, expect } from "@playwright/test";
import next from "next";
import AxeBuilder from "@axe-core/playwright";

// Run the production build locally and intercept only the outbound mail request.
process.env.RESEND_API_KEY = "";
process.env.RESEND_FROM_EMAIL = "portfolio@example.com";
process.env.CONTACT_TO_EMAIL = "inbox@example.com";
const calls = [];
const originalFetch = globalThis.fetch;
globalThis.fetch = async (url, options) => {
  if (String(url instanceof Request ? url.url : url) !== "https://api.resend.com/emails") {
    return originalFetch(url, options);
  }
  const request = new Request(url, options);
  calls.push({ headers: request.headers, body: await request.json() });
  if (calls.at(-1).body.reply_to === "blocked@example.com") {
    return Response.json(
      {
        message:
          "You can only send testing emails to your own email address (private@example.com).",
      },
      { status: 403 },
    );
  }
  if (calls.length === 1) return Response.json({ message: "Test error" }, { status: 503 });
  return Response.json({ id: "test-message" });
};

const app = next({ dev: false });
await app.prepare();
const server = createServer(app.getRequestHandler()).listen(0, "127.0.0.1");
await once(server, "listening");
const browser = await chromium.launch({ channel: process.env.QA_BROWSER || "chrome" });
try {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  const form = page.locator(".contact-form");
  const submit = form.getByRole("button");
  const message = form.getByLabel("Message");
  const draft = "A small project & a question.\n<em>Can we talk?</em>";
  const axe = await new AxeBuilder({ page }).include("#contact").analyze();
  expect(axe.violations).toEqual([]);
  await form.getByLabel("Your name").fill("Sam & Jo");
  await form.getByLabel("Email address").fill("sam@example.com");
  await message.fill("   ");
  await submit.click();
  await expect(form).toContainText("Write a message");
  await message.fill(draft);
  await submit.click();
  await expect(form).toContainText("temporarily unavailable");
  await expect(message).toHaveValue(draft);
  expect(calls).toHaveLength(0);

  process.env.RESEND_API_KEY = "local-test-only";
  await submit.click();
  await expect(form).toContainText("Please try again");
  await expect(message).toHaveValue(draft);
  await submit.click();
  await expect(form).toContainText("Message sent");
  await expect(message).toHaveValue("");
  await expect(form.getByLabel("Your name")).toHaveValue("");
  expect(calls).toHaveLength(2);
  const { headers, body } = calls[1];
  expect(headers.get("Authorization")).toBe("Bearer local-test-only");
  expect(headers.get("Idempotency-Key")).toMatch(/^contact\/[a-f0-9]{64}$/);
  expect(headers.get("Idempotency-Key")).toBe(calls[0].headers.get("Idempotency-Key"));
  expect(body.from).toContain("portfolio@example.com");
  expect(body.to).toEqual(["inbox@example.com"]);
  expect(body.reply_to).toBe("sam@example.com");
  expect(body.html).toContain("Sam &amp; Jo");
  expect(body.html).toContain("<br>&lt;em&gt;");
  expect(body.text).toContain(draft);

  await form.getByLabel("Your name").fill("Sam");
  await form.getByLabel("Email address").fill("sam@example.com");
  await message.fill("Following up");
  await form.locator("[name=website]").evaluate((el) => {
    el.value = "spam";
  });
  await submit.click();
  await expect(form).toContainText("Message sent");
  expect(calls).toHaveLength(2);

  for (const note of ["One more thing", "Too many requests"]) {
    await form.getByLabel("Your name").fill("Sam");
    await form.getByLabel("Email address").fill("sam@example.com");
    await message.fill(note);
    await submit.click();
    await expect(form).toContainText(note === "One more thing" ? "Message sent" : "Please wait");
  }
  expect(calls).toHaveLength(3);
  await form.getByLabel("Email address").fill("blocked@example.com");
  await submit.click();
  await expect(form).toContainText("temporarily unavailable");
  await expect(form).not.toContainText("private@example.com");
  await expect(message).toHaveValue("Too many requests");
  expect(calls).toHaveLength(4);
  console.log("Contact form and Resend payload checks passed.");
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
  await app.close();
}
