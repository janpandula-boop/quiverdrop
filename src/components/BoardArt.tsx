import type { Board } from "@/lib/boards";

/** Stylised top-down board illustration used until real photos are added. */
export function BoardArt({ board, className = "" }: { board: Board; className?: string }) {
  const { width, tail, nose } = board.shape;
  const hw = Math.min(width * 128, 48);
  const tw = { pin: 4, round: 12, squash: 14, swallow: 17 }[tail];
  const c = 50;
  const n1 = nose === "round" ? `${c + hw * 0.75},12 ${c + hw},60` : `${c + hw * 0.3},32 ${c + hw},92`;
  const n1l = nose === "round" ? `${c - hw},60 ${c - hw * 0.75},12` : `${c - hw},92 ${c - hw * 0.3},32`;
  const tailPath =
    tail === "squash" ? `L ${c - tw},290`
    : tail === "swallow" ? `L ${c},276 L ${c - tw},290`
    : tail === "round" ? `Q ${c},302 ${c - tw},290`
    : `Q ${c},298 ${c - tw},290`;
  const d = [
    `M ${c},10`,
    `C ${n1} ${c + hw},150`,
    `C ${c + hw},215 ${c + tw * 1.35},262 ${c + tw},290`,
    tailPath,
    `C ${c - tw * 1.35},262 ${c - hw},215 ${c - hw},150`,
    `C ${n1l} ${c},10 Z`,
  ].join(" ");
  const id = `g-${board.slug}`;
  const dark = ["#2F4858", "#1F2A33"].includes(board.color);
  return (
    <svg viewBox="0 0 100 310" className={className} role="img" aria-label={`${board.brand} ${board.model}`}>
      <defs>
        <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={board.color} stopOpacity={dark ? 0.85 : 0.92} />
          <stop offset="0.5" stopColor={board.color} />
          <stop offset="1" stopColor={board.color} stopOpacity={dark ? 0.7 : 0.8} />
        </linearGradient>
        <filter id={`${id}-s`} x="-30%" y="-10%" width="160%" height="130%">
          <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#0f1b24" floodOpacity="0.18" />
        </filter>
      </defs>
      <path d={d} fill={`url(#${id})`} stroke="#0f1b24" strokeOpacity="0.12" strokeWidth="0.8" filter={`url(#${id}-s)`} />
      <line x1={c} y1="16" x2={c} y2="284" stroke={dark ? "#efe7da" : "#0f1b24"} strokeOpacity="0.25" strokeWidth="0.7" />
      <rect x={c - hw * 0.55} y="228" width={hw * 1.1} height="50" rx="6" fill={dark ? "#ffffff" : "#0f1b24"} opacity="0.08" />
      <text x={c} y="120" textAnchor="middle" fontSize="7" letterSpacing="1.5" fill={dark ? "#efe7da" : "#0f1b24"} opacity="0.55" style={{ fontFamily: "var(--font-inter)" }}>
        {board.brand.toUpperCase()}
      </text>
    </svg>
  );
}
