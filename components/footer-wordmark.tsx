"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const WORDMARK_CHARS = ["t", "h", "a", "r", "i", "n", "d", "u", "."];
const BASE_WEIGHT = 400;
const MAX_WEIGHT = 880;
const MAX_LIFT = -20;
const INFLUENCE_RADIUS = 260;

export function FooterLiveTime() {
  const [timeStr, setTimeStr] = useState<string>("UTC+5:30");

  useEffect(() => {
    const formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Colombo",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });

    const update = () => {
      setTimeStr(`${formatter.format(new Date())} IST`);
    };

    update();
    const id = window.setInterval(update, 15000);
    return () => window.clearInterval(id);
  }, []);

  return <span suppressHydrationWarning>{timeStr}</span>;
}

export function FooterEclipseStage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const eclipseRef = useRef<HTMLDivElement>(null);
  const orbitsRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const progressRef = useRef<SVGCircleElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const footerEl = root?.closest<HTMLElement>(".footer-wrap");
    const circle = progressRef.current;
    if (!root || !footerEl) return;

    // Live circular scroll progress around the magnetic Eclipse Portal button
    let scrollRaf = 0;
    const circumference = 2 * Math.PI * 32;
    if (circle) {
      circle.style.strokeDasharray = `${circumference}`;
      circle.style.strokeDashoffset = `${circumference}`;
    }

    const syncScrollRing = () => {
      scrollRaf = 0;
      if (!circle) return;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      circle.style.strokeDashoffset = `${circumference * (1 - p)}`;
    };

    const onScroll = () => {
      if (!scrollRaf) scrollRaf = window.requestAnimationFrame(syncScrollRing);
    };

    syncScrollRing();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) {
      return () => {
        if (scrollRaf) window.cancelAnimationFrame(scrollRaf);
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
      };
    }

    const isDesktop = window.matchMedia("(min-width: 769px)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const chars = charRefs.current.filter((el): el is HTMLSpanElement => Boolean(el));
    const trails = footerEl.querySelectorAll<SVGElement>(".finale-orbit-trail");
    const inner = footerEl.querySelector<HTMLElement>(".footer-curtain-inner");

    const ctx = gsap.context(() => {
      // 1. Continuous celestial comet trails gliding along the 3 tilted ellipses
      trails.forEach((trail, idx) => {
        gsap.fromTo(
          trail,
          { strokeDashoffset: 1 },
          {
            strokeDashoffset: -1,
            duration: 9 + idx * 2.6,
            ease: "none",
            repeat: -1,
          },
        );
      });

      // 2. Scroll-scrubbed Eclipse bloom & curtain rise
      if (inner && isDesktop) {
        gsap.fromTo(
          inner,
          { yPercent: -11 },
          {
            yPercent: 0,
            ease: "none",
            scrollTrigger: {
              trigger: footerEl,
              start: "top bottom",
              end: "bottom bottom",
              scrub: true,
            },
          },
        );
      }

      if (eclipseRef.current) {
        gsap.fromTo(
          eclipseRef.current,
          { scale: 0.72, opacity: 0.3, rotation: -24 },
          {
            scale: 1,
            opacity: 1,
            rotation: 18,
            ease: "none",
            scrollTrigger: {
              trigger: footerEl,
              start: "top bottom",
              end: "bottom bottom",
              scrub: true,
            },
          },
        );
      }

      if (orbitsRef.current) {
        gsap.fromTo(
          orbitsRef.current,
          { scale: 0.88, rotation: -7, opacity: 0.25 },
          {
            scale: 1,
            rotation: 4,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: footerEl,
              start: "top 95%",
              end: "bottom bottom",
              scrub: true,
            },
          },
        );
      }

      // 3. Entrance rise on the monumental wordmark
      if (chars.length && wordmarkRef.current) {
        gsap.from(chars, {
          yPercent: 95,
          opacity: 0,
          duration: 1.05,
          stagger: 0.042,
          ease: "expo.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: wordmarkRef.current,
            start: "top 96%",
            once: true,
          },
        });
      }
    }, footerEl);

    // 4. Interactive 3D orbital parallax + liquid variable-weight wordmark on fine pointer
    let cleanPointer: (() => void) | undefined;
    if (finePointer) {
      const orbitX = orbitsRef.current
        ? gsap.quickTo(orbitsRef.current, "x", { duration: 0.9, ease: "power3.out" })
        : null;
      const orbitY = orbitsRef.current
        ? gsap.quickTo(orbitsRef.current, "y", { duration: 0.9, ease: "power3.out" })
        : null;
      const eclipseX = eclipseRef.current
        ? gsap.quickTo(eclipseRef.current, "x", { duration: 1.1, ease: "power3.out" })
        : null;
      const eclipseY = eclipseRef.current
        ? gsap.quickTo(eclipseRef.current, "y", { duration: 1.1, ease: "power3.out" })
        : null;

      const curW = WORDMARK_CHARS.map(() => BASE_WEIGHT);
      const tgtW = WORDMARK_CHARS.map(() => BASE_WEIGHT);
      const curY = WORDMARK_CHARS.map(() => 0);
      const tgtY = WORDMARK_CHARS.map(() => 0);
      let wordRaf = 0;

      const tickWord = () => {
        let moving = false;
        for (let i = 0; i < WORDMARK_CHARS.length; i++) {
          const dw = tgtW[i] - curW[i];
          const dy = tgtY[i] - curY[i];
          if (Math.abs(dw) > 0.5 || Math.abs(dy) > 0.15) {
            curW[i] += dw * 0.15;
            curY[i] += dy * 0.16;
            moving = true;
          } else {
            curW[i] = tgtW[i];
            curY[i] = tgtY[i];
          }
          const el = charRefs.current[i];
          if (el) {
            const w = Math.round(curW[i]);
            el.style.fontVariationSettings = `"wght" ${w}`;
            el.style.fontWeight = String(w);
            el.style.transform =
              Math.abs(curY[i]) < 0.1 ? "" : `translate3d(0, ${curY[i].toFixed(2)}px, 0)`;
            if (WORDMARK_CHARS[i] !== ".") {
              const glow = Math.abs(curY[i]) / Math.abs(MAX_LIFT);
              el.dataset.lit = glow > 0.28 ? "true" : "false";
            }
          }
        }
        wordRaf = moving ? window.requestAnimationFrame(tickWord) : 0;
      };

      const wakeWord = () => {
        if (!wordRaf) wordRaf = window.requestAnimationFrame(tickWord);
      };

      const onFooterMove = (e: PointerEvent) => {
        const fRect = footerEl.getBoundingClientRect();
        const nx = ((e.clientX - fRect.left) / Math.max(1, fRect.width) - 0.5) * 2;
        const ny = ((e.clientY - fRect.top) / Math.max(1, fRect.height) - 0.5) * 2;
        orbitX?.(nx * -22);
        orbitY?.(ny * -14);
        eclipseX?.(nx * 16);
        eclipseY?.(ny * 10);
      };

      const onFooterLeave = () => {
        orbitX?.(0);
        orbitY?.(0);
        eclipseX?.(0);
        eclipseY?.(0);
      };

      const wmStage = wordmarkRef.current;
      const onWordMove = (e: PointerEvent) => {
        for (let i = 0; i < WORDMARK_CHARS.length; i++) {
          const el = charRefs.current[i];
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          const centerX = rect.left + rect.width / 2;
          const dist = Math.abs(e.clientX - centerX);
          const factor = Math.max(0, 1 - dist / INFLUENCE_RADIUS);
          const eased = factor * factor * (3 - 2 * factor);
          tgtW[i] = BASE_WEIGHT + (MAX_WEIGHT - BASE_WEIGHT) * eased;
          tgtY[i] = MAX_LIFT * eased;
        }
        wakeWord();
      };

      const onWordLeave = () => {
        for (let i = 0; i < WORDMARK_CHARS.length; i++) {
          tgtW[i] = BASE_WEIGHT;
          tgtY[i] = 0;
        }
        wakeWord();
      };

      footerEl.addEventListener("pointermove", onFooterMove, { passive: true });
      footerEl.addEventListener("pointerleave", onFooterLeave, { passive: true });
      wmStage?.addEventListener("pointermove", onWordMove, { passive: true });
      wmStage?.addEventListener("pointerleave", onWordLeave, { passive: true });

      cleanPointer = () => {
        if (wordRaf) window.cancelAnimationFrame(wordRaf);
        footerEl.removeEventListener("pointermove", onFooterMove);
        footerEl.removeEventListener("pointerleave", onFooterLeave);
        wmStage?.removeEventListener("pointermove", onWordMove);
        wmStage?.removeEventListener("pointerleave", onWordLeave);
      };
    }

    return () => {
      ctx.revert();
      cleanPointer?.();
      if (scrollRaf) window.cancelAnimationFrame(scrollRaf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const scrollToTop = (e: React.MouseEvent) => {
    e.preventDefault();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <div ref={rootRef} className="finale-atmosphere-wrap">
      {/* Celestial Eclipse Corona & Luminous Orbital Comet Trails */}
      <div className="finale-celestial" aria-hidden="true">
        <div className="finale-eclipse" ref={eclipseRef} />
        <div className="finale-orbits" ref={orbitsRef}>
          <svg viewBox="0 0 1100 560" fill="none" focusable="false">
            {[-19, 19, -46].map((angle, index) => (
              <g key={angle} transform={`rotate(${angle} 550 280)`}>
                <ellipse className="finale-orbit-track" cx="550" cy="280" rx="480" ry="168" />
                <ellipse
                  className={`finale-orbit-trail finale-orbit-trail-${index}`}
                  cx="550"
                  cy="280"
                  rx="480"
                  ry="168"
                  pathLength="1"
                />
              </g>
            ))}
          </svg>
        </div>
      </div>

      {/* Poetic Centerpiece & Magnetic Eclipse Return-to-Top Portal */}
      <div className="finale-centerpiece container">
        <span className="finale-overture-note">Until our paths cross</span>
        <p className="finale-poem">
          Built for people. <span>Shaped to last.</span>
        </p>

        <a
          href="#top"
          onClick={scrollToTop}
          className="finale-eclipse-orb"
          data-magnetic="strong"
          data-cursor="Top ↑"
          aria-label="Return to top of page"
        >
          <span className="finale-orb-corona" aria-hidden="true" />
          <svg className="finale-orb-ring" viewBox="0 0 72 72" aria-hidden="true">
            <circle className="finale-orb-track" cx="36" cy="36" r="32" />
            <circle ref={progressRef} className="finale-orb-progress" cx="36" cy="36" r="32" />
          </svg>
          <span className="finale-orb-core" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 19V5M6 11L12 5L18 11"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </a>
      </div>

      {/* Monumental Horizon Wordmark */}
      <div
        ref={wordmarkRef}
        className="footer-wordmark-stage container"
        data-cursor="Top ↑"
        onClick={scrollToTop}
        aria-hidden="true"
      >
        <div className="footer-wordmark-display">
          {WORDMARK_CHARS.map((char, i) => (
            <span
              key={`${char}-${i}`}
              ref={(el) => {
                charRefs.current[i] = el;
              }}
              className={`footer-wordmark-char${char === "." ? " footer-wordmark-char--accent" : ""}`}
            >
              {char}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
