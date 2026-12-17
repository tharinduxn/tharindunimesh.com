"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { projects } from "@/lib/projects";
import { Arrow } from "./arrow";
import { ProjectVisual } from "./project-visual";

const READING_TIME = 5;
const TRANSITION_TIME = 0.3;

// Keep both previews mounted while the reveal follows a pointer or finishes on its own.
function createReveal(viewport: HTMLElement, step: number) {
  const slides = Array.from(viewport.querySelectorAll<HTMLElement>(".project-slide"));
  const index = slides.findIndex((slide) => slide.getAttribute("aria-hidden") === "false");
  const outgoing = slides[index];
  const incoming = slides[(index + step + slides.length) % slides.length];
  const width = outgoing.querySelector(".project-preview")?.clientWidth || viewport.clientWidth;
  incoming.dataset.revealFrom = step > 0 ? "right" : "left";
  outgoing.dataset.departing = "true";
  viewport.style.setProperty("--direction", String(step));
  viewport.style.setProperty("--progress", "0");

  let tween: gsap.core.Tween | undefined;
  function clear() {
    tween?.kill();
    delete incoming.dataset.revealFrom;
    delete outgoing.dataset.departing;
    viewport.style.removeProperty("--progress");
    viewport.style.removeProperty("--direction");
  }
  return {
    step,
    clear,
    scrub(distance: number) {
      viewport.style.setProperty("--progress", String(Math.min(1, distance / width)));
    },
    settle(commit: boolean) {
      tween = gsap.to(viewport, {
        "--progress": commit ? 1 : 0,
        duration: commit ? TRANSITION_TIME : 0.2,
        ease: "power2.out",
        onComplete: clear,
      });
    },
  };
}

