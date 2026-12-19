"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";

const milestones = [
  {
    number: "01",
    period: "Mar — Sep 2023",
    year: "2023",
    theme: "A real-world starting point.",
    role: "Banking Trainee",
    organisation: "People’s Bank · Morawaka",
    description:
      "An early chapter outside software, in a setting where clear communication, trust, and everyday processes matter.",
    current: false,
  },
  {
    number: "02",
    period: "Nov 2023 — Present",
    year: "2023",
    theme: "Connecting business and technology.",
    role: "BSc in Management Information Systems",
    organisation: "NSBM Green University · Special degree",
    description:
      "Building a foundation in information systems, with a focus on Information and Communication Technologies.",
    current: false,
  },
  {
    number: "03",
    period: "Nov 2026 — Present",
    year: "2026",
    theme: "Building across web and mobile.",
    role: "Web & Mobile Developer Intern",
    organisation: "Sri Lanka Telecom",
    description:
      "Developing mobile and web applications in an enterprise environment, turning product requirements into reliable, user-focused experiences.",
    current: true,
  },
];

const uniqueYears = Array.from(new Set(milestones.map((m) => m.year)));

export function Experience() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const railFillRef = useRef<HTMLSpanElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const displayIndex = hoveredIndex ?? activeIndex;
  const activeMilestone = milestones[displayIndex];
  const activeYearIdx = Math.max(0, uniqueYears.indexOf(activeMilestone.year));

  useEffect(() => {
    const timeline = timelineRef.current;
    const fill = railFillRef.current;
    if (!timeline || !fill) return;

    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const setScaleY = gsap.quickTo(fill, "scaleY", {
        duration: 0.35,
        ease: "power3.out",
      });

      let rafId = 0;

      const updateOnScroll = () => {
        rafId = 0;
        const rect = timeline.getBoundingClientRect();
        const vh = window.innerHeight;
        const anchor = vh * 0.52;

        const total = Math.max(1, rect.height);
        const rawProgress = (anchor - rect.top) / total;
        const clamped = Math.min(1, Math.max(0, rawProgress));
        setScaleY(clamped);

        let closest = 0;
        let minDist = Infinity;
        itemRefs.current.forEach((el, index) => {
          if (!el) return;
          const itemRect = el.getBoundingClientRect();
          const itemCenter = itemRect.top + Math.min(itemRect.height * 0.35, 90);
          const dist = Math.abs(itemCenter - anchor);
          if (dist < minDist) {
            minDist = dist;
            closest = index;
          }
        });

        setActiveIndex((prev) => (prev === closest ? prev : closest));
      };

      const requestUpdate = () => {
        if (!rafId) {
          rafId = window.requestAnimationFrame(updateOnScroll);
        }
      };

      // Only measure milestone positions while the timeline is near the viewport.
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            requestUpdate();
            window.addEventListener("scroll", requestUpdate, { passive: true });
            window.addEventListener("resize", requestUpdate, { passive: true });
          } else {
            window.removeEventListener("scroll", requestUpdate);
            window.removeEventListener("resize", requestUpdate);
          }
        },
        { rootMargin: "120px 0px" },
      );
      observer.observe(timeline);

      return () => {
        observer.disconnect();
        if (rafId) window.cancelAnimationFrame(rafId);
        window.removeEventListener("scroll", requestUpdate);
        window.removeEventListener("resize", requestUpdate);
        gsap.killTweensOf(fill);
      };
    });
    return () => media.revert();
  }, []);

  return (
    <section
      className="section container experience-section"
      id="journey"
      aria-labelledby="journey-heading"
    >
      <header className="section-intro" data-reveal>
        <div className="section-label eyebrow">The journey</div>
        <h2 className="section-heading" id="journey-heading">
          Different chapters. <span className="muted">A growing perspective.</span>
        </h2>
      </header>

      <div className="journey-layout">
        <aside className="journey-aside" aria-hidden="true">
          <div className="journey-year-window">
            <div
              className="journey-year-track"
              style={{ transform: `translateY(-${activeYearIdx * 100}%)` }}
            >
              {uniqueYears.map((year) => (
                <span className="journey-year-folio" key={year}>
                  {year}
                  <span className="accent">.</span>
                </span>
              ))}
            </div>
          </div>

          <div className="journey-aside-meta">
            <span className="eyebrow journey-chapter-count">
              Chapter {activeMilestone.number} / 0{milestones.length}
            </span>
          </div>

          <div className="journey-aside-steps">
            {milestones.map((m, i) => (
              <span
                key={m.role}
                className="journey-step-bar"
                data-active={displayIndex === i ? "true" : undefined}
              />
            ))}
          </div>
        </aside>

        <div
          className="journey-timeline"
          ref={timelineRef}
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <div className="journey-rail" aria-hidden="true">
            <span className="journey-rail-fill" ref={railFillRef} />
          </div>

          <ol className="milestones">
            {milestones.map((milestone, index) => {
              const isActive = displayIndex === index;
              const isPassed = index <= activeIndex;

              return (
                <li
                  key={milestone.role}
                  ref={(el) => {
                    itemRefs.current[index] = el;
                  }}
                  className="milestone-item"
                  data-active={isActive ? "true" : undefined}
                  data-passed={isPassed ? "true" : undefined}
                  data-current={milestone.current ? "true" : undefined}
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse") setHoveredIndex(index);
                  }}
                  onFocus={() => setHoveredIndex(index)}
                  onBlur={() => setHoveredIndex(null)}
                >
                  <span className="milestone-dot" aria-hidden="true" />

                  <div className="milestone-header">
                    <span className="milestone-num eyebrow">{milestone.number}</span>
                    <span className="milestone-date eyebrow">{milestone.period}</span>
                    {milestone.current && <span className="milestone-now eyebrow">Current</span>}
                  </div>

                  <h3>{milestone.theme}</h3>

                  <div className="milestone-role">
                    {milestone.role}
                    <span>{milestone.organisation}</span>
                  </div>

                  <p>{milestone.description}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
