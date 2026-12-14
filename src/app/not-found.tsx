import Link from "next/link";
import { btnPrimary, container } from "@/components/ui";

export default function NotFound() {
  return (
    <section className={`${container} py-24 text-center`}>
      <h1 className="text-5xl">Page not found</h1>
      <p className="mx-auto mt-4 max-w-md text-lg text-muted">
        The page you are looking for does not exist. Head back home or book a visit.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/" className={btnPrimary}>
          Go home
        </Link>
      </div>
    </section>
  );
}
