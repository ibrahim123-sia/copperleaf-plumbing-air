import type { Metadata } from "next";
import Link from "next/link";
import { comfortClub } from "@/content/plan";
import { CheckList, FaqList, FinalCta, PageHero, Section } from "@/components/sections";
import { btnPrimary } from "@/components/ui";

export const metadata: Metadata = {
  title: "Copperleaf Comfort Club",
  description: "A $19/month maintenance plan with HVAC tune-ups, a plumbing inspection, priority booking and 10% off repairs.",
};

export default function ComfortClubPage() {
  return (
    <>
      <PageHero title={`${comfortClub.name}: ${comfortClub.price}`} intro={comfortClub.intro} image="comfortClub">
        <Link href="/book" className={btnPrimary}>
          Book Online
        </Link>
      </PageHero>
      <Section title="What you get">
        <CheckList items={comfortClub.perks} />
      </Section>
      <Section title="How it works" tone="white">
        <ol className="grid gap-3">
          {comfortClub.how.map((h, i) => (
            <li key={h} className="flex gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy font-heading text-white">
                {i + 1}
              </span>
              <span className="pt-0.5">{h}</span>
            </li>
          ))}
        </ol>
      </Section>
      <Section title="Plan questions">
        <FaqList items={comfortClub.faqs} />
      </Section>
      <FinalCta title="Join the Comfort Club" />
    </>
  );
}
