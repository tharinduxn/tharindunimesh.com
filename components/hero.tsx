import Image from "next/image";
import { Arrow } from "./arrow";

export function Hero() {
  return (
    <section className="hero container" aria-labelledby="hero-heading" id="top">
      <div className="hero-grid">
        <div className="hero-copy">
          <div className="hero-intro eyebrow">
            <span className="status-dot" aria-hidden="true" />
            <span>Tharindu Nimesh</span>
            <span className="hero-intro-divider" aria-hidden="true">
              /
            </span>
            <span>Developer &amp; product builder</span>
          </div>
          <h1 id="hero-heading">
            <span className="hero-line-mask">
              <span className="hero-line-inner">Thoughtful</span>
            </span>
            <span className="hero-line-mask">
              <span className="hero-line-inner">products.</span>
            </span>
            <span className="hero-line-mask">
              <span className="hero-line-inner hero-final-line">
                Built right<span className="accent">.</span>
              </span>
            </span>
          </h1>
          <div className="hero-description">
            <p>
              I design and engineer web and mobile products, from the first user flow to the last
              performance detail. React, Next.js, and Flutter, shaped by a product mindset.
            </p>
            <div className="hero-actions">
              <a className="button button-dark" href="#work">
                <span className="slot-roll">
                  <span className="slot-roll-primary">Explore selected work</span>
                  <span className="slot-roll-clone" aria-hidden="true">
                    Explore selected work
                  </span>
                </span>{" "}
                <Arrow direction="down" />
              </a>
              <a className="text-link" href="#contact">
                <span>Start a conversation</span> <Arrow />
              </a>
            </div>
          </div>
        </div>
        <figure className="hero-portrait">
          <div className="portrait-image-wrap">
            <Image
              src="/images/tharindu-portrait.webp"
              alt="Tharindu Nimesh, rendered in a monochrome pattern of binary digits"
              width={1000}
              height={1000}
              unoptimized
              loading="eager"
              fetchPriority="high"
            />
            <span className="portrait-spotlight" aria-hidden="true" />
            <span className="portrait-index eyebrow" aria-hidden="true">
              The person behind the pixels
            </span>
            <span className="portrait-cross" aria-hidden="true">
              +
            </span>
          </div>
          <figcaption>
            <span>
              Human perspective.
              <br />
              Engineering mindset.
            </span>
            <span className="portrait-location">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="2.8" />
              </svg>
              <span>
                <span className="eyebrow">Based in</span> Matara, Sri Lanka
              </span>
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
