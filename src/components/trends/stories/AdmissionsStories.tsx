import MetricTable from "@/components/MetricTable";
import { Links } from "@/components/Discovery";
import { ucRows } from "@/lib/ucGuides";
import { allSchools } from "@/data/schools";

export function UCComputerScience() {
  return (
    <article className="space-y-6 text-slate-800 leading-7">
      <p className="text-lg">
        UC Irvine offered admission to 1,874 first-year computer science applicants in fall 2024. A
        year later, it made exactly 1,874 offers again. Yet its acceptance rate climbed from 20.4%
        to 27.6%.
      </p>
      <p>
        The difference was the size of the applicant pool. Irvine received 9,187 applications in
        2024 and 6,794 in 2025. With 2,393 fewer people competing for the same number of offers, the
        share admitted rose by 7.2 percentage points.
      </p>
      <MetricTable
        title="UC computer science admissions"
        first="Campus"
        columns={[
          ["2025 rate", "rate", "asc"],
          ["2024 rate", "rate", "asc"],
          ["2025 applicants"],
          ["2025 offers"],
        ]}
        rows={ucRows("computer-science", 2025, 2024).map((r) => ({
          ...r,
          values: r.values.slice(0, 4),
        }))}
      />
      <h2 className="text-2xl font-semibold">Santa Barbara had a different story</h2>
      <p>
        At UC Santa Barbara, applications dropped from 8,560 to 5,865 while offers increased from
        1,470 to 1,989. Together those changes nearly doubled the acceptance rate, from 17.2% to
        33.9%.
      </p>
      <p>
        UC Davis illustrates why it helps to look at both counts. Davis made 229 fewer offers in
        2025, yet its acceptance rate rose from 16.9% to 19.3% because applications fell even
        faster.
      </p>
      <Links
        items={[
          { href: "/uc/computer-science", label: "Compare GPA ranges and enrollment" },
          {
            href: "/uc?mode=compare&a-campus=UCI&b-campus=UCSB&a-field=Computer+Science&b-field=Computer+Science",
            label: "Irvine vs. Santa Barbara",
          },
        ]}
      />
    </article>
  );
}

export function ChangingSelectivity() {
  const rows = allSchools.flatMap((s) => {
    const start = s.years["2016-2017"]?.admissions.acceptanceRate;
    const end = s.years["2025-2026"]?.admissions.acceptanceRate;
    if (start == null || end == null || start <= end) return [];
    return [
      {
        name: s.name,
        href: `/${s.slug}`,
        values: [Number(((start - end) * 100).toFixed(2)), start, end],
      },
    ];
  });
  return (
    <article className="space-y-6 text-slate-800 leading-7">
      <p className="text-lg">
        Florida State admitted 3,524 more students in 2025 than in 2016. Over the same period, its
        acceptance rate fell from 58.0% to 23.8%. What changed?
      </p>
      <p>
        Applications nearly tripled, from 29,027 to 85,469. Offers of admission grew by just 21%,
        from 16,840 to 20,364. The entering class grew by only 277 students.
      </p>
      <MetricTable
        title="Acceptance rate declines, 2016 to 2025"
        first="College"
        descending
        columns={[
          ["Drop in points", "points"],
          ["2016 rate", "rate", "asc"],
          ["2025 rate", "rate", "asc"],
        ]}
        rows={rows}
      />
      <h2 className="text-2xl font-semibold">Two ways to become more selective</h2>
      <p>
        At Auburn, applications more than tripled while offers rose from 14,704 to 27,724. Like
        Florida State, Auburn admitted more students and still saw its acceptance rate fall by more
        than 33 percentage points.
      </p>
      <p>
        At Northeastern, applications doubled while offers fell from 14,747 to 5,920. Its entering
        class barely changed, growing from 2,676 students to 2,736. A much larger share of admitted
        students chose to enroll.
      </p>
      <Links
        items={[
          { href: "/compare/auburn-vs-floridastate", label: "Auburn vs. Florida State" },
          { href: "/northeastern", label: "Northeastern admissions" },
          { href: "/rankings/acceptance-rate", label: "Latest acceptance rates" },
        ]}
      />
    </article>
  );
}
