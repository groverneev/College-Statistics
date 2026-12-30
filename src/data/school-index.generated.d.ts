import type { SchoolCardData } from "./schools";

// Written by scripts/build-search-index.ts before dev and production builds.
export const availableSchoolSlugs: string[];
export const latestYears: Record<string, string | null>;
export const schoolCards: SchoolCardData[];
// Both cards for each listed pair whose schools' newest years differ, as of their latest shared year.
export const sharedYearCards: Record<string, SchoolCardData[]>;
