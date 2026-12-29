export interface SeasonRow {
  season: string;
  applicants: number;
  applications: number;
  perApplicant: number;
  domestic: number;
  international: number;
}

// First-year activity through December 1 of each season.
export const seasons: SeasonRow[] = [
  {
    season: "2022–23",
    applicants: 1000276,
    applications: 4955560,
    perApplicant: 4.95,
    domestic: 917837,
    international: 82439,
  },
  {
    season: "2023–24",
    applicants: 1088821,
    applications: 5599778,
    perApplicant: 5.14,
    domestic: 991571,
    international: 97250,
  },
  {
    season: "2024–25",
    applicants: 1149721,
    applications: 6125108,
    perApplicant: 5.33,
    domestic: 1049605,
    international: 100116,
  },
  {
    season: "2025–26",
    applicants: 1196317,
    applications: 6686893,
    perApplicant: 5.59,
    domestic: 1105469,
    international: 90848,
  },
  {
    season: "2026–27",
    applicants: 1200374,
    applications: 7007692,
    perApplicant: 5.84,
    domestic: 1102763,
    international: 97611,
  },
];

export const indexedGrowth = seasons.map((row) => ({
  ...row,
  applicationsIndex: (row.applications / seasons[0].applications) * 100,
  applicantsIndex: (row.applicants / seasons[0].applicants) * 100,
}));

export const applicantChanges = seasons.slice(1).map((row, i) => ({
  season: row.season,
  domestic: row.domestic - seasons[i].domestic,
  international: row.international - seasons[i].international,
}));

export interface SelectivityRow {
  admitRate: string;
  allGrowth: number;
  internationalGrowth: number;
  shareDeclining: number;
}

export const selectivity: SelectivityRow[] = [
  { admitRate: "Under 25%", allGrowth: 11, internationalGrowth: 32, shareDeclining: 28.4 },
  { admitRate: "25–49%", allGrowth: 5, internationalGrowth: 14, shareDeclining: 36.5 },
  { admitRate: "50–74%", allGrowth: 3, internationalGrowth: 4, shareDeclining: 36.9 },
  { admitRate: "75% or more", allGrowth: 4, internationalGrowth: -4, shareDeclining: 45.3 },
];
