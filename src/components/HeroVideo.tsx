"use client";

import { useEffect, useRef, useState } from "react";

// Homepage hero background clip. Free Pexels licence (commercial use OK, no attribution required,
// we credit anyway). Hot-linked from Pexels' CDN so it doesn't eat Netlify bandwidth credits.
// To self-host instead: drop the files in /public/hero/ and point these at "/hero/....mp4".
export const HERO_VIDEO = {
  desktop: "https://videos.pexels.com/video-files/30127774/12920217_1280_720_25fps.mp4", // ~9.5 MB
  mobile: "https://videos.pexels.com/video-files/30127774/12920216_960_540_25fps.mp4",
  // Still shown until the video plays (and instead of it for reduced-motion / data-saver visitors).
  poster: "https://images.unsplash.com/photo-1728042743576-2449a6165427?auto=format&fit=crop&w=1600&q=60",
  credit: "Luke Cromwell / Pexels",
  creditUrl: "https://www.pexels.com/video/surfer-riding-perfect-wave-at-telo-island-30127774/",
};

export function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);

  // Pick a source on the client: skip the video for reduced motion or data saver.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const v = ref.current;
    if (reduce || saveData || !v) return;
    v.muted = true; // React doesn't render the muted attribute on the server; iOS needs it to autoplay
    v.src = window.innerWidth < 768 ? HERO_VIDEO.mobile : HERO_VIDEO.desktop;
    v.play().catch(() => {});
  }, []);

  // Pause while the hero is off screen to save battery/CPU.
  useEffect(() => {
    const v = ref.current;
    if (!v || !playing) return;
    const io = new IntersectionObserver(([e]) => {
      if (paused) return;
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    });
    io.observe(v);
    return () => io.disconnect();
  }, [playing, paused]);

  function toggle() {
    const v = ref.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setPaused(false);
    } else {
      v.pause();
      setPaused(true);
    }
  }

  return (
    <>
      <div className="absolute inset-0" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={HERO_VIDEO.poster} alt="" className="grade absolute inset-0 h-full w-full object-cover" />
        <video
          ref={ref}
          autoPlay
          muted
          loop
          playsInline
          preload="none"
          onPlaying={() => setPlaying(true)}
          className={`grade absolute inset-0 h-full w-full object-cover transition-opacity duration-[1200ms] ${playing ? "opacity-100" : "opacity-0"}`}
        />
        {/* Darken so the headline and the fanned boards stay readable. */}
        <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/55 to-ink/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-ink/40" />
      </div>
      {playing && (
        <div className="absolute bottom-4 right-5 z-10 flex items-center gap-3 text-[11px] text-foam/50 md:right-8">
          <a href={HERO_VIDEO.creditUrl} target="_blank" rel="noopener noreferrer" className="hover:text-foam/80">
            Video: {HERO_VIDEO.credit}
          </a>
          <button
            type="button"
            onClick={toggle}
            aria-label={paused ? "Play background video" : "Pause background video"}
            className="grid h-7 w-7 place-items-center rounded-full border border-foam/30 text-foam/70 hover:border-foam/70 hover:text-foam"
          >
            {paused ? (
              <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor"><path d="M2 1l7 4-7 4z" /></svg>
            ) : (
              <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor"><path d="M2 1h2v8H2zM6 1h2v8H6z" /></svg>
            )}
          </button>
        </div>
      )}
    </>
  );
}
