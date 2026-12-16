"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Arrow } from "./arrow";

type Album = {
  title: string;
  cover: string;
  photos: { src: string; caption: string }[];
};

export function MomentGallery({ albums }: { albums: Album[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const frames = albums.flatMap(({ title, cover, photos }) =>
    photos.length
      ? photos.map((photo) => ({ ...photo, title }))
      : [{ title, src: cover, caption: "Cover illustration" }],
  );
  const current = index === null ? null : frames[index];
  function move(step: number) {
    setIndex((i) => (i === null ? null : (i + step + frames.length) % frames.length));
  }

  return (
    <>
      <div className="moment-grid">
        {albums.map(({ title, cover, photos }, i) => {
          const src = photos[0]?.src ?? cover;
          return (
            <button
              key={title}
              type="button"
              className="moment-album"
              aria-haspopup="dialog"
              onClick={() => {
                setIndex(frames.findIndex((frame) => frame.src === src));
                dialog.current?.showModal();
              }}
            >
              <span className="moment-print">
                <Image
                  src={src}
                  alt=""
                  fill
                  sizes="(max-width: 700px) 94vw, (max-width: 1400px) 31vw, 410px"
                />
                {photos.length === 0 && <span className="moment-grain" />}
              </span>
              <span className="moment-label">
                <span className="eyebrow" aria-hidden="true">
                  0{i + 1}
                </span>
                {title}
                {photos.length > 0 && (
                  <span className="moment-count">
                    {photos.length} {photos.length === 1 ? "photo" : "photos"}
                  </span>
                )}
                <Arrow />
              </span>
            </button>
          );
        })}
      </div>
      <dialog
        ref={dialog}
        data-lenis-prevent
        className="moment-viewer"
        onClose={() => setIndex(null)}
        aria-label="Beyond the code gallery"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") move(1);
          if (e.key === "ArrowLeft") move(-1);
        }}
      >
        <button
          type="button"
          className="moment-close"
          aria-label="Close gallery"
          onClick={() => dialog.current?.close()}
        >
          ×
        </button>
        <div
          className="moment-frame"
          onTouchStart={(e) => {
            const touch = e.touches[0];
            swipe.current = e.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
          }}
          onTouchCancel={() => {
            swipe.current = null;
          }}
          onTouchEnd={(e) => {
            if (swipe.current === null) return;
            const dx = e.changedTouches[0].clientX - swipe.current.x;
            const dy = e.changedTouches[0].clientY - swipe.current.y;
            if (Math.abs(dx) > Math.max(50, Math.abs(dy))) move(dx < 0 ? 1 : -1);
            swipe.current = null;
          }}
        >
          {current && (
            <Image
              key={current.src}
              src={current.src}
              alt={current.caption}
              fill
              sizes="90vw"
              loading="eager"
            />
          )}
        </div>
        <div className="moment-toolbar">
          <button type="button" aria-label="Previous image" onClick={() => move(-1)}>
            <Arrow direction="right" />
          </button>
          <div aria-live="polite" aria-atomic="true">
            {index !== null && current && (
              <>
                <span className="eyebrow">
                  {current.title} · {index + 1} / {frames.length}
                </span>
                <p>{current.caption}</p>
              </>
            )}
          </div>
          <button type="button" aria-label="Next image" onClick={() => move(1)}>
            <Arrow direction="right" />
          </button>
        </div>
      </dialog>
    </>
  );
}
