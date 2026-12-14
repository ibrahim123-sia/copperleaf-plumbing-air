import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getService, services, serviceHref } from "@/content/services";
import { CheckList, FaqList, FinalCta, GasBox, PageHero, Section } from "@/components/sections";
import { card } from "@/components/ui";
import { company } from "@/content/company";

type Params = { trade: string; slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return services.map((s) => ({ trade: s.trade, slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { trade, slug } = await params;
  const s = getService(trade, slug);
  return s ? { title: s.headline, description: s.intro } : {};
}

export default async function ServicePage({ params }: { params: Promise<Params> }) {
  const { trade, slug } = await params;
  const s = getService(trade, slug);
  if (!s) notFound();
  const related = s.related.map((r) => services.find((x) => `${x.trade}/${x.slug}` === r)).filter((x) => !!x);

  return (
    <>
      <PageHero title={s.headline} intro={s.intro} image={s.image} />
      <Section title="Problems we fix">
        <CheckList items={s.problems} />
      </Section>
      <Section title="What to expect on the visit" tone="white">
        <ol className="grid gap-4 md:grid-cols-2">
          {s.expect.map((e, i) => (
            <li key={e} className={`${card} flex gap-4`}>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy font-heading text-lg text-white">
                {i + 1}
              </span>
              <span>{e}</span>
            </li>
          ))}
        </ol>
        <p className="mt-6 font-semibold text-navy">{company.diagnostic}</p>
        {(s.emergency || s.slug === "heating-repair") && (
          <div className="mt-6">
            <GasBox />
          </div>
        )}
      </Section>
      <Section title="Related services">
        <div className="grid gap-5 md:grid-cols-3">
          {related.map((r) => (
            <Link key={r.slug} href={serviceHref(r)} className={`${card} block hover:border-copper`}>
              <h3 className="text-xl">{r.name}</h3>
              <p className="mt-1 text-muted">{r.short}</p>
            </Link>
          ))}
        </div>
      </Section>
      <Section title="Questions about this service" tone="white">
        <FaqList items={s.faqs} />
      </Section>
      <FinalCta />
    </>
  );
}
