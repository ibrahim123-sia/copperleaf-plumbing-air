import type { Metadata } from "next";
import { ContactForm } from "@/components/forms/ContactForm";
import { PageHero, Section } from "@/components/sections";
import { company } from "@/content/company";
import { cities } from "@/content/cities";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Send us a message. Office hours Mon–Sat, 8 AM–6 PM (Central).",
};

export default function ContactPage() {
  return (
    <>
      <PageHero title="Contact Us" intro="Send a message and a team member will get back to you." />
      <Section>
        <div className="grid gap-10 lg:grid-cols-[2fr_1fr]">
          <ContactForm />
          <aside className="space-y-6">
            <div>
              <h2 className="text-2xl">Hours</h2>
              <p className="mt-2 text-muted">{company.hours}</p>
              <p className="mt-1 text-muted">{company.hoursNote}</p>
            </div>
            <div>
              <h2 className="text-2xl">Service area</h2>
              <p className="mt-2 text-muted">{cities.map((c) => c.name).join(", ")}</p>
            </div>
            <div>
              <h2 className="text-2xl">Phone</h2>
              <p className="mt-2 text-muted">{company.phone}</p>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
