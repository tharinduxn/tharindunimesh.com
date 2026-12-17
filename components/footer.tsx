import Link from "next/link";
import { FooterCoast } from "./footer-coast";
import { FooterScene } from "./footer-motion";
import { Arrow } from "./arrow";
import { FooterLiveTime } from "./footer-live-time";

const footerLinks = [
  { href: "/#about", label: "About" },
  { href: "/#expertise", label: "Expertise" },
  { href: "/#approach", label: "Approach" },
  { href: "/#work", label: "Work" },
  { href: "/#journey", label: "Journey" },
  { href: "/#contact", label: "Contact" },
];

const socialLinks = [
  { href: "https://github.com/tharinduxn", label: "GitHub", external: true },
  { href: "https://linkedin.com/in/tharinduxn", label: "LinkedIn", external: true },
  { href: "mailto:tharinduxn@gmail.com", label: "Email", external: false },
];

function LinkLabel({ children }: { children: string }) {
  return (
    <span className="slot-roll">
      <span className="slot-roll-primary">{children}</span>
      <span className="slot-roll-clone" aria-hidden="true">
        {children}
      </span>
    </span>
  );
}

export function Footer() {
  return (
    <footer className="footer-wrap">
      <div className="footer-sky">
        <div className="footer-top container">
          <div className="footer-place eyebrow">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <ellipse cx="12" cy="12" rx="4.5" ry="10" />
              <path d="M2 12h20M4 6.5q8 3 16 0M4 17.5q8-3 16 0" />
            </svg>
            <span>My local time</span>
            <FooterLiveTime />
          </div>

          <nav className="footer-nav" aria-label="Footer navigation">
            {footerLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                <LinkLabel>{link.label}</LinkLabel>
              </Link>
            ))}
          </nav>

          <a className="footer-return" href="#main-content" aria-label="Back to top">
            <span>Back to top</span>
            <svg width="44" height="44" viewBox="0 0 44 44" fill="none" aria-hidden="true">
              <path d="M22 31V13m-8 8 8-8 8 8" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </a>
        </div>

        <div className="footer-signature container">
          <a href="#main-content" aria-label="Tharindu Nimesh — back to top" data-cursor="Top ↑">
            {Array.from("tharindu.").map((letter) => (
              <span key={letter} aria-hidden="true">
                {letter}
              </span>
            ))}
          </a>
        </div>

        <FooterScene>
          <div className="footer-sun" />
          <svg className="footer-gulls" viewBox="0 0 180 70" fill="currentColor">
            {[
              "translate(0 0)",
              "translate(52 32) rotate(-10) scale(.75)",
              "translate(93 9) rotate(12) scale(.55)",
              "translate(127 48) rotate(-9) scale(.45)",
              "translate(162 26) scale(.36)",
            ].map((position) => (
              <g key={position} transform={position}>
                <path d="M17 14Q11 7 0 5Q10 3 17 9Z" />
                <path d="M16 9Q19 1 33 0Q21 3 17 14Z" />
              </g>
            ))}
          </svg>
          <FooterCoast />
        </FooterScene>
      </div>

      <div className="footer-bottom container">
        <span className="eyebrow">© 2026 Tharindu Nimesh</span>
        <span className="footer-motto">Built for people. Shaped to last.</span>
        <ul className="footer-socials" aria-label="Social links">
          {socialLinks.map((item) => (
            <li key={item.label}>
              <a
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
              >
                <LinkLabel>{item.label}</LinkLabel>
                {item.external && <span className="sr-only"> (opens in a new tab)</span>}
                <Arrow />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
