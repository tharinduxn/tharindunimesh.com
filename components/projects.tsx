"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { projects } from "@/lib/projects";
import { Arrow } from "./arrow";
import { ProjectVisual } from "./project-visual";

const AUTOPLAY_DURATION = 6.5;
const DRAG_CLICK_THRESHOLD = 8;

function formatCount(n: number) {
  return String(n).padStart(2, "0");
}

export function Projects() {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const timerTweenRef = useRef<gsap.core.Tween | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isUserPaused, setIsUserPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState("");

  const activeRef = useRef(0);
  const inViewRef = useRef(false);
  const hoverPausedRef = useRef(false);
  const focusPausedRef = useRef(false);
  const dragPausedRef = useRef(false);
  const userPausedRef = useRef(false);
  const reducedMotionRef = useRef(false);
  const suppressNextClickRef = useRef(false);

  const shouldPauseAutoplay = useCallback(
    () =>
      !inViewRef.current ||
      hoverPausedRef.current ||
      focusPausedRef.current ||
      dragPausedRef.current ||
      userPausedRef.current ||
      reducedMotionRef.current,
    [],
  );

  const syncAutoplayState = useCallback(() => {
    const tween = timerTweenRef.current;
    if (!tween) return;
    if (shouldPauseAutoplay()) {
      tween.pause();
    } else {
      tween.play();
    }
  }, [shouldPauseAutoplay]);

  const animateSlideIn = useCallback((index: number, direction: number) => {
    if (reducedMotionRef.current) return;

    const track = trackRef.current;
    if (!track) return;

    const slides = track.querySelectorAll<HTMLElement>(".project-slide");
    const currentSlide = slides[index];
    if (!currentSlide) return;

    const visual = currentSlide.querySelector<HTMLElement>(".project-visual");
    const frames = currentSlide.querySelectorAll<HTMLElement>(
      ".browser-frame, .mobile-frame, .study-phone-back, .study-phone-front",
    );
    const titleInner = currentSlide.querySelector<HTMLElement>(".project-title-inner");
    const copyItems = currentSlide.querySelectorAll<HTMLElement>("[data-slide-copy]");

    // Parallax window wipe inside .project-preview
    if (visual) {
      gsap.fromTo(
        visual,
        { xPercent: direction * -14, scale: 1.08 },
        {
          xPercent: 0,
          scale: 1,
          duration: 1.05,
          ease: "expo.out",
          clearProps: "xPercent,scale",
          overwrite: "auto",
        },
      );
    }

    if (frames.length) {
      gsap.fromTo(
        frames,
        { x: direction * 34, y: 18, opacity: 0.72 },
        {
          x: 0,
          y: 0,
          opacity: 1,
          duration: 1,
          stagger: 0.08,
          ease: "expo.out",
          clearProps: "x,y,opacity",
          overwrite: "auto",
        },
      );
    }

    if (titleInner) {
      gsap.fromTo(
        titleInner,
        { yPercent: 108 },
        {
          yPercent: 0,
          duration: 0.88,
          ease: "expo.out",
          clearProps: "transform",
          overwrite: "auto",
        },
      );
    }

    if (copyItems.length) {
      gsap.fromTo(
        copyItems,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.76,
          stagger: 0.055,
          ease: "expo.out",
          clearProps: "y,opacity",
          overwrite: "auto",
        },
      );
    }
  }, []);

  const startAutoplayFor = useCallback(
    (index: number, slideToNext: (target: number) => void) => {
      timerTweenRef.current?.kill();
      timerTweenRef.current = null;

      fillRefs.current.forEach((fill) => {
        if (!fill) return;
        gsap.killTweensOf(fill);
        gsap.set(fill, { scaleX: 0 });
      });

      const currentFill = fillRefs.current[index];
      if (!currentFill) return;

      if (reducedMotionRef.current) {
        gsap.set(currentFill, { scaleX: 1 });
        return;
      }

      timerTweenRef.current = gsap.fromTo(
        currentFill,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: AUTOPLAY_DURATION,
          ease: "none",
          paused: shouldPauseAutoplay(),
          onComplete: () => {
            slideToNext((index + 1) % projects.length);
          },
        },
      );
    },
    [shouldPauseAutoplay],
  );

  const slideToIndex = useCallback(
    function go(
      index: number,
      options?: { immediate?: boolean; announce?: boolean; directionOverride?: number },
    ) {
      const next = (index + projects.length) % projects.length;
      const prev = activeRef.current;
      const direction =
        options?.directionOverride ??
        (index > prev || (prev === projects.length - 1 && next === 0 && index >= projects.length)
          ? 1
          : -1);

      activeRef.current = next;
      setActiveIndex(next);

      if (options?.announce) {
        const nextProject = projects[next];
        setLiveAnnouncement(
          `Showing project ${next + 1} of ${projects.length}: ${nextProject.title}`,
        );
      }

      const track = trackRef.current;
      const immediate = options?.immediate || reducedMotionRef.current;
      if (track) {
        gsap.to(track, {
          xPercent: -next * 100,
          duration: immediate ? 0 : 0.95,
          ease: "expo.out",
          overwrite: "auto",
        });
      }

      if (!immediate) {
        animateSlideIn(next, direction);
      }

      startAutoplayFor(next, (target) => go(target));
    },
    [animateSlideIn, startAutoplayFor],
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateReducedMotion = () => {
      reducedMotionRef.current = media.matches;
      setPrefersReducedMotion(media.matches);
      if (media.matches) {
        timerTweenRef.current?.kill();
        timerTweenRef.current = null;
        fillRefs.current.forEach((fill, idx) => {
          if (!fill) return;
          gsap.killTweensOf(fill);
          gsap.set(fill, { scaleX: idx === activeRef.current ? 1 : 0 });
        });
      } else if (inViewRef.current) {
        startAutoplayFor(activeRef.current, (target) => slideToIndex(target));
      }
    };

    updateReducedMotion();
    media.addEventListener("change", updateReducedMotion);
    return () => media.removeEventListener("change", updateReducedMotion);
  }, [slideToIndex, startAutoplayFor]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let enteredOnce = false;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          inViewRef.current = entry.isIntersecting;
          if (entry.isIntersecting) {
            if (!enteredOnce) {
              enteredOnce = true;
              animateSlideIn(activeRef.current, 1);
              startAutoplayFor(activeRef.current, (target) => slideToIndex(target));
            } else {
              syncAutoplayState();
            }
          } else {
            timerTweenRef.current?.pause();
          }
        }
      },
      { threshold: 0.22 },
    );

    observer.observe(section);
    return () => {
      observer.disconnect();
      timerTweenRef.current?.kill();
    };
  }, [animateSlideIn, slideToIndex, startAutoplayFor, syncAutoplayState]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    let startX = 0;
    let startY = 0;
    let currentDx = 0;
    let pointerActive = false;
    let horizontalLocked = false;
    let wheelCooldown = false;

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest(".project-actions a, button")) return;

      pointerActive = true;
      horizontalLocked = false;
      currentDx = 0;
      startX = e.clientX;
      startY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!pointerActive) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (!horizontalLocked) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
          pointerActive = false;
          return;
        }
        if (Math.abs(dx) > DRAG_CLICK_THRESHOLD && Math.abs(dx) > Math.abs(dy)) {
          horizontalLocked = true;
          dragPausedRef.current = true;
          setIsDragging(true);
          syncAutoplayState();
        }
      }

      if (horizontalLocked && trackRef.current) {
        currentDx = dx;
        const width = viewport.offsetWidth || 1;
        const percentOffset = (dx / width) * 100;
        gsap.set(trackRef.current, {
          xPercent: -activeRef.current * 100 + percentOffset * 0.85,
        });
      }
    };

    const finishDrag = () => {
      if (!pointerActive) return;
      pointerActive = false;

      if (horizontalLocked) {
        suppressNextClickRef.current = true;
        window.setTimeout(() => {
          suppressNextClickRef.current = false;
        }, 60);

        const width = viewport.offsetWidth || 1;
        const threshold = Math.min(64, width * 0.14);

        dragPausedRef.current = false;
        setIsDragging(false);

        if (Math.abs(currentDx) > threshold) {
          if (currentDx < 0) {
            slideToIndex(activeRef.current + 1, { announce: true, directionOverride: 1 });
          } else {
            slideToIndex(activeRef.current - 1, { announce: true, directionOverride: -1 });
          }
        } else if (trackRef.current) {
          gsap.to(trackRef.current, {
            xPercent: -activeRef.current * 100,
            duration: reducedMotionRef.current ? 0 : 0.45,
            ease: "expo.out",
            overwrite: "auto",
          });
          syncAutoplayState();
        }
      }

      horizontalLocked = false;
      currentDx = 0;
    };

    const onWheel = (e: WheelEvent) => {
      if (wheelCooldown) return;
      if (Math.abs(e.deltaX) > 28 && Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.3) {
        wheelCooldown = true;
        if (e.deltaX > 0) slideToIndex(activeRef.current + 1, { announce: true });
        else slideToIndex(activeRef.current - 1, { announce: true });
        window.setTimeout(() => {
          wheelCooldown = false;
        }, 650);
      }
    };

    viewport.addEventListener("pointerdown", onPointerDown, { passive: true });
    viewport.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", finishDrag, { passive: true });
    window.addEventListener("pointercancel", finishDrag, { passive: true });
    return () => {
      viewport.removeEventListener("pointerdown", onPointerDown);
      viewport.removeEventListener("wheel", onWheel);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", finishDrag);
      window.removeEventListener("pointercancel", finishDrag);
    };
  }, [slideToIndex, syncAutoplayState]);

  const handlePointerEnter = () => {
    hoverPausedRef.current = true;
    syncAutoplayState();
  };

  const handlePointerLeave = () => {
    hoverPausedRef.current = false;
    syncAutoplayState();
  };

  const handleViewportFocusCapture = (e: React.FocusEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement | null)?.matches(":focus-visible")) {
      focusPausedRef.current = true;
      syncAutoplayState();
    }
  };

  const handleViewportBlurCapture = (e: React.FocusEvent<HTMLDivElement>) => {
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    focusPausedRef.current = false;
    syncAutoplayState();
  };

  const toggleUserPause = () => {
    const nextPaused = !userPausedRef.current;
    userPausedRef.current = nextPaused;
    setIsUserPaused(nextPaused);

    if (nextPaused) {
      timerTweenRef.current?.pause();
    } else {
      hoverPausedRef.current = false;
      focusPausedRef.current = false;
      if (timerTweenRef.current) {
        timerTweenRef.current.play();
      } else {
        startAutoplayFor(activeRef.current, (target) => slideToIndex(target));
      }
    }
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let targetIndex: number | null = null;
    if (e.key === "ArrowRight") targetIndex = (index + 1) % projects.length;
    else if (e.key === "ArrowLeft") targetIndex = (index - 1 + projects.length) % projects.length;
    else if (e.key === "Home") targetIndex = 0;
    else if (e.key === "End") targetIndex = projects.length - 1;

    if (targetIndex !== null) {
      e.preventDefault();
      slideToIndex(targetIndex, { announce: true });
      tabRefs.current[targetIndex]?.focus();
    }
  };

  const handleShowcaseKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement | null)?.getAttribute("role") === "tab") return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      slideToIndex(activeRef.current + 1, { announce: true, directionOverride: 1 });
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      slideToIndex(activeRef.current - 1, { announce: true, directionOverride: -1 });
    }
  };

  const handlePreviewClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (suppressNextClickRef.current) {
      e.preventDefault();
    }
  };

  const handlePreviewMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== "mouse" || reducedMotionRef.current || isDragging) return;
    const link = e.currentTarget;
    const preview = link.parentElement;
    const rect = link.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(1, rect.width);
    const py = (e.clientY - rect.top) / Math.max(1, rect.height);
    const nx = (px - 0.5) * 2;
    const ny = (py - 0.5) * 2;

    link.style.setProperty("--sheen-x", `${(px * 100).toFixed(1)}%`);
    link.style.setProperty("--sheen-y", `${(py * 100).toFixed(1)}%`);
    link.dataset.hovered = "true";

    if (preview) {
      gsap.to(preview, {
        rotationY: nx * 3.5,
        rotationX: -ny * 2.8,
        transformPerspective: 1100,
        duration: 0.5,
        ease: "power3.out",
        overwrite: "auto",
      });
    }

    const backLayer = link.querySelector<HTMLElement>(".browser-frame, .study-phone-back");
    const frontLayer = link.querySelector<HTMLElement>(".mobile-frame, .study-phone-front");

    if (backLayer) {
      gsap.to(backLayer, {
        x: nx * -7,
        y: ny * -5,
        duration: 0.55,
        ease: "power3.out",
        overwrite: "auto",
      });
    }
    if (frontLayer) {
      gsap.to(frontLayer, {
        x: nx * 13,
        y: ny * 9,
        duration: 0.55,
        ease: "power3.out",
        overwrite: "auto",
      });
    }
  };

  const handlePreviewLeave = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== "mouse") return;
    const link = e.currentTarget;
    const preview = link.parentElement;
    delete link.dataset.hovered;

    if (preview) {
      gsap.to(preview, {
        rotationX: 0,
        rotationY: 0,
        duration: 0.7,
        ease: "expo.out",
        clearProps: "rotationX,rotationY,transformPerspective",
        overwrite: "auto",
      });
    }

    const layers = link.querySelectorAll<HTMLElement>(
      ".browser-frame, .mobile-frame, .study-phone-back, .study-phone-front",
    );
    if (layers.length) {
      gsap.to(layers, {
        x: 0,
        y: 0,
        duration: 0.7,
        ease: "expo.out",
        clearProps: "x,y",
        overwrite: "auto",
      });
    }
  };

  return (
    <section
      ref={sectionRef}
      id="work"
      className="section container work-section"
      aria-labelledby="work-heading"
    >
      <div className="section-top work-header" data-reveal>
        <div>
          <div className="section-label eyebrow">Selected work</div>
          <h2 className="section-heading" id="work-heading">
            Built for a purpose.
            <br />
            <span className="muted">Made for people.</span>
          </h2>
        </div>
        <p>
          Different challenges. The same care. A selection of web platforms and mobile products
          designed and engineered from initial concept to release.
        </p>
      </div>

      <div
        className="project-showcase"
        role="region"
        aria-roledescription="carousel"
        aria-label="Selected projects showcase"
        onKeyDown={handleShowcaseKeyDown}
      >
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {liveAnnouncement}
        </div>

        <div
          className="project-slider-viewport"
          ref={viewportRef}
          data-cursor="Drag"
          data-dragging={isDragging ? "true" : undefined}
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
          onFocusCapture={handleViewportFocusCapture}
          onBlurCapture={handleViewportBlurCapture}
        >
          <div className="project-track" ref={trackRef}>
            {projects.map((project, index) => {
              const isActive = activeIndex === index;
              return (
                <article
                  key={project.slug}
                  id={`project-panel-${project.slug}`}
                  role="tabpanel"
                  aria-labelledby={`project-tab-${project.slug}`}
                  aria-hidden={!isActive}
                  inert={!isActive}
                  className="project-slide"
                >
                  <div className="project-preview">
                    <Link
                      href={`/work/${project.slug}`}
                      className="project-preview-link"
                      data-cursor="View case"
                      draggable={false}
                      tabIndex={isActive ? 0 : -1}
                      aria-label={`Read the ${project.title} case study`}
                      onClick={handlePreviewClick}
                      onPointerMove={handlePreviewMove}
                      onPointerLeave={handlePreviewLeave}
                    >
                      <ProjectVisual project={project} priority={index === 0} />
                      <span className="project-preview-sheen" aria-hidden="true" />
                      <span className="project-open" aria-hidden="true">
                        <Arrow />
                      </span>
                    </Link>
                  </div>

                  <div className="project-info">
                    <div className="project-info-top">
                      <div className="project-eyebrow-row" data-slide-copy>
                        <span className="project-folio eyebrow">{project.number}</span>
                        <span className="project-folio-line" aria-hidden="true" />
                        <span className="project-category eyebrow">{project.category}</span>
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
                      <p className="project-tagline" data-slide-copy>
                        {project.tagline}
                      </p>
                      <p className="project-summary" data-slide-copy>
                        {project.description}
                      </p>
                    </div>

                    <div className="project-info-bottom">
                      <div
                        className="project-stack eyebrow"
                        data-slide-copy
                        aria-label={`${project.title} technology stack`}
                      >
                        {project.stack.join(" · ")}
                      </div>

                      <div className="project-actions" data-slide-copy>
                        <Link
                          className="button button-dark"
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
                </article>
              );
            })}
          </div>
        </div>

        <div className="work-controls">
          <div className="work-progress">
            <span className="work-counter eyebrow" aria-hidden="true">
              <span className="work-counter-slot">
                <span
                  className="work-counter-track"
                  style={{ transform: `translateY(-${activeIndex * 100}%)` }}
                >
                  {projects.map((p, idx) => (
                    <span key={p.slug} className="work-counter-digit">
                      {formatCount(idx + 1)}
                    </span>
                  ))}
                </span>
              </span>
              <span className="work-counter-sep">/</span>
              <span>{formatCount(projects.length)}</span>
            </span>

            <div className="work-dots" role="tablist" aria-label="Selected projects">
              {projects.map((project, index) => {
                const isActive = activeIndex === index;
                return (
                  <button
                    key={project.slug}
                    ref={(el) => {
                      tabRefs.current[index] = el;
                    }}
                    id={`project-tab-${project.slug}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`project-panel-${project.slug}`}
                    aria-label={`View ${project.title}`}
                    tabIndex={isActive ? 0 : -1}
                    className="work-dot"
                    data-active={isActive ? "true" : undefined}
                    onClick={() => slideToIndex(index, { announce: true })}
                    onKeyDown={(e) => handleTabKeyDown(e, index)}
                  >
                    <span className="work-dot-rail" aria-hidden="true">
                      <span
                        ref={(el) => {
                          fillRefs.current[index] = el;
                        }}
                        className="work-dot-fill"
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="work-nav" aria-label="Showcase playback and navigation">
            {!prefersReducedMotion && (
              <button
                type="button"
                className="work-nav-btn"
                data-magnetic
                aria-pressed={isUserPaused}
                aria-label={
                  isUserPaused ? "Resume automatic slideshow" : "Pause automatic slideshow"
                }
                onClick={toggleUserPause}
              >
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
              className="work-nav-btn"
              data-magnetic
              aria-label="Previous project"
              onClick={() =>
                slideToIndex(activeIndex - 1, { announce: true, directionOverride: -1 })
              }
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
              className="work-nav-btn"
              data-magnetic
              aria-label="Next project"
              onClick={() =>
                slideToIndex(activeIndex + 1, { announce: true, directionOverride: 1 })
              }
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
        </div>
      </div>
    </section>
  );
}
