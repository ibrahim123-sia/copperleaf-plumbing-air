import type { Metadata } from "next";
import { FinalCta, PageHero, Pic, Promises, Section } from "@/components/sections";

export const metadata: Metadata = {
  title: "About Us",
  description: "Copperleaf Plumbing & Air is a Dallas–Fort Worth home service company built around clear pricing and clean work.",
};

const values = [
  { t: "Say it plainly", d: "We explain the problem in simple words, with no jargon and no pressure." },
  { t: "Price before work", d: "You know the cost before we start. If the job changes, we ask first." },
  { t: "Respect your home", d: "We protect floors, keep the work area tidy and clean up when we finish." },
  { t: "Stand behind the work", d: "Repairs carry a 1-year labor warranty." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        title="Home service without the runaround"
        intro="Copperleaf Plumbing & Air handles heating, cooling and plumbing for homes across Dallas–Fort Worth."
        image="about"
      />
      <Section title="Our story">
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div className="space-y-4 text-lg">
            <p>
              Most people call a plumber or an AC company on a bad day. The water is running, or the house is hot. They want
              a straight answer and a fair price.
            </p>
            <p>
              We built Copperleaf around that moment. You can book online or chat with us at any hour. We look for the next
              open slot, and a technician tells you the price before any work starts.
            </p>
            <p>We work in Dallas, Plano, Frisco, Irving and Arlington.</p>
          </div>
          <Pic k="about" />
        </div>
      </Section>
      <Section title="What we value" tone="white">
        <div className="grid gap-5 md:grid-cols-2">
          {values.map((v) => (
            <div key={v.t} className="rounded-lg border border-line bg-cream p-6">
              <h3 className="text-xl">{v.t}</h3>
              <p className="mt-1 text-muted">{v.d}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Our promises">
        <Promises />
      </Section>
      <FinalCta />
    </>
  );
}
