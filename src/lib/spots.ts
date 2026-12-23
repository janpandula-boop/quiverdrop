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
  photo: SpotPhoto;
};

// Representative photos of the south Lombok coast, free to use under the Unsplash License.
// They show the area and the kind of wave, not always the exact break. Swap in our own shots when we have them.
export type SpotPhoto = {
  src: string;
  alt: string;
  credit: string;
  creditUrl: string;
  position?: string; // CSS object-position for the crop
};

const unsplash = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1800&q=70`;
const profile = (user: string) =>
  `https://unsplash.com/@${user}?utm_source=quiverdrop&utm_medium=referral`;

export const WAVE_GUIDE_HERO: SpotPhoto = {
  src: unsplash("1564221937071-06f02e8c0ba8"),
  alt: "Aerial view of swell lines wrapping into a long bay on Lombok's south coast",
  credit: "Kaspars Upmanis",
  creditUrl: profile("upmanis"),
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
      "The closest wave to town. A bunch of peaks over reef and sand that stay friendly on small days. Perfect first sesh while you get your paddle arms back.",
    photo: {
      src: unsplash("1660020214290-800d5775a867"),
      alt: "Aerial view of a rocky headland and reef breaks near Kuta, Lombok",
      credit: "Kilian Karger",
      creditUrl: profile("k_karger"),
      position: "center 60%",
    },
  },
  {
    slug: "tanjung-aan",
    name: "Tanjung Aan",
    distance: "10 min east",
    wave: "Soft, peeling waves in a wide bay",
    bestFor: "Small, clean days on a longboard",
    swell: "Small S–SW",
    wind: "Light or early morning",
    tide: "Mid to high",
    level: "All levels",
    description:
      "A wide, sheltered bay just east of Kuta. On small, clean days the waves peel softly along the reef edges, which makes it one of the best log spots around.",
    photo: {
      src: unsplash("1686642360935-26c4135dfd30"),
      alt: "Aerial view of a surfer paddling over clear turquoise water by a sandy beach in Lombok",
      credit: "Johnny Africa",
      creditUrl: profile("johnnyafrica"),
    },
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
      "Tucked inside Gerupuk bay, this soft right keeps breaking when everywhere else has gone flat. Grab a boat from the village and you're there in no time.",
    photo: {
      src: unsplash("1686641954741-7722f5385996"),
      alt: "Traditional fishing boat in a calm turquoise bay in south Lombok",
      credit: "Johnny Africa",
      creditUrl: profile("johnnyafrica"),
    },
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
      "The outer reefs at the mouth of the bay pick up more swell and have more punch. Long walls give you room to throw the whole bag of tricks.",
    photo: {
      src: unsplash("1728042743576-2449a6165427"),
      alt: "Aerial view of a surfer on a reef wave in Lombok",
      credit: "Geio Tischler",
      creditUrl: profile("oww"),
    },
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
      "A long, forgiving right deeper in the bay. On its day it's a great place to rack up waves on a fuller board.",
    photo: {
      src: unsplash("1669330695270-8d92180dd768"),
      alt: "Surfers waiting for a set below green hills in south Lombok",
      credit: "Georgi Kalaydzhiev",
      creditUrl: profile("jorok"),
      position: "center 70%",
    },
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
      "One of the best waves around Kuta. The left can barrel on a solid swell, so bring your tube stance. Mind the reef and the rip in the channel.",
    photo: {
      src: unsplash("1728042743437-836c319bd098"),
      alt: "Heavy whitewater from a powerful wave breaking over reef in Lombok",
      credit: "Geio Tischler",
      creditUrl: profile("oww"),
    },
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
    photo: {
      src: unsplash("1677247757354-e3b087f1f8c8"),
      alt: "Aerial view of waves wrapping around a green headland in Lombok",
      credit: "Simon Pallard",
      creditUrl: profile("simonpallard"),
    },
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
      "Across the bay on the east side. Inside is a playful left and right, and on mellow days it's a lovely log wave. Outside turns into a heavy, long right on a big swell.",
    photo: {
      src: unsplash("1735637042701-5ef24abee944"),
      alt: "Aerial view of a peninsula and sheltered bays on the Lombok coast",
      credit: "Afif Ramdhasuma",
      creditUrl: profile("javaistan"),
    },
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
      "One of the longest barrels on the planet when it's on. It's a serious, shallow reef, so we'll drop a step-up at your villa before you make the mission.",
    photo: {
      src: unsplash("1610944374019-3d52a51d6e7a"),
      alt: "Surfer silhouetted on the rocks at sunset in Lombok",
      credit: "Julie Romaniuk",
      creditUrl: profile("j_a_r"),
      position: "center 60%",
    },
  },
];

export function getSpot(slug: string) {
  return SPOTS.find((s) => s.slug === slug);
}
