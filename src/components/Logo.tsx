import Link from "next/link";
import { LeafIcon } from "./icons";

export function Logo() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2 whitespace-nowrap" aria-label="Copperleaf Plumbing & Air, home">
      <LeafIcon className="h-7 w-7 text-copper" />
      <span className="font-heading text-2xl font-bold leading-none text-white">
        Copperleaf
        <span className="ml-1.5 text-sm font-semibold uppercase tracking-wider text-white/80">Plumbing &amp; Air</span>
      </span>
    </Link>
  );
}
