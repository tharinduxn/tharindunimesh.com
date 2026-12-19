"use client";

import Link from "next/link";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { Arrow } from "./arrow";

const links = [
  { id: "about", label: "About" },
  { id: "expertise", label: "Expertise" },
  { id: "approach", label: "Approach" },
  { id: "work", label: "Work" },
  { id: "journey", label: "Journey" },
];

export function Header({ home = false }: { home?: boolean }) {
  const menu = useRef<HTMLDetailsElement>(null);
  const [active, setActive] = useState("");
  const [preview, setPreview] = useState<number | null>(null);
  const highlighted = preview ?? links.findIndex((link) => link.id === active);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let lastScrollY = Math.max(0, window.scrollY);
    let travel = 0;
    let frame = 0;

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const currentY = Math.max(0, window.scrollY);
        const delta = currentY - lastScrollY;
        lastScrollY = currentY;

        setScrolled(currentY > 16);

        // Ignore small reversals, but bring the bar back promptly on an upward swipe.
        travel = travel * delta < 0 ? delta : travel + delta;
        if (menu.current?.open || currentY <= 80 || travel <= -10) {
          setHidden(false);
          travel = 0;
        } else if (travel >= 36) {
          setHidden(true);
          setPreview(null);
          travel = 0;
        }
      });
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.clientY <= 36) {
        travel = 0;
        setHidden(false);
      }
    };

    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape" && menu.current?.open) {
        menu.current.open = false;
        menu.current.querySelector("summary")?.focus();
      }
    };
    const pointer = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        menu.current?.open &&
        !menu.current.contains(event.target)
      )
        menu.current.open = false;
    };
    const desktop = window.matchMedia("(min-width: 901px)");
    const resize = () => {
      setPreview(null);
      if (desktop.matches && menu.current) menu.current.open = false;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", pointer);
    desktop.addEventListener("change", resize);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      // A narrow band keeps the same section active in both scroll directions.
      { rootMargin: "-28% 0px -71% 0px" },
    );
    if (home)
      document
        .querySelectorAll("main > section[id]")
        .forEach((section) => observer.observe(section));
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", pointer);
      desktop.removeEventListener("change", resize);
      observer.disconnect();
    };
  }, [home]);

  function closeMenu(id: string) {
    if (menu.current) menu.current.open = false;
    if (home) {
      const target = document.getElementById(id);
      target?.setAttribute("tabindex", "-1");
      target?.focus({ preventScroll: true });
    }
  }

  return (
    <header
      className="navigation"
      data-hidden={hidden ? "true" : undefined}
      data-scrolled={scrolled ? "true" : undefined}
      onFocusCapture={() => setHidden(false)}
    >
      <div className="nav-inner container">
        <div className="nav-brand">
          <Link className="wordmark" href="/" aria-label="Tharindu Nimesh home">
            <span className="wordmark-name">
              {Array.from("tharindu", (letter, index) => (
                <span key={letter} style={{ "--letter": index } as CSSProperties}>
                  {letter}
                </span>
              ))}
            </span>
            <span className="accent">.</span>
          </Link>
        </div>
        <nav
          className="desktop-nav"
          aria-label="Main navigation"
          style={{ "--nav-index": Math.max(0, highlighted) } as CSSProperties}
          data-highlight={highlighted >= 0 ? "" : undefined}
          onPointerLeave={() => setPreview(null)}
          onBlur={() => setPreview(null)}
        >
          {links.map((link, index) => (
            <Link
              key={link.id}
              style={{ "--link-index": index } as CSSProperties}
              href={`${home ? "" : "/"}#${link.id}`}
              aria-current={home && active === link.id ? "location" : undefined}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setPreview(index);
              }}
              onFocus={() => setPreview(index)}
              onClick={() => closeMenu(link.id)}
            >
              <span className="slot-roll">
                <span className="slot-roll-primary">{link.label}</span>
                <span className="slot-roll-clone" aria-hidden="true">
                  {link.label}
                </span>
              </span>
            </Link>
          ))}
        </nav>
        <Link
          className="nav-contact"
          href={`${home ? "" : "/"}#contact`}
          aria-current={home && active === "contact" ? "location" : undefined}
          data-magnetic
        >
          <span className="slot-roll">
            <span className="slot-roll-primary">Let’s talk</span>
            <span className="slot-roll-clone" aria-hidden="true">
              Let’s talk
            </span>
          </span>{" "}
          <Arrow />
        </Link>
        <details
          className="mobile-menu"
          ref={menu}
          onBlur={(event) => {
            if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
              event.currentTarget.open = false;
            }
          }}
        >
          <summary aria-label="Menu">
            <span className="menu-icon" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </summary>
          <nav aria-label="Mobile navigation">
            {[...links, { id: "contact", label: "Let’s talk" }].map((link, index) => (
              <Link
                key={link.id}
                href={`${home ? "" : "/"}#${link.id}`}
                aria-current={home && active === link.id ? "location" : undefined}
                style={{ "--link-index": index } as CSSProperties}
                onClick={() => closeMenu(link.id)}
              >
                <span className="slot-roll">
                  <span className="slot-roll-primary">{link.label}</span>
                  <span className="slot-roll-clone" aria-hidden="true">
                    {link.label}
                  </span>
                </span>
                <Arrow />
              </Link>
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
}
