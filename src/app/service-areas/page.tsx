import type { Metadata } from "next";
import { cities } from "@/content/cities";
import { CityList, FinalCta, PageHero, Pic, Section } from "@/components/sections";

export const metadata: Metadata = {
  title: "Service Areas",
  description: "We serve Dallas, Plano, Frisco, Irving and Arlington, Texas.",
};

export default function ServiceAreasPage() {
  return (
    <>
      <PageHero
        title="Service Areas"
        intro="We serve Dallas, Plano, Frisco, Irving and Arlington. Find your city and ZIP code below."
      />
      <Section title="Cities we serve">
        <CityList />
      </Section>
      <Section title="ZIP codes" tone="white">
        <div className="grid items-start gap-8 lg:grid-cols-2">
          <dl className="grid gap-4">
            {cities.map((c) => (
              <div key={c.slug} className="border-b border-line pb-3">
                <dt className="font-heading text-xl text-navy">{c.name}</dt>
                <dd className="text-muted">{c.zips.join(", ")}</dd>
              </div>
            ))}
          </dl>
          <Pic k="map" />
        </div>
      </Section>
      <FinalCta title="Not sure if we cover you?" />
    </>
  );
}
