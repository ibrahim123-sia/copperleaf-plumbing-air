import Link from "next/link";
import { homeFaqs } from "@/content/faqs";
import { trustPoints } from "@/content/promises";
import { trades } from "@/content/services";
import { company } from "@/content/company";
import {
  CityList,
  ClubTeaser,
  CtaButtons,
  EmergencyStrip,
  FaqList,
  FinalCta,
  FinancingTeaser,
  Pic,
  Promises,
  Section,
  Steps,
} from "@/components/sections";
import { card, container } from "@/components/ui";
import { CheckIcon, DropIcon, SnowflakeIcon } from "@/components/icons";

export default function HomePage() {
  return (
    <>
      <section className="on-dark bg-navy text-white">
        <div className={`${container} grid items-center gap-10 py-12 md:py-16 lg:grid-cols-2`}>
          <div>
            <h1 className="text-4xl text-white sm:text-5xl lg:text-6xl">Fast AC and Plumbing Repair in Dallas–Fort Worth</h1>
            <p className="mt-4 max-w-xl text-lg text-white/85">
              Same-day service when slots are open. {company.diagnostic}
            </p>
            <div className="mt-7">
              <CtaButtons dark />
            </div>
            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-white/90">
              {trustPoints.map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <CheckIcon className="h-5 w-5 text-copper" /> {t}
                </li>
              ))}
            </ul>
          </div>
          <Pic k="hero" priority />
        </div>
      </section>

      <Section title="What do you need help with?">
        <div className="grid gap-6 md:grid-cols-2">
          {(["hvac", "plumbing"] as const).map((t) => (
            <Link key={t} href={`/${t}`} className={`${card} block overflow-hidden p-0 hover:border-copper`}>
              <Pic k={trades[t].image} className="rounded-b-none" />
              <div className="p-6">
                <div className="text-copper">
                  {t === "hvac" ? <SnowflakeIcon className="h-6 w-6" /> : <DropIcon className="h-6 w-6" />}
                </div>
                <h3 className="mt-2 text-2xl">{trades[t].name}</h3>
                <p className="mt-1 text-muted">{trades[t].intro}</p>
                <span className="mt-3 inline-block font-semibold text-copper">See {trades[t].name} services</span>
              </div>
            </Link>
          ))}
        </div>
      </Section>

      <Section title="How it works" tone="white">
        <Steps />
      </Section>

      <EmergencyStrip />

      <Section title="Where we work" intro="We serve five Dallas–Fort Worth cities. Tap yours to see ZIP codes.">
        <CityList />
      </Section>

      <Section tone="white">
        <ClubTeaser />
      </Section>

      <Section>
        <FinancingTeaser />
      </Section>

      <Section title="Our promises" tone="white">
        <Promises />
      </Section>

      <Section title="Common questions">
        <FaqList items={homeFaqs} />
        <p className="mt-4">
          <Link href="/faq" className="font-semibold text-copper hover:underline">
            See all questions
          </Link>
        </p>
      </Section>

      <FinalCta />
    </>
  );
}
