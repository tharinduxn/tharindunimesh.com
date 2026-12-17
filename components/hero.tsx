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
            Human perspective.
            <br />
            Engineering mindset.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
