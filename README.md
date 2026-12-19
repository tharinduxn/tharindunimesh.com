<p align="center">
  <img src="docs/images/readme-cover.svg" alt="Tharindu Nimesh — Thoughtful products. Built right. An editorial portfolio for design and engineering." width="100%" />
</p>

<p align="center">
  A personal portfolio by <strong>Tharindu Nimesh</strong>.<br />
  Warm typography, considered interactions, and the stories behind the work.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-1c1d1a?style=flat-square&amp;logo=nextdotjs&amp;logoColor=f6f4ee" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/TypeScript-5-1c1d1a?style=flat-square&amp;logo=typescript&amp;logoColor=f6f4ee" alt="TypeScript 5" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-1c1d1a?style=flat-square&amp;logo=tailwindcss&amp;logoColor=f6f4ee" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/Motion-GSAP_%2B_Framer-9e3e28?style=flat-square" alt="Motion with GSAP and Framer Motion" />
</p>

<p align="center">
  <a href="#the-experience">The experience</a> ·
  <a href="#run-locally">Run locally</a> ·
  <a href="#make-it-yours">Make it yours</a> ·
  <a href="#show-some-support">Leave a star</a>
</p>

---

## The experience

This portfolio brings together my web and mobile projects, the decisions behind them, and my path as a developer and product builder.

The visual language pairs warm ivory surfaces with charcoal type and terracotta accents. Large editorial headings give the work room to breathe. The coastal illustration in the footer echoes the sunrise that opens the site.

![Desktop preview of Tharindu Nimesh’s portfolio, showing the editorial hero and portrait](docs/images/portfolio-preview.png)

- **A personal entrance.** My name rises above the horizon. As sunlight spreads across the page, the same lettering glides into the top-left corner and becomes the home link.
- **One introduction per tab session.** Tap, scroll, or press a key to skip the intro. Refreshes, links to specific sections, and reduced-motion visits go straight to the page.
- **Stories behind the projects.** Dedicated case studies cover the problem, goal, process, solution, and outcome for Everlife Weddings, Go Surf Sri Lanka, and Internly.
- **A complete personal story.** About, expertise, approach, and journey sections connect the projects to the person building them.
- **Motion with room to breathe.** Section reveals, image movement, and desktop scrolling are paired with reduced-motion support and native touch scrolling.
- **A direct way to connect.** A contact form sends messages through Resend. Visitors can also copy the email address or open their mail app.

Core content and navigation remain available with JavaScript disabled. Internly’s authored device visual is labeled as an **interface study**; asset sources are recorded in [the asset notes](docs/ASSETS.md).

## Under the surface

| Layer         | Built with                                                                             |
| ------------- | -------------------------------------------------------------------------------------- |
| Application   | Next.js App Router, React, TypeScript                                                  |
| Visual system | Tailwind CSS, section stylesheets, Geist Sans and Geist Mono                           |
| Animation     | CSS for the intro, GSAP for imagery, Web Animations API for reveals and page entrances |
| Scrolling     | Lenis on supported desktop interactions, native scrolling on touch devices             |
| Checks        | ESLint, Prettier, TypeScript, Playwright, axe, Lighthouse                              |

The portfolio runs without a database. The contact form needs a server-side Resend key for email delivery.

## Run locally

Install Node.js and the pnpm version pinned in [`package.json`](package.json), then:

```bash
git clone https://github.com/tharinduxn/tharindunimesh.com.git tharindunimesh
cd tharindunimesh
pnpm install
pnpm dev
```

