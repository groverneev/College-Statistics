"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { schoolCards } from "@/data/school-index.generated";
import { pairSlug, resolvePairColors, shortName } from "@/lib/collegeLinks";
import { loadSearchIndex, useSearchIndex } from "@/lib/searchIndex";
import { formatPercent } from "@/utils/dataHelpers";

const sortedCards = [...schoolCards].sort((a, b) => a.name.localeCompare(b.name, "en"));
const cardBySlug = Object.fromEntries(schoolCards.map((s) => [s.slug, s]));

interface SchoolComboboxProps {
  label: string;
  selectedSlug: string;
  otherSlug: string;
  accentColor: string;
  onSelect: (slug: string) => void;
}

function SchoolCombobox({
  label,
  selectedSlug,
  otherSlug,
  accentColor,
  onSelect,
}: SchoolComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlighted, setHighlighted] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const searchIndex = useSearchIndex(open);

  const selected = cardBySlug[selectedSlug] ?? sortedCards[0];

  const aliasMap = useMemo(() => {
    const map = new Map<string, string[]>();
    if (searchIndex) {
      for (const item of searchIndex) {
        map.set(item.slug, item.aliases);
      }
    }
    return map;
  }, [searchIndex]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sortedCards;
    return sortedCards
      .filter((s) => {
        if (s.name.toLowerCase().includes(q)) return true;
        if (shortName(s).toLowerCase().includes(q)) return true;
        const aliases = aliasMap.get(s.slug);
        return aliases ? aliases.some((a) => a.toLowerCase().includes(q)) : false;
      })
      .sort((a, b) => {
        const aPrefix =
          a.name.toLowerCase().startsWith(q) || shortName(a).toLowerCase().startsWith(q);
        const bPrefix =
          b.name.toLowerCase().startsWith(q) || shortName(b).toLowerCase().startsWith(q);
        return Number(bPrefix) - Number(aPrefix);
      });
  }, [query, aliasMap]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    listRef.current
      ?.querySelector(`[data-index="${highlighted}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [highlighted, open]);

  function commit(slug: string) {
    onSelect(slug);
    setOpen(false);
    setQuery("");
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      setOpen(false);
      setQuery("");
      inputRef.current?.blur();
      return;
    }
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "Enter") {
        setOpen(true);
        setHighlighted(0);
      }
      return;
    }
    if (matches.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlighted((i) => (i + 1) % matches.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlighted((i) => (i - 1 + matches.length) % matches.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = matches[highlighted];
      if (target) commit(target.slug);
    }
  }

  return (
    <div ref={containerRef} className="relative min-w-0 flex-1 text-left">
      <div
        className={`overflow-hidden rounded-xl border border-t-0 bg-white transition-all ${
          open
            ? "border-slate-400 ring-2 ring-slate-900/10"
            : "border-slate-200 hover:border-slate-300"
        }`}
      >
        <div
          className="h-1 w-full transition-colors"
          style={{ backgroundColor: accentColor }}
          aria-hidden
        />
        <div className="flex items-center gap-2.5 px-3.5 sm:px-4 py-2.5">
          <div className="min-w-0 flex-1">
            <span className="block text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400 leading-tight">
              {label}
            </span>
            <input
              ref={inputRef}
              type="text"
              role="combobox"
              aria-label={label}
              aria-expanded={open}
              aria-autocomplete="list"
              value={open ? query : selected.name}
              placeholder={`Search ${label.toLowerCase()}…`}
              onPointerEnter={() => loadSearchIndex().catch(() => {})}
              onFocus={() => {
                setOpen(true);
                setQuery("");
                setHighlighted(0);
              }}
              onChange={(e) => {
                setQuery(e.target.value);
                setHighlighted(0);
                setOpen(true);
              }}
              onKeyDown={handleKeyDown}
              className="w-full truncate bg-transparent text-sm font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:outline-none leading-snug"
            />
          </div>
          <button
            type="button"
            tabIndex={-1}
            aria-label={open ? `Close ${label} list` : `Open ${label} list`}
            onClick={() => {
              if (open) {
                setOpen(false);
                setQuery("");
              } else {
                setOpen(true);
                setQuery("");
                setHighlighted(0);
                inputRef.current?.focus();
              }
            }}
            className="shrink-0 p-1 text-slate-400 hover:text-slate-600"
          >
            <svg
              className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
          {matches.length === 0 ? (
            <div className="px-4 py-6 text-center text-sm text-slate-500">
              No colleges match &ldquo;{query}&rdquo;
            </div>
          ) : (
            <ul
              ref={listRef}
              className="max-h-64 overflow-y-auto overscroll-contain py-1"
              aria-label={label}
            >
              {matches.map((school, index) => {
                const isSelected = school.slug === selectedSlug;
                const isOther = school.slug === otherSlug;
                return (
                  <li key={school.slug} data-index={index}>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onMouseEnter={() => setHighlighted(index)}
                      onClick={() => commit(school.slug)}
                      className={`flex w-full min-h-10 items-center justify-between gap-3 px-3.5 py-2 text-left text-sm transition-colors ${
                        index === highlighted ? "bg-slate-100" : "bg-white"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: school.color }}
                          aria-hidden
                        />
                        <span
                          className={`truncate ${
                            isSelected
                              ? "font-semibold text-slate-900"
                              : "font-medium text-slate-700"
                          }`}
                        >
                          {school.name}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs tabular-nums text-slate-500">
                        {isOther
                          ? "Swap"
                          : school.acceptanceRate != null
                            ? formatPercent(school.acceptanceRate)
                            : ""}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export default function ComparePicker({
  left = "ucla",
  right = "ucberkeley",
  currentPair,
}: {
  left?: string;
  right?: string;
  currentPair?: string;
}) {
  const router = useRouter();
  const [a, setA] = useState(left);
  const [b, setB] = useState(right);

  const cardA = cardBySlug[a] ?? sortedCards[0];
  const cardB = cardBySlug[b] ?? sortedCards[1];
  const [colorA, colorB] = resolvePairColors(cardA.color, cardB.color);

  const targetPair = a !== b ? pairSlug(a, b) : null;
  const unchanged = Boolean(currentPair && targetPair === currentPair);

  function handleSelectA(slug: string) {
    if (slug === b) {
      setA(b);
      setB(a);
    } else {
      setA(slug);
    }
  }

  function handleSelectB(slug: string) {
    if (slug === a) {
      setB(a);
      setA(b);
    } else {
      setB(slug);
    }
  }

  function swap() {
    setA(b);
    setB(a);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (targetPair) {
      router.push(`/compare/${targetPair}`);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-black/8 bg-white p-3 sm:p-4 shadow-lg flex flex-col sm:flex-row sm:items-center gap-3 text-slate-900"
      style={{ backgroundColor: "#ffffff" }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center flex-1 min-w-0 gap-2 sm:gap-3">
        <SchoolCombobox
          label="First college"
          selectedSlug={a}
          otherSlug={b}
          accentColor={colorA}
          onSelect={handleSelectA}
        />

        <button
          type="button"
          onClick={swap}
          title="Swap colleges"
          aria-label="Swap colleges"
          className="self-center flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-xs transition-all hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
          style={{ backgroundColor: "#ffffff" }}
        >
          <svg
            className="h-4 w-4 sm:rotate-90 transition-transform"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
            />
          </svg>
        </button>

        <SchoolCombobox
          label="Second college"
          selectedSlug={b}
          otherSlug={a}
          accentColor={colorB}
          onSelect={handleSelectB}
        />
      </div>

      <button
        type="submit"
        disabled={!targetPair}
        className={`inline-flex min-h-12 sm:min-h-[3.5rem] shrink-0 items-center justify-center gap-1.5 rounded-xl px-6 text-sm font-semibold transition-all cursor-pointer ${
          unchanged
            ? "bg-slate-100 text-slate-600 hover:bg-slate-200"
            : "bg-[#0d0e10] text-white shadow-xs hover:bg-[#24262b]"
        }`}
      >
        <span>{unchanged ? "Comparing" : "Compare"}</span>
        <span aria-hidden>&rarr;</span>
      </button>
    </form>
  );
}
