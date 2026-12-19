import {
  availableUCYears,
  latestUCYear,
  ucDataByYear,
  UC_CAMPUS_ORDER,
  UC_CAMPUS_NAMES,
  type UCDiscipline,
  type UCDisciplineData,
} from "@/data/uc";
export const ucProfiles: Record<string, string> = {
  UCB: "ucberkeley",
  UCD: "ucdavis",
  UCI: "uci",
  UCLA: "ucla",
  UCM: "ucmerced",
  UCR: "ucriverside",
  UCSD: "ucsandiego",
  UCSB: "ucsb",
  UCSC: "ucsantacruz",
};
const campuses = ucDataByYear[latestUCYear].campuses;
function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
export const ucCampuses = UC_CAMPUS_ORDER.map((code) => {
  const label = UC_CAMPUS_NAMES[code];
  const slug = slugify(label.replace(/^UC /, ""));
  return { label, code, slug, href: `/uc/${slug}` };
});
const allUcDisciplines = Array.from(
  new Set(
    UC_CAMPUS_ORDER.flatMap((code) => Object.keys(campuses[code].disciplines) as UCDiscipline[]),
  ),
).sort();

// Only generate standalone "by campus" discipline guide pages when at least 2 campuses report the field.
export const ucFields = allUcDisciplines
  .filter(
    (label) => UC_CAMPUS_ORDER.filter((code) => campuses[code]?.disciplines[label]).length > 1,
  )
  .map((label) => {
    const slug = slugify(label);
    return { label, slug, href: `/uc/${slug}` };
  });

const ucFieldByLabel = new Map(ucFields.map((f) => [f.label, f]));

export function ucRate(d?: UCDisciplineData) {
  return d?.applicants && d.admits != null ? d.admits / d.applicants : null;
}
export function ucRows(slug: string, year = latestUCYear, prior = availableUCYears[1]) {
  const campus = ucCampuses.find((c) => c.slug === slug);
  const field = ucFields.find((f) => f.slug === slug);
  const combos = campus
    ? allUcDisciplines.map((label) => ({
        label,
        href: ucFieldByLabel.get(label)?.href,
        code: campus.code,
        discipline: label,
      }))
    : field
      ? ucCampuses.map((c) => ({
          label: c.label,
          href: c.href as string | undefined,
          code: c.code,
          discipline: field.label,
        }))
      : [];
  return combos.flatMap(({ label, href, code, discipline }) => {
    const d = ucDataByYear[year].campuses[code]?.disciplines[discipline];
    if (!d) return [];
    const prev = ucDataByYear[prior]?.campuses[code]?.disciplines[discipline];
    return [
      {
        name: label,
        href,
        values: [
          ucRate(d),
          ucRate(prev),
          d.applicants,
          d.admits,
          d.admitGpaRange?.map((n) => n.toFixed(2)).join("–"),
          d.enrollees,
        ],
      },
    ];
  });
}
