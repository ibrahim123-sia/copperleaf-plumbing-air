import type { Metadata } from "next";
import { BookingForm } from "@/components/forms/BookingForm";
import { PageHero, Section } from "@/components/sections";
import { ChatTrigger } from "@/components/ChatTrigger";
import { btnOutlineLight } from "@/components/ui";

export const metadata: Metadata = {
  title: "Book Online",
  description: "Pick an open time for your AC or plumbing visit in Dallas–Fort Worth.",
};

export default function BookPage() {
  return (
    <>
      <PageHero title="Book a Visit" intro="Choose an open time. A technician confirms your visit and arrives in your window.">
        <ChatTrigger className={btnOutlineLight}>Prefer to chat? Start here</ChatTrigger>
      </PageHero>
      <Section>
        <div className="max-w-3xl">
          <BookingForm />
        </div>
      </Section>
    </>
  );
}
