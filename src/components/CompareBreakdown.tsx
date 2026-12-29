"use client";

import Link from "@/components/HoverLink";
import type { CompareTrendSchool } from "@/components/CompareTrendCharts";

export interface ComparisonRow {
  label: string;
  leftText: string;
  rightText: string;
  leftNote?: string;
  rightNote?: string;
  leftValue?: number | null;
  rightValue?: number | null;
}

interface CompareBreakdownProps {
  left: CompareTrendSchool;
  right: CompareTrendSchool;
  year: string;
  sections: { title: string; rows: ComparisonRow[] }[];
}

// A client component so the table reaches the browser as HTML only, not again as serialized markup.
export default function CompareBreakdown({ left, right, year, sections }: CompareBreakdownProps) {
  return (
    <section className="card p-4 sm:p-6" style={{ backgroundColor: "#ffffff" }}>
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
        <h2 className="text-lg font-semibold text-gray-800">Side-by-Side Breakdown</h2>
        <span className="text-xs font-medium text-gray-500">Common Data Set · {year}</span>
      </div>

      <div className="overflow-x-auto">
        <table className="data-table tabular-nums">
          <thead>
            <tr>
              <th scope="col" className="text-left w-[40%]">
                Metric
              </th>
              <th scope="col" className="text-right w-[30%]">
                <Link
                  href={`/${left.slug}`}
                  className="inline-flex items-center justify-end gap-1.5 text-sm font-semibold hover:underline"
                  style={{ color: left.color }}
                >
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: left.color }}
                    aria-hidden
                  />
                  <span className="sm:hidden">{left.shortName}</span>
                  <span className="hidden sm:inline">{left.name}</span>
                </Link>
              </th>
              <th scope="col" className="text-right w-[30%]">
                <Link
                  href={`/${right.slug}`}
                  className="inline-flex items-center justify-end gap-1.5 text-sm font-semibold hover:underline"
                  style={{ color: right.color }}
                >
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: right.color }}
                    aria-hidden
                  />
                  <span className="sm:hidden">{right.shortName}</span>
                  <span className="hidden sm:inline">{right.name}</span>
                </Link>
              </th>
            </tr>
          </thead>
          <tbody>
            {sections.map((section) => (
              <SectionRows
                key={section.title}
                title={section.title}
                rows={section.rows}
                colorA={left.color}
                colorB={right.color}
              />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function SectionRows({
  title,
  rows,
  colorA,
  colorB,
}: {
  title: string;
  rows: ComparisonRow[];
  colorA: string;
  colorB: string;
}) {
  return (
    <>
      <tr>
        <td
          colSpan={3}
          style={{
            borderTop: "2px solid #e5e5e5",
            borderBottom: "1px solid #e5e5e5",
            fontWeight: 700,
            fontSize: "0.7rem",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "#64748b",
            paddingTop: "0.6rem",
            paddingBottom: "0.6rem",
          }}
        >
          {title}
        </td>
      </tr>
      {rows.map((row) => {
        const hasValues =
          typeof row.leftValue === "number" &&
          typeof row.rightValue === "number" &&
          Math.max(row.leftValue, row.rightValue) > 0;
        const maxVal = hasValues ? Math.max(row.leftValue!, row.rightValue!) : 0;
        const leftPct = hasValues ? (row.leftValue! / maxVal) * 100 : 0;
        const rightPct = hasValues ? (row.rightValue! / maxVal) * 100 : 0;

        return (
          <tr key={row.label}>
            <th scope="row" className="text-left font-medium text-gray-700">
              {row.label}
            </th>
            <td className="text-right">
              <div className="inline-flex flex-col items-end gap-1 min-w-[5rem]">
                <span className="font-semibold text-gray-900">
                  {row.leftText}
                  {row.leftNote && (
                    <span className="ml-1 text-xs font-normal text-gray-400">({row.leftNote})</span>
                  )}
                </span>
                {hasValues && (
                  <span
                    className="hidden sm:block h-1.5 w-24 rounded-full overflow-hidden"
                    style={{ backgroundColor: "#f1f5f9" }}
                    aria-hidden
                  >
                    <span
                      className="block h-full rounded-full ml-auto"
                      style={{ width: `${leftPct}%`, backgroundColor: colorA }}
                    />
                  </span>
                )}
              </div>
            </td>
            <td className="text-right">
              <div className="inline-flex flex-col items-end gap-1 min-w-[5rem]">
                <span className="font-semibold text-gray-900">
                  {row.rightText}
                  {row.rightNote && (
                    <span className="ml-1 text-xs font-normal text-gray-400">
                      ({row.rightNote})
                    </span>
                  )}
                </span>
                {hasValues && (
                  <span
                    className="hidden sm:block h-1.5 w-24 rounded-full overflow-hidden"
                    style={{ backgroundColor: "#f1f5f9" }}
                    aria-hidden
                  >
                    <span
                      className="block h-full rounded-full ml-auto"
                      style={{ width: `${rightPct}%`, backgroundColor: colorB }}
                    />
                  </span>
                )}
              </div>
            </td>
          </tr>
        );
      })}
    </>
  );
}
