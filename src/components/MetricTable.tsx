"use client";
import { useEffect, useState } from "react";
import { useDashboardQuery } from "./useDashboardQuery";
import Link from "@/components/HoverLink";
import { formatCurrency, formatNumber, formatPercent } from "@/utils/dataHelpers";
import { DownloadChart } from "./Share";

type Cell = number | string | null | undefined;
export interface MetricRow {
  name: string;
  href?: string;
  aliases?: string[];
  values: Cell[];
}
type ColumnKind = "rate" | "money" | "number" | "score" | "points" | "text";
type Column = [string, ColumnKind?, ("asc" | "desc")?];

function display(value: Cell, kind: ColumnKind | undefined) {
  if (value == null) return "—";
  if (typeof value === "string") return value;
  if (kind === "rate") return formatPercent(value);
  if (kind === "money") return formatCurrency(value);
  if (kind === "score") return String(Math.round(value));
  if (kind === "points") return `${value.toFixed(1)} pp`;
  return formatNumber(value);
}

export default function MetricTable({
  title,
  first,
  columns,
  rows,
  descending = false,
  chartColumn = 0,
  initialColumn = 0,
  prefix = "",
  chartTitle = title,
}: {
  title: string;
  first: string;
  columns: Column[];
  rows: MetricRow[];
  descending?: boolean;
  chartColumn?: number;
  initialColumn?: number;
  prefix?: string;
  chartTitle?: string;
}) {
  const [params, update] = useDashboardQuery();
  const columnKey = `${prefix}column`,
    orderKey = `${prefix}order`,
    searchKey = `${prefix}q`;
  const rawColumn = params.get(columnKey);
  const parsedColumn = rawColumn == null || rawColumn === "" ? initialColumn : Number(rawColumn);
  const order = params.get(orderKey);
  const sort = {
    index:
      Number.isInteger(parsedColumn) && parsedColumn >= -1 && parsedColumn < columns.length
        ? parsedColumn
        : initialColumn,
    desc: order ? order === "desc" : descending,
  };
  const urlQuery = rows.length > 12 ? (params.get(searchKey) ?? "") : "";
  const [query, setQuery] = useState(urlQuery);

  useEffect(() => {
    setQuery(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    if (rows.length <= 12 || query === urlQuery) return;
    const timer = window.setTimeout(() => {
      update({ [searchKey]: query });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [query, urlQuery, rows.length, searchKey, update]);

  const term = query.trim().toLowerCase();
  const value = (row: MetricRow) => (sort.index === -1 ? row.name : row.values[sort.index]);
  const sorted = rows
    .filter(
      (row) =>
        !term ||
        row.name.toLowerCase().includes(term) ||
        row.aliases?.some((alias) => alias.toLowerCase().includes(term)),
    )
    .sort((a, b) => {
      const x = value(a),
        y = value(b);
      if (x == null || y == null) return Number(x == null) - Number(y == null);
      return (
        (sort.desc ? -1 : 1) *
        (typeof x === "number" && typeof y === "number"
          ? x - y
          : String(x).localeCompare(String(y), "en"))
      );
    });
  const bars = sorted
    .flatMap((row) => {
      const v = row.values[chartColumn];
      return typeof v === "number"
        ? [{ label: row.name, value: v, display: display(v, columns[chartColumn][1]) }]
        : [];
    })
    .slice(0, 12);
  const max = Math.max(...rows.map((r) => Number(r.values[chartColumn]) || 0)) || 1;
  return (
    <section className="card overflow-hidden text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3 p-5">
        <h2 className="text-lg font-semibold">{title}</h2>
        <div className="flex flex-wrap gap-3">
          {rows.length > 12 && (
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Find a ${first.toLowerCase()}`}
              aria-label={`Filter by ${first}`}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm max-w-full"
            />
          )}
          <DownloadChart
            title={`${chartTitle} · ${columns[chartColumn][0]}${sorted.length > 12 ? " (first 12)" : ""}`}
            bars={bars}
            max={max}
            limited={sorted.length > 12}
          />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table aria-label={title} className="w-full text-sm text-right tabular-nums">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              {[first, ...columns.map((c) => c[0])].map((name, i) => {
                const index = i - 1;
                const active = sort.index === index;
                const defaultOrder = index >= 0 ? (columns[index][2] ?? "desc") : "asc";
                return (
                  <th
                    scope="col"
                    key={name}
                    aria-sort={active ? (sort.desc ? "descending" : "ascending") : "none"}
                    className="first:text-left"
                  >
                    <button
                      type="button"
                      className="whitespace-nowrap px-4 py-3 hover:text-blue-700"
                      onClick={() =>
                        update({
                          [columnKey]: String(index),
                          [orderKey]: active ? (sort.desc ? "asc" : "desc") : defaultOrder,
                        })
                      }
                    >
                      {name} {active ? (sort.desc ? "↓" : "↑") : "↕"}
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {sorted.map((row) => (
              <tr key={row.name} className="border-t border-slate-100 hover:bg-slate-50">
                <th scope="row" className="min-w-40 text-left font-medium px-4 py-3">
                  {row.href ? (
                    <Link href={row.href} className="text-blue-800 hover:underline">
                      {row.name}
                    </Link>
                  ) : (
                    row.name
                  )}
                </th>
                {columns.map(([label, kind], i) => {
                  const v = row.values[i];
                  return (
                    <td key={label} className="px-4 py-3 whitespace-nowrap">
                      {i === chartColumn && typeof v === "number" ? (
                        <div className="flex justify-end items-center gap-3 font-semibold">
                          <span className="w-20 bg-blue-50 rounded-full overflow-hidden">
                            <span
                              className="block h-1.5 rounded-full bg-blue-500"
                              style={{ width: `${Math.max(0, Math.min(100, (100 * v) / max))}%` }}
                            />
                          </span>
                          <span className="min-w-14">{display(v, kind)}</span>
                        </div>
                      ) : (
                        display(v, kind)
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!sorted.length && <p className="p-5 text-slate-600">No matches. Try a shorter name.</p>}
    </section>
  );
}
