"use client";

import type { ReactNode } from "react";
import { Links } from "@/components/Discovery";
import DeferredChart from "@/components/charts/DeferredChart";
import {
  applicantChanges,
  indexedGrowth,
  seasons,
  selectivity,
} from "@/data/trends/common-app-december-2026/data";
import { formatNumber } from "@/utils/dataHelpers";

const BLUE = "#1D4F91";
const ORANGE = "#D96B12";
const GRID = "#e5e7eb";
const LABEL = { fontSize: 12, fontWeight: 600, fill: "#374151" };
const TICK = { fontSize: 12, fill: "#4b5563" };
const CURSOR = { fill: "#f3f4f6" };

const signed = (value: number, text: string) => `${value > 0 ? "+" : value < 0 ? "−" : ""}${text}`;
const signedNumber = (value: number) => signed(value, formatNumber(Math.abs(value)));
const signedPercent = (value: unknown) => signed(Number(value), `${Math.abs(Number(value))}%`);
const signedThousands = (value: unknown) =>
  signed(Number(value), `${Math.round(Math.abs(Number(value)) / 1000)}K`);
const shortSeason = (season: string) => `’${season.slice(2)}`;

function ChartCard({
  title,
  subtitle,
  legend,
  children,
}: {
  title: string;
  subtitle: string;
  legend?: [string, string][];
  children: ReactNode;
}) {
  return (
    <div className="card p-4 sm:p-6">
      <h3 className="text-lg font-semibold leading-snug text-gray-800">{title}</h3>
      <p className="mt-1 mb-4 text-sm text-gray-500">{subtitle}</p>
      {legend && (
        <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-600">
          {legend.map(([label, color]) => (
            <span key={label} className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: color }} />
              {label}
            </span>
          ))}
        </div>
      )}
      {children}
    </div>
  );
}

function GrowthChart() {
  const last = indexedGrowth.length - 1;
  const endLabel = (value: unknown, index: number | undefined) =>
    index === last ? Math.round(Number(value)) : "";

  return (
    <ChartCard
      title="Applications have grown twice as fast as applicants"
      subtitle="Through December 1 of each season, 2022–23 = 100"
      legend={[
        ["Applications", BLUE],
        ["Applicants", ORANGE],
      ]}
    >
      <DeferredChart height={250}>
        {({ CartesianGrid, LabelList, Line, LineChart, Tooltip, XAxis, YAxis }) => (
          <LineChart data={indexedGrowth} margin={{ top: 8, right: 36, left: 0, bottom: 0 }}>
            <CartesianGrid stroke={GRID} vertical={false} />
            <XAxis
              dataKey="season"
              tickFormatter={shortSeason}
              tick={TICK}
              tickLine={false}
              padding={{ left: 12 }}
            />
            <YAxis
              domain={[100, 150]}
              ticks={[100, 110, 120, 130, 140, 150]}
              tick={TICK}
              width={34}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              labelFormatter={(season) => String(season)}
              formatter={(_value, name, item) => [
                formatNumber(
                  name === "Applications" ? item.payload.applications : item.payload.applicants,
                ),
                name,
              ]}
            />
            {(
              [
                ["applicationsIndex", "Applications", BLUE],
                ["applicantsIndex", "Applicants", ORANGE],
              ] as const
            ).map(([key, name, color]) => (
              <Line
                key={key}
                isAnimationActive={false}
                dataKey={key}
                name={name}
                stroke={color}
                strokeWidth={2}
                dot={{ r: 4, fill: color, stroke: "#ffffff", strokeWidth: 2 }}
                activeDot={{ r: 6 }}
              >
                <LabelList
                  dataKey={key}
                  content={({ x, y, value, index }) => (
                    <text x={Number(x) + 10} y={Number(y)} dy="0.35em" {...LABEL}>
                      {endLabel(value, index)}
                    </text>
                  )}
                />
              </Line>
            ))}
          </LineChart>
        )}
      </DeferredChart>
    </ChartCard>
  );
}

