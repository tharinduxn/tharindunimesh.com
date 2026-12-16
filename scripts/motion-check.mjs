import { chromium, expect } from "@playwright/test";

const baseURL = process.env.QA_URL || "http://127.0.0.1:3000";
const browser = await chromium.launch({ channel: process.env.QA_BROWSER || "chrome" });
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "no-preference",
  });
  const page = await context.newPage();
  // Record real Web Animations calls so short transitions cannot finish between assertions.
  await page.addInitScript(() => {
    window.pageEntrances = [];
    window.reveals = [];
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      if (this.hasAttribute("data-page-enter")) window.pageEntrances.push(this.textContent);
      if (this.hasAttribute("data-reveal")) window.reveals.push(this.className);
      return animate.apply(this, args);
    };
  });
  await page.goto(baseURL, { waitUntil: "networkidle" });
  await expect(page.locator(".overture-stage")).toBeHidden();
  await expect(page.locator("html")).not.toHaveClass(/lenis/);
  await page.mouse.wheel(0, 120);
  await expect(page.locator("html")).toHaveClass(/lenis/);
  await page.mouse.wheel(0, 350);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(120);
  await expect(page.locator("html")).not.toHaveClass(/lenis-smooth/);
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = "auto";
    const top = document.querySelector("#expertise").getBoundingClientRect().top;
    window.scrollBy(0, top - innerHeight * 0.55);
  });
  await expect.poll(() => page.evaluate(() => window.reveals)).toContain("section-top");
  await page.locator(".project-showcase").evaluate((el) => el.scrollIntoView());
  const preview = page.locator('.project-slide[aria-hidden="false"] .project-visual img').first();
  await expect.poll(() => preview.evaluate((image) => image.style.transform)).not.toBe("");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("html")).not.toHaveClass(/lenis/);
  await expect(preview).not.toHaveAttribute("style", /transform/);
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          [...document.querySelectorAll("[data-reveal]")]
            .flatMap((el) => el.getAnimations())
            .filter((a) => a.playState === "running").length,
      ),
    )
    .toBe(0);
  await page.locator("#contact").scrollIntoViewIfNeeded();
  await expect(page.locator("#contact h2")).toBeVisible();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.locator('.project-slide[aria-hidden="false"] h3 a').click();
  await expect
    .poll(() => page.evaluate(() => window.pageEntrances.join(" ")))
    .toContain("Everlife Weddings");
  await page.locator(".case-next > a").first().click();
  await expect(page).toHaveURL(/go-surf-sri-lanka/);
  await expect
    .poll(() => page.evaluate(() => window.pageEntrances.join(" ")))
    .toContain("Go Surf Sri Lanka");
  await page.goBack();
  await expect(page).toHaveURL(/everlife-weddings/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(/Everlife Weddings/);
  await context.close();
  const touch = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const mobile = await touch.newPage();
  const errors = [];
  mobile.on("pageerror", (error) => errors.push(error.message));
  await mobile.goto(baseURL, { waitUntil: "networkidle" });
  await expect(mobile.locator(".overture-stage")).toBeHidden();
  await mobile.locator(".mobile-menu summary").tap();
  await mobile.getByRole("navigation", { name: "Mobile navigation" }).getByText("Moments").tap();
  await expect(mobile.locator("#moments h2")).toBeInViewport({ ratio: 1 });
  await expect(mobile.locator(".moment-album").first()).toBeInViewport({ ratio: 1 });
  await mobile.locator(".moment-album").first().tap();
  const viewer = mobile.getByRole("dialog");
  await expect(viewer).toBeVisible();
  const client = await touch.newCDPSession(mobile);
  async function swipeLeft(target) {
    const { x, y, width, height } = await target.boundingBox();
    for (let i = 0; i <= 8; i++) {
      // Space the touch samples across a normal quarter-second swipe.
      await mobile.waitForTimeout(32);
      await client.send("Input.dispatchTouchEvent", {
        type: i === 0 ? "touchStart" : "touchMove",
        touchPoints: [{ x: x + width * (0.8 - i * 0.075), y: y + height / 2 }],
      });
    }
    await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  }
  await swipeLeft(viewer.locator(".moment-frame"));
  await expect(viewer.locator(".eyebrow")).toContainText("2 /");
  await viewer
    .locator("img")
    .evaluate((image) => Promise.all(image.getAnimations().map((a) => a.finished)));
  await mobile.setViewportSize({ width: 844, height: 390 });
  await expect(viewer.getByRole("button", { name: "Next image" })).toBeInViewport();
  await viewer.getByRole("button", { name: "Close gallery" }).tap();
  await expect(viewer).toBeHidden();
  await mobile.setViewportSize({ width: 390, height: 844 });
  await mobile.locator("#work").evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await mobile.getByRole("button", { name: "Pause automatic slideshow" }).tap();
  const activeSlide = mobile.locator('.project-slide[aria-hidden="false"]');
  await swipeLeft(activeSlide.locator(".project-preview"));
  await expect(activeSlide).toHaveAttribute("aria-label", "Go Surf Sri Lanka");
  await expect(activeSlide).not.toHaveAttribute("data-reveal-from", "right");
  await activeSlide.locator("h3 a").tap();
  await expect(mobile).toHaveURL(/go-surf-sri-lanka/);
  await mobile.setViewportSize({ width: 844, height: 390 });
  await expect(mobile.locator(".case-back-link")).toBeInViewport();
  await mobile.locator(".case-back-link").tap();
  await expect(mobile).toHaveURL(/#work$/);
  await expect(mobile.locator("#work")).toBeInViewport();
  expect(await mobile.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    844,
  );
  await mobile.mouse.wheel(0, 300);
  await expect(mobile.locator("html")).not.toHaveClass(/lenis/);
  expect(errors).toEqual([]);
  await touch.close();
  const noJS = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  const plain = await noJS.newPage();
  await plain.goto(baseURL);
  await expect(plain.locator("h1")).toBeVisible();
  await expect(plain.locator(".project-slide")).toHaveCount(3);
  await plain.locator("summary").click();
  await expect(plain.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();
  await plain.locator("summary").click();
  await plain.goto(`${baseURL}/work/everlife-weddings`);
  await expect(plain.locator(".case-chapter")).toHaveCount(5);
  await expect(plain.locator(".case-chapter").last()).toBeVisible();
  await noJS.close();
  console.log(
    "PASS: Section reveals and route entrances, GSAP imagery, Lenis wheel scrolling, live reduced-motion cleanup, touch gestures, rotation, history navigation, and no-JS content/menu/case study.",
  );
} finally {
  await browser.close();
}
