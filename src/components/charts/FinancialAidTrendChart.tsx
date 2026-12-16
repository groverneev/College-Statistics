"use client";

import type { YearData } from "@/lib/types";
import { formatCurrency, latestReported } from "@/utils/dataHelpers";
import DeferredChart from "@/components/charts/DeferredChart";

interface FinancialAidTrendChartProps {
  yearData: Record<string, YearData>;
  schoolColor: string;
}

export default function FinancialAidTrendChart({
  yearData,
  schoolColor,
}: FinancialAidTrendChartProps) {
  const years = Object.keys(yearData).sort();

  const trendData = years
    .filter((year) => {
      const aid = yearData[year].financialAid;
      return (
        (aid.percentReceivingAid ?? 0) > 0 ||
        (aid.averageAidPackage ?? 0) > 0 ||
        (aid.averageNeedBasedGrant ?? 0) > 0 ||
        (aid.percentNeedFullyMet ?? 0) > 0 ||
        typeof aid.averageNetPrice === "number"
      );
    })
    .map((year) => ({
      year: year.split("-")[0],
      fullYear: year,
      percentReceivingAid: yearData[year].financialAid.percentReceivingAid,
      averageAidPackage: yearData[year].financialAid.averageAidPackage ?? null,
      averageNeedBasedGrant: yearData[year].financialAid.averageNeedBasedGrant ?? 0,
      percentNeedFullyMet: yearData[year].financialAid.percentNeedFullyMet,
      averageNetPrice: yearData[year].financialAid.averageNetPrice ?? null,
      totalCOA: yearData[year].costs.totalCOA,
    }));

  if (trendData.length === 0) {
    return null;
  }

  const latestYear = trendData[trendData.length - 1].fullYear;
  const receivingAid = latestReported(yearData, (d) => d.financialAid.percentReceivingAid);
  const needMet = latestReported(yearData, (d) => d.financialAid.percentNeedFullyMet);
  const summaryStats = [
    receivingAid && {
      label: "Students Receiving Aid",
      ...receivingAid,
      className: "",
      style: { color: schoolColor },
    },
    needMet && {
      label: "Need Fully Met",
      ...needMet,
      className: "text-green-600",
      style: undefined,
    },
  ].filter((stat) => stat != null);
  const hasNetPrice = trendData.some((point) => point.averageNetPrice != null);

  return (
    <div className="card p-4 sm:p-6 h-full min-w-0">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">Financial Aid Overview</h3>
      <div className="h-64">
        <DeferredChart>
          {({ ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip }) => (
            <ComposedChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
              <XAxis
                dataKey="year"
                tick={{ fontSize: 12, fill: "#666" }}
                axisLine={{ stroke: "#e5e5e5" }}
              />
              <YAxis
                width={44}
                tick={{ fontSize: 10, fill: "#666" }}
                axisLine={{ stroke: "#e5e5e5" }}
                tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #e5e5e5",
                  borderRadius: "8px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                }}
                formatter={(value, name) => [
                  formatCurrency(value as number),
                  name === "totalCOA"
                    ? "Total Cost"
                    : name === "averageNetPrice"
                      ? "Avg Net Price"
                      : "Avg Aid Package",
                ]}
                labelFormatter={(label) => `${label}-${parseInt(label as string, 10) + 1}`}
              />
              <Bar
                isAnimationActive={false}
                dataKey="totalCOA"
                fill="#e5e5e5"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                isAnimationActive={false}
                dataKey="averageAidPackage"
                fill="#27ae60"
                radius={[4, 4, 0, 0]}
              />
              {hasNetPrice && (
                <Line
                  isAnimationActive={false}
                  dataKey="averageNetPrice"
                  stroke={schoolColor}
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  connectNulls={false}
                />
              )}
            </ComposedChart>
          )}
        </DeferredChart>
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-gray-600">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-green-600" />
          Avg Aid Package
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-gray-200" />
          Total Cost
        </span>
        {hasNetPrice && (
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-4" style={{ backgroundColor: schoolColor }} />
            Avg Net Price
          </span>
        )}
      </div>

      {summaryStats.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div
            className={`grid ${summaryStats.length > 1 ? "grid-cols-2" : "grid-cols-1"} gap-4 text-center text-sm`}
          >
            {summaryStats.map((stat) => (
              <div key={stat.label}>
                <div className="text-gray-500">{stat.label}</div>
                <div className={`font-semibold text-lg ${stat.className}`} style={stat.style}>
                  {`${(stat.value * 100).toFixed(0)}%`}
                </div>
                {stat.year !== latestYear && (
                  <div className="text-xs text-gray-400">{stat.year}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