function PerApplicantChart() {
  return (
    <ChartCard
      title="The average college list keeps getting longer"
      subtitle="Applications per applicant through December 1"
    >
      <DeferredChart height={282}>
        {({ Bar, BarChart, LabelList, Tooltip, XAxis, YAxis }) => (
          <BarChart data={seasons} margin={{ top: 24, right: 4, left: 4, bottom: 0 }}>
            <XAxis dataKey="season" tickFormatter={shortSeason} tick={TICK} tickLine={false} />
            <YAxis hide domain={[0, 6]} />
            <Tooltip
              cursor={CURSOR}
              labelFormatter={(season) => String(season)}
              formatter={(value) => [Number(value).toFixed(2), "Applications per applicant"]}
            />
            <Bar
              isAnimationActive={false}
              dataKey="perApplicant"
              fill={BLUE}
              maxBarSize={32}
              radius={[4, 4, 0, 0]}
            >
              <LabelList
                dataKey="perApplicant"
                position="top"
                formatter={(value: unknown) => Number(value).toFixed(2)}
                style={LABEL}
              />
            </Bar>
          </BarChart>
        )}
      </DeferredChart>
    </ChartCard>
  );
}

function ApplicantChangeChart() {
  return (
    <ChartCard
      title="Domestic growth stopped this season"
      subtitle="Change in applicants from the year before, through December 1"
      legend={[
        ["Domestic", BLUE],
        ["International", ORANGE],
      ]}
    >
      <DeferredChart height={280}>
        {({ Bar, BarChart, LabelList, ReferenceLine, Tooltip, XAxis, YAxis }) => (
          <BarChart
            data={applicantChanges}
            margin={{ top: 20, right: 4, left: 4, bottom: 0 }}
            barGap={2}
          >
            <XAxis dataKey="season" tick={TICK} tickLine={false} axisLine={false} />
            <YAxis hide domain={[-18000, 75000]} />
            <Tooltip cursor={CURSOR} formatter={(value) => signedNumber(Number(value))} />
            <ReferenceLine y={0} stroke="#9ca3af" />
            {(
              [
                ["domestic", "Domestic", BLUE],
                ["international", "International", ORANGE],
              ] as const
            ).map(([key, name, color]) => (
              <Bar
                key={key}
                isAnimationActive={false}
                dataKey={key}
                name={name}
                fill={color}
                maxBarSize={36}
                radius={[4, 4, 0, 0]}
              >
                <LabelList dataKey={key} position="top" formatter={signedThousands} style={LABEL} />
              </Bar>
            ))}
          </BarChart>
        )}
      </DeferredChart>
    </ChartCard>
  );
}

function SelectivityChart() {
  return (
    <ChartCard
      title="International applications shifted toward selective colleges"
      subtitle="Change in applications from 2025–26, by the college’s acceptance rate"
      legend={[
        ["All applicants", BLUE],
        ["International applicants", ORANGE],
      ]}
    >
      <DeferredChart height={280}>
        {({ Bar, BarChart, LabelList, ReferenceLine, Tooltip, XAxis, YAxis }) => (
          <BarChart
            data={selectivity}
            margin={{ top: 20, right: 4, left: 4, bottom: 0 }}
            barGap={2}
          >
            <XAxis dataKey="admitRate" tick={TICK} tickLine={false} axisLine={false} interval={0} />
            <YAxis hide domain={[-8, 34]} />
            <Tooltip cursor={CURSOR} formatter={signedPercent} />
            <ReferenceLine y={0} stroke="#9ca3af" />
            {(
              [
                ["allGrowth", "All applicants", BLUE],
                ["internationalGrowth", "International applicants", ORANGE],
              ] as const
            ).map(([key, name, color]) => (
              <Bar
                key={key}
                isAnimationActive={false}
                dataKey={key}
                name={name}
                fill={color}
                maxBarSize={36}
                radius={[4, 4, 0, 0]}
              >
                <LabelList dataKey={key} position="top" formatter={signedPercent} style={LABEL} />
              </Bar>
            ))}
          </BarChart>
        )}
      </DeferredChart>
    </ChartCard>
  );
}

