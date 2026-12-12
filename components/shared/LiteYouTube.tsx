"use client";

import { useState } from "react";

/** YouTube video that loads only when clicked (a picture until then, so the page stays fast). */
export default function LiteYouTube({ id, title, className }: { id: string; title: string; className?: string }) {
  const [on, setOn] = useState(false);
  return (
    <div className={`lite-yt ${className || ""}`}>
      {on ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          // Same permissions as YouTube's own embed code: full screen, "Copy link" (clipboard), Share, and the
          // YouTube logo opening youtube.com all need these (owner found them not working, 2026-12-08).
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <button type="button" onClick={() => setOn(true)} aria-label={`Play video: ${title}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt={`Video: ${title}`} loading="lazy" width={480} height={360} />
          <span className="lite-yt-play" aria-hidden="true" />
        </button>
      )}
      <noscript>
        <a href={`https://www.youtube.com/watch?v=${id}`}>{title}</a>
      </noscript>
    </div>
  );
}
