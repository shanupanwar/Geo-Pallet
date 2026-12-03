"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { T } from "./ServiceStoryScene";
import styles from "./ServiceStory.module.css";

const ServiceStoryScene = dynamic(() => import("./ServiceStoryScene"), { ssr: false });

/** The everyday 4-way pallet (the custom frame pallet has a hole in the middle: wrong under forks and a load). */
const MODEL = "/models/four-way-pallet.glb?v=2026-11-30d";

type Key = Exclude<keyof typeof T, "intro" | "end">;

/** One line per service, in the order the pallet goes through them. Only facts the owner gave us. */
const STEPS: { key: Key; label: string; title: string; text: string; href: string; more: string }[] = [
  {
    key: "make",
    label: "Manufacturing",
    title: "Nailed together on our automated line.",
    text: "New wooden pallets built in our Surrey and Langley yards, on our new automated nailing line: the same pallet, every time.",
    href: "/custom-pallets-british-columbia/",
    more: "See our pallets",
  },
  {
    key: "stock",
    label: "Pallet supply",
    title: "In stock, ready when you are.",
    text: "Standard pallets from stock in 1–2 business days. Custom builds in 1–2 weeks.",
    href: "#ordering",
    more: "How ordering works",
  },
  {
    key: "handle",
    label: "Custom pallets",
    title: "Built for your forklift, racking and load.",
    text: "Any size from 1 × 2 ft up to 8 × 30 ft. Tell us the weight and how you handle it, and we build to it.",
    href: "/custom-pallets-british-columbia/#custom",
    more: "Custom pallets",
  },
  {
    key: "pack",
    label: "Wood packaging",
    title: "Built around your product.",
    text: "Crates, skids and cribbing made to your product’s length, width and height, so it fits and stays put.",
    href: "#packaging",
    more: "Wood packaging",
  },
  {
    key: "heat",
    label: "Heat treatment",
    title: "Approved for export.",
    text: "Heat-treated pallets and crates with the ISPM 15 mark, ready for sea and air shipments across the world.",
    href: "#heat",
    more: "About ISPM 15",
  },
  {
    key: "heavy",
    label: "Heavy goods",
    title: "Carries whatever comes.",
    text: "Skids, cribbing and heavy-duty pallets for machinery and heavy loads, built for the weight you give us.",
    href: "#packaging",
    more: "Heavy-duty packaging",
  },
  {
    key: "ship",
    label: "Logistics",
    title: "On our own truck.",
    text: "Delivery with our own trucks across the Lower Mainland and U.S. border areas. Freight partners for large orders.",
    href: "#delivery",
    more: "Delivery and freight",
  },
];

/**
 * Services page top: one pallet goes through every service as the visitor scrolls (3D scene in
 * ServiceStoryScene), with a numbered list of the services on the left and the current one's text.
 * Every service's text is in the page (good for Google and screen readers); only the current one is shown.
 */
export default function ServiceStory({ title }: { title: string }) {
  const section = useRef<HTMLElement>(null);
  const [p, setP] = useState(0);
  const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      setP(total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  /** 0 → 1 → 0 across a scene, with short fades at both ends */
  const showFor = (a: number, b: number, fade = 0.015) =>
    Math.min(1, Math.max(0, (p - a) / fade)) * Math.min(1, Math.max(0, (b - p) / fade));
  const intro = p < T.intro[1] ? 1 : showFor(-1, T.intro[1] + 0.012);
  const end = showFor(T.end[0] + 0.03, 2);
  const current = STEPS.findIndex((s) => p >= T[s.key][0] && p < T[s.key][1]);
  const list = showFor(T.make[0] - 0.01, T.ship[1] + 0.01);
  const heat = showFor(0.55, 0.65);
  const pack = showFor(0.475, 0.52);

  /** jump to the middle of a scene (the list on the left works as a menu) */
  const go = (key: Key) => {
    const el = section.current;
    if (!el) return;
    const [a, b] = T[key];
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (el.offsetHeight - window.innerHeight) * (a + (b - a) * 0.55), behavior: "smooth" });
  };

  return (
    <section ref={section} className={styles.story} aria-labelledby="services-title">
      <div className={styles.stage}>
        <ServiceStoryScene model={`${base}${MODEL}`} p={p} className={styles.canvas} />
        <div className={styles.heat} style={{ opacity: heat }} aria-hidden="true" />

        <div className={styles.intro} style={{ opacity: intro }}>
          <p className={styles.kicker}>Our services</p>
          <h1 id="services-title" className={styles.title}>
            {title}
          </h1>
          <p className={styles.sub}>From our nailing line to your dock: one pallet, every service.</p>
        </div>

        <nav className={styles.list} style={{ opacity: list }} aria-label="Our services">
          <ol>
            {STEPS.map((s, i) => (
              <li key={s.key}>
                <button type="button" className={i === current ? styles.on : undefined} aria-current={i === current ? "step" : undefined} onClick={() => go(s.key)} tabIndex={list > 0.5 ? 0 : -1}>
                  <span>0{i + 1}</span>
                  {s.label}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        {STEPS.map((s, i) => {
          const o = showFor(T[s.key][0] + 0.008, T[s.key][1] - 0.004);
          return (
            <article key={s.key} className={styles.card} style={{ opacity: o }} aria-hidden={o < 0.5}>
              <p className={styles.no}>
                0{i + 1} · {s.label}
              </p>
              <h2 className={styles.cardTitle}>{s.title}</h2>
              <p>{s.text}</p>
              <Link href={s.href} className={styles.more} tabIndex={o > 0.5 ? 0 : -1}>
                {s.more} →
              </Link>
            </article>
          );
        })}

        <p className={styles.readout} style={{ opacity: heat }} aria-hidden="true">
          <span>Core temperature</span>
          56 °C · 30 min
        </p>
        <p className={styles.readout} style={{ opacity: pack }} aria-hidden="true">
          <span>Built to your size</span>
          L × W × H
        </p>

        <div className={styles.end} style={{ opacity: end }} aria-hidden={end < 0.5}>
          <p className={styles.title}>
            Around the clock.
            <br />
            <span className="gold">Around the world.</span>
          </p>
          <p className={styles.sub}>Call us 24/7. Our pallets carry your goods from British Columbia to the world.</p>
        </div>

        <p className={styles.hint} style={{ opacity: p < 0.04 ? 1 : 0 }} aria-hidden="true">
          Keep scrolling
        </p>
      </div>
    </section>
  );
}
