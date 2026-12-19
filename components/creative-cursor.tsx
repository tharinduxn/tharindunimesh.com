"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

export function CreativeCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const labelEl = labelRef.current;
    if (!cursor || !labelEl) return;

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!finePointer.matches || reducedMotion.matches) return;

    document.documentElement.classList.add("has-creative-cursor");

    const xTo = gsap.quickTo(cursor, "x", { duration: 0.18, ease: "power3.out" });
    const yTo = gsap.quickTo(cursor, "y", { duration: 0.18, ease: "power3.out" });
    const scaleXTo = gsap.quickTo(cursor, "scaleX", { duration: 0.25, ease: "power3.out" });
    const scaleYTo = gsap.quickTo(cursor, "scaleY", { duration: 0.25, ease: "power3.out" });

    let visible = false;
    let activeMode = "";
    let activeLabel = "";
    let prevX = 0;
    let prevY = 0;
    let settleTimer = 0;

    const setCursorState = (mode: string, label = "") => {
      if (activeMode !== mode) {
        activeMode = mode;
        if (mode) cursor.dataset.mode = mode;
        else delete cursor.dataset.mode;
      }
      if (activeLabel !== label) {
        activeLabel = label;
        labelEl.textContent = label;
      }
    };

    const resolveTarget = (target: EventTarget | null) => {
      const el = target instanceof Element ? target : null;
      if (!el) {
        setCursorState("", "");
        return;
      }

      const customEl = el.closest<HTMLElement>("[data-cursor]");
      if (customEl) {
        const customVal = customEl.dataset.cursor || "";
        if (customVal === "View case") {
          setCursorState("label", "View case ↗");
          return;
        }
        if (customVal === "Drag") {
          setCursorState("drag", "⇄ Drag");
          return;
        }
        if (customVal === "Email") {
          setCursorState("ring", "");
          return;
        }
        if (customVal) {
          setCursorState("label", customVal);
          return;
        }
      }

      const interactive = el.closest("a, button, summary, [role='tab']");
      if (interactive) {
        setCursorState("link", "");
        return;
      }

      setCursorState("", "");
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!visible) {
        visible = true;
        prevX = e.clientX;
        prevY = e.clientY;
        gsap.set(cursor, { x: e.clientX, y: e.clientY });
        cursor.dataset.visible = "true";
      } else {
        xTo(e.clientX);
        yTo(e.clientY);

        // Subtle kinetic velocity squeeze when in default dot mode
        const vx = e.clientX - prevX;
        const vy = e.clientY - prevY;
        prevX = e.clientX;
        prevY = e.clientY;

        if (!activeMode) {
          const speed = Math.min(48, Math.hypot(vx, vy));
          const stretch = 1 + (speed / 48) * 0.35;
          scaleXTo(stretch);
          scaleYTo(1 / Math.sqrt(stretch));
          window.clearTimeout(settleTimer);
          settleTimer = window.setTimeout(() => {
            scaleXTo(1);
            scaleYTo(1);
          }, 70);
        } else {
          scaleXTo(1);
          scaleYTo(1);
        }
      }
      resolveTarget(e.target);
    };

    const onPointerLeave = () => {
      visible = false;
      delete cursor.dataset.visible;
      setCursorState("", "");
    };

    // Keyboard navigation can start editing while the mouse is parked outside the field.
    const onEdit = (event: Event) => {
      if (visible && event.target instanceof Element && event.target.matches("input, textarea")) {
        onPointerLeave();
      }
    };

    const onPointerDown = () => {
      cursor.dataset.pressed = "true";
    };

    const onPointerUp = () => {
      delete cursor.dataset.pressed;
    };

    // Magnetic hover pull for .button-dark and [data-magnetic]
    let activeMagnet: HTMLElement | null = null;
    let magnetXTo: ReturnType<typeof gsap.quickTo> | null = null;
    let magnetYTo: ReturnType<typeof gsap.quickTo> | null = null;
    let innerXTo: ReturnType<typeof gsap.quickTo> | null = null;
    let innerYTo: ReturnType<typeof gsap.quickTo> | null = null;
    let activeInner: HTMLElement | null = null;

    const releaseMagnet = () => {
      if (!activeMagnet) return;
      gsap.to(activeMagnet, {
        x: 0,
        y: 0,
        duration: 0.7,
        ease: "elastic.out(1, 0.42)",
        overwrite: "auto",
      });
      if (activeInner) {
        gsap.to(activeInner, {
          x: 0,
          y: 0,
          duration: 0.7,
          ease: "elastic.out(1, 0.42)",
          overwrite: "auto",
        });
      }
      activeMagnet = null;
      activeInner = null;
      magnetXTo = null;
      magnetYTo = null;
      innerXTo = null;
      innerYTo = null;
    };

    const onMagnetMove = (e: PointerEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      const magnet = target?.closest<HTMLElement>("[data-magnetic], .button-dark") ?? null;

      if (magnet !== activeMagnet) {
        releaseMagnet();
        if (magnet) {
          activeMagnet = magnet;
          magnetXTo = gsap.quickTo(magnet, "x", { duration: 0.28, ease: "power3.out" });
          magnetYTo = gsap.quickTo(magnet, "y", { duration: 0.28, ease: "power3.out" });
          const inner = magnet.querySelector<HTMLElement>(".arrow");
          if (inner && magnet.dataset.magnetic === "strong") {
            activeInner = inner;
            innerXTo = gsap.quickTo(inner, "x", { duration: 0.28, ease: "power3.out" });
            innerYTo = gsap.quickTo(inner, "y", { duration: 0.28, ease: "power3.out" });
          }
        }
      }

      if (activeMagnet && magnetXTo && magnetYTo) {
        const rect = activeMagnet.getBoundingClientRect();
        const strength = activeMagnet.dataset.magnetic === "strong" ? 0.38 : 0.22;
        const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
        magnetXTo(dx);
        magnetYTo(dy);
        if (innerXTo && innerYTo) {
          innerXTo(dx * 0.48);
          innerYTo(dy * 0.48);
        }
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointermove", onMagnetMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    document.addEventListener("focusin", onEdit);
    document.addEventListener("input", onEdit);
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });

    return () => {
      window.clearTimeout(settleTimer);
      releaseMagnet();
      document.documentElement.classList.remove("has-creative-cursor");
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointermove", onMagnetMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      document.removeEventListener("focusin", onEdit);
      document.removeEventListener("input", onEdit);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  return (
    <div ref={cursorRef} className="creative-cursor" aria-hidden="true">
      <span ref={labelRef} className="creative-cursor-label eyebrow" />
    </div>
  );
}
