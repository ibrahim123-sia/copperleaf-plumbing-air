import type { Faq } from "./faqs";

export const comfortClub = {
  name: "Copperleaf Comfort Club",
  price: "$19/month",
  perks: ["2 HVAC tune-ups a year", "1 plumbing inspection", "Priority booking", "10% off repairs"],
  intro:
    "A small monthly plan that keeps your AC, heat and pipes checked, so small problems do not turn into big ones.",
  how: [
    "Join online or on your next visit.",
    "We book your spring and fall tune-ups for you.",
    "Chat with us any time and move to the front of the line.",
  ],
  faqs: [
    { q: "Can I cancel?", a: "Yes. You can cancel any time. Ask in chat or send a message from the contact page." },
    {
      q: "What does a tune-up include?",
      a: "A technician checks the system, cleans key parts and tells you what they see. Anything extra is priced upfront first.",
    },
    {
      q: "Does the 10% apply to every repair?",
      a: "It applies to repairs on covered visits. New system installs are quoted separately.",
    },
  ] as Faq[],
};

export const financing = {
  headline: "Financing for the bigger jobs",
  statement: "Financing available on new systems and larger repairs, subject to credit approval.",
  points: [
    "Ask about it when your technician gives you the price.",
    "There is no pressure and no cost to ask.",
    "Approval and terms depend on your credit.",
  ],
  faqs: [
    { q: "What can I finance?", a: "New systems and larger repairs. Your technician can tell you if your job qualifies." },
    { q: "Will you tell me the terms upfront?", a: "Yes. Terms are shared before you decide, and approval is subject to credit." },
    { q: "Do small repairs qualify?", a: "Usually not. Financing is meant for new systems and larger repairs." },
  ] as Faq[],
};
