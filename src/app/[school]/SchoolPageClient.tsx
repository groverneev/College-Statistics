"use client";

import { CopyLink } from "@/components/Share";
import { Links, type Destination } from "@/components/Discovery";
import { memo, type ReactNode, useEffect, useRef, useState } from "react";
import Link from "@/components/HoverLink";
import { useSession } from "@/components/SessionProvider";
import type { SchoolCardData } from "@/data/schools";
import type { AdmissionsFactorImportance, SchoolData } from "@/lib/types";
import { formatNumber, formatPercent, latestReported } from "@/utils/dataHelpers";
import {
  AdmissionsTrendChart,
  TestScoresTrendChart,
  CostsTrendChart,
  FinancialAidTrendChart,
  DemographicsTrendChart,
  GenderAcceptanceChart,
} from "@/components/charts";
import SaveSchoolButton from "@/components/SaveSchoolButton";
import SchoolNotes from "@/components/SchoolNotes";
import { useNotes } from "@/components/NotesContext";
import { useSavedSchools } from "@/components/SavedSchoolsContext";

interface SchoolPageClientProps {
  schoolData: SchoolData;
  schoolColor: string;
  summary: string[];
  changes: string[];
  similarSchools: SchoolCardData[];
  related: Destination[];
}

type AdmissionsFactorRow = [label: string, importance: AdmissionsFactorImportance];

const IMPORTANCE_LABELS: Record<AdmissionsFactorImportance, string> = {
  very_important: "Very Important",
  important: "Important",
  considered: "Considered",
  not_considered: "Not Considered",
};

// Gender acceptance card is being piloted on these schools before rolling out everywhere.
const GENDER_CARD_SCHOOLS = new Set(["caltech", "harveymudd", "mit", "uchicago"]);

const IMPORTANCE_ORDER: AdmissionsFactorImportance[] = [
  "very_important",
  "important",
  "considered",
  "not_considered",
];

const STAT_GRID_COLUMNS: Record<number, string> = {
  1: "md:grid-cols-1",
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
};

type StatCard = { label: string; value: ReactNode; year: string };

function satRange(range: { p25?: number; p75?: number } | undefined): string | null {
  return typeof range?.p25 === "number" && typeof range.p75 === "number"
    ? `${range.p25}-${range.p75}`
    : null;
}

// Each headline card shows the newest year that reported its figure; a card the school
// never reported is left out rather than shown empty.
function buildStatCards(yearData: SchoolData["years"]): StatCard[] {
  const cards: (StatCard | null)[] = [];
  const applied = latestReported(yearData, (d) => d.admissions.applied);
  cards.push(
    applied && {
      label: "Total Applications",
      value: formatNumber(applied.value),
      year: applied.year,
    },
  );
  const rate = latestReported(yearData, (d) => d.admissions.acceptanceRate);
  cards.push(
    rate && { label: "Acceptance Rate", value: formatPercent(rate.value), year: rate.year },
  );
  const enrolled = latestReported(yearData, (d) => d.admissions.enrolled);
  cards.push(
    enrolled && {
      label: "Enrolled Students",
      value: formatNumber(enrolled.value),
      year: enrolled.year,
    },
  );
  const sat = latestReported(yearData, (d): ReactNode => {
    const composite = satRange(d.testScores.sat?.composite);
    if (composite) return composite;
    const rw = satRange(d.testScores.sat?.readingWriting);
    const math = satRange(d.testScores.sat?.math);
    if (!rw || !math) return null;
    return (
      <span className="block text-base sm:text-lg leading-snug">
        R&amp;W {rw}
        <br />
        Math {math}
      </span>
    );
  });
  cards.push(sat && { label: "SAT Middle 50%", value: sat.value, year: sat.year });
  return cards.filter((card): card is StatCard => card !== null);
}

