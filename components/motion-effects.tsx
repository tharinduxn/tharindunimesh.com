"use client";

import { useEffect } from "react";

// Cached routes can remain mounted with their main content hidden.
function activeMain() {
  return Array.from(document.querySelectorAll("main")).find((main) => main.getClientRects().length);
}

/** Progressive enhancement: server-rendered content is always visible. */
export function MotionEffects() {
  useEffect(() => {
    // Touch can leave the browser's :hover latched after a tap. Keep feedback
    // brief and release immediately when a swipe takes over.
    const root = document.documentElement;
    let pressed: Element | null = null;
    let timer = 0;
    const clear = () => {
      window.clearTimeout(timer);
      pressed?.removeAttribute("data-press");
      pressed = null;
    };
    const onPointer = (event: PointerEvent) => {
      if (!event.isPrimary) return;
      const touch = event.pointerType === "touch";
      root.toggleAttribute("data-touch", touch);
      if (event.type !== "pointerdown") return;
      clear();
      if (!touch || !(event.target instanceof Element)) return;
      pressed = event.target.closest(
        "a, button:enabled, summary, .footer-signature span, .capability, .portrait-image-wrap",
      );
      pressed?.setAttribute("data-press", "");
    };
    const release = () => {
      if (pressed) timer = window.setTimeout(clear, 400);
    };
    document.addEventListener("pointerover", onPointer);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("pointerup", release);
    document.addEventListener("pointercancel", clear);
    window.addEventListener("blur", clear);
    return () => {
      clear();
      root.removeAttribute("data-touch");
      document.removeEventListener("pointerover", onPointer);
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("pointerup", release);
      document.removeEventListener("pointercancel", clear);
      window.removeEventListener("blur", clear);
    };
  }, []);

  useEffect(() => {
    const main = activeMain();
    if (!main) return;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const compact = window.matchMedia("(max-width: 900px), (pointer: coarse)");
    const running = new Set<Animation>();
    const seen = new WeakSet<Element>();

    function track(animation: Animation) {
      running.add(animation);
      animation.onfinish = () => running.delete(animation);
    }

    function reveal(element: Element, delay = 0) {
      const small = compact.matches;
      const animation = element.animate(
        [
          { opacity: 0, transform: "translateY(" + (small ? 12 : 22) + "px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        {
          duration: small ? 380 : 600,
          delay,
          easing: "cubic-bezier(.2,.8,.25,1)",
          fill: "backwards",
        },
      );
      track(animation);

      // Let the label lead, then uncover the heading without splitting its text.
      const heading = element.querySelector(".section-heading");
      if (heading) {
        track(
          heading.animate(
            [
              { clipPath: "inset(0 -0.1em 100% -0.1em)", translate: "0 0.35em" },
              { clipPath: "inset(-0.15em -0.1em -0.15em -0.1em)", translate: "0 0" },
            ],
            {
              duration: small ? 520 : 720,
              delay: delay + 65,
              easing: "cubic-bezier(.2,.8,.25,1)",
              fill: "backwards",
            },
          ),
        );
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        let order = 0;
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting || !motion.matches || seen.has(target)) continue;
          observer.unobserve(target);
          seen.add(target);
          // Never hide content a visitor is already reading on resize or deep link.
          if (target.getBoundingClientRect().top > innerHeight * 0.48) {
            reveal(target, Math.min(order++ * 35, 105));
          }
        }
      },
      { threshold: 0.04 },
    );
    function stop() {
      observer.disconnect();
      running.forEach((animation) => animation.cancel());
      running.clear();
    }
    const sync = () => {
      stop();
      if (!motion.matches) return;
      const selector = compact.matches ? "[data-reveal], [data-reveal-mobile]" : "[data-reveal]";
      main.querySelectorAll(selector).forEach((element) => {
        if (!seen.has(element)) observer.observe(element);
      });
    };
    sync();
    if (motion.matches)
      main.querySelectorAll("[data-page-enter]").forEach((element) => reveal(element));
    motion.addEventListener("change", sync);
    compact.addEventListener("change", sync);
    return () => {
      stop();
      motion.removeEventListener("change", sync);
      compact.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const desktop = window.matchMedia("(min-width: 901px) and (pointer: fine)");
    let disposed = false;
    let generation = 0;
    let stopScroll: (() => void) | undefined;
    let loadingScroll = false;
    const imageCleanups = new Set<() => void>();
    const visited = new Set<Element>();
    const visuals = activeMain()?.querySelectorAll<HTMLElement>(".project-visual");

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting || !(entry.target instanceof HTMLElement)) continue;
          const element = entry.target;
          visited.add(element);
          observer.unobserve(element);
          const current = generation;
          void import("@/lib/image-motion")
            .then(({ revealProductImages }) => {
              if (!disposed && current === generation && element.isConnected) {
                imageCleanups.add(revealProductImages(element));
              }
            })
            .catch(() => {
              /* Images remain visible if the optional enhancement cannot load. */
            });
        }
      },
      { threshold: 0.12 },
    );

    const startWheel = () => {
      if (!motion.matches || !desktop.matches || stopScroll || loadingScroll) return;
      loadingScroll = true;
      const current = generation;
      void import("@/lib/scroll-motion")
        .then(({ startScrollMotion }) => {
          if (!disposed && current === generation && desktop.matches) {
            stopScroll = startScrollMotion();
          }
        })
        .catch(() => {
          /* Native scrolling is the fallback. */
        })
        .finally(() => {
          loadingScroll = false;
        });
    };
    const sync = () => {
      generation += 1;
      stopScroll?.();
      stopScroll = undefined;
      observer.disconnect();
      imageCleanups.forEach((cleanup) => cleanup());
      imageCleanups.clear();
      if (!motion.matches || disposed) return;
      visuals?.forEach((element) => {
        if (!visited.has(element)) observer.observe(element);
      });
    };
    sync();
    window.addEventListener("wheel", startWheel, { passive: true });
    motion.addEventListener("change", sync);
    desktop.addEventListener("change", sync);
    return () => {
      disposed = true;
      sync();
      observer.disconnect();
      window.removeEventListener("wheel", startWheel);
      motion.removeEventListener("change", sync);
      desktop.removeEventListener("change", sync);
    };
  }, []);
  return null;
}
