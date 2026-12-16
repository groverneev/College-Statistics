import { memo } from "react";
import Link from "@/components/HoverLink";
import SaveSchoolButton from "@/components/SaveSchoolButton";
import type { SchoolCardData } from "@/data/schools";
import { formatNumber, formatPercent } from "@/utils/dataHelpers";

export default memo(function SchoolCard({ school }: { school: SchoolCardData }) {
  return (
    <div className="relative">
      <div className="absolute top-3 right-3 z-10">
        <SaveSchoolButton schoolSlug={school.slug} schoolName={school.name} />
      </div>
      <Link href={`/${school.slug}`} className="card school-card" style={{ color: school.color }}>
        <h3>{school.name}</h3>
        <p>
          {school.yearCount} years of data ({school.yearRange})
        </p>
        <dl>
          <div>
            <dt>Acceptance Rate</dt>
            <dd>{formatPercent(school.acceptanceRate)}</dd>
          </div>
          <div>
            <dt>Class Size</dt>
            <dd>{formatNumber(school.enrolled)}</dd>
          </div>
          {school.satP25 !== null && school.satP75 !== null && (
            <div>
              <dt>SAT Range</dt>
              <dd>
                {school.satP25}-{school.satP75}
              </dd>
            </div>
          )}
          <div>
            <dt>Total Cost</dt>
            <dd>{school.totalCOA !== null ? `$${(school.totalCOA / 1000).toFixed(0)}k` : "-"}</dd>
          </div>
        </dl>
        <span>View Dashboard &rarr;</span>
      </Link>
    </div>
  );
});
