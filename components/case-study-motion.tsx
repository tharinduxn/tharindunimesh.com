"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(SplitText);

export function CaseStudyMotion() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const splits: SplitText[] = [];
    const ctx = gsap.context(() => {
      const heading = document.querySelector<HTMLElement>(".case-intro h1");
      const topBar = document.querySelector<HTMLElement>(".case-top-bar");
      const tagline = document.querySelector<HTMLElement>(".case-tagline");
      const facts = document.querySelectorAll<HTMLElement>(".case-facts > *");
      const visual = document.querySelector<HTMLElement>(".case-main-visual .project-visual");

      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

      if (topBar) {
        tl.from(topBar, { y: 14, opacity: 0, duration: 0.65, clearProps: "transform,opacity" }, 0);
      }

      if (heading) {
        const split = SplitText.create(heading, { type: "lines", mask: "lines" });
        splits.push(split);
        tl.from(
          split.lines,
          {
            yPercent: 108,
            opacity: 0,
            duration: 0.9,
            stagger: 0.08,
            clearProps: "transform,opacity",
          },
          0.06,
        );
      }

      if (tagline) {
        tl.from(
          tagline,
          { y: 18, opacity: 0, duration: 0.72, clearProps: "transform,opacity" },
          0.18,
        );
      }

      if (facts.length) {
        tl.from(
          facts,
          {
            y: 16,
            opacity: 0,
            duration: 0.68,
            stagger: 0.06,
            clearProps: "transform,opacity",
          },
          0.26,
        );
      }

      if (visual) {
        tl.from(
          visual,
          {
            scale: 0.965,
            y: 24,
            opacity: 0,
            duration: 0.95,
            clearProps: "transform,opacity",
          },
          0.32,
        );
      }
    });

    return () => {
      ctx.revert();
      splits.forEach((s) => s.revert());
    };
  }, []);

  return null;
}
