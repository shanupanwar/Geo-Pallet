import type { IconDefinition } from "@fortawesome/fontawesome-common-types";
import {
  faPallet, faArrowRight, faChevronDown, faPhone, faEnvelope, faLocationDot, faBars, faXmark, faCircleCheck,
  faCircleInfo, faChevronLeft, faChevronRight, faRecycle, faArrowUpRightFromSquare,
} from "@fortawesome/free-solid-svg-icons";
import { faClock as farClock } from "@fortawesome/free-regular-svg-icons";
import { faFacebookF, faGoogle, faLinkedinIn, faInstagram, faTiktok, faYoutube } from "@fortawesome/free-brands-svg-icons";

/** Icons used on the site, drawn as inline SVG (no icon font, no JavaScript). */
const ICONS: Record<string, IconDefinition> = {
  pallet: faPallet, arrowRight: faArrowRight, chevronDown: faChevronDown, chevronLeft: faChevronLeft,
  chevronRight: faChevronRight, phone: faPhone, envelope: faEnvelope, location: faLocationDot, bars: faBars,
  close: faXmark, circleCheck: faCircleCheck, clockRegular: farClock, info: faCircleInfo, recycle: faRecycle,
  external: faArrowUpRightFromSquare,
  google: faGoogle, facebook: faFacebookF, linkedin: faLinkedinIn, instagram: faInstagram, tiktok: faTiktok, youtube: faYoutube,
};

export type IconName = keyof typeof ICONS;

export default function Icon({ name, className, title }: { name: IconName | string; className?: string; title?: string }) {
  const def = ICONS[name];
  if (!def) return null;
  const [w, h, , , path] = def.icon;
  return (
    <svg
      className={`icon${className ? ` ${className}` : ""}`}
      viewBox={`0 0 ${w} ${h}`}
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      focusable="false"
      fill="currentColor"
    >
      {title ? <title>{title}</title> : null}
      {Array.isArray(path) ? path.map((d, i) => <path key={i} d={d} />) : <path d={path} />}
    </svg>
  );
}
