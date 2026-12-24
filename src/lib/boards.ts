// Board catalogue. MVP: catalogue lives in code. Each physical board is a "unit"
// with its own id; bookings reserve units. Swap dims/units for real stock.

import type { FinSystem } from "./fins";

export type Category = "groveler" | "everyday" | "indo" | "longboard";

export const CATEGORIES: Category[] = ["groveler", "everyday", "indo", "longboard"];

export type BoardSize = {
  unitId: string; // unique physical board id, e.g. "phantom-600"
  length: string; // 6'0"
  dims: string; // 19 1/2 x 2 1/2
  volume: number; // litres
};

export type Board = {
  slug: string;
  /** Newest arrivals: shown with a "New drop" badge on cards. */
  isNew?: boolean;
  brand: string;
  model: string;
  category: Category;
  tagline: string;
  description: string;
  fins: string;
  finSystem: FinSystem; // which fin boxes the board has (confirm against real stock)
  waves: string[]; // spot slugs
  conditions: string;
  rider: string;
  sizes: BoardSize[];
  // Visual for the placeholder illustration
  shape: { width: number; tail: "squash" | "round" | "pin" | "swallow"; nose: "point" | "round" };
  color: string;
  // Product photo. Until set, a stylised illustration is shown.
  photo?: {
    src: string;
    sourceUrl: string; // page the image came from (for licensing records)
    note?: string; // e.g. "shows the Carbonyx construction"
    // Where the deck sits in the file, in pixels: size [w, h], board [x, y, w, h]. Cards crop to it, so
    // every board comes out the same height whatever white space the brand left around it.
    frame?: { size: [number, number]; board: [number, number, number, number] };
    offWhite?: boolean; // background isn't pure white: lift it so no faint box shows on the card
    cutout?: boolean; // transparent cut-out: skip the white-background blend and add a soft shadow
    bottomSrc?: string; // bottom of the same board, shown next to the deck on the board page
    caption?: string; // shown under the photo on the board page
  };
};

export const CATEGORY_LABEL: Record<Category, string> = {
  groveler: "Grovelers",
  everyday: "Everyday performance",
  indo: "Indo / quality waves",
  longboard: "Longboards",
};

export const CATEGORY_BLURB: Record<Category, string> = {
  groveler: "For the small, soft, is-it-even-breaking days. Extra foam and flat rocker keep you flying when the swell goes to sleep.",
  everyday: "The workhorses. Forgiving when it's average, sharp as when it turns on. Only grabbing one board? Grab one of these.",
  indo: "For when it's pumping. Pulled-in rails and extra rocker for late drops, long reef walls and getting properly shacked.",
  longboard: "Classic logs for glassy, peeling days. Cross-step to the nose, hang ten and look stylish doing it.",
};

