import type { Metadata } from "next";
import { ChatTrigger } from "@/components/ChatTrigger";
import { CheckList, FaqList, FinalCta, GasBox, PageHero, Section } from "@/components/sections";
import { btnPrimary } from "@/components/ui";
import { company } from "@/content/company";

export const metadata: Metadata = {
  title: "24/7 Emergency Help",
  description: "Leaks, flooding, no AC in extreme heat or no heat in freezing weather. Start emergency chat any time.",
};

const emergencies = [
  "Water actively leaking or flooding",
  "A sewage backup",
  "No water at all",
  "No AC in extreme heat",
  "No heat in freezing weather",
  "A gas smell (leave the home first)",
];

const steps = [
  "Tap Get Emergency Help and tell us what is happening.",
  "We check your ZIP code and get your contact details.",
  "We offer the soonest open slots and book one.",
  "A technician confirms and arrives in your window.",
];

export default function EmergencyPage() {
  return (
    <>
      <PageHero
        title="24/7 Emergency Help"
        intro="Our chat team is open all day and night. We treat your request as urgent and look for the soonest open slot."
        image="emergency"
      >
        <ChatTrigger mode="emergency" className={`${btnPrimary} min-h-14 px-8 text-lg`}>
          Get Emergency Help
        </ChatTrigger>
      </PageHero>

      <Section title="Gas safety comes first">
        <GasBox />
      </Section>

      <Section title="What counts as an emergency" tone="white">
        <CheckList items={emergencies} />
        <p className="mt-6 text-muted">
          Not sure? Start the chat and describe the problem. We will help you decide. {company.hoursNote}
        </p>
      </Section>

      <Section title="What happens next">
        <ol className="grid gap-3">
          {steps.map((s, i) => (
            <li key={s} className="flex gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy font-heading text-white">
                {i + 1}
              </span>
              <span className="pt-0.5">{s}</span>
            </li>
          ))}
        </ol>
        <p className="mt-6 font-semibold text-navy">{company.diagnostic}</p>
      </Section>

      <Section title="While you wait" tone="white">
        <FaqList
          items={[
            { q: "Water is leaking. What should I do?", a: "Turn off the main water valve if you can do so safely. Move valuables away from the water." },
            { q: "My AC is out in extreme heat.", a: "Open blinds, use fans and drink water. Check that the thermostat is on and the breaker has not tripped." },
            { q: "Will the technician arrive right away?", a: "We book the soonest open slot. You get a time window, and a technician will confirm." },
          ]}
        />
      </Section>
      <FinalCta title="Need help right now?" />
    </>
  );
}
