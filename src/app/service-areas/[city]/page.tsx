import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cities, getCity } from "@/content/cities";
import { services, serviceHref } from "@/content/services";
import { CheckList, FinalCta, PageHero, Section } from "@/components/sections";
import { card } from "@/components/ui";

type Params = { city: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return cities.map((c) => ({ city: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { city } = await params;
  const c = getCity(city);
  return c ? { title: `AC and Plumbing Repair in ${c.name}, TX`, description: c.intro } : {};
}

export default async function CityPage({ params }: { params: Promise<Params> }) {
  const { city } = await params;
  const c = getCity(city);
  if (!c) notFound();

  return (
    <>
      <PageHero title={`AC and Plumbing Repair in ${c.name}`} intro={c.intro} />
      <Section title={`ZIP codes we serve in ${c.name}`}>
        <ul className="flex flex-wrap gap-3">
          {c.zips.map((z) => (
            <li key={z} className="rounded-lg border border-line bg-white px-4 py-2 font-semibold text-navy">
              {z}
            </li>
          ))}
        </ul>
      </Section>
      <Section title={`Popular calls in ${c.name}`} tone="white">
        <CheckList items={c.local} />
        <p className="mt-6 text-muted">{c.note}</p>
      </Section>
      <Section title="Our services">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s) => (
            <Link key={`${s.trade}/${s.slug}`} href={serviceHref(s)} className={`${card} block hover:border-copper`}>
              <h3 className="text-lg">{s.name}</h3>
              <p className="mt-1 text-sm text-muted">{s.short}</p>
            </Link>
          ))}
        </div>
      </Section>
      <FinalCta title={`Book a visit in ${c.name}`} />
    </>
  );
}
