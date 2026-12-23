"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { GA_ID, PIXEL_ID, initAnalytics } from "@/lib/analytics";

export function Analytics() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    initAnalytics();
    // Meta Pixel doesn't see client-side navigations on its own. GA4's enhanced
    // measurement does (browser history events), so only the pixel needs this.
    if (first.current) { first.current = false; return; }
    window.fbq?.("track", "PageView");
  }, [pathname]);

  return (
    <>
      {GA_ID && <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />}
      {PIXEL_ID && <Script src="https://connect.facebook.net/en_US/fbevents.js" strategy="afterInteractive" />}
    </>
  );
}
