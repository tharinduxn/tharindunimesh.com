"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const steps = [
  {
    name: "Discover",
    question: "Start with the right questions.",
    description:
      "Understand the people, the problem, and the context before deciding what to make.",
    output: "Context & constraints",
  },
  {
    name: "Define",
    question: "Make the problem specific.",
    description:
      "Turn a broad idea into a clear scope, a useful user journey, and a shared picture of success.",
    output: "Scope & user flows",
  },
  {
    name: "Design",
    question: "Find the simplest useful form.",
    description:
      "Shape the structure, visual language, and small interactions around what someone needs to do.",
    output: "Interface & interaction",
  },
  {
    name: "Build",
    question: "Make the details work together.",
    description:
      "Translate the design into responsive components and connect them to reliable application logic.",
    output: "A working product",
  },
  {
    name: "Refine",
    question: "Care for the last ten percent.",
    description:
      "Test across screens, review accessibility, measure performance, and improve the rough edges.",
    output: "A considered release",
  },
];

export function Process() {
  const listRef = useRef<HTMLOListElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const mm = gsap.matchMedia();
    mm.add(
      "((max-width: 900px) or (max-height: 639px)) and (prefers-reduced-motion: no-preference)",
      () => {
        const cards = Array.from(list.children);
        const observer = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.intersectionRatio >= 0.6) setActiveIndex(cards.indexOf(entry.target));
            }
          },
          { threshold: 0.6 },
        );
        cards.forEach((card) => observer.observe(card));
        return () => observer.disconnect();
      },
    );
    mm.add(
      "(min-width: 901px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)",
      () => {
        const cards = gsap.utils.toArray<HTMLLIElement>(".process-card", list);
        cards.forEach((card, index) => {
          ScrollTrigger.create({
            trigger: card,
            start: "top 58%",
            end: "bottom 36%",
            onEnter: () => setActiveIndex(index),
            onEnterBack: () => setActiveIndex(index),
          });

          const nextCard = cards[index + 1];
          if (nextCard) {
            const inner = card.querySelector<HTMLElement>(".process-card-surface");
            if (inner) {
              gsap.to(inner, {
                scale: 0.935 - (cards.length - 1 - index) * 0.006,
                y: -8,
                opacity: 0.68,
                ease: "none",
                scrollTrigger: {
                  trigger: nextCard,
                  start: "top 72%",
                  end: "top 24%",
                  scrub: true,
                },
              });
            }
          }
        });
      },
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      className="section container process-section"
      id="approach"
      aria-labelledby="process-heading"
    >
      <div className="process-intro">
        <div className="section-label eyebrow">How I work</div>
        <h2 className="section-heading" id="process-heading">
          A clear process.
          <br />
          <span className="muted">
            Room for
            <br /> discovery.
          </span>
        </h2>
        <p>
          Good work comes from asking, making, and paying attention. This is how I bring an idea
          into focus.
        </p>
        <div className="process-status">
          <span className="process-footnote eyebrow">Thought → Form → Function</span>
          <span className="process-live-step eyebrow" aria-hidden="true">
            0{activeIndex + 1} / 0{steps.length} · {steps[activeIndex].name}
          </span>
        </div>
      </div>
      <ol className="process-steps" ref={listRef}>
        {steps.map((step, index) => (
          <li
            className="process-card"
            data-reveal-mobile
            data-active={activeIndex === index ? "true" : undefined}
            style={{ "--card-index": index } as React.CSSProperties}
            key={step.name}
          >
            <div className="process-card-surface">
              <span className="process-line-accent" aria-hidden="true" />
              <div className="process-card-top">
                <span className="process-number eyebrow">Step 0{index + 1}</span>
                <span className="process-watermark" aria-hidden="true">
                  0{index + 1}
                </span>
              </div>
              <h3>
                {step.name}
                <span aria-hidden="true">↗</span>
              </h3>
              <h4>{step.question}</h4>
              <p>{step.description}</p>
              <span className="process-output eyebrow">{step.output}</span>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
