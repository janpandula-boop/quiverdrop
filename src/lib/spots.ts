// Wave guide for the Kuta Lombok area. General guidance: have a local review before launch.

export type Spot = {
  slug: string;
  name: string;
  distance: string;
  wave: string;
  bestFor: string;
  swell: string;
  wind: string;
  tide: string;
  level: string;
  description: string;
};

export const SPOTS: Spot[] = [
  {
    slug: "seger",
    name: "Seger",
    distance: "5 min from Kuta",
    wave: "Reef and beach peaks, lefts and rights",
    bestFor: "Small, mellow sessions",
    swell: "Small to medium SW",
    wind: "Light NE / early morning",
    tide: "Mid to high",
    level: "All levels",
    description:
      "The closest wave to town. A collection of peaks over reef and sand that stays friendly on small days. It's a perfect first session while you get your arms back.",
  },
  {
    slug: "gerupuk-inside",
    name: "Gerupuk Inside (Kiri)",
    distance: "20 min + boat",
    wave: "Soft right in the bay",
    bestFor: "Small to fun days",
    swell: "Any S–SW",
    wind: "Handles some wind",
    tide: "Mid to high",
    level: "Beginner to intermediate",
    description:
      "Tucked inside Gerupuk bay, this soft right breaks consistently when other spots are too small. Grab a boat from the village and it's a short ride out.",
  },
  {
    slug: "gerupuk-outside",
    name: "Gerupuk Outside (Kanan)",
    distance: "20 min + boat",
    wave: "Longer, punchier right and left",
    bestFor: "Everyday performance",
    swell: "Medium S–SW",
    wind: "Morning offshore",
    tide: "Mid",
    level: "Intermediate to advanced",
    description:
      "The outer reefs at the mouth of the bay pick up more swell and have more push. Long walls give room for a full repertoire.",
  },
  {
    slug: "don-don",
    name: "Don Don",
    distance: "20 min + boat",
    wave: "Mellow right in Gerupuk bay",
    bestFor: "Cruisy days",
    swell: "Medium S–SW",
    wind: "Morning offshore",
    tide: "Mid to high",
    level: "Intermediate",
    description:
      "A long, forgiving right deeper in the bay. On its day it's a great place to log waves on a fuller board.",
  },
  {
    slug: "mawi",
    name: "Mawi",
    distance: "25 min west",
    wave: "Powerful left and right over shallow reef",
    bestFor: "Good swell, offshore mornings",
    swell: "Medium to large SW",
    wind: "Light E–NE",
    tide: "Mid to high",
    level: "Advanced",
    description:
      "One of the best waves around Kuta. The left can barrel on a solid swell. Watch the reef and the rip in the channel.",
  },
  {
    slug: "air-guling",
    name: "Air Guling",
    distance: "40 min west",
    wave: "Left-hander, walk or boat",
    bestFor: "Mid-size days",
    swell: "Medium SW",
    wind: "Light E",
    tide: "Mid",
    level: "Intermediate to advanced",
    description:
      "A fun, rippable left that's usually less crowded than the main spots. Worth the mission on a mid-size day.",
  },
  {
    slug: "ekas",
    name: "Ekas Inside / Outside",
    distance: "≈1 hr east",
    wave: "Fun inside, powerful outside",
    bestFor: "Inside: small days. Outside: big swell",
    swell: "Any S–SW; Outside needs size",
    wind: "Works in light W",
    tide: "Mid to high",
    level: "Inside: intermediate. Outside: advanced",
    description:
      "Across the bay on the east side. Inside is a playful left and right, while Outside turns into a heavy, long right on a big swell.",
  },
  {
    slug: "desert-point",
    name: "Desert Point",
    distance: "≈2.5 hrs west (day trip)",
    wave: "World-class left barrel",
    bestFor: "Big swell, experts only",
    swell: "Large SW",
    wind: "SE trades",
    tide: "Low to mid, rising",
    level: "Expert",
    description:
      "One of the longest barrels on the planet when it's on. It's a serious, shallow reef, and we'll drop a step-up to your villa before the mission.",
  },
];

export function getSpot(slug: string) {
  return SPOTS.find((s) => s.slug === slug);
}
