"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

export function CreativeMotion() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const isDesktop = window.matchMedia("(min-width: 769px)").matches;
    const accentColor =
      getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#9e3e28";

    const splits: SplitText[] = [];
    const cleanups: (() => void)[] = [];

    const ctx = gsap.context(() => {
      // 1. HERO: Scroll-scrubbed alternating line drift & 3D portrait spotlight tilt
      const hero = document.querySelector<HTMLElement>(".hero");
      const heroMasks = hero
        ? Array.from(hero.querySelectorAll<HTMLElement>(".hero-line-mask"))
        : [];
      const portraitWrap = hero?.querySelector<HTMLElement>(".portrait-image-wrap");
      const portraitImg = hero?.querySelector<HTMLElement>(".portrait-image-wrap img");
      const portraitCross = hero?.querySelector<HTMLElement>(".portrait-cross");

      if (hero && heroMasks.length && isDesktop) {
        const drifts = [-7, 9, -5];
        heroMasks.forEach((mask, i) => {
          gsap.to(mask, {
            xPercent: drifts[i % drifts.length],
            opacity: 0.22,
            ease: "none",
            scrollTrigger: {
              trigger: hero,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          });
        });
      }

      if (hero && portraitImg) {
        gsap.to(portraitImg, {
          yPercent: 11,
          scale: 1.09,
          ease: "none",
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      if (hero && portraitCross) {
        gsap.to(portraitCross, {
          rotation: 180,
          ease: "none",
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      // Interactive 3D perspective tilt + cursor spotlight lens on portrait
      if (finePointer && portraitWrap) {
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
          rotY((px - 0.5) * 16);
          rotX((0.5 - py) * 14);
        };

        const onPortraitLeave = () => {
          delete portraitWrap.dataset.lit;
          rotX(0);
          rotY(0);
        };

        portraitWrap.addEventListener("pointermove", onPortraitMove, { passive: true });
        portraitWrap.addEventListener("pointerleave", onPortraitLeave, { passive: true });
        cleanups.push(() => {
          portraitWrap.removeEventListener("pointermove", onPortraitMove);
          portraitWrap.removeEventListener("pointerleave", onPortraitLeave);
        });
      }

      // 2. ABOUT: 3D masked SplitText heading + Scroll-Scrubbed Word Illumination + Orbit Stamp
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

      // Continuous + scroll-accelerated spinning orbit stamp
      const orbitSvg = document.querySelector<HTMLElement>(".signature-orbit-svg");
      if (orbitSvg) {
        let angle = 0;
        let scrollSpin = 0;
        const st = ScrollTrigger.create({
          onUpdate: (self) => {
            scrollSpin = gsap.utils.clamp(-3.5, 3.5, self.getVelocity() / 650);
          },
        });
        const spinTick = (_time: number, dt: number) => {
          const factor = Math.min(dt, 48) / 16.667;
          scrollSpin *= 0.92;
          angle = (angle + (0.28 + scrollSpin) * factor) % 360;
          gsap.set(orbitSvg, { rotation: angle });
        };
        gsap.ticker.add(spinTick);
        cleanups.push(() => {
          st.kill();
          gsap.ticker.remove(spinTick);
        });
      }

      const principles = document.querySelector<HTMLElement>(".about-principles");
      if (principles) {
        const principleItems = principles.querySelectorAll<HTMLElement>(":scope > *");
        gsap.from(principleItems, {
          y: 22,
          opacity: 0,
          duration: 0.78,
          stagger: 0.09,
          ease: "expo.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: principles,
            start: "top 86%",
            once: true,
          },
        });
      }

      // 3. EXPERTISE: Scroll-scrubbed expanding dark portal entry
      const expertise = document.querySelector<HTMLElement>(".expertise-section");
      if (expertise && isDesktop) {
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
      if (showcase && isDesktop) {
        gsap.from(showcase, {
          y: 36,
          opacity: 0,
          duration: 0.95,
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
      if (contactTop && contactLine1 && contactLine2 && isDesktop) {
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
    });

    return () => {
      cleanups.forEach((fn) => fn());
      ctx.revert();
      splits.forEach((s) => s.revert());
    };
  }, []);

  return null;
}
