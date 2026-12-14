import type { Faq } from "./faqs";
import type { ImageKey } from "./images";

export type Trade = "hvac" | "plumbing";

export type Service = {
  trade: Trade;
  slug: string;
  name: string;
  short: string;
  headline: string;
  intro: string;
  problems: string[];
  expect: string[];
  related: string[]; // "trade/slug"
  faqs: Faq[];
  image: ImageKey;
  emergency?: boolean;
};

export const trades = {
  hvac: {
    name: "HVAC",
    headline: "Heating and Cooling Service You Can Count On",
    intro: "From a warm house in July to a cold one in January, we fix it, and we tell you the price first.",
    image: "hvac" as ImageKey,
  },
  plumbing: {
    name: "Plumbing",
    headline: "Plumbing Repair Done Right the First Time",
    intro: "Leaks, clogs and water heaters handled by clean, respectful technicians with upfront pricing.",
    image: "plumbing" as ImageKey,
  },
};

export const services: Service[] = [
  {
    trade: "hvac",
    slug: "ac-repair",
    name: "AC Repair",
    short: "Warm air, strange noises or an AC that will not start.",
    headline: "AC Repair in Dallas–Fort Worth",
    intro: "When your AC quits, the house heats up fast. We look for the cause, explain it plainly and price the fix before we start.",
    problems: [
      "AC runs but blows warm air",
      "System will not turn on",
      "Water around the indoor unit",
      "Loud or unusual noises",
      "Ice on the lines or unit",
      "Rising energy bills",
    ],
    expect: [
      "A technician arrives in your booked window.",
      "We check the system and find the cause.",
      "You get the price before any work starts.",
      "We repair it, test it and clean up.",
    ],
    related: ["hvac/hvac-maintenance", "hvac/ac-installation", "plumbing/leak-repair"],
    faqs: [
      { q: "Can you fix my AC today?", a: "Often, yes, when slots are open. Book online or chat with us to see the next open time." },
      { q: "What does the visit cost?", a: "Diagnostic visit from $89, credited toward the repair if you go ahead." },
      { q: "Is the repair guaranteed?", a: "Yes. Repairs carry a 1-year labor warranty." },
    ],
    image: "hvac",
  },
  {
    trade: "hvac",
    slug: "ac-installation",
    name: "AC Installation",
    short: "A new system sized for your home, installed cleanly.",
    headline: "AC Installation and Replacement",
    intro: "If repairs keep piling up, a new system may make sense. We look at your home, explain your options and give you a clear price.",
    problems: [
      "System is old and breaks down often",
      "Repair cost is close to replacement cost",
      "Some rooms stay hot",
      "Energy bills keep rising",
      "System uses an older refrigerant",
      "Building an addition or finishing a space",
    ],
    expect: [
      "A technician visits and looks at your home and current system.",
      "You get options and a written price before any work.",
      "We schedule the install at a time that suits you.",
      "We install, test and walk you through the system.",
    ],
    related: ["hvac/ac-repair", "hvac/hvac-maintenance", "hvac/heating-repair"],
    faqs: [
      { q: "Is financing available?", a: "Financing available on new systems and larger repairs, subject to credit approval." },
      { q: "How do I know if I need a new system?", a: "Your technician can tell you whether repair or replacement makes more sense for your home." },
      { q: "Do you give a price before the install?", a: "Yes. You get the price before any work starts." },
    ],
    image: "financing",
  },
  {
    trade: "hvac",
    slug: "heating-repair",
    name: "Heating Repair",
    short: "No heat, weak heat or a furnace that keeps shutting off.",
    headline: "Heating Repair When It Gets Cold",
    intro: "A cold house is hard on a family. We find out why your heat is out and get you comfortable again.",
    problems: [
      "No heat at all",
      "Furnace turns on and off",
      "Weak airflow from vents",
      "Strange smells or sounds",
      "Thermostat that will not respond",
      "Heat pump not warming the house",
    ],
    expect: [
      "A technician arrives in your booked window.",
      "We check the heating system and thermostat.",
      "You get the price before any work starts.",
      "We repair it, test it and clean up.",
    ],
    related: ["hvac/hvac-maintenance", "hvac/ac-installation", "hvac/ac-repair"],
    faqs: [
      { q: "I smell gas. What should I do?", a: "Leave the home now and call 911 or your gas company from outside. Do not use switches or flames. Then contact us to book your visit." },
      { q: "Can you come the same day?", a: "When slots are open, yes. Use Emergency Help if you have no heat in freezing weather." },
      { q: "What does the visit cost?", a: "Diagnostic visit from $89, credited toward the repair if you go ahead." },
    ],
    image: "hvac",
  },
  {
    trade: "hvac",
    slug: "hvac-maintenance",
    name: "HVAC Maintenance",
    short: "Yearly tune-ups that keep your system running.",
    headline: "HVAC Maintenance and Tune-Ups",
    intro: "A tune-up checks your system before it fails. It is the simplest way to avoid a breakdown on the hottest or coldest day.",
    problems: [
      "System has not been checked in over a year",
      "Dust and dirt buildup",
      "Weak airflow",
      "Higher bills than last year",
      "Preparing for summer or winter",
      "Peace of mind before guests or a move",
    ],
    expect: [
      "A technician inspects and cleans key parts.",
      "We test the system and check the thermostat.",
      "You get a plain summary of what we found.",
      "Any extra work is priced upfront first.",
    ],
    related: ["hvac/ac-repair", "hvac/heating-repair", "hvac/ac-installation"],
    faqs: [
      { q: "How often should I schedule a tune-up?", a: "Most homes do well with a check before summer and another before winter." },
      { q: "Is there a plan for this?", a: "Yes. The Copperleaf Comfort Club is $19/month and includes 2 HVAC tune-ups a year, 1 plumbing inspection, priority booking and 10% off repairs." },
      { q: "What does it cost?", a: "Diagnostic visit from $89, credited toward the repair if you go ahead. Comfort Club members have tune-ups included." },
    ],
    image: "comfortClub",
  },
  {
    trade: "plumbing",
    slug: "leak-repair",
    name: "Leak Repair",
    short: "Dripping pipes, wet walls and fixtures that will not stop.",
    headline: "Leak Repair Before It Becomes Damage",
    intro: "Even a small leak can ruin floors and walls. We find the source, explain the fix and price it before we start.",
    problems: [
      "Dripping faucets or fixtures",
      "Wet spots on walls or ceilings",
      "Water under sinks",
      "Unexplained high water bills",
      "Low water pressure",
      "Sound of running water when everything is off",
    ],
    expect: [
      "A technician arrives in your booked window.",
      "We locate the leak and check the area around it.",
      "You get the price before any work starts.",
      "We repair it, test it and clean up.",
    ],
    related: ["plumbing/emergency-plumbing", "plumbing/drain-cleaning", "plumbing/water-heaters"],
    faqs: [
      { q: "What should I do while I wait?", a: "If you can, turn off the water at the shutoff valve near the leak or at the main." },
      { q: "Can you come the same day?", a: "When slots are open, yes. Use Emergency Help if water is actively leaking." },
      { q: "What does the visit cost?", a: "Diagnostic visit from $89, credited toward the repair if you go ahead." },
    ],
    image: "plumbing",
  },
  {
    trade: "plumbing",
    slug: "drain-cleaning",
    name: "Drain Cleaning",
    short: "Slow drains, clogs and backups cleared.",
    headline: "Drain Cleaning for Clogs and Slow Drains",
    intro: "A slow drain is a warning sign. We clear the clog and look for the reason it keeps coming back.",
    problems: [
      "Sink or tub drains slowly",
      "Toilet that keeps clogging",
      "Gurgling sounds from drains",
      "Bad smells from a drain",
      "Water backing up into the tub or floor drain",
      "Clogs that return after store cleaners",
    ],
    expect: [
      "A technician checks which drains are affected.",
      "We clear the line with the right tool for the job.",
      "You get the price before any work starts.",
      "We test the flow and clean up.",
    ],
    related: ["plumbing/emergency-plumbing", "plumbing/leak-repair", "plumbing/water-heaters"],
    faqs: [
      { q: "Is a sewage backup an emergency?", a: "Yes. Use Emergency Help and avoid using water in the home until we arrive." },
      { q: "Can store drain cleaner hurt my pipes?", a: "Strong chemicals can be hard on some pipes. Your technician can suggest a safer approach." },
      { q: "What does the visit cost?", a: "Diagnostic visit from $89, credited toward the repair if you go ahead." },
    ],
    image: "plumbing",
  },
  {
    trade: "plumbing",
    slug: "water-heaters",
    name: "Water Heaters",
    short: "No hot water, leaks or a tank that is past its prime.",
    headline: "Water Heater Repair and Replacement",
    intro: "Cold showers are no way to start the day. We repair what we can and replace what we must, with the price upfront.",
    problems: [
      "No hot water",
      "Water not hot enough",
      "Water around the tank",
      "Rumbling or popping noises",
      "Rusty or cloudy hot water",
      "Tank is old and failing",
    ],
    expect: [
      "A technician inspects the heater and the connections.",
      "We tell you whether repair or replacement makes sense.",
      "You get the price before any work starts.",
      "We complete the work, test it and clean up.",
    ],
    related: ["plumbing/leak-repair", "plumbing/emergency-plumbing", "plumbing/drain-cleaning"],
    faqs: [
      { q: "Is financing available?", a: "Financing available on new systems and larger repairs, subject to credit approval." },
      { q: "Can you replace a water heater in one visit?", a: "Often we can, depending on the unit and your setup. Your technician will confirm." },
      { q: "What does the visit cost?", a: "Diagnostic visit from $89, credited toward the repair if you go ahead." },
    ],
    image: "plumbing",
  },
  {
    trade: "plumbing",
    slug: "emergency-plumbing",
    name: "Emergency Plumbing",
    short: "Burst pipes, flooding and sewage backups, handled fast.",
    headline: "Emergency Plumbing Help",
    intro: "When water will not stop, every minute counts. Tell us what is happening and we will look for the soonest open slot.",
    problems: [
      "Burst or leaking pipe",
      "Flooding in the home",
      "Sewage backup",
      "No water at all",
      "Water heater leaking heavily",
      "Toilet overflowing and will not stop",
    ],
    expect: [
      "Start Emergency Help in chat and tell us what is happening.",
      "We look for the soonest open slot.",
      "A technician arrives in your booked window.",
      "You get the price before any work starts.",
    ],
    related: ["plumbing/leak-repair", "plumbing/drain-cleaning", "plumbing/water-heaters"],
    faqs: [
      { q: "What should I do right now?", a: "Turn off the main water valve if you can do so safely. Then start Emergency Help." },
      { q: "What if I smell gas?", a: "Leave the home now and call 911 or your gas company from outside. Do not use switches or flames." },
      { q: "What does the visit cost?", a: "Diagnostic visit from $89, credited toward the repair if you go ahead." },
    ],
    image: "emergency",
    emergency: true,
  },
];

export const getService = (trade: string, slug: string) =>
  services.find((s) => s.trade === trade && s.slug === slug);

export const servicesFor = (trade: Trade) => services.filter((s) => s.trade === trade);

export const serviceHref = (s: Pick<Service, "trade" | "slug">) => `/${s.trade}/${s.slug}`;
