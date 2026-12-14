import Link from "next/link";
import { company, nav } from "@/content/company";
import { Logo } from "./Logo";
import { btnPrimary } from "./ui";
import { MenuIcon, PhoneIcon } from "./icons";
import { ChatTrigger } from "./ChatTrigger";

export function Header() {
  return (
    <header className="on-dark sticky top-0 z-40 bg-navy text-white">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-4 xl:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="whitespace-nowrap text-sm font-medium text-white/90 hover:text-white">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <ChatTrigger
            mode="emergency"
            className="hidden items-center gap-2 whitespace-nowrap text-sm font-semibold text-white hover:underline md:inline-flex"
          >
            <PhoneIcon className="h-4 w-4 text-copper" />
            {company.phone}
          </ChatTrigger>
          <Link href="/book" className={`${btnPrimary} hidden whitespace-nowrap sm:inline-flex`}>
            Book Online
          </Link>
          <details className="group relative xl:hidden">
            <summary
              className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-lg border border-white/30"
              aria-label="Menu"
            >
              <MenuIcon className="h-6 w-6" />
            </summary>
            <nav
              aria-label="Mobile"
              className="absolute right-0 top-12 w-64 rounded-lg border border-line bg-white p-2 text-ink shadow-lg"
            >
              {nav.map((n) => (
                <Link key={n.href} href={n.href} className="block rounded-lg px-3 py-3 text-base font-medium hover:bg-cream">
                  {n.label}
                </Link>
              ))}
              <Link href="/book" className="block rounded-lg px-3 py-3 text-base font-semibold text-copper hover:bg-cream">
                Book Online
              </Link>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
