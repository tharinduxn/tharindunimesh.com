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
    window.introStarted = false;
    document.addEventListener("animationstart", (event) => {
      if (event.target.matches(".overture-stage") && !event.pseudoElement)
        window.introStarted = true;
    });
    window.pageEntrances = [];
    window.reveals = [];
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      if (this.hasAttribute("data-page-enter")) window.pageEntrances.push(this.textContent);
      if (this.matches("[data-reveal], .section-heading")) window.reveals.push(this.className);
      return animate.apply(this, args);
    };
  });
  await page.goto(baseURL, { waitUntil: "networkidle" });
  await expect(page.locator(".overture-stage")).toBeHidden();
  await expect(page.locator("html")).toHaveClass(/intro-seen/);
  expect(await page.evaluate(() => window.introStarted)).toBe(true);
  const portraitImage = page.locator(".hero-portrait img");
  const firstWidth = (await portraitImage.boundingBox()).width;
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.locator(".overture-stage")).toBeHidden();
  expect(await page.evaluate(() => window.introStarted)).toBe(false);
  expect((await portraitImage.boundingBox()).width).toBeCloseTo(firstWidth, 0);
  await expect(page.locator("html")).toHaveClass(/intro-seen/);
  await expect(page.locator("html")).not.toHaveClass(/lenis/);
  const desktopNav = page.getByRole("navigation", { name: "Main navigation" });
  const workLinkDesktop = desktopNav.getByRole("link", { name: "Work" });
  await workLinkDesktop.hover();
  await expect(desktopNav).toHaveAttribute("data-highlight", "");
  await expect
    .poll(() =>
      workLinkDesktop.evaluate((link) => {
        const pill = getComputedStyle(link.parentElement, "::before");
        return Math.abs(new DOMMatrix(pill.transform).m41 - link.offsetLeft);
      }),
    )
    .toBeLessThan(1);
  await page.mouse.move(200, 300);
  await expect(desktopNav).not.toHaveAttribute("data-highlight", "");
  await page.mouse.wheel(0, 120);
  await expect(page.locator("html")).toHaveClass(/lenis/);
  await page.mouse.wheel(0, 350);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(120);
  await expect(page.locator("html")).not.toHaveClass(/lenis-smooth/);
  await expect(desktopNav).not.toBeInViewport();
  await page.evaluate(() => window.scrollBy({ top: -20, behavior: "instant" }));
  await expect(desktopNav).toBeInViewport({ ratio: 1 });
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = "auto";
    const top = document.querySelector("#expertise").getBoundingClientRect().top;
    window.scrollBy(0, top - innerHeight * 0.55);
  });
  await expect
    .poll(() => page.evaluate(() => window.reveals))
    .toEqual(expect.arrayContaining(["section-top", "section-heading"]));
  await page.locator(".project-showcase").evaluate((el) => el.scrollIntoView());
  const preview = page.locator('.project-slide[aria-hidden="false"] .project-visual img').first();
  await expect.poll(() => preview.evaluate((image) => image.style.transform)).not.toBe("");
  const desktopPreview = page.locator('.project-slide[aria-hidden="false"] .project-preview');
  await desktopPreview.hover();
  await expect(desktopPreview.locator(".project-visual")).toHaveCSS("border-radius", "10px");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("html")).not.toHaveClass(/lenis/);
  await expect(preview).not.toHaveAttribute("style", /transform/);
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          [...document.querySelectorAll("[data-reveal], .section-heading")]
            .flatMap((el) => el.getAnimations())
            .filter((a) => a.playState === "running").length,
      ),
    )
    .toBe(0);
  await page.locator("#contact").scrollIntoViewIfNeeded();
  await expect(page.locator("#contact h2")).toBeVisible();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const cursor = page.locator(".creative-cursor");
  const form = page.locator(".contact-form");
  for (const label of ["Your name", "Email address", "Message"]) {
    const field = form.getByLabel(label);
    await field.hover();
    await expect(field).toHaveCSS("cursor", "text");
    await expect(cursor).toBeHidden();
  }
  await page.locator("#contact h2").hover();
  await expect(cursor).toBeVisible();
  await expect(cursor).toHaveCSS("opacity", "1");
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
  await mobile.goto(baseURL, { waitUntil: "domcontentloaded" });
  // Sample the same home link throughout the transition, then rewind for the skip test.
  const stage = mobile.locator(".overture-stage");
  const mark = mobile.locator(".navigation .wordmark");
  const [start, moving, landed] = await mark.evaluate(async (link) => {
    const intro = document.getAnimations().filter((a) => a.animationName?.startsWith("intro-"));
    intro.forEach((a) => a.pause());
    await document.fonts.ready;
    const dock = intro.find((a) => a.animationName === "intro-dock").effect.getTiming();
    const align = intro.find((a) => a.animationName === "intro-align").effect.getTiming();
    const start = dock.delay;
    const midpoint = start + dock.duration / 2;
    return [start, midpoint, align.delay + align.duration, start].map((time) => {
      intro.forEach((a) => {
        a.currentTime = time;
      });
      const { x, y, width, height } = link.getBoundingClientRect();
      return { centerX: x + width / 2, centerY: y + height / 2, width };
    });
  });
  expect(start.centerY).toBeGreaterThan(350);
  for (const key of ["centerX", "centerY", "width"]) {
    expect(start[key]).toBeGreaterThan(moving[key]);
    expect(moving[key]).toBeGreaterThan(landed[key]);
  }
  await mobile.waitForLoadState("networkidle");
  await expect(stage).toBeVisible();
  const workLink = await mobile.locator('.hero-actions a[href="#work"]').boundingBox();
  await mobile.touchscreen.tap(workLink.x + workLink.width / 2, workLink.y + workLink.height / 2);
  await expect(stage).toBeHidden({ timeout: 800 });
  expect(new URL(mobile.url()).hash).toBe("");
  await expect(mobile.locator("html")).toHaveClass(/intro-seen/);
  const resting = await mark.boundingBox();
  expect(landed.centerX).toBeCloseTo(resting.x + resting.width / 2, 0);
  expect(landed.centerY).toBeCloseTo(resting.y + resting.height / 2, 0);
  expect(landed.width).toBeCloseTo(resting.width, 0);
  const client = await touch.newCDPSession(mobile);
  const place = async (selector, ratio) =>
    mobile
      .locator(selector)
      .first()
      .evaluate((element, y) => {
        window.scrollBy({
          top: element.getBoundingClientRect().top - innerHeight * y,
          behavior: "instant",
        });
      }, ratio);
  async function press(target) {
    const { x, y, width, height } = await target.boundingBox();
    await client.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x: x + width * 0.3, y: y + height / 2 }],
    });
  }
  const portrait = mobile.locator(".portrait-image-wrap");
  await press(portrait);
  await expect(portrait).toHaveAttribute("data-lit", "true");
  await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect(portrait).not.toHaveAttribute("data-lit", "true");
  const cta = mobile.locator(".hero-actions .button");
  await press(cta);
  await expect(cta.locator(".slot-roll-primary")).not.toHaveCSS("transform", "none");
  await client.send("Input.dispatchTouchEvent", { type: "touchCancel", touchPoints: [] });
  await expect(cta).not.toHaveAttribute("data-press", "");
  await expect(cta.locator(".slot-roll-primary")).toHaveCSS("transform", "none");
  await place(".hero", -0.16);
  await expect(portrait.locator("img")).not.toHaveCSS("transform", "none");
  await place(".about-lead", 0.58);
  const words = mobile.locator(".about-lead > *");
  await expect(words.first()).toHaveCSS("opacity", "1");
  await expect(words.last()).not.toHaveCSS("opacity", "1");
  await place(".capability", 0.46);
  await expect(mobile.locator(".capability.in-focus .capability-diagram")).toHaveCSS(
    "opacity",
    "1",
  );
  await expect(words.last()).toHaveCSS("opacity", "1");
  await place(".process-steps", -0.31);
  const card = mobile.locator(".process-card").first();
  await expect(card).toHaveCSS("position", "sticky");
  await expect(card.locator(".process-card-surface")).toHaveCSS("opacity", "1");
  await expect(mobile.locator(".capability.in-focus")).toHaveCount(0);
  await place(".project-preview", 0.36);
  const visual = mobile.locator('.project-slide[aria-hidden="false"] .project-visual');
  await expect(visual).toHaveCSS("border-radius", "10px");
  await expect(mobile.locator("#journey + #contact")).toHaveCount(1);
  await place(".contact-top", 0.66);
  await expect(mobile.locator(".contact-line-2")).not.toHaveCSS("opacity", "1");
  await place(".contact-top", 0.32);
  await expect(mobile.locator(".contact-line-2")).toHaveCSS("opacity", "1");
  const footer = mobile.locator(".footer-wrap");
  const footerWidth = () =>
    footer.evaluate((el) => el.getBoundingClientRect().width / el.offsetWidth);
  await place(".footer-wrap", 0.72);
  await expect.poll(footerWidth).toBeLessThan(1);
  await place(".footer-wrap", 0);
  await expect.poll(footerWidth).toBe(1);
  await expect(footer).toHaveCSS("transform", "none");
  const scene = footer.locator(".footer-scene");
  const sceneAnimations = () =>
    scene.evaluate((el) => el.getAnimations({ subtree: true }).map((a) => a.animationName ?? a.id));
  await expect
    .poll(sceneAnimations)
    .toEqual(
      expect.arrayContaining([
        "coast-glide",
        "coast-soar",
        "coast-wing",
        "coast-boat-drift",
        "coast-wake",
        "coast-shimmer path",
        "coast-ripples",
      ]),
    );
  const flock = await scene.locator(".footer-gull").evaluateAll((birds) =>
    birds.map((bird) => ({
      blend: getComputedStyle(bird).mixBlendMode,
      fill: getComputedStyle(bird.querySelector("path")).fill,
      beat: getComputedStyle(bird.querySelector("path")).animationDuration,
    })),
  );
  expect(flock.every((bird) => bird.blend === "normal")).toBe(true);
  expect(new Set(flock.map((bird) => bird.fill)).size).toBe(1);
  expect(new Set(flock.map((bird) => bird.beat)).size).toBe(flock.length);
  // A passing crest should lift and pitch the boat in both directions.
  const boatFrames = await scene.locator(".coast-boat-drift").evaluate((boat) =>
    boat
      .getAnimations()[0]
      .effect.getKeyframes()
      .map(({ transform }) => {
        const matrix = new DOMMatrix(transform);
        return { y: matrix.f, tilt: matrix.b };
      }),
  );
  for (const property of ["y", "tilt"]) {
    const values = boatFrames.map((frame) => frame[property]);
    expect(Math.min(...values)).toBeLessThan(0);
    expect(Math.max(...values)).toBeGreaterThan(0);
    expect(values.at(-1)).toBeCloseTo(values[0]);
  }
  // Seek across a full cycle without waiting for the longest animation.
  const looping = await scene.evaluate((el) => {
    const animations = el.getAnimations({ subtree: true });
    return animations.every((animation) => {
      const effect = animation.effect;
      const { delay, duration, iterations } = effect.getTiming();
      if (iterations !== Infinity) return false;
      animation.currentTime = delay + duration + 100;
      return effect.getComputedTiming().currentIteration === 1;
    });
  });
  expect(looping).toBe(true);
  // Follow the lead bird through the name, down to the palms and back.
  const flight = await scene
    .locator(".footer-gull")
    .first()
    .evaluate((bird) => {
      const name = bird.parentElement.getBoundingClientRect();
      const glide = bird.getAnimations().find((a) => a.animationName === "coast-glide");
      const { duration, delay } = glide.effect.getTiming();
      return [0, 0.35, 0.7, 1].map((progress) => {
        glide.currentTime = duration * (1 + progress) + delay;
        const rect = bird.getBoundingClientRect();
        return {
          x: (rect.x + rect.width / 2 - name.x) / name.width,
          y: (rect.y + rect.height / 2 - name.y) / name.height,
        };
      });
    });
  expect(flight[0].y).toBeGreaterThan(1);
  expect(flight[1].y).toBeLessThan(0.9);
  expect(flight[2].x).toBeLessThan(0.2);
  expect(flight[2].y).toBeGreaterThan(1);
  expect(flight[3].x).toBeCloseTo(flight[0].x, 2);
  expect(flight[3].y).toBeCloseTo(flight[0].y, 2);
  await place(".footer-wrap", 0.85);
  await expect.poll(footerWidth).toBeLessThan(1);
  await expect.poll(sceneAnimations).toEqual([]);
  await place(".footer-wrap", 0);
  await expect
    .poll(sceneAnimations)
    .toEqual(expect.arrayContaining(["coast-glide", "coast-boat-drift"]));
  await mobile.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(sceneAnimations).toEqual([]);
  await place(".footer-wrap", 0.72);
  await expect(footer).toHaveCSS("transform", "none");
  await expect(visual).toHaveCSS("transform", "none");
  await expect(card).toHaveCSS("position", "static");
  await expect(words).toHaveCount(0);
  await expect(mobile.locator(".in-focus")).toHaveCount(0);
  await mobile.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await mobile.emulateMedia({ reducedMotion: "no-preference" });
  await expect(words.first()).toBeAttached();
  const menuToggle = mobile.locator(".mobile-menu summary");
  const mobileNav = mobile.getByRole("navigation", { name: "Mobile navigation" });
  await menuToggle.tap();
  await expect(mobileNav).toBeVisible();
  const delays = await mobileNav
    .getByRole("link")
    .evaluateAll((links) => links.map((link) => parseFloat(getComputedStyle(link).animationDelay)));
  expect(delays.length).toBeGreaterThan(1);
  expect(delays.every((delay, i) => i === 0 || delay > delays[i - 1])).toBe(true);
  await expect(menuToggle.locator(".menu-icon span").nth(1)).toHaveCSS("opacity", "0");
  await mobile.touchscreen.tap(100, 720);
  await expect(mobileNav).toBeHidden();
  await expect(menuToggle.locator(".menu-icon span").nth(1)).toHaveCSS("opacity", "1");
  await menuToggle.tap();
  await mobileNav.getByRole("link", { name: "Work" }).tap();
  await expect(mobile.locator("#work h2")).toBeInViewport({ ratio: 1 });
  await expect(visual).toBeInViewport({ ratio: 1 });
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
    "PASS: Intro playback, wordmark landing, session and tap dismissal, section reveals and route entrances, GSAP imagery, Lenis wheel scrolling, live reduced-motion cleanup, touch gestures, rotation, history navigation, and no-JS content/menu/case study.",
  );
} finally {
  await browser.close();
}
