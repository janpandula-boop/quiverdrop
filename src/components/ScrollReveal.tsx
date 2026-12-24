"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Fades in every [data-reveal] element as it scrolls into view. Set style={{"--d": n}} to stagger. */
export function ScrollReveal() {
  const pathname = usePathname();
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not(.in)"));
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }
      },
      // Start revealing a little before an element scrolls in, so fast scrolling never shows blank space.
      { rootMargin: "0px 0px 20% 0px", threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);
  return null;
}
