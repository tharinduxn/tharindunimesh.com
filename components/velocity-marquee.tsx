"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const MARQUEE_ITEMS = [
  "Product Engineering",
  "Next.js & React",
  "Cross-Platform Flutter",
  "Design Systems",
  "Interactive Motion",
  "Full-Stack Architecture",
];

export function VelocityMarquee() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const track = trackRef.current;
    if (!wrap || !track) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let xPercent = 0;
    let direction = -1;
    let velocityBoost = 0;
    let hovered = false;

    const skewTo = gsap.quickTo(track, "skewX", { duration: 0.35, ease: "power3.out" });

    const trigger = ScrollTrigger.create({
      onUpdate: (self) => {
        const v = self.getVelocity();
        if (Math.abs(v) > 20) {
          direction = v > 0 ? -1 : 1;
          const clamped = gsap.utils.clamp(-3200, 3200, v);
          velocityBoost = Math.abs(clamped) * 0.00055;
          skewTo(gsap.utils.clamp(-7, 7, clamped / -420));
        }
      },
    });

    const tick = (_time: number, deltaTime: number) => {
      const dt = Math.min(deltaTime, 48) / 16.667;
      const baseSpeed = hovered ? 0.015 : 0.042;
      velocityBoost *= 0.91;
      if (velocityBoost < 0.001) {
        velocityBoost = 0;
        skewTo(0);
      }

      xPercent += (baseSpeed + velocityBoost) * direction * dt;
      if (xPercent <= -50) xPercent += 50;
      if (xPercent > 0) xPercent -= 50;

      gsap.set(track, { xPercent });
    };

    gsap.ticker.add(tick);

    const onEnter = () => {
      hovered = true;
    };
    const onLeave = () => {
      hovered = false;
    };

    wrap.addEventListener("pointerenter", onEnter, { passive: true });
    wrap.addEventListener("pointerleave", onLeave, { passive: true });

    return () => {
      trigger.kill();
      gsap.ticker.remove(tick);
      wrap.removeEventListener("pointerenter", onEnter);
      wrap.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const repeated = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div ref={wrapRef} className="velocity-marquee" aria-hidden="true">
      <div ref={trackRef} className="velocity-marquee-track">
        {[0, 1].map((groupIdx) => (
          <div className="velocity-marquee-group" key={groupIdx}>
            {repeated.map((item, idx) => (
              <span className="velocity-marquee-item" key={`${groupIdx}-${idx}`}>
                <span className="velocity-marquee-text">{item}</span>
                <span className="velocity-marquee-star">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
