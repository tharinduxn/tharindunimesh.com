"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Sample two travelling waves once. The browser interpolates the transforms
// without running a JavaScript simulation on every scroll or animation frame.
function animateWater(scene: HTMLElement) {
  // Five swells and eight shorter waves return to the same phase together.
  const duration = 11200;
  const steps = duration / 100;
  const turn = 2 * Math.PI;
  const samples = Array.from({ length: steps + 1 }, (_, i) => {
    const phase = (turn * (i % steps)) / steps;
    const swell = phase * 5;
    const chop = phase * 8 + 0.8;
    const height = (x: number) =>
      4.8 * Math.sin(swell - (turn * x) / 280) + 1.4 * Math.sin(chop - (turn * x) / 114);

    // The hull spans 48 SVG units at the waterline. SVG y increases downwards.
    const stern = height(-24);
    const bow = height(24);
    const heave = -(bow + stern) / 2;
    const pitch = Math.atan2(stern - bow, 48);
    const surge = -5 * Math.cos(swell) - Math.cos(chop);
    return { heave, pitch, surge, swell, chop };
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
            iterations: Infinity,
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
  animate(".coast-shimmer path", ({ swell, chop }, index) => {
    const wave = Math.sin(swell - index * 1.2);
    const glint = Math.sin(chop - index * 1.8);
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

    // Start before the hull enters view so it never jumps from its static pose.
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) stop();
        else {
          scene.setAttribute("data-in-view", "");
          if (water) water.forEach((animation) => animation.play());
          else water = animateWater(scene);
        }
      }
    });
    const sync = () => {
      observer.disconnect();
      stop();
      if (motion.matches && !document.hidden) observer.observe(scene);
    };
    sync();
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      observer.disconnect();
      stop();
    };
  }, []);

  return (
    <div ref={ref} className="footer-scene">
      {children}
    </div>
  );
}
