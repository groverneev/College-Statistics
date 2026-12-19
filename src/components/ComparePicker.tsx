"use client";
import { useState } from "react";
import { schoolCards } from "@/data/school-index.generated";
import { pairSlug } from "@/lib/collegeLinks";
import Link from "./HoverLink";

const options = [...schoolCards].sort((a, b) => a.name.localeCompare(b.name, "en"));
export default function ComparePicker({
  left = "ucla",
  right = "ucberkeley",
}: {
  left?: string;
  right?: string;
}) {
  const [a, setA] = useState(left);
  const [b, setB] = useState(right);
  return (
    <div className="card p-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
      {[a, b].map((value, i) => (
        <select
          key={i === 0 ? "left" : "right"}
          aria-label={i === 0 ? "First college" : "Second college"}
          className="min-w-0 w-full border border-gray-200 rounded-lg p-3 text-sm"
          value={value}
          onChange={(e) => (i === 0 ? setA : setB)(e.target.value)}
        >
          {options.map((s) => (
            <option key={s.slug} value={s.slug}>
              {s.name}
            </option>
          ))}
        </select>
      ))}
      {a === b ? (
        <span className="self-center text-sm text-slate-600">Choose different schools</span>
      ) : (
        <Link
          href={`/compare/${pairSlug(a, b)}`}
          className="bg-slate-900 text-white rounded-lg px-5 py-3 text-center font-semibold text-sm"
        >
          Compare →
        </Link>
      )}
    </div>
  );
}
