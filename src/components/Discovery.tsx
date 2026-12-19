import type { ReactNode } from "react";
import Link from "@/components/HoverLink";
import { CopyLink } from "./Share";

export type Destination = { href: string; label: string };
export function Links({ items }: { items: Destination[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          className="rounded-lg bg-white px-3 py-2 text-sm font-medium text-slate-700 ring-1 ring-inset ring-slate-200 hover:text-blue-700 hover:ring-blue-300"
        >
          {label} <span aria-hidden>→</span>
        </Link>
      ))}
    </div>
  );
}
export function DiscoveryPage({
  title,
  intro,
  children,
  back,
}: {
  title: string;
  intro: string;
  children: ReactNode;
  back: Destination;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12 text-slate-900 space-y-7">
      <div className="flex items-center justify-between gap-3">
        <Link href={back.href} className="text-sm font-medium text-blue-700 hover:underline">
          ← {back.label}
        </Link>
        <CopyLink />
      </div>
      <header>
        <h1 className="text-3xl sm:text-4xl tracking-tight font-bold text-balance">{title}</h1>
        <p className="mt-3 max-w-3xl leading-relaxed text-slate-600">{intro}</p>
      </header>
      {children}
    </div>
  );
}
