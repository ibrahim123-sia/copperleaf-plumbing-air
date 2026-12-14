export const company = {
  name: "Copperleaf Plumbing & Air",
  shortName: "Copperleaf",
  phone: "(214) 555-0147",
  region: "Dallas–Fort Worth, Texas",
  hours: "Mon–Sat, 8 AM–6 PM (Central)",
  hoursNote: "Our chat team is open 24/7 and books the next open slot.",
  timezone: "America/Chicago",
  diagnostic: "Diagnostic visit from $89, credited toward the repair if you go ahead.",
  financing: "Financing available on new systems and larger repairs, subject to credit approval.",
  gasWarning:
    "If you smell gas, leave the home now. Do not use light switches, phones or flames inside. Call 911 or your gas company from outside. We can book your visit after you are safe.",
} as const;

export const nav = [
  { label: "HVAC", href: "/hvac" },
  { label: "Plumbing", href: "/plumbing" },
  { label: "Emergency", href: "/emergency" },
  { label: "Comfort Club", href: "/comfort-club" },
  { label: "Financing", href: "/financing" },
  { label: "Service Areas", href: "/service-areas" },
  { label: "About", href: "/about" },
] as const;
