// All image paths in one place. Replace the SVG files in /public/images with real photos
// (see docs/images.md) and update the extensions here.
export const images = {
  hero: { src: "/images/hero-home.jpg", alt: "An outdoor AC unit beside a brick house" },
  hvac: { src: "/images/hvac.jpg", alt: "Outdoor air conditioner unit next to a home" },
  plumbing: { src: "/images/plumbing.jpg", alt: "Copper water pipes inside an open wall" },
  emergency: { src: "/images/emergency.jpg", alt: "Water spraying from a leaking brass pipe fitting" },
  comfortClub: { src: "/images/comfort-club.jpg", alt: "A home thermostat set to a comfortable temperature" },
  financing: { src: "/images/financing.jpg", alt: "The corner of a brick home with a shingle roof and wooden fence" },
  about: { src: "/images/about.jpg", alt: "Hand tools hanging on a workshop wall" },
  map: { src: "/images/map.svg", alt: "Map outline of the Dallas–Fort Worth service area" },
} as const;

export type ImageKey = keyof typeof images;
