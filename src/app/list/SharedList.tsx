"use client";
import { useSyncExternalStore } from "react";
import { schoolCards } from "@/data/school-index.generated";
import SchoolCard from "@/components/SchoolCard";
import Link from "@/components/HoverLink";

function subscribe(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}
export default function SharedList() {
  const hash = useSyncExternalStore(
    subscribe,
    () => location.hash,
    () => null,
  );
  const slugs = new Set(hash?.slice(1).split(","));
  const schools = schoolCards.filter((s) => slugs.has(s.slug));
  return (
    <section className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl text-slate-900 font-bold">Shared college list</h1>
        <Link href="/schools" className="browse-all-btn">
          Browse all schools
          <span aria-hidden>&rarr;</span>
        </Link>
      </div>
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {schools.map((s) => (
          <SchoolCard key={s.slug} school={s} />
        ))}
      </div>
      {hash !== null && !schools.length && <p>This link contains no recognized schools.</p>}
    </section>
  );
}
