import type { Metadata } from "next";
import { generalFaqs } from "@/content/faqs";
import { FaqList, FinalCta, PageHero, Section } from "@/components/sections";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description: "Answers about pricing, hours, emergencies, financing and the Comfort Club.",
};

export default function FaqPage() {
  return (
    <>
      <PageHero title="Frequently Asked Questions" intro="Short answers to the questions we hear most." />
      <Section>
        <FaqList items={generalFaqs} />
      </Section>
      <FinalCta title="Still have a question?" />
    </>
  );
}
