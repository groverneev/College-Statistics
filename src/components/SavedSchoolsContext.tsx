"use client";

import { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import type { Category } from "@/db/schema";
import { useSession } from "@/components/SessionProvider";
import SignInPrompt from "@/components/SignInPrompt";

export const CATEGORIES = [
  { value: "REACH", label: "Reach", borderColor: "#ef4444", textClass: "text-red-600" },
  { value: "TARGET", label: "Target", borderColor: "#f59e0b", textClass: "text-yellow-600" },
  { value: "SAFETY", label: "Safety", borderColor: "#22c55e", textClass: "text-green-600" },
  { value: "UNDECIDED", label: "Undecided", borderColor: "#9ca3af", textClass: "text-gray-500" },
] as const satisfies { value: Category; label: string; borderColor: string; textClass: string }[];

interface SavedSchool {
  schoolSlug: string;
  category: Category;
}

export interface SignInPromptOptions {
  icon?: string;
  title?: string;
  description?: string;
}

interface SavedSchoolsContextValue {
  savedSchools: SavedSchool[];
  getCategory: (slug: string) => Category | null;
  saveSchool: (slug: string, category: Category) => Promise<void>;
  removeSchool: (slug: string) => Promise<void>;
  promptSignIn: (options?: SignInPromptOptions) => void;
  isLoggedIn: boolean;
  loading: boolean;
}

const EMPTY_SCHOOLS: SavedSchool[] = [];
const SavedSchoolsContext = createContext<SavedSchoolsContextValue | null>(null);

export function SavedSchoolsProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const userId = session?.user.id;
  const isLoggedIn = !!userId;
  const [savedSchools, setSavedSchools] = useState<SavedSchool[]>(EMPTY_SCHOOLS);
  const [loading, setLoading] = useState(false);
  const [signInPromptOpen, setSignInPromptOpen] = useState(false);
  const [signInPromptOptions, setSignInPromptOptions] = useState<SignInPromptOptions>({});

  const promptSignIn = useCallback((options: SignInPromptOptions = {}) => {
    setSignInPromptOptions(options);
    setSignInPromptOpen(true);
  }, []);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      setSavedSchools(EMPTY_SCHOOLS);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    fetch("/api/my-schools", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (!controller.signal.aborted && Array.isArray(data)) setSavedSchools(data);
      })
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [userId]);

  const categories = useMemo(
    () => new Map(savedSchools.map((s) => [s.schoolSlug, s.category])),
    [savedSchools],
  );
  const getCategory = useCallback((slug: string) => categories.get(slug) ?? null, [categories]);

  const saveSchool = useCallback(async (slug: string, category: Category) => {
    setSavedSchools((prev) => {
      const existing = prev.find((s) => s.schoolSlug === slug);
      if (existing) {
        return prev.map((s) => (s.schoolSlug === slug ? { ...s, category } : s));
      }
      return [...prev, { schoolSlug: slug, category }];
    });
    try {
      await fetch("/api/my-schools", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ schoolSlug: slug, category }),
      });
    } catch {
      setSavedSchools((prev) => prev.filter((s) => s.schoolSlug !== slug));
    }
  }, []);

  const removeSchool = useCallback(async (slug: string) => {
    setSavedSchools((prev) => prev.filter((s) => s.schoolSlug !== slug));
    try {
      await fetch(`/api/my-schools/${slug}`, { method: "DELETE" });
    } catch {
      fetch("/api/my-schools")
        .then((r) => r.json())
        .then((data) => setSavedSchools(data))
        .catch(() => {});
    }
  }, []);

  const value = useMemo(
    () => ({
      savedSchools,
      getCategory,
      saveSchool,
      removeSchool,
      promptSignIn,
      isLoggedIn,
      loading,
    }),
    [savedSchools, getCategory, saveSchool, removeSchool, promptSignIn, isLoggedIn, loading],
  );

  return (
    <SavedSchoolsContext.Provider value={value}>
      {children}
      <SignInPrompt
        open={signInPromptOpen}
        onClose={() => setSignInPromptOpen(false)}
        icon={signInPromptOptions.icon}
        title={signInPromptOptions.title}
        description={signInPromptOptions.description}
      />
    </SavedSchoolsContext.Provider>
  );
}

export function useSavedSchools() {
  const ctx = useContext(SavedSchoolsContext);
  if (!ctx) throw new Error("useSavedSchools must be used within SavedSchoolsProvider");
  return ctx;
}