export const BOARDS: Board[] = [
  // Jan's own boards with real photos come first, so they lead every slider and the booking list.
  {
    slug: "ci-fishbeard",
    isNew: true,
    brand: "Channel Islands",
    model: "FishBeard",
    category: "groveler",
    tagline: "A fish that likes to fight",
    description:
      "A performance twin keel fish with proper '80s fluoro logos. Fast and easy when you're trimming off the middle, then step back on the tail and it digs in and pivots. All the glide of a fish, with a bit more bite.",
    fins: "Twin keel",
    finSystem: "twin",
    waves: ["seger", "gerupuk-inside", "don-don", "ekas"],
    conditions: "2–5 ft, soft to clean",
    rider: "Intermediate to advanced",
    sizes: [{ unitId: "fishbeard-509", length: `5'9"`, dims: `19 5/8 x 2 1/2`, volume: 30.7 }],
    shape: { width: 0.36, tail: "swallow", nose: "point" },
    color: "#F2EDE4",
    photo: {
      src: "/boards/ci-fishbeard.webp",
      frame: { size: [451, 1563], board: [5, 5, 441, 1553] },
      bottomSrc: "/boards/ci-fishbeard-bottom.webp",
      cutout: true,
      sourceUrl: "Jan's own photo (uploaded 2026-12-22)",
      caption: "The actual board you'll ride",
    },
  },
  {
    slug: "christenson-lane-splitter",
    isNew: true,
    brand: "Christenson",
    model: "Lane Splitter",
    category: "everyday",
    tagline: "Twin fin, full throttle",
    description:
      "Chris Christenson's go-fast twin. It skates through mushy high-tide sections and still holds its line when the reef starts to drain. Black rails, skull on the deck, zero interest in going slow. Ride it a few inches shorter than you are tall.",
    fins: "Twin fin",
    finSystem: "twin",
    waves: ["gerupuk-inside", "gerupuk-outside", "ekas", "air-guling"],
    conditions: "2–6 ft, mush to hollow",
    rider: "Intermediate to advanced",
    sizes: [{ unitId: "lanesplitter-507", length: `5'7"`, dims: `19 5/8 x 2 1/2`, volume: 29.7 }],
    shape: { width: 0.35, tail: "round", nose: "point" },
    color: "#1F2A33",
    photo: {
      src: "/boards/christenson-lane-splitter.webp",
      frame: { size: [394, 1367], board: [5, 5, 384, 1358] },
      bottomSrc: "/boards/christenson-lane-splitter-bottom.webp",
      cutout: true,
      sourceUrl: "Jan's own photo (uploaded 2026-12-22)",
      caption: "The actual board you'll ride",
    },
  },
  {
    slug: "sharp-eye-inferno-ft",
    isNew: true,
    brand: "Sharp Eye",
    model: "Inferno FT",
    category: "everyday",
    tagline: "Filipe Toledo's speed machine",
    description:
      "Filipe Toledo's pro model, set up as a quad. A single concave running into a deep double makes it stupidly quick down the line, and it's happy in a big range of waves. Point it at a long wall and hang on.",
    fins: "Quad",
    finSystem: "quad",
    waves: ["gerupuk-outside", "mawi", "ekas"],
    conditions: "2–6 ft, average to firing",
    rider: "Advanced",
    sizes: [{ unitId: "infernoft-511", length: `5'11"`, dims: `20 x 2 5/8`, volume: 32.65 }],
    shape: { width: 0.31, tail: "swallow", nose: "point" },
    color: "#F2EDE4",
    photo: {
      src: "/boards/sharp-eye-inferno-ft.webp",
      frame: { size: [373, 1360], board: [5, 5, 364, 1349] },
      bottomSrc: "/boards/sharp-eye-inferno-ft-bottom.webp",
      cutout: true,
      sourceUrl: "Jan's own photo (uploaded 2026-12-22)",
      caption: "The actual board you'll ride",
    },
  },
  {
    slug: "pyzel-mini-padillac",
    isNew: true,
    brand: "Pyzel",
    model: "Mini Padillac",
    category: "indo",
    tagline: "The step-up that paddles itself",
    description:
      "A step-up with extra foam where you need it, so you're in early and set before the drop goes vertical. The swallow tail keeps it loose enough for proper turns. When Mawi's got some size and you'd like to actually make it, grab this one.",
    fins: "Thruster, quad or 5-fin",
    finSystem: "futures",
    waves: ["mawi", "ekas", "desert-point"],
    conditions: "4–10 ft, steep and powerful",
    rider: "Intermediate to advanced",
    sizes: [{ unitId: "minipadillac-600", length: `6'0"`, dims: `19 x 2 5/8`, volume: 30.2 }],
    shape: { width: 0.29, tail: "swallow", nose: "point" },
    color: "#F2EDE4",
    photo: {
      src: "/boards/pyzel-mini-padillac.webp",
      frame: { size: [416, 1492], board: [4, 6, 407, 1481] },
      bottomSrc: "/boards/pyzel-mini-padillac-bottom.webp",
      cutout: true,
      sourceUrl: "Jan's own photo (uploaded 2026-12-22)",
      caption: "The actual board you'll ride",
    },
  },
  {
    slug: "ci-rocket-wide",
    brand: "Channel Islands",
    model: "Rocket Wide",
    category: "groveler",
    tagline: "The small-wave cheat code",
    description:
      "Wide and flat-rockered, so it pumps through slow sections and holds speed when the wave goes soft. The pulled-in tail keeps it lively, so it still turns like a shortboard, not a door.",
    fins: "Thruster or quad",
    finSystem: "fcs2",
    waves: ["seger", "gerupuk-inside", "don-don"],
    conditions: "1–4 ft, mushy to fun, onshore-tolerant",
    rider: "Intermediate to advanced",
    sizes: [
      { unitId: "rocketwide-506", length: `5'6"`, dims: `19 3/4 x 2 3/8`, volume: 28.4 },
      { unitId: "rocketwide-510", length: `5'10"`, dims: `20 1/4 x 2 9/16`, volume: 32.4 },
      { unitId: "rocketwide-600", length: `6'0"`, dims: `20 1/2 x 2 11/16`, volume: 35.2 },
    ],
    shape: { width: 0.36, tail: "squash", nose: "round" },
    color: "#E8C48A",
    photo: { src: "https://cdn.shopify.com/s/files/1/1442/7982/products/Rocket-WIDE_top-for-site_9380e51b-487b-48eb-94f0-50211a792c4b.png", frame: { size: [439, 1500], board: [3, 3, 435, 1497] }, sourceUrl: "https://cisurfboards.com/products/rocket-wide" },
  },
  {
    slug: "lost-sub-driver-2",
    brand: "Lost",
    model: "Sub Driver 2.0",
    category: "groveler",
    tagline: "Shortboard feel, groveler engine",
    description:
      "Mayhem's take on a Driver for small surf: more foam under the chest and a lower entry rocker, with a rail line that still lets you whack the lip. For surfers who want their everyday shortie to keep shredding when the swell drops.",
    fins: "Thruster or 5-fin",
    finSystem: "fcs2",
    waves: ["gerupuk-inside", "don-don", "mawi"],
    conditions: "1–4 ft, any tide",
    rider: "Intermediate to advanced",
    sizes: [
      { unitId: "subdriver-507", length: `5'7"`, dims: `19 3/4 x 2 7/16`, volume: 29.0 },
      { unitId: "subdriver-510", length: `5'10"`, dims: `20 1/4 x 2 9/16`, volume: 32.0 },
      { unitId: "subdriver-601", length: `6'1"`, dims: `20 3/4 x 2 3/4`, volume: 36.5 },
    ],
    shape: { width: 0.34, tail: "squash", nose: "point" },
    color: "#F2EDE4",
    photo: { src: "https://lostsurfboards.com/wp-content/uploads/2026/11/107-sub-driver-2-0-squash-01-overview-src-web.webp", frame: { size: [1506, 2048], board: [45, 82, 512, 1889] }, sourceUrl: "https://lostsurfboards.com/surfboards/sub-driver-2-0/" },
  },
  {
    slug: "lost-rnf-96",
    brand: "Lost",
    model: "RNF '96",
    category: "groveler",
    tagline: "The '90s cult classic, rebuilt",
    description:
      "A round-nose fish with a wide, forward outline and a wing swallow tail. It glides through flat spots and turns loose and skatey, like it's late for something. Ride it shorter than your normal board.",
    fins: "Quad or 5-fin",
    finSystem: "fcs2",
    waves: ["gerupuk-inside", "seger", "ekas"],
    conditions: "1–4 ft, soft and crumbly",
    rider: "Confident intermediate and up",
    sizes: [
      { unitId: "rnf-505", length: `5'5"`, dims: `20 1/4 x 2 3/8`, volume: 28.0 },
      { unitId: "rnf-508", length: `5'8"`, dims: `20 3/4 x 2 1/2`, volume: 31.5 },
      { unitId: "rnf-600", length: `6'0"`, dims: `21 1/4 x 2 11/16`, volume: 37.0 },
    ],
    shape: { width: 0.38, tail: "swallow", nose: "round" },
    color: "#9CC3C1",
    photo: { src: "https://lostsurfboards.com/wp-content/uploads/2026/10/lost-rnf-96-pu-blue-rail-overview.webp", frame: { size: [1076, 1462], board: [15, 58, 400, 1351] }, sourceUrl: "https://lostsurfboards.com/surfboards/rnf-96/" },
  },
  {
    slug: "lost-puddle-jumper",
    brand: "Lost",
    model: "Original Puddle Jumper",
    category: "groveler",
    tagline: "The greatest groveler ever made",
    description:
      "Mayhem's legendary small-wave machine, digitally re-mastered. A wide, concave planing hull that finds speed in knee-high mush and keeps you surfing on the flattest Lombok days. 42 litres of pure fun and the easiest paddler in the quiver. Your arms will thank you.",
    fins: "Quad or 5-fin",
    finSystem: "fcs2",
    waves: ["seger", "gerupuk-inside", "don-don"],
    conditions: "1–3 ft, weak and mushy",
    rider: "All levels; great for bigger surfers",
    sizes: [{ unitId: "puddlejumper-600", length: `6'0"`, dims: `22 1/4 x 2 13/16`, volume: 42.5 }],
    shape: { width: 0.4, tail: "swallow", nose: "round" },
    color: "#7FB8D6",
    photo: { src: "https://lostsurfboards.com/wp-content/uploads/2026/11/original-puddle-jumper-25-pukas-overview-v2.webp", frame: { size: [1076, 1462], board: [3, 59, 428, 1350] }, sourceUrl: "https://lostsurfboards.com/surfboards/original-puddle-jumper-25/" },
  },
  {
    slug: "pyzel-gremlin",
    brand: "Pyzel",
    model: "Gremlin",
    category: "groveler",
    tagline: "The Phantom's small-wave cousin",
    description:
      "Shorter, wider and flatter than the Phantom, with a single-to-double concave that finds easy speed through weak, fat sections. Paddles like a groveler, turns like a proper shortboard. The pick for rippers on small Lombok days.",
    fins: "Thruster, quad or 5-fin",
    finSystem: "futures",
    waves: ["seger", "gerupuk-inside", "don-don", "air-guling"],
    conditions: "1–4 ft, soft to average",
    rider: "Intermediate to advanced",
    sizes: [{ unitId: "gremlin-511", length: `5'11"`, dims: `20 5/8 x 2 9/16`, volume: 34.9 }],
    shape: { width: 0.36, tail: "squash", nose: "point" },
    color: "#F2EDE4",
    photo: { src: "https://cdn.shopify.com/s/files/1/0856/4126/5442/files/Gremlin_Front.png", frame: { size: [1366, 1822], board: [422, 6, 522, 1810] }, sourceUrl: "https://pyzelsurfboards.com/pages/board-model/gremlin" },
  },
  {
    slug: "pyzel-phantom",
    brand: "Pyzel",
    model: "Phantom",
    category: "everyday",
    tagline: "Your best board, any day",
    description:
      "A slightly wider, more forgiving shortboard that gets up and going fast and still bites in the pocket. Only taking one board to Lombok? Make it this one.",
    fins: "Thruster",
    finSystem: "futures",
    waves: ["gerupuk-outside", "mawi", "ekas"],
    conditions: "2–6 ft, average to good",
    rider: "Intermediate to advanced",
    sizes: [
      { unitId: "phantom-509", length: `5'9"`, dims: `19 1/4 x 2 7/16`, volume: 28.6 },
      { unitId: "phantom-600", length: `6'0"`, dims: `19 5/8 x 2 1/2`, volume: 31.2 },
      { unitId: "phantom-602", length: `6'2"`, dims: `19 7/8 x 2 9/16`, volume: 33.5 },
    ],
    shape: { width: 0.31, tail: "squash", nose: "point" },
    color: "#F2EDE4",
    photo: { src: "https://cdn.shopify.com/s/files/1/0856/4126/5442/files/1634760727654f_f2d1d8cd-9948-4a63-8b6b-8b467e215f3c.png", frame: { size: [801, 1000], board: [269, 9, 263, 981] }, sourceUrl: "https://pyzelsurfboards.com/products/sb1130628" },
  },
  {
    slug: "js-monsta-box",
    brand: "JS Industries",
    model: "Monsta Box",
    category: "everyday",
    tagline: "High performance with extra width",
    description:
      "The Monsta's rocker and rails in a wider, boxier outline. Proper lip-line performance, with enough foam to paddle into fat, wind-chopped waves.",
    fins: "Thruster",
    finSystem: "fcs2",
    waves: ["gerupuk-outside", "mawi", "air-guling"],
    conditions: "2–6 ft",
    rider: "Advanced",
    sizes: [
      { unitId: "monstabox-510", length: `5'10"`, dims: `19 1/2 x 2 1/2`, volume: 29.5 },
      { unitId: "monstabox-600", length: `6'0"`, dims: `19 3/4 x 2 9/16`, volume: 31.6 },
      { unitId: "monstabox-602", length: `6'2"`, dims: `20 x 2 5/8`, volume: 34.0 },
    ],
    shape: { width: 0.32, tail: "squash", nose: "point" },
    color: "#2F4858",
    photo: { src: "https://cdn.shopify.com/s/files/1/0608/8258/3764/files/monstabox-2020-sq-full-jsindustries-surfboards.jpg", frame: { size: [2999, 3000], board: [393, 43, 800, 2925] }, sourceUrl: "https://jsindustries.com/products/monsta-box-2020" },
  },
  {
    slug: "haydenshapes-hypto-krypto",
    brand: "Haydenshapes",
    model: "Hypto Krypto",
    category: "everyday",
    tagline: "The world's most-loved hybrid",
    description:
      "A round, full outline with plenty of foam, but it handles way more size than you'd expect. Easy to paddle, easy to love, and a legend for travellers who aren't surfing every day at home.",
    fins: "Thruster or quad",
    finSystem: "fcs2",
    waves: ["seger", "gerupuk-inside", "gerupuk-outside", "ekas"],
    conditions: "1–6 ft",
    rider: "Intermediate to advanced",
    sizes: [
      { unitId: "hypto-508", length: `5'8"`, dims: `20 1/4 x 2 1/2`, volume: 30.2 },
      { unitId: "hypto-600", length: `6'0"`, dims: `20 3/4 x 2 5/8`, volume: 34.6 },
      { unitId: "hypto-604", length: `6'4"`, dims: `21 x 2 3/4`, volume: 38.0 },
    ],
    shape: { width: 0.37, tail: "round", nose: "round" },
    color: "#D9A07A",
    photo: { src: "https://cdn.shopify.com/s/files/1/0406/8205/files/HYPTOKRYPTO-CLEAR-PU-1.jpg", frame: { size: [3000, 3000], board: [1128, 168, 773, 2698] }, offWhite: true, sourceUrl: "https://www.haydenshapes.com/products/hypto-krypto-pu-3-fin" },
  },
  {
    slug: "pyzel-ghost",
    brand: "Pyzel",
    model: "Ghost",
    category: "indo",
    tagline: "Built for barrels",
    description:
      "A narrow, pulled-in pintail with loads of rocker, made for late drops and long, hollow walls. When it's big and pumping, this is the one you want under your feet.",
    fins: "Thruster",
    finSystem: "futures",
    waves: ["mawi", "ekas", "desert-point"],
    conditions: "4–10 ft, hollow and powerful",
    rider: "Advanced to expert",
    sizes: [
      { unitId: "ghost-600", length: `6'0"`, dims: `18 7/8 x 2 7/16`, volume: 28.5 },
      { unitId: "ghost-602", length: `6'2"`, dims: `19 1/4 x 2 1/2`, volume: 30.8 },
      { unitId: "ghost-604", length: `6'4"`, dims: `19 1/2 x 2 9/16`, volume: 33.2 },
    ],
    shape: { width: 0.27, tail: "pin", nose: "point" },
    color: "#F2EDE4",
    photo: { src: "https://cdn.shopify.com/s/files/1/0856/4126/5442/files/78995221623b5e_da09e320-6dd0-4408-88ae-6b6bc7d5d16b.jpg", frame: { size: [1366, 2048], board: [452, 120, 466, 1810] }, sourceUrl: "https://pyzelsurfboards.com/products/sb1154564" },
  },
  {
    slug: "sharp-eye-77",
    brand: "Sharp Eye",
    model: "#77",
    category: "indo",
    tagline: "Indo-ready performance",
    description:
      "A sharp, responsive shortboard with a slightly lower entry rocker than a full step-up, so it flies down long reef walls and can still go vertical.",
    fins: "Thruster",
    finSystem: "futures",
    waves: ["gerupuk-outside", "mawi", "ekas"],
    conditions: "3–8 ft, good and clean",
    rider: "Advanced",
    sizes: [
      { unitId: "se77-510", length: `5'10"`, dims: `19 x 2 7/16`, volume: 28.0 },
      { unitId: "se77-600", length: `6'0"`, dims: `19 1/4 x 2 1/2`, volume: 29.8 },
      { unitId: "se77-602", length: `6'2"`, dims: `19 1/2 x 2 9/16`, volume: 31.8 },
    ],
    shape: { width: 0.29, tail: "squash", nose: "point" },
    color: "#1F2A33",
    photo: { src: "https://sharpeyesurfboards.com/cdn/shop/products/SE_77_D.jpg", frame: { size: [2600, 2600], board: [981, 87, 637, 2444] }, offWhite: true, sourceUrl: "https://sharpeyesurfboards.com/products/77" },
  },
  {
    slug: "lost-driver-3",
    brand: "Lost",
    model: "Driver 3.0",
    category: "indo",
    tagline: "Proven pro-level all-rounder",
    description:
      "The latest version of Lost's classic tour board. More rocker than a daily driver and a fast single-to-double concave, so you stay in control when the reef starts throwing.",
    fins: "Thruster or 5-fin",
    finSystem: "fcs2",
    waves: ["mawi", "ekas", "desert-point"],
    conditions: "3–8 ft",
    rider: "Advanced",
    sizes: [
      { unitId: "driver3-511", length: `5'11"`, dims: `19 1/8 x 2 7/16`, volume: 28.6 },
      { unitId: "driver3-601", length: `6'1"`, dims: `19 3/8 x 2 1/2`, volume: 30.8 },
      { unitId: "driver3-603", length: `6'3"`, dims: `19 5/8 x 2 9/16`, volume: 33.0 },
    ],
    shape: { width: 0.29, tail: "round", nose: "point" },
    color: "#B8C9D6",
    photo: { src: "https://lostsurfboards.com/wp-content/uploads/2026/11/lost-driver-3-0-squash-pu-clear-overview-src-web.webp", frame: { size: [1506, 2048], board: [48, 85, 509, 1885] }, sourceUrl: "https://lostsurfboards.com/surfboards/driver-3-0-squash/" },
  },
  {
    slug: "native-noserider",
    brand: "Native",
    model: "Noserider",
    category: "longboard",
    tagline: "Walk the board, hang ten",
    description:
      "A classic single-fin log built for trimming and nose riding. A wide, stable outline and soft rails let you cross-step to the tip on clean, peeling walls. Take it to Tanjung Aan on a small, glassy morning or to Ekas inside on a mellow day, and get those toes on the nose.",
    fins: "Single fin",
    finSystem: "single",
    waves: ["tanjung-aan", "ekas"],
    conditions: "1–4 ft, clean and peeling",
    rider: "All levels; nose riding for the stylish",
    // Dims are placeholders until we measure Jan's board.
    sizes: [{ unitId: "noserider-902", length: `9'2"`, dims: `23 x 3`, volume: 68 }],
    shape: { width: 0.3, tail: "squash", nose: "round" },
    color: "#C9CDA8",
    photo: { src: "/boards/native-noserider.png", frame: { size: [668, 1288], board: [206, 47, 244, 1190] }, sourceUrl: "Jan's own photo (uploaded 2026-12-20)" },
  },
];

export function getBoard(slug: string) {
  return BOARDS.find((b) => b.slug === slug);
}

export function findUnit(unitId: string): { board: Board; size: BoardSize } | undefined {
  for (const board of BOARDS) {
    const size = board.sizes.find((s) => s.unitId === unitId);
    if (size) return { board, size };
  }
  return undefined;
}

export function boardsForSpot(spotSlug: string) {
  return BOARDS.filter((b) => b.waves.includes(spotSlug));
}
