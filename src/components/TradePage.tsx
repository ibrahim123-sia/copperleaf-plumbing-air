import Link from "next/link";
import { servicesFor, serviceHref, trades, type Trade } from "@/content/services";
import { homeFaqs } from "@/content/faqs";
import { FaqList, FinalCta, PageHero, Promises, Section } from "./sections";
import { card } from "./ui";

export function TradePage({ trade }: { trade: Trade }) {
  const t = trades[trade];
  return (
    <>
      <PageHero title={t.headline} intro={t.intro} image={t.image} />
      <Section title={`${t.name} services`}>
        <div className="grid gap-5 sm:grid-cols-2">
          {servicesFor(trade).map((s) => (
            <Link key={s.slug} href={serviceHref(s)} className={`${card} block hover:border-copper`}>
              <h3 className="text-2xl">{s.name}</h3>
              <p className="mt-1 text-muted">{s.short}</p>
              <span className="mt-3 inline-block font-semibold text-copper">Learn more</span>
            </Link>
          ))}
        </div>
      </Section>
      <Section title="Why homeowners choose us" tone="white">
        <Promises />
      </Section>
      <Section title="Common questions">
        <FaqList items={homeFaqs.slice(0, 4)} />
      </Section>
      <FinalCta />
    </>
  );
}
