"use client";

import { useState } from "react";

/** YouTube video that loads only when clicked (a picture until then, so the page stays fast). */
export default function LiteYouTube({ id, title, className, copyLink }: { id: string; title: string; className?: string; copyLink?: boolean }) {
  const [on, setOn] = useState(false);
  const [copied, setCopied] = useState(false);
  const url = `https://youtu.be/${id}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // older browsers: copy through a hidden text box
      const t = document.createElement("textarea");
      t.value = url;
      document.body.appendChild(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };
  const player = (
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
  if (!copyLink) return player;
  // "Copy video link" under the video (owner, 2026-12-15: the link could not be copied from the player)
  return (
    <div className="lite-yt-wrap">
      {player}
      <button type="button" className="lite-yt-copy" onClick={copy} aria-live="polite">
        {copied ? "Link copied" : "Copy video link"}
      </button>
    </div>
  );
}
