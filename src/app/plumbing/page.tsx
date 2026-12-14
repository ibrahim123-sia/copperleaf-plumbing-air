import type { Metadata } from "next";
import { TradePage } from "@/components/TradePage";

export const metadata: Metadata = {
  title: "Plumbing Repair",
  description: "Leak repair, drain cleaning, water heaters and emergency plumbing in Dallas–Fort Worth.",
};

export default function Page() {
  return <TradePage trade="plumbing" />;
}
