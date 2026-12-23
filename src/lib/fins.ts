// Fin sets in stock. Each set is one physical item that bookings reserve.
// Images are cropped from Jan's own photos (public/fins).

export type FinSystem = "fcs2" | "futures" | "single" | "twin" | "quad";

export const FIN_SYSTEM_LABEL: Record<FinSystem, string> = {
  fcs2: "FCS II",
  futures: "Futures",
  single: "Single fin box",
  twin: "Twin fin boxes",
  quad: "Quad fin boxes",
};

// Boards whose boxes none of the thruster sets below fit: they go out with their own fins.
export const FITTED_FINS: Partial<Record<FinSystem, string>> = {
  single: "its single fin",
  twin: "its own twin fins",
  quad: "a quad set",
};

export type FinSet = {
  id: string;
  system: FinSystem;
  name: string; // shown to customers
  template: string; // who/what it's based on
  feel: string; // one-liner on how it rides
  image: string;
};

export const FIN_SETS: FinSet[] = [
  {
    id: "futures-carbon",
    system: "futures",
    name: "Futures Carbon",
    template: "Futures honeycomb carbon thruster",
    feel: "Light and lively with lots of drive. A great all-rounder.",
    image: "/fins/futures-carbon.jpg",
  },
  {
    id: "futures-pyzel",
    system: "futures",
    name: "Futures Pyzel",
    template: "Jon Pyzel signature template",
    feel: "Made to match Pyzel boards. Holds well in steep, powerful waves.",
    image: "/fins/futures-pyzel.jpg",
  },
  {
    id: "fcs2-mf",
    system: "fcs2",
    name: "FCS II MF",
    template: "Mick Fanning, Large",
    feel: "Big base and lots of hold. Drives through long open-face turns.",
    image: "/fins/fcs2-mf.jpg",
  },
  {
    id: "fcs2-am-smoke",
    system: "fcs2",
    name: "FCS II AM (Smoke)",
    template: "Al Merrick / Channel Islands",
    feel: "Classic CI template. Smooth and balanced, with a predictable release.",
    image: "/fins/fcs2-am-smoke.jpg",
  },
  {
    id: "fcs2-am-yellow",
    system: "fcs2",
    name: "FCS II AM (PC Carbon)",
    template: "Al Merrick / Channel Islands",
    feel: "The AM template in stiffer PC Carbon for extra response.",
    image: "/fins/fcs2-am-yellow.jpg",
  },
  {
    id: "fcs2-ft",
    system: "fcs2",
    name: "FCS II FT",
    template: "Filipe Toledo, Large",
    feel: "Quick and pivoty. Built for speed and tight turns in small to mid surf.",
    image: "/fins/fcs2-ft.jpg",
  },
  {
    id: "fcs2-ka",
    system: "fcs2",
    name: "FCS II KA",
    template: "Kolohe Andino, Large",
    feel: "Upright and responsive, with a snappy release for the lip.",
    image: "/fins/fcs2-ka.jpg",
  },
  {
    id: "fcs2-blue",
    system: "fcs2",
    name: "FCS II Neo",
    template: "FCS Neo Glass, blue",
    feel: "Flexy and forgiving. Smooth, drawn-out turns in most conditions.",
    image: "/fins/fcs2-blue.jpg",
  },
];

export function getFinSet(id: string) {
  return FIN_SETS.find((f) => f.id === id);
}
