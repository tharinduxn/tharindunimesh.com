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
      "(prefers-reduced-motion: no-preference)",
      () => {
        const drifts = [-2, 3, -1.5];
        const compact = window.matchMedia("(width < 768px)");
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: hero,
              start: "top top",
              end: "bottom top",
              invalidateOnRefresh: true,
              scrub: true,
            },
          })
          .to(
            ".hero-line-mask",
            {
              xPercent: (i) => drifts[i] * (compact.matches ? 0.7 : 1),
              opacity: 0.65,
              duration: () => (compact.matches ? 0.25 : 0.5),
            },
            0,
          )
          .to(".portrait-image-wrap img", { yPercent: 3, scale: 1.08 }, 0)
          .to(".portrait-cross", { rotation: 90 }, 0);
      },
      hero,
    );

    media.add("(prefers-reduced-motion: no-preference)", () => {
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
        if (!e.isPrimary) return;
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

      const onRelease = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") onPortraitLeave();
      };

      portraitWrap.addEventListener("pointerdown", onPortraitMove, { passive: true });
      portraitWrap.addEventListener("pointerup", onRelease);
      portraitWrap.addEventListener("pointercancel", onPortraitLeave);
      portraitWrap.addEventListener("pointermove", onPortraitMove, { passive: true });
      portraitWrap.addEventListener("pointerleave", onPortraitLeave, { passive: true });
      return () => {
        portraitWrap.removeEventListener("pointerdown", onPortraitMove);
        portraitWrap.removeEventListener("pointerup", onRelease);
        portraitWrap.removeEventListener("pointercancel", onPortraitLeave);
        portraitWrap.removeEventListener("pointermove", onPortraitMove);
        portraitWrap.removeEventListener("pointerleave", onPortraitLeave);
        delete portraitWrap.dataset.lit;
        portraitWrap.style.removeProperty("--spot-x");
        portraitWrap.style.removeProperty("--spot-y");
      };
    });

    return () => media.revert();
  }, []);

  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const accentColor =
        getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#9e3e28";

      const splits: SplitText[] = [];

      // Recalculate line masks after a font change or device rotation.
      const aboutHeading = document.querySelector<HTMLElement>("#about-heading");
      if (aboutHeading) {
        const split = SplitText.create(aboutHeading, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit: ({ lines }) => {
            return gsap.from(lines, {
              yPercent: 112,
              rotationX: -55,
              transformOrigin: "50% 100%",
              opacity: 0,
              color: accentColor,
              duration: 1,
              stagger: 0.09,
              ease: "expo.out",
              clearProps: "transform,transformOrigin,opacity,color",
              scrollTrigger: {
                trigger: aboutHeading,
                start: "top 86%",
                once: true,
              },
            });
          },
        });
        splits.push(split);
      }

      // Scroll-scrubbed word-by-word reading illumination on .about-lead
      const scrubLead = document.querySelector<HTMLElement>("[data-scrub-words]");
      if (scrubLead) {
        const wordSplit = SplitText.create(scrubLead, { type: "words" });
        splits.push(wordSplit);
        const words = wordSplit.words as HTMLElement[];
        if (words.length) {
          gsap.set(words, { opacity: window.matchMedia("(hover: none)").matches ? 0.58 : 0.18 });
          gsap.to(words, {
            opacity: 1,
            stagger: 0.06,
            ease: "none",
            scrollTrigger: {
              trigger: scrubLead,
              start: "top 86%",
              end: "bottom 46%",
              scrub: true,
            },
          });
        }
      }

      const panels = document.querySelectorAll(".expertise-section, .footer-wrap");
      for (const panel of panels) {
        const opening = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: panel,
            start: "top 88%",
            // Short footers need to open fully by the end of the page.
            end: "clamp(top 22%)",
            scrub: true,
          },
        });
        opening.fromTo(
          panel,
          { clipPath: "inset(0% 4.2% 0% 4.2% round 28px)" },
          { clipPath: "inset(0% 0% 0% 0% round 0px)" },
        );
        // Keep the time and back-to-top control inside the rounded edges.
        const footerContent = panel.querySelectorAll(".footer-top, .footer-signature");
        if (footerContent.length) {
          opening.from(footerContent, { scale: 0.94, transformOrigin: "center top" }, 0);
        }
      }

      // Leave the carousel free to handle its own gestures after the reveal.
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

      // Keep the opposing lines inside the narrower mobile gutters.
      const contact = document.querySelector<HTMLElement>(".contact-top");
      if (contact) {
        gsap.from(contact.querySelectorAll(".contact-line-1, .contact-line-2"), {
          xPercent: (i) => (i ? 10 : -8) * (window.innerWidth < 768 ? 0.5 : 1),
          opacity: 0.25,
          ease: "none",
          scrollTrigger: {
            trigger: contact,
            start: "top 88%",
            end: "top 42%",
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
      }
      return () => splits.forEach((s) => s.revert());
    });
    // A row or preview takes the hover state as it crosses the reading line.
    media.add("(hover: none) and (prefers-reduced-motion: no-preference)", () => {
      const previews = document.querySelectorAll(".capability, .project-preview");
      previews.forEach((preview) => {
        ScrollTrigger.create({
          trigger: preview,
          start: "top 54%",
          end: "bottom 54%",
          toggleClass: "in-focus",
        });
      });
      return () => previews.forEach((preview) => preview.classList.remove("in-focus"));
    });

    return () => media.revert();
  }, []);

  return null;
}