function DecliningCollegesChart() {
  return (
    <ChartCard
      title="Less selective colleges were more likely to lose applications"
      subtitle="Share of colleges with fewer applications than last year, by acceptance rate"
    >
      <div className="space-y-3">
        {selectivity.map((row) => (
          <div key={row.admitRate} className="flex items-center gap-3 text-sm">
            <span className="w-24 shrink-0 text-gray-700">{row.admitRate}</span>
            <div className="flex flex-1 items-center gap-2">
              <div
                className="h-5 rounded-r"
                style={{
                  width: `calc((100% - 4rem) * ${row.shareDeclining / 50})`,
                  backgroundColor: BLUE,
                }}
              />
              <span className="font-semibold tabular-nums text-gray-800">
                {row.shareDeclining}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </ChartCard>
  );
}

export default function CommonAppDecember2026Story() {
  return (
    <article className="space-y-6 text-slate-800 leading-7">
      <p className="text-lg">
        By December 1, 1,200,374 students had applied to at least one of 965 longtime Common App
        colleges. That is only 4,057 more than a year earlier. Yet those colleges received 7,007,692
        applications, an increase of 320,799.
      </p>
      <h2 className="text-2xl font-semibold">Students are applying to more colleges</h2>
      <p>
        The difference is longer college lists. The average applicant had sent 5.84 applications by
        December 1, up from 5.59 last year and 4.95 four years ago. Since 2022–23, applications have
        grown 41% while the number of applicants has grown 20%.
      </p>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <GrowthChart />
        <PerApplicantChart />
      </div>

      <h2 className="text-2xl font-semibold">Fewer domestic applicants, more international ones</h2>
      <p>
        Domestic applicants slipped by 2,706, or 0.2%, after growing by more than 55,000 in each of
        the previous three seasons. Arizona hides a slightly larger drop. Its applicant count jumped
        69%, from 8,391 to 14,193. Without Arizona, the domestic total fell 0.8%.
      </p>
      <p>
        International applicants went the other way, rising 7% to 97,611 after a 9% decline last
        year. Applicants from Pakistan grew 32% and those from India grew 15%. The total is still
        2.5% below its 2024–25 high.
      </p>
      <ApplicantChangeChart />

      <h2 className="text-2xl font-semibold">The most selective colleges grew fastest</h2>
      <p>
        Applications to colleges that accept fewer than 25% of applicants rose 11%. Every other
        group grew between 3% and 5%. A year ago, the most selective colleges were the
        slowest-growing group.
      </p>
      <p>
        International students are about 8% of all applicants, but they account for more than a
        third of the added applications at these colleges. Their applications to the most selective
        group rose 32%, while their applications to the least selective group fell 4%.
      </p>
      <SelectivityChart />
      <p>
        Students also leaned toward private colleges, where applications rose 9%, compared with 2%
        at public colleges. The number of students applying only to public colleges fell 5%.
      </p>

      <h2 className="text-2xl font-semibold">Four in ten colleges received fewer applications</h2>
      <p>
        The national increase did not reach everyone. Applications fell at 41% of colleges,
        including 45% of those that accept at least three-quarters of applicants. Among the most
        selective colleges, 28% saw a decline.
      </p>
      <DecliningCollegesChart />

      <h2 className="text-2xl font-semibold">What this means if you are applying</h2>
      <p>
        More applications do not mean more rivals. When the same number of students each apply to
        more colleges, acceptance rates can fall even though no additional students are competing
        for a place.
      </p>
      <p>
        Early Decision is growing too. Those applications, which require a student to enroll if
        admitted, rose 13% to 198,003. Regular Decision grew just 1%, but most January deadlines are
        still ahead, so these totals will change before the season ends.
      </p>
      <Links
        items={[
          { href: "/trends/common-app-2026", label: "How last season looked" },
          { href: "/trends/acceptance-rate-declines", label: "Largest acceptance rate drops" },
          { href: "/schools", label: "Browse colleges" },
        ]}
      />

      <section className="border-t border-slate-200 pt-6 text-sm leading-6 text-slate-600">
        <h2 className="mb-2 text-lg font-semibold text-slate-800">About the data</h2>
        <p>
          Figures come from Common App’s{" "}
          <a
            href="https://www.commonapp.org/files/DAR/deadline-updates/2026-27/Common-App-Deadline-Update-2026-December.pdf"
            className="text-blue-700 hover:underline"
          >
            Deadline Update through December 1
          </a>
          , published December 15, 2026. It covers 965 colleges that have been members for the past
          five years. The Arizona comparison and the international share of added applications are
          College Statistics calculations.
        </p>
      </section>
    </article>
  );
}
