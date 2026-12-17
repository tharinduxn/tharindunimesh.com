import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "lenis/dist/lenis.css";
import "./styles/projects.css";
import "./styles/story.css";
import "./styles/experience.css";
import "./styles/expertise.css";
import "./styles/process.css";
import "./styles/contact.css";
import "./styles/footer.css";
import "./styles/navigation.css";
import "./styles/intro.css";
import "./styles/creative-motion.css";
import { Footer } from "@/components/footer";
import { CreativeCursor } from "@/components/creative-cursor";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

// The animation and its skip controls must work before React hydrates.
const introSessionGate = `(() => {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  if (location.pathname !== "/" || location.hash || motion.matches || scrollY > 0) return;
  const root = document.documentElement;
  const key = "tharinduxn-intro-seen";
  try {
    if (sessionStorage.getItem(key) === "true") {
      root.classList.add("intro-seen");
      return;
    }
  } catch {}

  root.classList.add("intro-playing");
  const width = innerWidth;
  const controller = new AbortController();
  const options = { signal: controller.signal, passive: true };
  function finish() {
    controller.abort();
    clearTimeout(deadline);
    root.classList.replace("intro-playing", "intro-seen");
    try { sessionStorage.setItem(key, "true"); } catch {}
  }

  // Allow 350ms beyond the 4.25s sequence if animation events stall.
  const deadline = setTimeout(finish, 4600);
  for (const event of ["keydown", "scroll", "click"]) {
    window.addEventListener(event, finish, options);
  }
  motion.addEventListener("change", finish, options);
  window.addEventListener("resize", () => {
    if (innerWidth !== width) finish();
  }, options);
  document.addEventListener("animationend", event => {
    if (event.animationName === "intro-stage") finish();
  }, options);
})();`;

export const metadata: Metadata = {
  title: {
    default: "tharinduxn",
    template: "%s — Tharindu Nimesh",
  },
  description:
    "Thoughtful digital products, built right. Tharindu Nimesh designs and builds web and mobile products with React, Next.js, and Flutter.",
  openGraph: {
    title: "Tharindu Nimesh — Developer & Product Builder",
    description:
      "Thoughtful digital products, built right. Selected web and mobile work engineered with React, Next.js, TypeScript, and Flutter.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Tharindu Nimesh — Developer & Product Builder",
    description:
      "Thoughtful digital products, built right. Selected web and mobile work engineered with React, Next.js, TypeScript, and Flutter.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <script id="intro-session" dangerouslySetInnerHTML={{ __html: introSessionGate }} />
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <CreativeCursor />
        {children}
        <Footer />
      </body>
    </html>
  );
}
