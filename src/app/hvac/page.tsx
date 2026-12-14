import type { Metadata } from "next";
import { TradePage } from "@/components/TradePage";

export const metadata: Metadata = {
  title: "HVAC Repair and Installation",
  description: "AC repair, installation, heating repair and maintenance in Dallas–Fort Worth.",
};

export default function Page() {
  return <TradePage trade="hvac" />;
}
