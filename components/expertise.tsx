"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";

const capabilities = [
  {
    index: "01",
    title: "Frontend engineering",
    detail:
      "Responsive interfaces with clear structure, considered interactions, and maintainable components.",
    tools: "React / Next.js / TypeScript",
    tag: "UI Architecture",
  },
  {
    index: "02",
    title: "Mobile development",
    detail: "Connected experiences that feel at home on a small screen, across Android and iOS.",
    tools: "Flutter / Dart / Riverpod",
    tag: "iOS & Android",
  },
  {
    index: "03",
    title: "UI systems",
    detail:
      "A consistent visual language that carries the same care from the first screen to the last.",
    tools: "Figma / Tailwind CSS / Framer Motion",
    tag: "Tokens & Motion",
  },
  {
    index: "04",
    title: "Performance",
    detail:
      "Fast loading, efficient assets, and responsive interactions built into the experience.",
    tools: "Image optimisation / SEO / Vercel",
    tag: "Core Web Vitals",
  },
  {
    index: "05",
    title: "Product thinking",
    detail: "Connecting what people need with what the interface and the underlying system can do.",
    tools: "User flows / API integration / Data modelling",
    tag: "End-to-End Flow",
  },
];

function CapabilityBlueprint({ activeIdx }: { activeIdx: number }) {
  switch (activeIdx) {
    case 0:
      return (
        <svg viewBox="0 0 220 100" className="cap-blueprint-svg">
          <rect x="12" y="12" width="196" height="76" rx="4" className="bp-stroke" />
          <line x1="12" y1="30" x2="208" y2="30" className="bp-stroke" />
          <circle cx="24" cy="21" r="2.5" className="bp-accent-fill" />
          <circle cx="34" cy="21" r="2.5" className="bp-muted-fill" />
          <rect x="24" y="42" width="76" height="34" rx="3" className="bp-accent-box" />
          <rect x="110" y="42" width="86" height="14" rx="2" className="bp-stroke" />
          <rect x="110" y="62" width="58" height="14" rx="2" className="bp-stroke" />
        </svg>
      );
    case 1:
      return (
        <svg viewBox="0 0 220 100" className="cap-blueprint-svg">
          <rect x="56" y="10" width="48" height="80" rx="9" className="bp-stroke" />
          <line x1="73" y1="18" x2="87" y2="18" className="bp-stroke" />
          <rect x="64" y="28" width="32" height="22" rx="3" className="bp-accent-box" />
          <rect x="116" y="14" width="48" height="76" rx="9" className="bp-accent-box" />
          <circle cx="140" cy="46" r="11" className="bp-accent-stroke" />
          <line x1="128" y1="68" x2="152" y2="68" className="bp-stroke" />
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 220 100" className="cap-blueprint-svg">
          <path d="M 24 78 C 62 78, 74 22, 196 22" className="bp-accent-curve" />
          <line x1="24" y1="78" x2="62" y2="78" className="bp-dashed" />
          <line x1="74" y1="22" x2="196" y2="22" className="bp-dashed" />
          <circle cx="62" cy="78" r="4" className="bp-accent-fill" />
          <circle cx="74" cy="22" r="4" className="bp-accent-fill" />
          <rect x="142" y="54" width="16" height="16" rx="3" className="bp-accent-fill" />
          <rect x="164" y="54" width="16" height="16" rx="3" className="bp-accent-box" />
          <rect x="186" y="54" width="16" height="16" rx="3" className="bp-stroke" />
        </svg>
      );
    case 3:
      return (
        <svg viewBox="0 0 220 100" className="cap-blueprint-svg">
          <circle cx="62" cy="50" r="30" className="bp-stroke" />
          <circle cx="62" cy="50" r="30" strokeDasharray="175 190" className="bp-accent-ring" />
          <text x="62" y="55" textAnchor="middle" className="bp-score-text">
            100
          </text>
          <rect x="114" y="28" width="84" height="6" rx="3" className="bp-accent-fill" />
          <rect x="114" y="47" width="72" height="6" rx="3" className="bp-accent-box" />
          <rect x="114" y="66" width="90" height="6" rx="3" className="bp-accent-fill" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 220 100" className="cap-blueprint-svg">
          <line x1="54" y1="50" x2="102" y2="30" className="bp-stroke" />
          <line x1="54" y1="50" x2="102" y2="70" className="bp-stroke" />
          <line x1="118" y1="30" x2="168" y2="50" className="bp-accent-stroke" />
          <line x1="118" y1="70" x2="168" y2="50" className="bp-accent-stroke" />
          <circle cx="44" cy="50" r="12" className="bp-stroke" />
          <circle cx="110" cy="30" r="10" className="bp-accent-box" />
          <circle cx="110" cy="70" r="10" className="bp-accent-box" />
          <circle cx="176" cy="50" r="12" className="bp-accent-fill" />
        </svg>
      );
  }
}

