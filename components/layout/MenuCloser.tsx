"use client";

import { useEffect } from "react";

/**
 * Closes the header's Products drop-down as soon as a product is clicked (owner, 2026-12-19: it stayed open over the page
 * until you clicked somewhere else). The menu opens on hover and keyboard focus; after a click it stays shut until the
 * mouse leaves the menu.
 */
export default function MenuCloser({ itemClass, closedClass }: { itemClass: string; closedClass: string }) {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a");
      const item = link?.closest(`.${CSS.escape(itemClass)}`) as HTMLElement | null;
      if (!link || !item || link.parentElement === item) return; // only links inside the drop-down
      item.classList.add(closedClass);
      (document.activeElement as HTMLElement | null)?.blur?.();
      const reopen = () => {
        item.classList.remove(closedClass);
        item.removeEventListener("mouseleave", reopen);
      };
      item.addEventListener("mouseleave", reopen);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [itemClass, closedClass]);
  return null;
}
