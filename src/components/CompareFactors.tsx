"use client";

import type { CompareTrendSchool } from "@/components/CompareTrendCharts";

interface CompareFactorsProps {
  left: CompareTrendSchool;
  right: CompareTrendSchool;
  rows: { label: string; left: string; right: string }[];
  /** Factors both schools rate very important. */
  agreed: string[];
  /** The year each school's ratings come from. */
  years: [string, string];
}

// A client component so the table reaches the browser as HTML only, not again as serialized markup.
export default function CompareFactors({ left, right, rows, agreed, years }: CompareFactorsProps) {
  const sameYear = years[0] === years[1];
  const list = agreed.map((label, i) =>
    i === 0 || label === "GPA" ? label : label[0].toLowerCase() + label.slice(1),
  );

  return (
    <section className="card p-4 sm:p-6" style={{ backgroundColor: "#ffffff" }}>
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
        <h2 className="text-lg font-semibold text-gray-800">
          Biggest Differences in What They Look For
        </h2>
        {sameYear && <span className="text-xs font-medium text-gray-500">{years[0]}</span>}
      </div>
      <table className="data-table table-fixed">
        <thead>
          <tr>
            <th scope="col" className="text-left w-[34%]">
              Factor
            </th>
            {[left, right].map((school, i) => (
              <th key={school.slug} scope="col" className="text-right w-[33%]">
                <span className="text-sm font-semibold" style={{ color: school.color }}>
                  {school.shortName}
                </span>
                {!sameYear && (
                  <span className="block text-xs font-normal text-gray-500">{years[i]}</span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row" className="text-left font-medium text-gray-700">
                {row.label}
              </th>
              {[row.left, row.right].map((rating, i) => (
                <td
                  key={i === 0 ? left.slug : right.slug}
                  className={`text-right ${rating === "Not considered" ? "text-gray-500" : "font-semibold text-gray-900"}`}
                >
                  {rating}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {list.length > 0 && (
        <p className="mt-4 text-sm text-gray-600">
          Rated very important by both: {new Intl.ListFormat("en").format(list)}.
        </p>
      )}
    </section>
  );
}
