"use client";

import { memo } from "react";
import Link from "@/components/HoverLink";
import { CATEGORIES, useSavedSchools } from "@/components/SavedSchoolsContext";
import type { SchoolCardData } from "@/data/schools";
import { formatPercent } from "@/utils/dataHelpers";

interface HomeSavedSchoolsProps {
  schools: SchoolCardData[];
}

export default memo(function HomeSavedSchools({ schools }: HomeSavedSchoolsProps) {
  const { isLoggedIn, savedSchools } = useSavedSchools();

  if (!isLoggedIn || savedSchools.length === 0) return null;

  const schoolMap = new Map(schools.map((school) => [school.slug, school]));
  return (
    <div className="relative max-w-6xl mx-auto px-6 sm:px-4 -mt-8 pb-10 sm:pb-12">
      <div className="flex items-baseline justify-between mb-5">
        <h2 className="section-label">Your schools</h2>
        <Link href="/my-schools" className="browse-all-btn">
          My Schools
          <span aria-hidden>&rarr;</span>
        </Link>
      </div>

      <div className="space-y-3">
        {CATEGORIES.map(({ value, label, borderColor }) => {
          const schools = savedSchools
            .filter((saved) => saved.category === value)
            .flatMap((saved) => {
              const school = schoolMap.get(saved.schoolSlug);
              return school ? [{ saved, school }] : [];
            });

          if (schools.length === 0) return null;

          return (
            <div key={value} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <div
                className="flex items-center gap-2 flex-shrink-0 sm:w-28 border-l-4 pl-3"
                style={{ borderColor }}
              >
                <span
                  className="text-xs font-semibold uppercase tracking-wide"
                  style={{ color: "#5a5f66" }}
                >
                  {label}
                </span>
                <span className="text-xs" style={{ color: "#9ca1a8" }}>
                  {schools.length}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {schools.map(({ saved, school }) => {
                  const rate = school.acceptanceRate;
                  return (
                    <Link
                      key={saved.schoolSlug}
                      href={`/${saved.schoolSlug}`}
                      className="chip-dark flex min-h-11 items-center gap-1.5 rounded-full px-3 py-2 text-sm"
                    >
                      {school.name}
                      {rate !== null && (
                        <span style={{ color: "#9ca1a8" }}>{formatPercent(rate)}</span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
});
