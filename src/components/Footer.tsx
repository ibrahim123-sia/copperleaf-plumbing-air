import Link from "next/link";
import { company } from "@/content/company";
import { cities } from "@/content/cities";
import { services } from "@/content/services";
import { Logo } from "./Logo";
import { container } from "./ui";

export function Footer() {
  return (
    <footer className="on-dark bg-navy pb-24 text-white/85 md:pb-0">
      <div className={`${container} grid gap-10 py-12 md:grid-cols-4`}>
        <div>
          <Logo />
          <p className="mt-4 text-sm">Serving Dallas–Fort Worth</p>
          <p className="mt-1 text-sm">{company.hours}</p>
          <p className="mt-1 text-sm">{company.phone}</p>
        </div>
        <FooterCol title="HVAC">
          {services.filter((s) => s.trade === "hvac").map((s) => (
            <Link key={s.slug} href={`/hvac/${s.slug}`}>{s.name}</Link>
          ))}
        </FooterCol>
        <FooterCol title="Plumbing">
          {services.filter((s) => s.trade === "plumbing").map((s) => (
            <Link key={s.slug} href={`/plumbing/${s.slug}`}>{s.name}</Link>
          ))}
        </FooterCol>
        <FooterCol title="Service areas">
          {cities.map((c) => (
            <Link key={c.slug} href={`/service-areas/${c.slug}`}>{c.name}</Link>
          ))}
        </FooterCol>
      </div>
      <div className="border-t border-white/15">
        <div className={`${container} flex flex-wrap items-center justify-between gap-3 py-5 text-sm`}>
          <p>© {new Date().getFullYear()} {company.name}</p>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/about">About</Link>
            <Link href="/faq">FAQ</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="font-heading text-lg text-white">{title}</h2>
      <div className="mt-3 flex flex-col gap-2 text-sm [&_a:hover]:text-white [&_a:hover]:underline">{children}</div>
    </div>
  );
}
