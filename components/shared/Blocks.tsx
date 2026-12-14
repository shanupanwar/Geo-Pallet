import Image from "next/image";
import Link from "next/link";
import { GOOGLE_PROFILES, TESTIMONIALS, googleLinks, type Location } from "@/content/data/testimonials";
import { BadgeDollarSign, ClipboardList, Factory, MessageSquareText, Truck } from "lucide-react";
import { BUSINESS, MEMBERSHIPS } from "@/lib/site";
import Icon from "./Icon";
import QuoteForm from "@/components/forms/QuoteForm";
import styles from "./Blocks.module.css";

/* Reusable page sections shared by several pages. All render as plain HTML (no JavaScript). */

export { default as Eyebrow } from "./Eyebrow";
import Eyebrow from "./Eyebrow";

/**
 * Customer reviews: text + gold Google rating on the left, real Google reviews sliding slowly
 * upward on the right (pauses on hover). CSS only; people who prefer less motion get a still list.
 */
export function Testimonials({ intro, title = "Our success, echoed by our clients" }: { intro: string; title?: string }) {
  const items = [...TESTIMONIALS, ...TESTIMONIALS];
  const locations = Object.keys(GOOGLE_PROFILES) as Location[];
  const total = locations.reduce((n, l) => n + GOOGLE_PROFILES[l].count, 0);
  return (
    <section className={`section ${styles.testimonials}`} aria-labelledby="reviews-title">
      <div className={`container ${styles.testiGrid}`}>
        <div className={`${styles.testiIntro} reveal`}>
          <Eyebrow>Testimonials</Eyebrow>
          <h2 id="reviews-title" className={styles.testiTitle}>{title}</h2>
          <p className={styles.testiLead}>{intro}</p>
          <div className={styles.rating}>
            <span className={styles.ratingTop}>
              <Icon name="google" className={styles.ratingG} />
              <span className={styles.ratingStars} aria-hidden="true">★★★★★</span>
              <strong>{total} Google reviews</strong>
            </span>
            <span className={styles.ratingLocs}>
              {locations.map((loc) => (
                <a key={loc} href={googleLinks(loc).reviews} target="_blank" rel="noopener" className={styles.ratingLoc}>
                  {loc} <b>{GOOGLE_PROFILES[loc].rating.toFixed(1)}</b>
                  <span className="sr-only"> stars, read reviews on Google</span>
                </a>
              ))}
            </span>
          </div>
        </div>
        <div className={styles.viewport} tabIndex={0} aria-label="Customer reviews from Google (hover to pause)">
          <div className={styles.track}>
            {items.map((t, i) => (
              // the second set only makes the loop endless: hidden from screen readers and not focusable (read once)
              <figure key={i} className={styles.review} aria-hidden={i >= TESTIMONIALS.length ? true : undefined} inert={i >= TESTIMONIALS.length || undefined}>
                <div className={styles.reviewTop}>
                  <span className={styles.stars} aria-label="5 out of 5 stars">★★★★★</span>
                  <span className={styles.reviewTag}>
                    <Icon name="google" /> {t.location}
                  </span>
                </div>
                <blockquote>“{t.text}”</blockquote>
                <figcaption>{t.name}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** "Members of": two compact association cards. The whole card is the link. */
export function Members({ title = "Members of", centered = false }: { title?: string; centered?: boolean }) {
  const orgs = MEMBERSHIPS;
  return (
    <section className={`${styles.members} ${centered ? styles.membersCentered : ""}`} aria-labelledby="members-title">
      <div className={`container ${styles.membersGrid}`}>
        <div>
          <Eyebrow>Industry associations</Eyebrow>
          <h2 id="members-title" className={styles.membersTitle}>{title}</h2>
        </div>
        <ul className={styles.memberCards}>
          {orgs.map((o) => (
            <li key={o.name}>
              <a href={o.url} target="_blank" rel="noopener" className={styles.member}>
                <span className={styles.memberLogo}>
                  <Image src={o.logo} alt={`${o.name} logo`} width={o.w} height={o.h} />
                </span>
                <span className={styles.memberText}>
                  <strong>{o.short}</strong>
                  <span>{o.name}</span>
                  <span className={styles.memberLink}>
                    Visit website <Icon name="external" />
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/**
 * Quote section (homepage, anchor #form): what happens in 3 simple steps, then the short form.
 * Focused on getting a price, not on contact details.
 */
export function QuoteSection({ title = "Let’s Get Moving" }: { title?: string }) {
  const steps = [
    { icon: ClipboardList, title: "Tell us what you need", text: "Pallet type, quantity and delivery area. It only takes a minute." },
    { icon: BadgeDollarSign, title: "Get your price", text: "Our team will contact you shortly with details." },
    // owner, 2026-12-15: a production step between price and delivery
    { icon: Factory, title: "Production", text: "Once you approve the price, we build your pallets in our Surrey and Langley yards." },
    { icon: Truck, title: "We deliver", text: "Pallet delivery across the Lower Mainland and U.S. border areas." },
  ];
  return (
    <section className={`section ${styles.quote}`} id="form" aria-labelledby="quote-title">
      <div className={`container ${styles.quoteWrap}`}>
        <div className={`${styles.quoteHeader} reveal`}>
          <Eyebrow>Quote Now</Eyebrow>
          <h2 id="quote-title" className={styles.quoteTitle}>{title}</h2>
          <p className={styles.quoteLead}>We’ve got the inventory, the logistics, and the reliability you’ve been missing.</p>
        </div>
        <ol className={styles.steps}>
          {steps.map((st, i) => (
            <li key={st.title} className="reveal">
              <span className={styles.stepIcon} aria-hidden="true">
                <st.icon strokeWidth={1.5} />
                <b>{i + 1}</b>
              </span>
              <h3>{st.title}</h3>
              <p>{st.text}</p>
            </li>
          ))}
        </ol>
        {/* Plain text-message link: opens the visitor's own messaging app with our number and a starter message.
            Nothing is sent or stored by the website; the visitor presses Send in their own app. */}
        <p className={`${styles.textUs} reveal`}>
          <MessageSquareText strokeWidth={1.5} aria-hidden="true" />
          <span>
            Prefer WhatsApp? Send us a photo of your pallet:{" "}
            <a href={`https://wa.me/${BUSINESS.textNumber.tel.replace(/\D/g, "")}?text=${encodeURIComponent("Hi Geo Pallet, I'd like a quote for: ")}`} target="_blank" rel="noopener noreferrer">
              {BUSINESS.textNumber.label}
            </a>
          </span>
        </p>
        <div className={styles.quoteForm}>
          <QuoteForm freeGuide />
        </div>
      </div>
    </section>
  );
}

/** Visible breadcrumb trail (matches the BreadcrumbList structured data). */
export function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className={styles.crumbs}>
      <ol>
        {items.map((it, i) => (
          <li key={it.path}>
            {i < items.length - 1 ? <Link href={it.path}>{it.name}</Link> : <span aria-current="page">{it.name}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
