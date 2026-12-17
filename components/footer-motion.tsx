"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Sample two travelling waves once. The browser interpolates the transforms
// without running a JavaScript simulation on every scroll or animation frame.
function animateWater(scene: HTMLElement) {
  const duration = 4800;
  const turn = 2 * Math.PI;
  const samples = Array.from({ length: duration / 100 + 1 }, (_, i) => {
    const time = i * 100;
    const ramp = Math.min(1, time / 450, (duration - time) / 850);
    const strength = (1 - Math.cos(Math.PI * ramp)) / 2;
    const swell = (turn * time) / 2240;
    const chop = (turn * time) / 1430 + 0.8;
    const height = (x: number) =>
      strength *
      (4.8 * Math.sin(swell - (turn * x) / 280) + 1.4 * Math.sin(chop - (turn * x) / 114));

    // The hull spans 48 SVG units at the waterline. SVG y increases downwards.
    const stern = height(-24);
    const bow = height(24);
    const heave = -(bow + stern) / 2;
    const pitch = Math.atan2(stern - bow, 48);
    const surge = -strength * (5 * Math.cos(swell) + Math.cos(chop));
    return { heave, pitch, surge, swell, chop, strength };
  });

  const animations: Animation[] = [];
  function animate(
    selector: string,
    frame: (sample: (typeof samples)[number], index: number) => Keyframe,
  ) {
    scene.querySelectorAll(selector).forEach((element, index) => {
      animations.push(
        element.animate(
          samples.map((sample) => frame(sample, index)),
          {
            duration,
            id: selector.slice(1),
          },
        ),
      );
    });
  }

  animate(".coast-boat-drift", ({ surge, heave, pitch }) => ({
    transform: `translate(${surge}px, ${heave}px) rotate(${pitch}rad)`,
  }));
  animate(".coast-wake", ({ surge, pitch, heave }) => ({
    transform: `translateX(${-surge * 0.65}px) rotate(${-pitch * 0.65}rad) scaleX(${1 - heave * 0.045})`,
  }));
  animate(".coast-ripples", ({ surge, heave }) => ({
    transform: `translate(${surge * 1.9}px, ${heave * 0.55}px)`,
  }));
  animate(".coast-troughs", ({ surge, heave }) => ({
    transform: `translate(${-surge * 1.3}px, ${-heave * 0.45}px)`,
  }));
  // Stagger the reflected light from the horizon toward the viewer.
  animate(".coast-shimmer path", ({ swell, chop, strength }, index) => {
    const wave = strength * Math.sin(swell - index * 1.2);
    const glint = strength * Math.sin(chop - index * 1.8);
    return {
      transform: `translate(${wave * 9}px, ${glint * index}px) scaleX(${1 + glint * 0.14})`,
      opacity: 1 - Math.abs(wave) * 0.36,
    };
  });
  return animations;
}

export function FooterScene({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scene = ref.current;
    if (!scene || !("IntersectionObserver" in window)) return;

    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let water: Animation[] | undefined;
    const stop = () => {
      scene.removeAttribute("data-in-view");
      water?.forEach((animation) => animation.cancel());
    };

    // Wait for the horizon, then rearm only once the scene is fully offscreen.
    const horizon = 0.55;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) stop();
          else if (entry.intersectionRatio >= horizon && !scene.hasAttribute("data-in-view")) {
            scene.setAttribute("data-in-view", "");
            // Reuse the browser's parsed keyframes on repeat visits.
            if (water) water.forEach((animation) => animation.play());
            else water = animateWater(scene);
          }
        }
      },
      { threshold: [0, horizon] },
    );
    // The outer scene is intentionally wider than the screen on phones.
    const sync = () => {
      observer.disconnect();
      stop();
      if (motion.matches) observer.observe(scene.querySelector(".footer-panorama") ?? scene);
    };
    sync();
    motion.addEventListener("change", sync);
    return () => {
      motion.removeEventListener("change", sync);
      observer.disconnect();
      stop();
    };
  }, []);

  return (
    <div ref={ref} className="footer-coast" aria-hidden="true">
      {children}
    </div>
  );
}
