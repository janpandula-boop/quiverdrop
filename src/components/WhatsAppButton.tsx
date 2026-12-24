"use client";

import { usePathname } from "next/navigation";
import { whatsappLink } from "@/lib/config";
import { BOARDS } from "@/lib/boards";
import { trackWhatsApp } from "@/lib/analytics";

function messageFor(pathname: string) {
  const board = pathname.startsWith("/boards/") ? BOARDS.find((b) => `/boards/${b.slug}` === pathname) : undefined;
  if (board) return `Hi Quiverdrop! I'm interested in the ${board.brand} ${board.model}. Is it available for my dates?`;
  if (pathname.startsWith("/book/confirmed")) return "Hi Quiverdrop! I just booked and have a question about my booking.";
  if (pathname.startsWith("/book")) return "Hi Quiverdrop! I have a question before I book boards.";
  if (pathname.startsWith("/waves")) return "Hi Quiverdrop! Which board would you recommend for the waves this week?";
  return "Hi Quiverdrop! I'd like to rent a surfboard in Kuta Lombok.";
}

export function WhatsAppButton() {
  const pathname = usePathname() || "/";
  if (pathname.startsWith("/admin")) return null;
  // On the booking form, keep it icon-only and tucked in the corner so it
  // doesn't cover the sticky summary / terms checkbox.
  const compact = pathname === "/book";

  return (
    <a
      href={whatsappLink(messageFor(pathname))}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      onClick={() => trackWhatsApp(pathname)}
      className={`fixed z-50 flex h-14 items-center gap-2 rounded-full bg-[#25D366] px-4 text-white shadow-lg shadow-black/20 ring-1 ring-black/5 transition hover:scale-105 print:hidden ${compact ? "bottom-3 right-3" : "bottom-5 right-5 md:bottom-6 md:right-6"}`}
    >
      <svg viewBox="0 0 32 32" className="h-6 w-6 shrink-0" fill="currentColor" aria-hidden="true">
        <path d="M16.004 3C8.82 3 3 8.82 3 16c0 2.29.6 4.53 1.74 6.5L3 29l6.68-1.75A12.94 12.94 0 0 0 16.004 29C23.18 29 29 23.18 29 16S23.18 3 16.004 3Zm0 23.6c-2 0-3.96-.54-5.67-1.56l-.4-.24-3.97 1.04 1.06-3.87-.26-.4A10.56 10.56 0 0 1 5.4 16c0-5.85 4.76-10.6 10.6-10.6 5.85 0 10.6 4.75 10.6 10.6 0 5.85-4.75 10.6-10.6 10.6Zm5.81-7.94c-.32-.16-1.88-.93-2.17-1.03-.29-.11-.5-.16-.71.16-.21.32-.82 1.03-1 1.24-.18.21-.37.24-.69.08-.32-.16-1.34-.5-2.55-1.58-.94-.84-1.58-1.88-1.76-2.2-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.18.21-.32.32-.53.1-.21.05-.4-.03-.56-.08-.16-.71-1.71-.98-2.35-.26-.62-.52-.53-.71-.54h-.61c-.21 0-.56.08-.85.4-.29.32-1.11 1.09-1.11 2.65 0 1.56 1.14 3.07 1.3 3.28.16.21 2.24 3.42 5.43 4.8.76.33 1.35.52 1.81.67.76.24 1.45.21 2 .13.61-.09 1.88-.77 2.14-1.51.27-.74.27-1.38.19-1.51-.08-.13-.29-.21-.61-.37Z" />
      </svg>
      {!compact && <span className="hidden text-sm font-semibold sm:inline">Chat with us</span>}
    </a>
  );
}
