// All image paths in one place. Replace the SVG files in /public/images with real photos
// (see docs/images.md) and update the extensions here.
export const images = {
  hero: { src: "/images/hero-home.svg", alt: "A technician checking an outdoor AC unit beside a house" },
  hvac: { src: "/images/hvac.svg", alt: "Outdoor air conditioner unit next to a home" },
  plumbing: { src: "/images/plumbing.svg", alt: "Copper pipes and a shutoff valve" },
  emergency: { src: "/images/emergency.svg", alt: "Water dripping from a pipe under a sink" },
  comfortClub: { src: "/images/comfort-club.svg", alt: "A home thermostat set to a comfortable temperature" },
  financing: { src: "/images/financing.svg", alt: "A new AC condenser outside a house" },
  about: { src: "/images/about.svg", alt: "Technician tools laid out on a work bench" },
  map: { src: "/images/map.svg", alt: "Map outline of the Dallas–Fort Worth service area" },
} as const;

export type ImageKey = keyof typeof images;
