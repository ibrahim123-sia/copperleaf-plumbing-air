// Single source of truth for the service area: every ZIP we book in each city. Used by the pages and the ZIP check.
export type City = {
  slug: string;
  name: string;
  zips: string[];
  intro: string;
  local: string[];
  note: string;
};

export const cities: City[] = [
  {
    slug: "dallas",
    name: "Dallas",
    zips: ["75201", "75202", "75203", "75204", "75205", "75206", "75207", "75208", "75209", "75210", "75211", "75212", "75214", "75215", "75216", "75217", "75218", "75219", "75220", "75223", "75224", "75225", "75226", "75227", "75228", "75229", "75230", "75231", "75232", "75233", "75234", "75235", "75236", "75237", "75238", "75240", "75241", "75243", "75244", "75246", "75247", "75248", "75249", "75251", "75252", "75253", "75254"],
    intro: "We serve homes and condos across central and east Dallas, from Uptown to the Lakewood area.",
    local: [
      "Older homes with original pipes and drain lines",
      "Condos and townhomes that need tight-space repairs",
      "AC systems that work hard through long summers",
    ],
    note: "Many homes here have older plumbing. We check pipes and shutoffs on every visit.",
  },
  {
    slug: "plano",
    name: "Plano",
    zips: ["75023", "75024", "75025", "75074", "75075", "75086", "75093", "75094"],
    intro: "Our crews cover Plano neighborhoods from the west side to the east, every day we are open.",
    local: [
      "Family homes with two or more AC systems",
      "Water heater swaps in busy households",
      "Yearly tune-ups before summer starts",
    ],
    note: "Larger homes often run more than one system. We can look at each one in a single visit.",
  },
  {
    slug: "frisco",
    name: "Frisco",
    zips: ["75033", "75034", "75035", "75036"],
    intro: "We book same-day visits in Frisco when slots are open, and next-day visits when they are not.",
    local: [
      "Newer homes with high-efficiency systems",
      "Tankless and tank water heater service",
      "Heating checks before the first cold snap",
    ],
    note: "Newer systems still need care. A yearly tune-up helps keep them running well.",
  },
  {
    slug: "irving",
    name: "Irving",
    zips: ["75038", "75039", "75060", "75061", "75062", "75063"],
    intro: "From Las Colinas to older Irving streets, we bring the same upfront pricing to every call.",
    local: [
      "Apartments and rentals that need fast repairs",
      "Slab leaks and drain backups",
      "AC repair for homes of every age",
    ],
    note: "If water is coming into your home and you cannot stop it, use Emergency Help and shut off the main valve.",
  },
  {
    slug: "arlington",
    name: "Arlington",
    zips: ["76001", "76002", "76006", "76010", "76011", "76012", "76013", "76014", "76015", "76016", "76017", "76018"],
    intro: "Arlington homeowners can book plumbing and AC visits online at any hour.",
    local: [
      "Drain cleaning for slow and clogged lines",
      "AC replacement planning and financing questions",
      "Water heater repair and replacement",
    ],
    note: "Not sure if your problem is urgent? Start a chat and we will help you decide.",
  },
];

export const allZips = cities.flatMap((c) => c.zips);
export const getCity = (slug: string) => cities.find((c) => c.slug === slug);
