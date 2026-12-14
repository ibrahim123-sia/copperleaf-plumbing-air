export type Faq = { q: string; a: string };

export const homeFaqs: Faq[] = [
  { q: "Do you offer same-day service?", a: "Yes, when slots are open. Chat with us or book online to see the next open time." },
  {
    q: "How much does a visit cost?",
    a: "Diagnostic visit from $89, credited toward the repair if you go ahead. Your technician gives the price before any work starts.",
  },
  {
    q: "What hours are you open?",
    a: "Our office is open Mon–Sat, 8 AM–6 PM (Central). Our chat team is open 24/7 and books the next open slot.",
  },
  { q: "Do you handle emergencies?", a: "Yes. Use Emergency Help and we will treat your request as urgent and look for the soonest slot." },
  { q: "Are repairs guaranteed?", a: "Yes. Repairs carry a 1-year labor warranty." },
  { q: "Where do you work?", a: "We serve Dallas, Plano, Frisco, Irving and Arlington. Enter your ZIP code in chat to check your address." },
];

export const generalFaqs: Faq[] = [
  ...homeFaqs,
  { q: "Is financing available?", a: "Financing available on new systems and larger repairs, subject to credit approval." },
  {
    q: "What is the Comfort Club?",
    a: "A $19/month plan with 2 HVAC tune-ups a year, 1 plumbing inspection, priority booking and 10% off repairs.",
  },
  {
    q: "Can I get a quote over chat?",
    a: "We do not give final quotes without seeing the problem. Your technician will give you the price before work starts.",
  },
  { q: "Do I need to be home?", a: "An adult should be home for the visit. We will give you a time window when you book." },
];
