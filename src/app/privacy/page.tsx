import type { Metadata } from "next";
import { LegalPage } from "@/components/Legal";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function Page() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro="How we handle the information you share with us."
      blocks={[
        { h: "What we collect", p: "When you book, chat or send a message, we collect your name, phone number, email address, ZIP code and a description of the problem." },
        { h: "How we use it", p: "We use it to contact you, confirm your visit and provide service. We may send you messages about your booking and follow-ups about your visit." },
        { h: "Chat conversations", p: "Our chat assistant uses automated tools to answer questions and collect booking details. Your conversation may be saved with your booking record." },
        { h: "Sharing", p: "We do not sell your information. We share it only with service providers that help us run bookings and communication." },
        { h: "Your choices", p: "You can ask us to update or delete your information through the contact page." },
      ]}
    />
  );
}
