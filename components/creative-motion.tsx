"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

export function CreativeMotion() {
  useEffect(() => {
    const hero = document.querySelector<HTMLElement>(".hero");
    const portraitWrap = hero?.querySelector<HTMLElement>(".portrait-image-wrap");
    if (!hero || !portraitWrap) return;

    const media = gsap.matchMedia();
    media.add(
      "(min-width: 768px) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      () => {
        const drifts = [-2, 3, -1.5];
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: hero,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          })
          .to(".hero-line-mask", { xPercent: (i) => drifts[i], opacity: 0.65 }, 0)
          .to(".portrait-image-wrap img", { yPercent: 3, scale: 1.08 }, 0)
          .to(".portrait-cross", { rotation: 90 }, 0);
      },
      hero,
    );

    media.add(
      "(min-width: 768px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      () => {
        gsap.set(portraitWrap, { transformPerspective: 900, transformStyle: "preserve-3d" });
        const rotX = gsap.quickTo(portraitWrap, "rotationX", {
          duration: 0.45,
          ease: "power3.out",
        });
        const rotY = gsap.quickTo(portraitWrap, "rotationY", {
          duration: 0.45,
          ease: "power3.out",
        });

        const onPortraitMove = (e: PointerEvent) => {
          const rect = portraitWrap.getBoundingClientRect();
          const px = (e.clientX - rect.left) / Math.max(1, rect.width);
          const py = (e.clientY - rect.top) / Math.max(1, rect.height);
          portraitWrap.style.setProperty("--spot-x", `${(px * 100).toFixed(1)}%`);
          portraitWrap.style.setProperty("--spot-y", `${(py * 100).toFixed(1)}%`);
          portraitWrap.dataset.lit = "true";
          rotY((px - 0.5) * 8);
          rotX((0.5 - py) * 7);
        };

        const onPortraitLeave = () => {
          delete portraitWrap.dataset.lit;
          rotX(0);
          rotY(0);
        };

        portraitWrap.addEventListener("pointermove", onPortraitMove, { passive: true });
        portraitWrap.addEventListener("pointerleave", onPortraitLeave, { passive: true });
        return () => {
          portraitWrap.removeEventListener("pointermove", onPortraitMove);
          portraitWrap.removeEventListener("pointerleave", onPortraitLeave);
          delete portraitWrap.dataset.lit;
          portraitWrap.style.removeProperty("--spot-x");
          portraitWrap.style.removeProperty("--spot-y");
        };
      },
    );

    return () => media.revert();
  }, []);

  useEffect(() => {
    const media = gsap.matchMedia();
    media.add(
      "(min-width: 901px) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      () => {
        const accentColor =
          getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() ||
          "#9e3e28";

        const splits: SplitText[] = [];

        // 2. ABOUT: 3D masked SplitText heading + Scroll-Scrubbed Word Illumination
        const aboutHeading = document.querySelector<HTMLElement>("#about-heading");
        if (aboutHeading) {
          const split = SplitText.create(aboutHeading, { type: "lines", mask: "lines" });
          splits.push(split);
          const lines = split.lines as HTMLElement[];

          if (lines.length) {
            const targetColors = lines.map((line) => {
              const nested = line.querySelector<HTMLElement>("span");
              return getComputedStyle(nested || line).color;
            });

            gsap.set(lines, {
              yPercent: 112,
              rotationX: -55,
              transformOrigin: "50% 100%",
              opacity: 0,
              color: accentColor,
            });

            ScrollTrigger.create({
              trigger: aboutHeading,
              start: "top 82%",
              once: true,
              onEnter: () => {
                const tl = gsap.timeline();
                tl.to(lines, {
                  yPercent: 0,
                  rotationX: 0,
                  opacity: 1,
                  duration: 1,
                  stagger: 0.09,
                  ease: "expo.out",
                  clearProps: "transform,opacity",
                });
                lines.forEach((line, i) => {
                  tl.to(
                    line,
                    {
                      color: targetColors[i],
                      duration: 0.6,
                      ease: "power2.out",
                      clearProps: "color",
                    },
                    0.24 + i * 0.09,
                  );
                });
              },
            });
          }
        }

        // Scroll-scrubbed word-by-word reading illumination on .about-lead
        const scrubLead = document.querySelector<HTMLElement>("[data-scrub-words]");
        if (scrubLead) {
          const wordSplit = SplitText.create(scrubLead, { type: "words" });
          splits.push(wordSplit);
          const words = wordSplit.words as HTMLElement[];
          if (words.length) {
            gsap.fromTo(
              words,
              { opacity: 0.18 },
              {
                opacity: 1,
                stagger: 0.06,
                ease: "none",
                scrollTrigger: {
                  trigger: scrubLead,
                  start: "top 82%",
                  end: "bottom 46%",
                  scrub: true,
                },
              },
            );
          }
        }

        // 3. EXPERTISE: Scroll-scrubbed expanding dark portal entry
        const expertise = document.querySelector<HTMLElement>(".expertise-section");
        if (expertise) {
          gsap.fromTo(
            expertise,
            { clipPath: "inset(0% 4.2% 0% 4.2% round 28px)" },
            {
              clipPath: "inset(0% 0% 0% 0% round 0px)",
              ease: "none",
              scrollTrigger: {
                trigger: expertise,
                start: "top 88%",
                end: "top 22%",
                scrub: true,
              },
            },
          );
        }

        // 4. SELECTED WORK: Clean one-time architectural curtain reveal (unclipped afterwards)
        const showcase = document.querySelector<HTMLElement>(".project-showcase");
        if (showcase) {
          gsap.from(showcase, {
            y: 16,
            opacity: 0,
            duration: 0.52,
            ease: "expo.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: showcase,
              start: "top 84%",
              once: true,
            },
          });
        }

        // 5. CONTACT: Scroll-scrubbed opposing headline convergence
        const contactLine1 = document.querySelector<HTMLElement>(".contact-line-1");
        const contactLine2 = document.querySelector<HTMLElement>(".contact-line-2");
        const contactTop = document.querySelector<HTMLElement>(".contact-top");
        if (contactTop && contactLine1 && contactLine2) {
          gsap.fromTo(
            contactLine1,
            { xPercent: -8, opacity: 0.25 },
            {
              xPercent: 0,
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: contactTop,
                start: "top 88%",
                end: "top 42%",
                scrub: true,
              },
            },
          );
          gsap.fromTo(
            contactLine2,
            { xPercent: 10, opacity: 0.25 },
            {
              xPercent: 0,
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: contactTop,
                start: "top 88%",
                end: "top 42%",
                scrub: true,
              },
            },
          );
        }
        return () => splits.forEach((s) => s.revert());
      },
    );
    return () => media.revert();
  }, []);

  return null;
}
