"use client";

import { useState } from "react";
import Link from "@/components/HoverLink";
import DeferredChart from "@/components/charts/DeferredChart";
import { formatCurrency, formatNumber, formatPercent } from "@/utils/dataHelpers";

export interface CompareTrendPoint {
  year: string;
  shortYear: string;
  leftRate: number | null;
  rightRate: number | null;
  leftApplied: number | null;
  rightApplied: number | null;
  leftCost: number | null;
  rightCost: number | null;
}

export interface CompareTrendSchool {
  slug: string;
  name: string;
  shortName: string;
  color: string;
}

interface CompareTrendChartsProps {
  left: CompareTrendSchool;
  right: CompareTrendSchool;
  data: CompareTrendPoint[];
}

type MetricKey = "rate" | "applied" | "cost";

const TABS: { key: MetricKey; label: string }[] = [
  { key: "rate", label: "Acceptance Rate" },
  { key: "applied", label: "Applications" },
  { key: "cost", label: "Annual Cost" },
];

export default function CompareTrendCharts({ left, right, data }: CompareTrendChartsProps) {
  const availableTabs = TABS.filter(({ key }) => {
    const leftKey = key === "rate" ? "leftRate" : key === "applied" ? "leftApplied" : "leftCost";
    const rightKey =
      key === "rate" ? "rightRate" : key === "applied" ? "rightApplied" : "rightCost";
    const leftCount = data.filter((d) => d[leftKey] != null).length;
    const rightCount = data.filter((d) => d[rightKey] != null).length;
    return leftCount >= 2 || rightCount >= 2;
  });

  const [selected, setSelected] = useState<MetricKey>(availableTabs[0]?.key ?? "rate");
  if (availableTabs.length === 0) return null;

  const active = availableTabs.some((t) => t.key === selected) ? selected : availableTabs[0].key;
  const leftKey =
    active === "rate" ? "leftRate" : active === "applied" ? "leftApplied" : "leftCost";
  const rightKey =
    active === "rate" ? "rightRate" : active === "applied" ? "rightApplied" : "rightCost";

  const chartData = data.filter((d) => d[leftKey] != null || d[rightKey] != null);

  const latestLeft = [...chartData].reverse().find((d) => d[leftKey] != null);
  const latestRight = [...chartData].reverse().find((d) => d[rightKey] != null);

  function formatValue(val: number | null | undefined) {
    if (val == null) return "—";
    if (active === "rate") return formatPercent(val);
    if (active === "cost") return formatCurrency(val);
    return formatNumber(val);
  }

  function formatAxis(val: number) {
    if (active === "rate") return `${Math.round(val * 100)}%`;
    if (active === "cost") return `$${Math.round(val / 1000)}k`;
    return val >= 1000 ? `${Math.round(val / 1000)}k` : String(val);
  }

  const subtitle =
    active === "rate"
      ? "Share of first-year applicants offered admission each year"
      : active === "applied"
        ? "Total first-year applications submitted per cycle"
        : "Total annual cost of attendance (tuition, fees, room & board)";

  return (
    <section className="card p-4 sm:p-6" style={{ backgroundColor: "#ffffff" }}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between mb-5">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">Historical Trends</h2>
          <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>
        </div>

        {availableTabs.length > 1 && (
          <div
            className="inline-flex rounded-lg border border-slate-200 p-0.5 self-start"
            style={{ backgroundColor: "#f8fafc" }}
            role="tablist"
            aria-label="Trend metric"
          >
            {availableTabs.map((tab) => {
              const isActive = tab.key === active;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelected(tab.key)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#0d0e10] text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-5">
        {[
          { school: left, latest: latestLeft?.[leftKey], year: latestLeft?.year },
          { school: right, latest: latestRight?.[rightKey], year: latestRight?.year },
        ].map(({ school, latest, year }) => (
          <Link
            key={school.slug}
            href={`/${school.slug}`}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:border-slate-300"
          >
            <span
              className="h-2.5 w-2.5 rounded-full shrink-0"
              style={{ backgroundColor: school.color }}
              aria-hidden
            />
            <span className="font-semibold">{school.shortName}</span>
            {latest != null && (
              <span className="tabular-nums text-slate-500">
                {formatValue(latest)}
                {year ? ` (${year.slice(0, 4)}–${year.slice(7)})` : ""}
              </span>
            )}
          </Link>
        ))}
      </div>

      <div className="h-72 sm:h-80">
        <DeferredChart>
          {({ LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip }) => (
            <LineChart data={chartData} margin={{ top: 8, right: 16, left: 4, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
              <XAxis
                dataKey="shortYear"
                tick={{ fontSize: 12, fill: "#666" }}
                axisLine={{ stroke: "#e5e5e5" }}
                tickLine={false}
              />
              <YAxis
                width={52}
                tick={{ fontSize: 11, fill: "#666" }}
                axisLine={{ stroke: "#e5e5e5" }}
                tickLine={false}
                tickFormatter={formatAxis}
                domain={active === "rate" ? [0, "auto"] : ["auto", "auto"]}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #e5e5e5",
                  borderRadius: "8px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                  fontSize: "0.85rem",
                }}
                labelFormatter={(_label, payload) => {
                  const full = payload?.[0]?.payload?.year;
                  return typeof full === "string" ? full : String(_label);
                }}
                formatter={(value, name) => [
                  formatValue(typeof value === "number" ? value : null),
                  name === leftKey ? left.shortName : right.shortName,
                ]}
              />
              <Line
                type="monotone"
                dataKey={leftKey}
                name={leftKey}
                stroke={left.color}
                strokeWidth={2.75}
                dot={{ r: 3.5, fill: left.color, strokeWidth: 0 }}
                activeDot={{ r: 5.5, fill: left.color, stroke: "#ffffff", strokeWidth: 2 }}
                connectNulls
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey={rightKey}
                name={rightKey}
                stroke={right.color}
                strokeWidth={2.75}
                dot={{ r: 3.5, fill: right.color, strokeWidth: 0 }}
                activeDot={{ r: 5.5, fill: right.color, stroke: "#ffffff", strokeWidth: 2 }}
                connectNulls
                isAnimationActive={false}
              />
            </LineChart>
          )}
        </DeferredChart>
      </div>
    </section>
  );
}
