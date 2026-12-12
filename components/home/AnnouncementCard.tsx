"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ANNOUNCEMENT } from "@/content/data/announcement";
import Icon from "@/components/shared/Icon";
import styles from "./AnnouncementCard.module.css";

const KEY = "geo-announcement-closed";

/**
 * Small corner card for news and updates (homepage only). It slides in 4 seconds after the page opens and
 * stays until the visitor clicks the cross or "Read the update". Closing it hides it for the rest of that
 * visit only: on every new visit it shows again (owner, 2026-12-12). Nothing is sent anywhere; the
 * "closed" note stays in the visitor's own browser tab and is gone when they leave.
 */
export default function AnnouncementCard() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!ANNOUNCEMENT.active) return;
    let closed = "";
    try {
      closed = sessionStorage.getItem(KEY) || "";
    } catch {}
    if (closed === ANNOUNCEMENT.id) return;
    const t = setTimeout(() => setShow(true), 4000);
    return () => clearTimeout(t);
  }, []);

  const close = () => {
    setShow(false);
    try {
      sessionStorage.setItem(KEY, ANNOUNCEMENT.id);
    } catch {}
  };

  if (!ANNOUNCEMENT.active) return null;

  return (
    <aside className={`${styles.card} ${show ? styles.in : ""}`} aria-label="Announcement" hidden={!show}>
      <p className={styles.label}>
        <span className={styles.dot} aria-hidden="true" />
        {ANNOUNCEMENT.label}
      </p>
      <p className={styles.title}>{ANNOUNCEMENT.title}</p>
      <p className={styles.text}>{ANNOUNCEMENT.text}</p>
      <Link href={ANNOUNCEMENT.href} className={styles.link} onClick={close}>
        {ANNOUNCEMENT.linkText} <Icon name="arrowRight" />
      </Link>
      <button type="button" className={styles.close} onClick={close} aria-label="Close announcement">
        <svg viewBox="0 0 14 14" aria-hidden="true">
          <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>
    </aside>
  );
}
