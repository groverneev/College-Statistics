"use client";

import { useEffect, useState } from "react";
import type { SearchableSchool } from "@/data/schools";

let request: Promise<SearchableSchool[]> | null = null;

/** Fetches the search list once per page load; written to public/ by scripts/build-search-index.ts. */
export function loadSearchIndex(): Promise<SearchableSchool[]> {
  request ??= fetch("/search-index.json")
    .then((res) => {
      if (!res.ok) throw new Error(`search index: ${res.status}`);
      return res.json() as Promise<SearchableSchool[]>;
    })
    .catch((error) => {
      request = null;
      throw error;
    });
  return request;
}

/** The searchable school list, or null until it has loaded. Nothing is fetched while `enabled` is false. */
export function useSearchIndex(enabled: boolean): SearchableSchool[] | null {
  const [schools, setSchools] = useState<SearchableSchool[] | null>(null);

  useEffect(() => {
    if (!enabled || schools) return;
    let live = true;
    loadSearchIndex()
      .then((list) => {
        if (live) setSchools(list);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [enabled, schools]);

  return schools;
}
