export const promises = [
  { title: "Same-day service", text: "When slots are open, we can be at your door today.", icon: "clock" },
  { title: "Upfront pricing", text: "You see the price before any work starts.", icon: "tag" },
  { title: "Clean, respectful techs", text: "We keep your home tidy and clean up when we finish.", icon: "broom" },
  { title: "Work guaranteed", text: "Every repair carries a 1-year labor warranty.", icon: "shield" },
] as const;

export const trustPoints = ["Same-day service", "Upfront pricing", "1-year labor warranty"] as const;

export const steps = [
  { title: "Book", text: "Pick a time online or chat with us. It takes about two minutes." },
  { title: "Technician visits", text: "We find the problem and give you the price before we start." },
  { title: "Job done", text: "We fix it, clean up and back the work with a 1-year labor warranty." },
] as const;
