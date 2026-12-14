import type { Metadata } from "next";
import { LegalPage } from "@/components/Legal";

export const metadata: Metadata = { title: "Terms of Service" };

export default function Page() {
  return (
    <LegalPage
      title="Terms of Service"
      intro="The basics of using this website and booking a visit."
      blocks={[
        { h: "Booking", p: "A booking request is confirmed when a technician confirms your time window. Times can change if we need to reschedule, and we will contact you." },
        { h: "Pricing", p: "Diagnostic visit from $89, credited toward the repair if you go ahead. Your technician gives the price for any work before it starts. Chat messages and website content are not quotes." },
        { h: "Warranty", p: "Repairs carry a 1-year labor warranty. Parts are covered by their manufacturer's warranty where one applies." },
        { h: "Financing", p: "Financing available on new systems and larger repairs, subject to credit approval." },
        { h: "Website use", p: "Please use this site for lawful purposes and give accurate information when you book." },
      ]}
    />
  );
}
