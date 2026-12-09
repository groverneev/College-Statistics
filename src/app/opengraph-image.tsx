import { ImageResponse } from "next/og";
import { ogFonts } from "@/app/_og/fonts";
import { allSchools, getSchoolColor, schoolDataMap } from "@/data/schools";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import { formatPercent, getLatestYear } from "@/utils/dataHelpers";

export const alt = "College Statistics – acceptance rates, test scores, costs and aid by college";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// A spread from very selective to broadly accessible, so the chart shows range.
const CHART_SCHOOLS = [
  { slug: "stanford", label: "Stanford" },
  { slug: "ucla", label: "UCLA" },
  { slug: "umich", label: "Michigan" },
  { slug: "purdue", label: "Purdue" },
  { slug: "arizonastate", label: "Arizona State" },
];

function shortYear(year: string | null) {
  const match = year?.match(/^(\d{4})-\d{2}(\d{2})$/);
  return match ? `${match[1]}–${match[2]}` : year;
}

export default function Image() {
  const rows = CHART_SCHOOLS.flatMap(({ slug, label }) => {
    const school = schoolDataMap[slug];
    const year = school ? getLatestYear(school) : null;
    const rate = year ? school.years[year].admissions.acceptanceRate : null;
    return typeof rate === "number" ? [{ label, rate, year, color: getSchoolColor(slug) }] : [];
  });
  const year = shortYear(rows[0]?.year ?? null);

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        padding: "64px 72px",
        background: "#f5f5f5",
        color: "#111827",
        fontFamily: "Geist",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: 470,
          paddingRight: 48,
        }}
      >
        <div style={{ fontSize: 30, fontWeight: 700, color: "#6b7280" }}>{SITE_NAME}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.05, letterSpacing: -1.5 }}>
            Real admissions numbers.
          </div>
          <div style={{ fontSize: 30, color: "#4b5563", marginTop: 24, lineHeight: 1.3 }}>
            {`Acceptance rates, test scores, costs and aid for ${allSchools.length} colleges.`}
          </div>
        </div>
        <div style={{ fontSize: 26, color: "#6b7280" }}>{new URL(SITE_URL).host}</div>
      </div>

      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "36px 44px 44px",
          borderRadius: 28,
          background: "white",
          boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
        }}
      >
        <div style={{ fontSize: 26, color: "#6b7280", marginBottom: 8, flexShrink: 0 }}>
          {`Acceptance rate${year ? `, ${year}` : ""}`}
        </div>
        {rows.map((row) => (
          <div
            key={row.label}
            style={{ display: "flex", flexDirection: "column", marginTop: 18, flexShrink: 0 }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 26,
                marginBottom: 8,
              }}
            >
              <span>{row.label}</span>
              <span style={{ fontWeight: 700 }}>{formatPercent(row.rate)}</span>
            </div>
            <div style={{ display: "flex", height: 14, borderRadius: 7, background: "#eef0f3" }}>
              <div
                style={{
                  width: `${Math.max(row.rate * 100, 2)}%`,
                  borderRadius: 7,
                  background: row.color,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>,
    { ...size, fonts: ogFonts },
  );
}
