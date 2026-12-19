import { createServer } from "node:http";
import { once } from "node:events";
import { chromium, expect } from "@playwright/test";
import next from "next";
import AxeBuilder from "@axe-core/playwright";

// Exercise the production build without sending visitor data or contacting either provider.
process.env.RESEND_API_KEY = "";
process.env.TURNSTILE_SECRET_KEY = "";
process.env.RESEND_FROM_EMAIL = "portfolio@example.com";
process.env.CONTACT_TO_EMAIL = "inbox@example.com";
const verifyUrl = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
let verification = { success: true, action: "contact", hostname: "127.0.0.1" };
const tokens = [];
const calls = [];
const confirmations = [];
const originalFetch = globalThis.fetch;
globalThis.fetch = async (url, options) => {
  const endpoint = String(url instanceof Request ? url.url : url);
  if (endpoint === verifyUrl) {
    const data = await new Request(url, options).formData();
    tokens.push(data.get("response"));
    if (data.get("secret") !== "test-secret") return Response.json({ success: false });
    return Response.json(verification);
  }
  if (endpoint !== "https://api.resend.com/emails") {
    return originalFetch(url, options);
  }
  const request = new Request(url, options);
  const delivery = { headers: request.headers, body: await request.json() };
  if (request.headers.get("Idempotency-Key")?.startsWith("confirmation/")) {
    confirmations.push(delivery);
    if (delivery.body.to[0] === "sam5@example.com") return Response.json({}, { status: 503 });
    if (delivery.body.to[0] === "sam6@example.com") throw new Error("Simulated network failure");
    return Response.json({ id: "test-confirmation" });
  }
  calls.push(delivery);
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
  // Simulate Vercel's trusted edge on the loopback test server.
  process.env.VERCEL = "1";
  await context.setExtraHTTPHeaders({ "x-vercel-forwarded-for": "192.0.2.1" });
  const page = await context.newPage();
  await page.route("https://challenges.cloudflare.com/**", (route) =>
    route.fulfill({
      contentType: "application/javascript",
      body: `
        let next = 0;
        window.turnstile = {
          ready: cb => cb(),
          render(el, opts) {
            const field = document.createElement("input");
            field.type = "hidden";
            field.name = "cf-turnstile-response";
            el.append(field);
            this.reset = () => {
              field.value = "test-token-" + ++next;
              opts.callback(field.value);
            };
            this.reset();
            return "test-widget";
          },
          remove() {},
        };
        window.onloadTurnstileCallback();
      `,
    }),
  );
  const response = await page.goto(`http://127.0.0.1:${server.address().port}/`);
  const security = response.headers();
  expect(security["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(security["content-security-policy"]).toContain("form-action 'self'");
  expect(security["content-security-policy"]).not.toContain("unsafe-eval");
  expect(security["x-content-type-options"]).toBe("nosniff");
  expect(security["x-powered-by"]).toBeUndefined();
  const form = page.locator(".contact-form");
  const submit = form.getByRole("button");
  const protectedBuild = await submit.isDisabled();
  const message = form.getByLabel("Message");
  const draft = "A small project & a question.\n<em>Can we talk?</em>";
  const axe = await new AxeBuilder({ page }).include("#contact").analyze();
  expect(axe.violations).toEqual([]);
  await form.getByLabel("Your name").fill("Sam & Jo");
  await form.getByLabel("Email address").fill("sam@example.com");
  await message.fill("   ");
  await submit.click();
  await expect(form).toContainText("Write a message");
  await form.getByLabel("Your name").fill("Sam\u202e");
  await message.fill(draft);
  await submit.click();
  await expect(form).toContainText("Enter your name");
  await form.getByLabel("Your name").fill("Sam & Jo");
  await form.getByLabel("Email address").fill("sam..example@example.com");
  await submit.click();
  await expect(form).toContainText("Enter a valid email");
  await form.getByLabel("Email address").fill("sam@example.com");
  await message.fill(draft);
  await submit.click();
  await expect(form).toContainText("temporarily unavailable");
  await expect(message).toHaveValue(draft);
  expect(calls).toHaveLength(0);

  process.env.RESEND_API_KEY = "local-test-only";
  // Either key on its own must block sending. With both keys, verify action and host.
  if (!protectedBuild) process.env.TURNSTILE_SECRET_KEY = "test-secret";
  await submit.click();
  await expect(form).toContainText("Verification failed");
  expect(calls).toHaveLength(0);
  if (protectedBuild) {
    process.env.TURNSTILE_SECRET_KEY = "test-secret";
    const valid = verification;
    for (const invalid of [
      { success: false },
      { ...valid, action: "other" },
      { ...valid, hostname: "example.com" },
    ]) {
      verification = invalid;
      const count = tokens.length;
      await submit.click();
      await expect.poll(() => tokens.length).toBe(count + 1);
      await expect(form).toContainText("Verification failed");
      await expect(message).toHaveValue(draft);
      expect(calls).toHaveLength(0);
    }
    verification = valid;
  } else {
    process.env.TURNSTILE_SECRET_KEY = "";
  }
  await submit.click();
  await expect(form).toContainText("Please try again");
  await expect(message).toHaveValue(draft);
  expect(confirmations).toHaveLength(0);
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
  await expect.poll(() => confirmations.length).toBe(1);
  const receipt = confirmations[0];
  expect(receipt.headers.get("Idempotency-Key")).toBe(
    headers.get("Idempotency-Key").replace("contact/", "confirmation/"),
  );
  expect(receipt.body.from).toBe(body.from);
  expect(receipt.body.to).toEqual(["sam@example.com"]);
  expect(receipt.body.reply_to).toBe("tharinduxn@yahoo.com");
  expect(receipt.body.subject).toContain("received your message");
  for (const part of [receipt.body.html, receipt.body.text]) {
    expect(part).toContain("reply to this email");
    expect(part).not.toContain("inbox@example.com");
    expect(part).not.toContain("Sam");
    expect(part).not.toContain("Can we talk?");
  }

  await form.getByLabel("Your name").fill("Sam");
  await form.getByLabel("Email address").fill("sam@example.com");
  await message.fill("Following up");
  await form.locator("[name=website]").evaluate((el) => {
    el.value = "spam";
  });
  await submit.click();
  await expect(form).toContainText("Message sent");
  expect(calls).toHaveLength(2);
  expect(confirmations).toHaveLength(1);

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
  await expect.poll(() => confirmations.length).toBe(2);
  expect(confirmations[1].headers.get("Idempotency-Key")).not.toBe(
    receipt.headers.get("Idempotency-Key"),
  );
  for (const id of [5, 6, 7]) {
    await form.getByLabel("Your name").fill("Sam");
    await form.getByLabel("Email address").fill(`sam${id}@example.com`);
    await message.fill(`New inquiry ${id}`);
    await submit.click();
    await expect(form).toContainText(id === 7 ? "Please wait" : "Message sent");
  }
  expect(calls).toHaveLength(6);
  await expect
    .poll(() => confirmations.map(({ body }) => body.to[0]))
    .toEqual(["sam@example.com", "sam@example.com", "sam5@example.com", "sam6@example.com"]);
  if (protectedBuild) {
    expect(tokens.length).toBeGreaterThan(6);
    expect(new Set(tokens).size).toBe(tokens.length);
    await page.route("https://challenges.cloudflare.com/**", (route) => route.abort());
    await page.reload();
    await message.fill(draft);
    await expect(form).toContainText("Couldn’t verify your browser");
    await expect(form.getByRole("link", { name: "Email me directly" })).toBeVisible();
    await expect(submit).toBeDisabled();
    await expect(message).toHaveValue(draft);
  }
  console.log("Turnstile widget configured in this build:", protectedBuild);
  console.log("Contact form and Resend payload checks passed.");
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
  await app.close();
}
