import Link from "next/link";
import { FooterEclipseStage, FooterLiveTime } from "./footer-wordmark";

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

export function Footer() {
  return (
    <footer className="footer-wrap">
      <span className="footer-horizon-crest" aria-hidden="true" />

      <div className="footer-curtain-inner">
        <div className="footer-top-whisper container">
          <div className="footer-place eyebrow">
            <span className="footer-ember-dot" aria-hidden="true" />
            <span>Matara, Sri Lanka</span>
            <span className="footer-whisper-sep" aria-hidden="true">
              ·
            </span>
            <FooterLiveTime />
          </div>

          <nav className="footer-nav" aria-label="Footer navigation">
            {footerLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                <span className="slot-roll">
                  <span className="slot-roll-primary">{link.label}</span>
                  <span className="slot-roll-clone" aria-hidden="true">
                    {link.label}
                  </span>
                </span>
              </Link>
            ))}
          </nav>
        </div>

        <FooterEclipseStage />

        <div className="footer-bottom container">
          <span className="eyebrow footer-copyright">
            © 2026 Tharindu Nimesh · Crafted with care
          </span>

          <ul className="footer-socials" aria-label="Social links">
            {socialLinks.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noopener noreferrer" : undefined}
                >
                  <span className="slot-roll">
                    <span className="slot-roll-primary">{item.label}</span>
                    <span className="slot-roll-clone" aria-hidden="true">
                      {item.label}
                    </span>
                  </span>
                  {item.external && <span className="sr-only"> (opens in a new tab)</span>}
                  <span className="footer-social-arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
