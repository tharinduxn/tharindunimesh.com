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
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let lastScrollY = window.scrollY;
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        ticking = false;
        const currentY = Math.max(0, window.scrollY);
        const delta = currentY - lastScrollY;

        setScrolled(currentY > 16);

        if (menu.current?.open || currentY <= 64) {
          setHidden(false);
        } else if (Math.abs(delta) < 12) {
          return;
        } else {
          setHidden(delta > 0);
        }

        lastScrollY = currentY;
      });
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.clientY <= 36) {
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
      if (desktop.matches && menu.current) menu.current.open = false;
    };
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
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map((link, index) => (
            <Link
              key={link.id}
              style={{ "--link-index": index } as CSSProperties}
              href={`${home ? "" : "/"}#${link.id}`}
              aria-current={home && active === link.id ? "location" : undefined}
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
        <Link className="nav-contact" href={`${home ? "" : "/"}#contact`} data-magnetic>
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