export function Expertise() {
  const listRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const sweepRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [previewIdx, setPreviewIdx] = useState(0);

  useEffect(() => {
    const list = listRef.current;
    const preview = previewRef.current;
    if (!list || !preview) return;

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!finePointer.matches || reducedMotion.matches) return;

    const xTo = gsap.quickTo(preview, "x", { duration: 0.38, ease: "power3.out" });
    const yTo = gsap.quickTo(preview, "y", { duration: 0.38, ease: "power3.out" });
    const rotTo = gsap.quickTo(preview, "rotation", { duration: 0.45, ease: "power3.out" });

    let lastX = 0;
    let primed = false;

    const onMove = (e: PointerEvent) => {
      const rect = list.getBoundingClientRect();
      const localX = e.clientX - rect.left + 26;
      const localY = e.clientY - rect.top - 82;

      if (!primed) {
        primed = true;
        lastX = e.clientX;
        gsap.set(preview, { x: localX, y: localY });
      } else {
        const vx = gsap.utils.clamp(-28, 28, e.clientX - lastX);
        lastX = e.clientX;
        xTo(localX);
        yTo(localY);
        rotTo(vx * 0.22);
      }
    };

    const onLeave = () => {
      primed = false;
      rotTo(0);
    };

    list.addEventListener("pointermove", onMove, { passive: true });
    list.addEventListener("pointerleave", onLeave, { passive: true });
    return () => {
      list.removeEventListener("pointermove", onMove);
      list.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const handleEnter = useCallback((index: number, e: React.MouseEvent<HTMLDivElement>) => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    setHoveredIdx(index);
    setPreviewIdx(index);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const sweep = sweepRefs.current[index];
    if (!sweep) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const fromTop = e.clientY - rect.top < rect.height / 2;

    gsap.fromTo(
      sweep,
      { yPercent: fromTop ? -100 : 100 },
      { yPercent: 0, duration: 0.44, ease: "expo.out", overwrite: "auto" },
    );
  }, []);

  const handleLeave = useCallback((index: number, e: React.MouseEvent<HTMLDivElement>) => {
    if (
      !window.matchMedia(
        "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      ).matches
    )
      return;
    const sweep = sweepRefs.current[index];
    if (!sweep) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const toTop = e.clientY - rect.top < rect.height / 2;

    gsap.to(sweep, {
      yPercent: toTop ? -100 : 100,
      duration: 0.38,
      ease: "expo.out",
      overwrite: "auto",
    });
  }, []);

  const activeCap = capabilities[previewIdx];

  return (
    <section id="expertise" className="expertise-section" aria-labelledby="expertise-heading">
      <div className="container section">
        <div className="section-top" data-reveal>
          <div>
            <div className="section-label eyebrow">What I bring</div>
            <h2 className="section-heading" id="expertise-heading">
              From interface
              <br />
              <span className="muted">to implementation.</span>
            </h2>
          </div>
          <p>
            The right tools matter.
            <br />
            Knowing what to do with them matters more.
          </p>
        </div>
        <div className="capabilities" ref={listRef} onMouseLeave={() => setHoveredIdx(null)}>
          {capabilities.map((capability, index) => (
            <div
              className="capability"
              data-reveal
              key={capability.title}
              onMouseEnter={(e) => handleEnter(index, e)}
              onMouseLeave={(e) => handleLeave(index, e)}
            >
              <span
                className="capability-sweep"
                aria-hidden="true"
                ref={(el) => {
                  sweepRefs.current[index] = el;
                }}
              />
              <h3>
                <span className="capability-num eyebrow" aria-hidden="true">
                  {capability.index}
                </span>
                {capability.title}
              </h3>
              <div>
                <p>{capability.detail}</p>
                <span className="eyebrow">{capability.tools}</span>
              </div>
              <span className="capability-diagram" aria-hidden="true">
                <CapabilityBlueprint activeIdx={index} />
              </span>
              <span className="capability-symbol" aria-hidden="true">
                ↗
              </span>
            </div>
          ))}

          <div
            ref={previewRef}
            className="capability-floating-preview"
            data-visible={hoveredIdx !== null ? "true" : undefined}
            aria-hidden="true"
          >
            <div className="cap-preview-head eyebrow">
              <span>{activeCap.index}</span>
              <span>{activeCap.tag}</span>
            </div>
            <CapabilityBlueprint activeIdx={previewIdx} />
          </div>
        </div>
      </div>
    </section>
  );
}
