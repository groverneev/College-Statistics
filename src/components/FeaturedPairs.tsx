"use client";

import { useState } from "react";
import Link from "@/components/HoverLink";
import { schoolCards, sharedYearCards } from "@/data/school-index.generated";
import { resolvePairColors, shortName } from "@/lib/collegeLinks";
import { featuredPairs } from "@/lib/featuredPairs";
import { formatNumber, formatPercent } from "@/utils/dataHelpers";
import { Links } from "./Discovery";

const schoolCardMap = Object.fromEntries(schoolCards.map((card) => [card.slug, card]));

// A client component so each card reaches the browser as HTML only, not again as serialized markup.
export default function FeaturedPairs({
  pageSize,
  variant = "chips",
  pairs = featuredPairs,
}: {
  /** Show this many at first, with a button that reveals as many again. */
  pageSize?: number;
  variant?: "chips" | "cards";
  pairs?: string[];
}) {
  const [shown, setShown] = useState(pageSize ?? 0);
  const list = pageSize ? pairs.slice(0, shown) : pairs;

  if (variant === "chips") {
    return (
      <Links
        items={list.map((pair) => ({
          href: `/compare/${pair}`,
          label: pair
            .split("-vs-")
            .map((slug) => shortName(schoolCardMap[slug]))
            .join(" vs. "),
        }))}
      />
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {list.map((pair) => {
          const [slugA, slugB] = pair.split("-vs-");
          // Same year as the page the card opens.
          const [a, b] = sharedYearCards[pair] ?? [schoolCardMap[slugA], schoolCardMap[slugB]];
          if (!a || !b) return null;
          const [colorA, colorB] = resolvePairColors(a.color, b.color);
          const bothHaveSat =
            a.satP25 != null && a.satP75 != null && b.satP25 != null && b.satP75 != null;

          return (
            <Link key={pair} href={`/compare/${pair}`} className="group block">
              <article className="explore-card h-full overflow-hidden rounded-xl flex flex-col">
                <div className="grid grid-cols-2 h-1" aria-hidden>
                  <span style={{ backgroundColor: colorA }} />
                  <span style={{ backgroundColor: colorB }} />
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: colorA }}
                          aria-hidden
                        />
                        <h3 className="truncate text-base font-semibold text-gray-900">
                          {shortName(a)}
                        </h3>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full border border-slate-200 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      vs
                    </span>
                    <div className="min-w-0 flex-1 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <h3 className="truncate text-base font-semibold text-gray-900">
                          {shortName(b)}
                        </h3>
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: colorB }}
                          aria-hidden
                        />
                      </div>
                    </div>
                  </div>

                  <dl className="space-y-2 text-sm tabular-nums flex-1">
                    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                      <dd className="font-bold text-gray-900">{formatPercent(a.acceptanceRate)}</dd>
                      <dt className="text-[11px] uppercase tracking-wider text-slate-400">Admit</dt>
                      <dd className="text-right font-bold text-gray-900">
                        {formatPercent(b.acceptanceRate)}
                      </dd>
                    </div>
                    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                      <dd className="font-medium text-gray-600">
                        {bothHaveSat ? `${a.satP25}–${a.satP75}` : formatNumber(a.enrolled)}
                      </dd>
                      <dt className="text-[11px] uppercase tracking-wider text-slate-400">
                        {bothHaveSat ? "SAT" : "Class"}
                      </dt>
                      <dd className="text-right font-medium text-gray-600">
                        {bothHaveSat ? `${b.satP25}–${b.satP75}` : formatNumber(b.enrolled)}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-medium text-slate-600 group-hover:text-slate-900">
                    <span>View full comparison</span>
                    <span
                      aria-hidden
                      className="inline-block transition-transform group-hover:translate-x-0.5"
                    >
                      &rarr;
                    </span>
                  </div>
                </div>
              </article>
            </Link>
          );
        })}
      </div>
      {pageSize && shown < pairs.length && (
        <div className="mt-6 flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={() => setShown(shown + pageSize)}
            className="inline-flex min-h-12 items-center rounded-xl border border-slate-300 bg-white px-6 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50 cursor-pointer"
          >
            Show more
          </button>
          <p className="text-sm text-slate-500 tabular-nums">
            Showing {shown} of {pairs.length}
          </p>
        </div>
      )}
    </>
  );
}
