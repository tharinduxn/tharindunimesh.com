import { readdirSync } from "node:fs";
import { join } from "node:path";
import { MomentGallery } from "./moment-gallery";
import "@/app/styles/moments.css";

const albums = [
  { folder: "ieee", title: "IEEE" },
  { folder: "events", title: "Events" },
  { folder: "university", title: "University life" },
];

export function Moments() {
  const collections = albums.map(({ folder, title }) => {
    const directory = join(process.cwd(), "public", "images", "moments", folder);
    const photos = readdirSync(directory, { withFileTypes: true })
      .filter(
        (file) =>
          file.isFile() &&
          !file.name.startsWith(".") &&
          /\.(jpe?g|webp|png|avif)$/i.test(file.name),
      )
      .map((file) => file.name)
      .sort((a, b) => a.localeCompare(b, "en", { numeric: true }))
      .map((name) => ({
        src: `/images/moments/${folder}/${encodeURIComponent(name)}`,
        caption: name
          .replace(/\.[^.]+$/, "")
          .replace(/^\d+[-_ ]+/, "")
          .replace(/[-_]+/g, " "),
      }));
    return { title, photos, cover: `/images/moments/${folder}.svg` };
  });

  return (
    <section id="moments" aria-labelledby="moments-heading" className="container section moments">
      <header className="section-intro">
        <div className="section-label eyebrow">Moments</div>
        <h2 className="section-heading" id="moments-heading">
          Beyond the{" "}
          <span className="muted">
            code<span className="accent">.</span>
          </span>
        </h2>
      </header>
      <MomentGallery albums={collections} />
    </section>
  );
}
