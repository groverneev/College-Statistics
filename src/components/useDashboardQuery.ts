"use client";
import { useEffect, useMemo, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";

function subscribe(update: () => void) {
  window.addEventListener("popstate", update);
  window.addEventListener("dashboardchange", update);
  return () => {
    window.removeEventListener("popstate", update);
    window.removeEventListener("dashboardchange", update);
  };
}

function setQuery(values: Record<string, string>) {
  const url = new URL(location.href);
  for (const [name, value] of Object.entries(values)) {
    if (value) url.searchParams.set(name, value);
    else url.searchParams.delete(name);
  }
  if (url.href === location.href) return;
  window.history.replaceState(window.history.state, "", url);
  window.dispatchEvent(new Event("dashboardchange"));
}

/**
 * Mounted inside a `<Suspense fallback={null}>` boundary in RootLayout so Next.js client-side
 * navigations (`history.pushState`) notify `useDashboardQuery` without forcing pages out of SSR.
 */
export function SearchParamsSync() {
  const searchParams = useSearchParams();
  const key = searchParams.toString();
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("dashboardchange", { detail: key }));
  }, [key]);
  return null;
}

export function useDashboardQuery() {
  const query = useSyncExternalStore(
    subscribe,
    () => location.search,
    () => "",
  );
  const params = useMemo(() => new URLSearchParams(query), [query]);
  return [params, setQuery] as const;
}
