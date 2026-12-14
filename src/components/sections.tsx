import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { images, type ImageKey } from "@/content/images";
import type { Faq } from "@/content/faqs";
import { cities } from "@/content/cities";
import { promises, steps } from "@/content/promises";
import { company } from "@/content/company";
import { comfortClub, financing } from "@/content/plan";
import { ChatTrigger } from "./ChatTrigger";
import { btnLight, btnOutline, btnOutlineLight, btnPrimary, card, container } from "./ui";
import { AlertIcon, BroomIcon, CheckIcon, ChevronIcon, ClockIcon, MapPinIcon, ShieldIcon, TagIcon } from "./icons";

export function Pic({ k, className = "", priority = false }: { k: ImageKey; className?: string; priority?: boolean }) {
  const img = images[k];
  return (
    <Image
      src={img.src}
      alt={img.alt}
      width={800}
      height={500}
      priority={priority}
      sizes="(min-width: 1024px) 560px, 100vw"
      className={`h-auto w-full rounded-lg ${className}`}
    />
  );
}

export function CtaButtons({ dark = false }: { dark?: boolean }) {
  return (
    <div className="flex flex-wrap gap-3">
      <ChatTrigger mode="emergency" className={btnPrimary}>
        Emergency Help
      </ChatTrigger>
      <Link href="/book" className={dark ? btnOutlineLight : btnOutline}>
        Book Online
      </Link>
    </div>
  );
}

export function PageHero({
  title,
  intro,
  image,
  children,
}: {
  title: string;
  intro: string;
  image?: ImageKey;
  children?: ReactNode;
}) {
  return (
    <section className="on-dark bg-navy text-white">
      <div className={`${container} grid items-center gap-10 py-12 md:py-16 ${image ? "lg:grid-cols-2" : ""}`}>
        <div>
          <h1 className="text-4xl text-white sm:text-5xl">{title}</h1>
          <p className="mt-4 max-w-xl text-lg text-white/85">{intro}</p>
          <div className="mt-7">{children ?? <CtaButtons dark />}</div>
        </div>
        {image && <Pic k={image} priority />}
      </div>
    </section>
  );
}

export function Section({
  title,
  intro,
  children,
  tone = "cream",
  id,
}: {
  title?: string;
  intro?: string;
  children: ReactNode;
  tone?: "cream" | "white" | "navy";
  id?: string;
}) {
  const bg = tone === "navy" ? "on-dark bg-navy text-white" : tone === "white" ? "bg-white" : "";
  return (
    <section id={id} className={`py-12 md:py-16 ${bg}`}>
      <div className={container}>
        {title && <h2 className={`text-3xl sm:text-4xl ${tone === "navy" ? "text-white" : ""}`}>{title}</h2>}
        {intro && <p className={`mt-3 max-w-2xl text-lg ${tone === "navy" ? "text-white/85" : "text-muted"}`}>{intro}</p>}
        <div className={title || intro ? "mt-8" : ""}>{children}</div>
      </div>
    </section>
  );
}

export function CheckList({ items }: { items: readonly string[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {items.map((t) => (
        <li key={t} className="flex items-start gap-3">
          <CheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-success" />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

export function FaqList({ items }: { items: readonly Faq[] }) {
  return (
    <div className="divide-y divide-line rounded-lg border border-line bg-white">
      {items.map((f) => (
        <details key={f.q} className="group p-5">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-semibold text-navy">
            {f.q}
            <ChevronIcon className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" />
          </summary>
          <p className="mt-2 text-muted">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

const promiseIcons = { clock: ClockIcon, tag: TagIcon, broom: BroomIcon, shield: ShieldIcon };

export function Promises() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {promises.map((p) => {
        const Icon = promiseIcons[p.icon];
        return (
          <div key={p.title} className={card}>
            <Icon className="h-8 w-8 text-copper" />
            <h3 className="mt-3 text-xl">{p.title}</h3>
            <p className="mt-1 text-muted">{p.text}</p>
          </div>
        );
      })}
    </div>
  );
}

export function Steps() {
  return (
    <ol className="grid gap-5 md:grid-cols-3">
      {steps.map((s, i) => (
        <li key={s.title} className={card}>
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy font-heading text-xl text-white">
            {i + 1}
          </span>
          <h3 className="mt-3 text-xl">{s.title}</h3>
          <p className="mt-1 text-muted">{s.text}</p>
        </li>
      ))}
    </ol>
  );
}

export function CityList() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {cities.map((c) => (
        <Link key={c.slug} href={`/service-areas/${c.slug}`} className={`${card} block hover:border-copper`}>
          <MapPinIcon className="h-6 w-6 text-copper" />
          <h3 className="mt-2 text-xl">{c.name}</h3>
          <p className="mt-1 text-sm text-muted">{c.zips.length} ZIP codes</p>
        </Link>
      ))}
    </div>
  );
}

export function EmergencyStrip() {
  return (
    <section className="bg-copper py-6 text-white">
      <div className={`${container} flex flex-wrap items-center justify-between gap-4`}>
        <div className="flex items-center gap-3">
          <AlertIcon className="h-8 w-8 shrink-0" />
          <p className="text-lg font-semibold">Leak, flooding or no AC in extreme heat? Our chat team is open 24/7.</p>
        </div>
        <ChatTrigger mode="emergency" className={btnLight}>
          Get Emergency Help
        </ChatTrigger>
      </div>
    </section>
  );
}

export function GasBox() {
  return (
    <div role="alert" className="rounded-lg border-2 border-danger bg-white p-6">
      <h2 className="flex items-center gap-2 text-2xl text-danger">
        <AlertIcon className="h-7 w-7" /> Smell gas? Leave now.
      </h2>
      <p className="mt-2 text-ink">{company.gasWarning}</p>
    </div>
  );
}

export function FinalCta({ title = "Ready to get it fixed?" }: { title?: string }) {
  return (
    <section className="on-dark bg-navy py-14 text-white">
      <div className={`${container} text-center`}>
        <h2 className="text-3xl text-white sm:text-4xl">{title}</h2>
        <p className="mx-auto mt-3 max-w-xl text-white/85">{company.diagnostic}</p>
        <div className="mt-6 flex justify-center">
          <CtaButtons dark />
        </div>
      </div>
    </section>
  );
}

export function ClubTeaser() {
  return (
    <div className="grid items-center gap-8 lg:grid-cols-2">
      <div>
        <h2 className="text-3xl sm:text-4xl">{comfortClub.name}</h2>
        <p className="mt-3 text-lg text-muted">
          {comfortClub.price}. {comfortClub.intro}
        </p>
        <div className="mt-5">
          <CheckList items={comfortClub.perks} />
        </div>
        <Link href="/comfort-club" className={`${btnPrimary} mt-6`}>
          See the plan
        </Link>
      </div>
      <Pic k="comfortClub" />
    </div>
  );
}

export function FinancingTeaser() {
  return (
    <div className="grid items-center gap-8 lg:grid-cols-2">
      <Pic k="financing" />
      <div>
        <h2 className="text-3xl sm:text-4xl">{financing.headline}</h2>
        <p className="mt-3 text-lg text-muted">{financing.statement}</p>
        <Link href="/financing" className={`${btnOutline} mt-6`}>
          Learn about financing
        </Link>
      </div>
    </div>
  );
}
