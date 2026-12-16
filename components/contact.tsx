import { publicEmail } from "@/lib/contact";
import { ContactForm } from "./contact-form";
import { CopyEmail } from "./copy-email";

const socialLinks = [
  {
    name: "GitHub",
    href: "https://github.com/tharinduxn",
    path: "M12 .7a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.55v-2.14c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.72.08-.7.08-.7 1.16.08 1.77 1.18 1.77 1.18 1.03 1.76 2.7 1.25 3.36.96.1-.74.4-1.25.73-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05a4.45 4.45 0 0 1 1.18 3.09c0 4.41-2.69 5.38-5.25 5.67.42.36.78 1.06.78 2.14v3.15c0 .3.21.66.79.55A11.5 11.5 0 0 0 12 .7Z",
  },
  {
    name: "LinkedIn",
    href: "https://linkedin.com/in/tharinduxn",
    path: "M3 1.5h18A1.5 1.5 0 0 1 22.5 3v18a1.5 1.5 0 0 1-1.5 1.5H3A1.5 1.5 0 0 1 1.5 21V3A1.5 1.5 0 0 1 3 1.5ZM6.3 4.3a1.85 1.85 0 1 0 0 3.7 1.85 1.85 0 1 0 0-3.7ZM4.7 9.6v10h3.2v-10ZM10 9.6v10h3.1v-5c0-1.35.26-2.6 1.92-2.6 1.63 0 1.66 1.5 1.66 2.7v4.9h3.1v-5.5c0-2.7-.58-4.76-3.7-4.76-1.5 0-2.5.82-2.94 1.6H13V9.6Z",
  },
  {
    name: "WhatsApp",
    href: "https://wa.me/94756364404",
    path: "M1 23l1.55-5.64A10.94 10.94 0 1 1 6.7 21.5Zm5.99-3.49a9.1 9.1 0 1 0-2.45-2.39L3.6 20.4ZM8.43 6.85c-.27 0-.56.08-.82.37-.34.37-1.06 1.05-1.06 2.45 0 1.43 1.06 2.83 1.22 3.02.15.2 2.05 3.2 5.08 4.38 2.49.97 3.04.7 3.63.47.67-.26 1.66-1.06 1.88-1.83.22-.75.22-1.39.15-1.52-.07-.12-.25-.19-.55-.34l-2.16-1.02c-.3-.1-.5-.15-.7.15l-1 1.22c-.18.2-.37.23-.67.08a8.25 8.25 0 0 1-3.43-3c-.19-.32 0-.47.14-.62.44-.5.8-.94.85-1.22.05-.22-.02-.39-.1-.55L9.9 7.35c-.2-.47-.41-.5-.68-.5Z",
  },
];

export function Contact() {
  return (
    <section id="contact" className="contact-section" aria-labelledby="contact-heading">
      <div className="container section contact-grid">
        <div className="contact-info">
          <div className="section-label eyebrow">Get in touch</div>
          <div className="contact-top">
            <h2 id="contact-heading">
              <span className="contact-line-1">Have an idea?</span>
              <br />
              <span className="contact-line-2">
                Let’s make it real<span className="accent">.</span>
              </span>
            </h2>
          </div>
          <p className="contact-description">
            Building a product, hiring for your team, or just curious about my work? I’d love to
            hear from you.
          </p>
        </div>

        <div className="contact-card" data-reveal>
          <div className="contact-recipient">
            <div>
              <span className="eyebrow">To</span>
              <h3>Tharindu Nimesh</h3>
              <p>Matara, Sri Lanka</p>
            </div>
            <CoastalStamp />
          </div>
          <ContactForm />
        </div>

        <div className="contact-links">
          <div className="contact-email">
            <a href={`mailto:${publicEmail}`}>{publicEmail}</a>
            <CopyEmail />
          </div>
          <div className="contact-socials">
            {socialLinks.map(({ name, href, path }) => (
              <a
                key={name}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${name} (opens in a new tab)`}
                title={name}
              >
                <svg
                  width="21"
                  height="21"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path fillRule="evenodd" d={path} />
                </svg>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function CoastalStamp() {
  return (
    <svg className="contact-stamp" width="132" height="96" viewBox="0 0 132 96" aria-hidden="true">
      <g transform="rotate(8 88 48)">
        <rect
          x="57"
          y="6"
          width="66"
          height="84"
          rx="1"
          fill="#f2e1cf"
          stroke="#b96449"
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />
        <path fill="#e8baa0" d="M62 11h56v60H62z" />
        <circle cx="83" cy="41" r="12" fill="#fff0cb" />
        <path
          fill="none"
          stroke="#813d29"
          strokeLinecap="round"
          d="M69 26q3-1 5 2 0-3 4-4m-1-5q2 0 3 2 1-3 4-3"
        />
        <path fill="#b95c3b" d="M62 52h56v19H62z" />
        <path d="M62 55h14m3 0h10m-16 3h12m-4 3h8m-26 2h12m-5 4h14m6 0h16" stroke="#f9cfab" />
        <path d="m95 55 3-25h7l3 25z" fill="#fff1d3" stroke="#653528" />
        <path d="M101 30h4l3 25h-5z" fill="#d99572" />
        <path
          fill="#673428"
          d="M97 30h9v2h-9zM96 24l5.5-4 5.5 4zM100 36h2v4h-2zM100 45h2v4h-2zM85 59l9-5 15-1 9-5v15l-15-2-10 1z"
        />
        <path d="M101.5 17v4m-3 9v-5h6v5m-9-1h12" stroke="#673428" fill="none" />
        <text
          x="90"
          y="83"
          textAnchor="middle"
          fontFamily="monospace"
          fontSize="8"
          letterSpacing="1"
          fill="#8d3a29"
        >
          SRI LANKA
        </text>
      </g>
      <g stroke="#534337" fill="none" opacity=".56">
        {[0, 6, 12, 18].map((y) => (
          <path key={y} transform={`translate(0 ${y})`} d="M2 40c14-12 29 11 45 0s27 7 40 0" />
        ))}
      </g>
    </svg>
  );
}
