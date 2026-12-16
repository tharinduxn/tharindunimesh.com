"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(SplitText);

export function CaseStudyMotion() {
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add(
      "(min-width: 901px) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      () => {
        const splits: SplitText[] = [];

        const study = Array.from(document.querySelectorAll(".case-study")).find(
          (element) => element.getClientRects().length,
        );
        if (!study) return;
        const heading = study.querySelector<HTMLElement>(".case-intro h1");
        const topBar = study.querySelector<HTMLElement>(".case-top-bar");
        const tagline = study.querySelector<HTMLElement>(".case-tagline");
        const facts = study.querySelectorAll<HTMLElement>(".case-facts > *");
        const visual = study.querySelector<HTMLElement>(".case-main-visual .project-visual");

        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

        if (topBar) {
          tl.from(
            topBar,
            { y: 14, opacity: 0, duration: 0.65, clearProps: "transform,opacity" },
            0,
          );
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
        return () => splits.forEach((s) => s.revert());
      },
    );
    return () => media.revert();
  }, []);

  return null;
}
