import type { Metadata } from "next";
import { financing } from "@/content/plan";
import { CheckList, FaqList, FinalCta, PageHero, Section } from "@/components/sections";

export const metadata: Metadata = {
  title: "Financing",
  description: financing.statement,
};

export default function FinancingPage() {
  return (
    <>
      <PageHero title={financing.headline} intro={financing.statement} image="financing" />
      <Section title="How it works">
        <CheckList items={financing.points} />
      </Section>
      <Section title="Financing questions" tone="white">
        <FaqList items={financing.faqs} />
      </Section>
      <FinalCta title="Questions about a bigger job?" />
    </>
  );
}
