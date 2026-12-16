"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function FooterMotion({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const footer = ref.current;
    if (!footer || !("IntersectionObserver" in window)) return;

    // Trigger each part independently, even when the footer is taller than the viewport.
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        entry.target.toggleAttribute("data-in-view", entry.isIntersecting);
      }
    });
    footer
      .querySelectorAll(".footer-signature, .footer-coast")
      .forEach((part) => observer.observe(part));
    return () => observer.disconnect();
  }, []);

  return (
    <footer ref={ref} className="footer-wrap">
      {children}
    </footer>
  );
}