// Saving a school or editing notes should not rebuild the chart series.
const SchoolCharts = memo(function SchoolCharts({
  schoolData,
  schoolColor,
}: Pick<SchoolPageClientProps, "schoolData" | "schoolColor">) {
  return (
    <>
      <AdmissionsTrendChart yearData={schoolData.years} schoolColor={schoolColor} />

      {GENDER_CARD_SCHOOLS.has(schoolData.slug) && (
        <GenderAcceptanceChart yearData={schoolData.years} />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TestScoresTrendChart yearData={schoolData.years} schoolColor={schoolColor} />
        <FinancialAidTrendChart yearData={schoolData.years} schoolColor={schoolColor} />
      </div>

      <CostsTrendChart yearData={schoolData.years} schoolColor={schoolColor} />

      <DemographicsTrendChart yearData={schoolData.years} schoolColor={schoolColor} />
    </>
  );
});

export default function SchoolPageClient({
  schoolData,
  schoolColor,
  summary,
  changes,
  similarSchools,
  related,
}: SchoolPageClientProps) {
  const { data: session } = useSession();
  const { hasNote } = useNotes();
  const { promptSignIn } = useSavedSchools();
  const noteExists = hasNote(schoolData.slug);
  const [composing, setComposing] = useState(false);
  const showNotes = noteExists || composing;
  const notesRef = useRef<HTMLDivElement>(null);

  function handleAddNote() {
    if (!session) {
      promptSignIn({
        icon: "📝",
        title: "Sign in to add notes",
        description:
          "Keep private notes on any school: reminders, pros and cons, people to contact.",
      });
      return;
    }
    setComposing(true);
  }

  useEffect(() => {
    if (composing) {
      notesRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [composing]);

  const years = Object.keys(schoolData.years).sort();
  const yearRange = `${years[0].split("-")[0]}-${years[years.length - 1].split("-")[1]}`;
  const admissionsFactors = schoolData.profile?.admissionsFactors;
  const academicFactors: AdmissionsFactorRow[] = admissionsFactors
    ? [
        [
          "Rigor of secondary school record",
          admissionsFactors.academic.rigorOfSecondarySchoolRecord,
        ],
        ["Class rank", admissionsFactors.academic.classRank],
        ["Academic GPA", admissionsFactors.academic.academicGpa],
        ["Standardized test scores", admissionsFactors.academic.standardizedTestScores],
        ["Application essay", admissionsFactors.academic.applicationEssay],
        ["Recommendation(s)", admissionsFactors.academic.recommendations],
      ]
    : [];
  const nonacademicFactors: AdmissionsFactorRow[] = admissionsFactors
    ? [
        ["Interview", admissionsFactors.nonacademic.interview],
        ["Extracurricular activities", admissionsFactors.nonacademic.extracurricularActivities],
        ["Talent/ability", admissionsFactors.nonacademic.talentAbility],
        ["Character/personal qualities", admissionsFactors.nonacademic.characterPersonalQualities],
        ["First generation", admissionsFactors.nonacademic.firstGeneration],
        ["Alumni/ae relation", admissionsFactors.nonacademic.alumniRelation],
        ["Geographical residence", admissionsFactors.nonacademic.geographicalResidence],
        ["State residency", admissionsFactors.nonacademic.stateResidency],
        [
          "Religious affiliation/commitment",
          admissionsFactors.nonacademic.religiousAffiliationCommitment,
        ],
        ["Volunteer work", admissionsFactors.nonacademic.volunteerWork],
        ["Work experience", admissionsFactors.nonacademic.workExperience],
        ["Level of applicant's interest", admissionsFactors.nonacademic.levelOfApplicantsInterest],
      ]
    : [];

  const statCards = buildStatCards(schoolData.years);

  const renderImportanceCell = (
    activeImportance: AdmissionsFactorImportance,
    columnImportance: AdmissionsFactorImportance,
  ) => {
    if (activeImportance !== columnImportance) return null;
    return (
      <span
        role="img"
        aria-label={IMPORTANCE_LABELS[activeImportance]}
        style={{ color: schoolColor, opacity: 0.85, fontSize: "1.1rem", fontWeight: 600 }}
      >
        ✓
      </span>
    );
  };

  return (
    <div className="min-h-screen" style={{ background: "#f5f5f5" }}>
      <div
        className="py-10 px-4 text-center text-white"
        style={{
          background: `linear-gradient(135deg, ${schoolColor} 0%, ${schoolColor}dd 100%)`,
        }}
      >
        <Link
          href="/schools"
          className="inline-flex min-h-11 items-center text-white/80 hover:text-white text-sm mb-4 transition-colors"
        >
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back to Schools
        </Link>
        <h1 className="text-3xl md:text-4xl font-bold mb-2">{schoolData.name}</h1>
        <p className="text-white/80 text-sm md:text-base mb-4">
          Admissions Data Dashboard | Common Data Set {yearRange}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <CopyLink variant="dark" />
          <SaveSchoolButton
            schoolSlug={schoolData.slug}
            schoolName={schoolData.name}
            variant="button"
          />
          {!noteExists && (
            <button
              type="button"
              onClick={handleAddNote}
              className="flex min-h-11 items-center space-x-2 px-4 py-2 rounded-lg font-medium text-sm transition-colors bg-white/10 border border-white/30 text-white hover:bg-white/20"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
              <span>Add note</span>
            </button>
          )}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 -mt-4">
        <div
          className={`grid grid-cols-2 ${STAT_GRID_COLUMNS[statCards.length]} gap-3 sm:gap-4 mb-8`}
        >
          {statCards.map((card) => (
            <div key={card.label} className="stat-card">
              <div className="label">{card.label}</div>
              <div className="value">{card.value}</div>
              <div className="subtext">{card.year}</div>
            </div>
          ))}
        </div>

        {summary.length > 0 && (
          <section className="card p-4 sm:p-6 mb-8" style={{ backgroundColor: "#ffffff" }}>
            <h2 className="text-lg font-semibold text-gray-800 mb-2">
              {schoolData.name} Admissions at a Glance
            </h2>
            <p className="text-gray-600 leading-relaxed">{summary.join(" ")}</p>
            {changes.length > 0 && (
              <>
                <h3 className="text-base font-semibold text-gray-800 mt-5 mb-2">
                  How {schoolData.name} Has Changed
                </h3>
                <p className="text-gray-600 leading-relaxed">{changes.join(" ")}</p>
              </>
            )}
          </section>
        )}

        {showNotes && (
          <div className="mb-8" ref={notesRef}>
            <SchoolNotes
              schoolSlug={schoolData.slug}
              schoolColor={schoolColor}
              startEditing={composing && !noteExists}
              onClose={() => setComposing(false)}
            />
          </div>
        )}

        <div className="space-y-6">
          <SchoolCharts schoolData={schoolData} schoolColor={schoolColor} />

          {admissionsFactors && (
            <div className="card p-4 sm:p-6" style={{ backgroundColor: "#ffffff" }}>
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Admissions Factors</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Relative importance reported in the latest available Common Data Set.
                </p>
              </div>

              <div className="md:hidden space-y-5">
                {[
                  { label: "Academic", rows: academicFactors },
                  { label: "Nonacademic", rows: nonacademicFactors },
                ].map(({ label, rows }) => (
                  <section key={`mobile-group-${label}`}>
                    <h4
                      className="px-3 py-2 text-[0.7rem] font-bold uppercase tracking-[0.08em] border-t-2"
                      style={{
                        color: schoolColor,
                        backgroundColor: `${schoolColor}18`,
                        borderColor: `${schoolColor}40`,
                      }}
                    >
                      {label}
                    </h4>
                    <dl className="divide-y divide-gray-100">
                      {rows.map(([rowLabel, importance]) => (
                        <div
                          key={`mobile-${label}-${rowLabel}`}
                          className="grid grid-cols-[minmax(0,1fr)_6.25rem] items-start gap-3 px-3 py-3 text-sm"
                        >
                          <dt className="min-w-0 text-gray-700 leading-snug">{rowLabel}</dt>
                          <dd
                            className="text-right text-xs font-medium leading-snug"
                            style={{ color: schoolColor }}
                          >
                            {IMPORTANCE_LABELS[importance]}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                ))}
              </div>

              <div className="hidden md:block overflow-x-auto">
                <table className="data-table compact" style={{ tableLayout: "fixed" }}>
                  <colgroup>
                    <col style={{ width: "40%" }} />
                    <col style={{ width: "15%" }} />
                    <col style={{ width: "15%" }} />
                    <col style={{ width: "15%" }} />
                    <col style={{ width: "15%" }} />
                  </colgroup>
                  <thead>
                    <tr>
                      <th style={{ textAlign: "left" }}>Factor</th>
                      <th style={{ textAlign: "center" }}>Very Important</th>
                      <th style={{ textAlign: "center" }}>Important</th>
                      <th style={{ textAlign: "center" }}>Considered</th>
                      <th style={{ textAlign: "center" }}>Not Considered</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      style={{
                        backgroundColor: `${schoolColor}18`,
                        borderTop: `2px solid ${schoolColor}40`,
                      }}
                    >
                      <td
                        colSpan={5}
                        style={{
                          textAlign: "left",
                          fontWeight: 700,
                          fontSize: "0.7rem",
                          letterSpacing: "0.08em",
                          textTransform: "uppercase",
                          color: schoolColor,
                        }}
                      >
                        Academic
                      </td>
                    </tr>
                    {academicFactors.map(([label, importance]) => (
                      <tr key={`academic-${label}`}>
                        <td style={{ textAlign: "left" }}>{label}</td>
                        {IMPORTANCE_ORDER.map((columnImportance) => (
                          <td
                            key={`academic-${label}-${columnImportance}`}
                            style={{ textAlign: "center" }}
                          >
                            {renderImportanceCell(importance, columnImportance)}
                          </td>
                        ))}
                      </tr>
                    ))}
                    <tr
                      style={{
                        backgroundColor: `${schoolColor}18`,
                        borderTop: `2px solid ${schoolColor}40`,
                      }}
                    >
                      <td
                        colSpan={5}
                        style={{
                          textAlign: "left",
                          fontWeight: 700,
                          fontSize: "0.7rem",
                          letterSpacing: "0.08em",
                          textTransform: "uppercase",
                          color: schoolColor,
                        }}
                      >
                        Nonacademic
                      </td>
                    </tr>
                    {nonacademicFactors.map(([label, importance]) => (
                      <tr key={`nonacademic-${label}`}>
                        <td style={{ textAlign: "left" }}>{label}</td>
                        {IMPORTANCE_ORDER.map((columnImportance) => (
                          <td
                            key={`nonacademic-${label}-${columnImportance}`}
                            style={{ textAlign: "center" }}
                          >
                            {renderImportanceCell(importance, columnImportance)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {related.length > 0 && (
          <section className="card p-4 sm:p-6 mt-8" style={{ backgroundColor: "#ffffff" }}>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">Comparisons & Guides</h2>
            <Links items={related} />
          </section>
        )}
        {similarSchools.length > 0 && (
          <section className="card p-4 sm:p-6 mt-8" style={{ backgroundColor: "#ffffff" }}>
            <h2 className="text-lg font-semibold text-gray-800 mb-1">
              Compare {schoolData.name} With Similar Schools
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              Colleges with a similar acceptance rate, type, and location.
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {similarSchools.map((school) => (
                <li key={school.slug}>
                  <Link
                    href={`/${school.slug}`}
                    className="flex h-full min-h-11 flex-col justify-center rounded-lg border border-l-4 px-3 py-2 transition-colors hover:bg-gray-50"
                    style={{ borderColor: "#e5e5e5", borderLeftColor: school.color }}
                  >
                    <span className="font-medium text-gray-800 leading-snug">{school.name}</span>
                    <span className="text-sm text-gray-500">
                      {formatPercent(school.acceptanceRate)} acceptance rate
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