export function Projects() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isUserPaused, setIsUserPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [visible, setVisible] = useState(false);
  const [previewHovered, setPreviewHovered] = useState(false);
  const [keyboardFocused, setKeyboardFocused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const drag = useRef<{ id: number; x: number; y: number; locked: boolean } | null>(null);
  const suppressClick = useRef(false);
  const timer = useRef<gsap.core.Tween | null>(null);
  const reveal = useRef<ReturnType<typeof createReveal> | null>(null);

  const prepare = useCallback((step: number) => {
    const viewport = viewportRef.current;
    if (!viewport || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    reveal.current?.clear();
    reveal.current = createReveal(viewport, step);
  }, []);

  const go = useCallback(
    (step: number, fromDrag = false) => {
      if (!fromDrag || reveal.current?.step !== step) prepare(step);
      reveal.current?.settle(true);
      setActiveIndex((index) => (index + step + projects.length) % projects.length);
    },
    [prepare],
  );

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      if (media.matches) {
        reveal.current?.clear();
        reveal.current = null;
      }
      setPrefersReducedMotion(media.matches);
    };
    syncMotion();
    media.addEventListener("change", syncMotion);
    let inView = false;
    const syncVisibility = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.intersectionRatio >= 0.45;
        syncVisibility();
      },
      { threshold: 0.45 },
    );
    observer.observe(viewport);
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      observer.disconnect();
      reveal.current?.clear();
      media.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  useEffect(() => {
    if (!ringRef.current || prefersReducedMotion) return;
    const tween = gsap.fromTo(
      ringRef.current,
      { strokeDashoffset: 1 },
      {
        strokeDashoffset: 0,
        autoRound: false,
        ease: "none",
        duration: READING_TIME,
        paused: true,
        onComplete: () => go(1),
      },
    );
    timer.current = tween;
    return () => {
      tween.kill();
      timer.current = null;
    };
  }, [activeIndex, go, prefersReducedMotion]);

  const paused = !visible || previewHovered || keyboardFocused || isDragging || isUserPaused;
  useEffect(() => {
    timer.current?.paused(paused);
  }, [activeIndex, paused, prefersReducedMotion]);

  function startDrag(e: React.PointerEvent<HTMLDivElement>) {
    suppressClick.current = false;
    if (!e.isPrimary || e.button !== 0 || (e.target as Element).closest(".project-actions")) return;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, locked: false };
  }

  function moveDrag(e: React.PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start || start.id !== e.pointerId) return;
    const dx = e.clientX - start.x,
      dy = e.clientY - start.y;
    if (!start.locked) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        drag.current = null;
        return;
      }
      start.locked = true;
      prepare(dx < 0 ? 1 : -1);
      suppressClick.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      setIsDragging(true);
    }
    if (prefersReducedMotion) return;
    const step = dx < 0 ? 1 : -1;
    if (reveal.current?.step !== step) prepare(step);
    reveal.current?.scrub(Math.abs(dx));
  }

  function endDrag(e: React.PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start || start.id !== e.pointerId) return;
    drag.current = null;
    if (!start.locked) return;
    setIsDragging(false);
    const dx = e.clientX - start.x;
    if (e.type === "pointerup" && Math.abs(dx) > Math.min(54, e.currentTarget.clientWidth * 0.12)) {
      go(dx < 0 ? 1 : -1, true);
    } else {
      reveal.current?.settle(false);
    }
  }

  const wheelReady = useRef(0);
  function handleWheel(e: React.WheelEvent) {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.5 || Math.abs(e.deltaX) < 6) return;
    const now = performance.now();
    const ready = now > wheelReady.current;
    wheelReady.current = now + 240;
    if (ready) go(e.deltaX > 0 ? 1 : -1);
  }

  function handleShowcaseKeyDown(e: React.KeyboardEvent<HTMLElement>) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const step = e.key === "ArrowRight" ? 1 : -1;
    if (viewportRef.current?.contains(e.target as Node)) {
      e.currentTarget
        .querySelector<HTMLButtonElement>(step > 0 ? ".work-next" : ".work-prev")
        ?.focus({ preventScroll: true });
    }
    go(step);
  }

  return (
    <section
      onKeyDown={handleShowcaseKeyDown}
      id="work"
      className="section container work-section"
      aria-labelledby="work-heading"
    >
      <header className="section-intro work-header" data-reveal>
        <div className="section-label eyebrow">Selected work</div>
        <h2 className="section-heading" id="work-heading">
          Built for a purpose. <span className="muted">Made for people.</span>
        </h2>
        <div className="work-nav" role="group" aria-label="Showcase playback and navigation">
          {!prefersReducedMotion && (
            <button
              type="button"
              className="work-nav-btn"
              aria-label={isUserPaused ? "Resume automatic slideshow" : "Pause automatic slideshow"}
              onClick={() => setIsUserPaused((paused) => !paused)}
            >
              <svg className="work-timer" viewBox="0 0 48 48" aria-hidden="true">
                <circle ref={ringRef} cx="24" cy="24" r="23" pathLength="1" />
              </svg>
              {isUserPaused ? (
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M4.5 3.2L12.8 8L4.5 12.8V3.2Z" fill="currentColor" />
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <rect x="4" y="3" width="2.8" height="10" rx="0.8" fill="currentColor" />
                  <rect x="9.2" y="3" width="2.8" height="10" rx="0.8" fill="currentColor" />
                </svg>
              )}
            </button>
          )}

          <button
            type="button"
            className="work-nav-btn work-prev"
            aria-label="Previous project"
            onClick={() => go(-1)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M15 6L9 12L15 18"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <button
            type="button"
            className="work-nav-btn work-next"
            aria-label="Next project"
            onClick={() => go(1)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M9 6L15 12L9 18"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </header>

      <div
        className="project-showcase"
        role="region"
        aria-roledescription="carousel"
        aria-label="Selected projects showcase"
      >
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          Project {activeIndex + 1} of {projects.length}. {projects[activeIndex].title}
        </div>

        <div
          className="project-slider-viewport"
          ref={viewportRef}
          data-dragging={isDragging ? "true" : undefined}
          onPointerLeave={() => {
            if (!drag.current?.locked) drag.current = null;
          }}
          onFocusCapture={(e) => setKeyboardFocused(e.target.matches(":focus-visible"))}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setKeyboardFocused(false);
          }}
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={(e) => {
            // Touch starts with implicit capture on the link. Its release bubbles
            // when we transfer capture to the slider for a horizontal swipe.
            if (e.target === e.currentTarget) endDrag(e);
          }}
          onDragStart={(e) => e.preventDefault()}
          onWheel={handleWheel}
          onClickCapture={(e) => {
            if (suppressClick.current && e.detail) {
              e.preventDefault();
              e.stopPropagation();
              suppressClick.current = false;
            }
          }}
        >
          <div className="project-track">
            {projects.map((project, index) => {
              const isActive = activeIndex === index;
              return (
                <div
                  key={project.slug}
                  id={`project-panel-${project.slug}`}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={project.title}
                  aria-hidden={!isActive}
                  inert={!isActive}
                  className="project-slide"
                >
                  <div className="project-preview">
                    <ProjectVisual project={project} priority={index === 0} />
                    <Link
                      href={`/work/${project.slug}`}
                      className="project-preview-link"
                      onPointerEnter={(e) => {
                        if (e.pointerType === "mouse") setPreviewHovered(true);
                      }}
                      onPointerLeave={() => setPreviewHovered(false)}
                      data-cursor="View case"
                      draggable={false}
                      tabIndex={isActive ? 0 : -1}
                      aria-label={`Read the ${project.title} case study`}
                    >
                      <span className="project-open" aria-hidden="true">
                        <Arrow />
                      </span>
                    </Link>
                  </div>

                  <div className="project-info">
                    <div className="project-info-top">
                      <div className="project-eyebrow-row">
                        <span className="project-folio eyebrow">{project.number}</span>
                        <span className="project-folio-line" aria-hidden="true" />
                        <span className="project-category eyebrow">
                          {project.category.split(" / ")[0]}
                        </span>
                      </div>

                      <h3>
                        <Link
                          href={`/work/${project.slug}`}
                          className="project-title-mask"
                          tabIndex={isActive ? 0 : -1}
                        >
                          <span className="project-title-inner">{project.title}</span>
                        </Link>
                      </h3>
                      <p className="project-tagline">{project.tagline}</p>
                      <p className="project-summary">{project.description}</p>
                    </div>

                    <div className="project-info-bottom">
                      <div
                        className="project-stack eyebrow"

                        aria-label={`${project.title} technology stack`}
                      >
                        {project.stack.join(" · ")}
                      </div>

                      <div className="project-actions">
                        <Link
                          className="button button-dark"
                          aria-label={`Explore case study for ${project.title}`}
                          href={`/work/${project.slug}`}
                          tabIndex={isActive ? 0 : -1}
                        >
                          <span className="slot-roll">
                            <span className="slot-roll-primary">Explore case study</span>
                            <span className="slot-roll-clone" aria-hidden="true">
                              Explore case study
                            </span>
                          </span>{" "}
                          <Arrow />
                        </Link>
                        <a
                          className="text-link"
                          href={project.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          tabIndex={isActive ? 0 : -1}
                        >
                          {project.linkLabel}
                          <span className="sr-only">
                            {" "}
                            for {project.title} (opens in a new tab)
                          </span>{" "}
                          <Arrow />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
