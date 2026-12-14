import Link from "next/link";
import { ChatTrigger } from "./ChatTrigger";

export function MobileBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 border-t border-line bg-white p-2 md:hidden">
      <ChatTrigger
        mode="emergency"
        className="inline-flex min-h-12 items-center justify-center rounded-lg bg-copper px-3 text-base font-semibold text-white"
      >
        Emergency Help
      </ChatTrigger>
      <Link href="/book" className="inline-flex min-h-12 items-center justify-center rounded-lg bg-navy px-3 text-base font-semibold text-white">
        Book Online
      </Link>
    </div>
  );
}