Open [localhost:3000](http://localhost:3000).

For a production build:

```bash
pnpm build
pnpm start
```

## Contact email

Copy [`.env.example`](.env.example) to `.env.local` if the file doesn't exist. Set the same variables on your host and restart the app after changing them.

- Set `RESEND_API_KEY` to a Resend sending key. Keep it private and server-side.
- Set `RESEND_FROM_EMAIL` to a bare sender address on your [verified domain](https://resend.com/domains). The [Resend test sender](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain) can only send to the email address on your Resend account.
- Set `CONTACT_TO_EMAIL` to your inbox. It defaults to the public portfolio address.

The [server action](app/contact-action.ts) sends the inquiry to your inbox. Once Resend accepts it, the app sends a separate [HTML and plain-text confirmation](lib/contact-email.ts) to the visitor. Use a verified sender to reach visitors. Replies to the inquiry go to the visitor, and replies to the confirmation go to the public portfolio address. The confirmation omits form content and the private inbox address. If it fails, the inquiry stays marked as sent. Without a key, visitors can still use the direct email link.

### Contact form spam protection

1. Create a [Cloudflare Turnstile widget](https://dash.cloudflare.com/?to=/:account/turnstile) in **Managed** mode. Allow only the hostnames that serve the portfolio. Use a separate widget for local development.
2. Set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` to the public site key and `TURNSTILE_SECRET_KEY` to its private secret in the hosting environment. Keep the secret server-side. Rebuild and redeploy whenever the public key changes.
3. Submit a test message on your domain. Check the inbox and Resend delivery log. The form loads Turnstile on focus and displays a challenge only when needed. The server checks the result, hostname and action before sending.

Both keys blank disables Turnstile. Setting only one key blocks submissions. The hidden spam trap, validation and ten-minute limits still apply without Turnstile. Each server process allows three attempts per email address, six per Vercel client IP and twenty in total. For multiple instances, add a shared rate limit for contact POST requests on your host. These controls cover the form only. The public email address remains visible.

## Make it yours

If this gives you an idea for your own portfolio, start with the story you want to tell: who you are, what you have built, and how you approach a problem. These are the places to explore:

| Change                                    | Start here                                                                                                   |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Page sections and their order             | [`app/page.tsx`](app/page.tsx)                                                                               |
| Colors, typography, and spacing           | [`app/globals.css`](app/globals.css)                                                                         |
| Individual section styling                | [`app/styles/`](app/styles/)                                                                                 |
| Portrait, introduction, and personal copy | [`components/hero.tsx`](components/hero.tsx), [`components/about.tsx`](components/about.tsx)                 |
| Intro choreography and appearance         | [`components/intro-loader.tsx`](components/intro-loader.tsx), [`app/styles/intro.css`](app/styles/intro.css) |
| First-paint intro gate and metadata       | [`app/layout.tsx`](app/layout.tsx)                                                                           |
| Projects and case-study content           | [`lib/projects.ts`](lib/projects.ts)                                                                         |
| Case-study page structure                 | [`app/work/[slug]/page.tsx`](app/work/%5Bslug%5D/page.tsx)                                                   |
| Portrait and project images               | [`public/images/`](public/images/)                                                                           |
| Contact details and social links          | [`components/contact.tsx`](components/contact.tsx), [`components/footer.tsx`](components/footer.tsx)         |

For your own portfolio, use your own writing, portrait, and project imagery. See [asset sources](docs/ASSETS.md) for the original materials.

<details>
<summary><strong>Development commands and project notes</strong></summary>

Run browser checks with a local server running. They use an installed Chrome browser by default; set `QA_BROWSER=msedge` to use Edge.

| Command                  | Purpose                                                           |
| ------------------------ | ----------------------------------------------------------------- |
| `pnpm typecheck`         | Generate route types and check TypeScript                         |
| `pnpm lint`              | Check source with ESLint                                          |
| `pnpm format:check`      | Check formatting                                                  |
| `pnpm format`            | Format maintained source and documentation                        |
| `pnpm test:browser`      | Check responsive layouts, images, anchors, and accessibility      |
| `pnpm test:contact`      | Test the production build with simulated Resend responses         |
| `pnpm test:interactions` | Check keyboard navigation, menus, and clipboard feedback          |
| `pnpm test:motion`       | Check motion behavior, navigation, and content without JavaScript |
| `pnpm audit:lighthouse`  | Generate local performance and accessibility reports              |

Browser checks use `http://127.0.0.1:3000` by default. Set `QA_URL` to target another local preview. Screenshots and reports are written to the ignored `.qa/` directory. Run Lighthouse separately from other resource-intensive checks.

Read the [design blueprint](docs/REDESIGN.md), [dated validation record](docs/VALIDATION.md), and [asset notes](docs/ASSETS.md) for the decisions and evidence behind the build.

</details>

## Show some support

If this portfolio inspired an idea or helped you with your own build, **[give the repository a star](https://github.com/tharinduxn/tharindunimesh.com)**. It’s a small way to support the work and help others discover it.

Found a rough edge or have a thoughtful suggestion? [Open an issue](https://github.com/tharinduxn/tharindunimesh.com/issues). I’d love to see what you create, too.

---

<p align="center">
  Built with care by <a href="https://github.com/tharinduxn"><strong>Tharindu Nimesh</strong></a><br />
  <a href="mailto:tharinduxn@gmail.com">Email</a> · <a href="https://linkedin.com/in/tharinduxn">LinkedIn</a> · <a href="https://github.com/tharinduxn">GitHub</a>
</p>
