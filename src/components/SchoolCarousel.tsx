"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "@/components/HoverLink";
import SchoolCard from "@/components/SchoolCard";
import HomeSavedSchools from "@/components/HomeSavedSchools";
import { useSavedSchools } from "@/components/SavedSchoolsContext";
import useMediaQuery from "@/components/useMediaQuery";
import useInView from "@/components/useInView";
import type { SchoolCardData } from "@/data/schools";

const LOOP_DURATION_MS = 430_000;
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

function translateTrack(offset: number, size: number) {
  return `translateX(-${(offset * 100) / size}%)`;
}

interface SchoolCarouselProps {
  initialSchools: SchoolCardData[];
  count: number;
}

export default function SchoolCarousel({ initialSchools, count }: SchoolCarouselProps) {
  const mask = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const near = useInView(mask, 320, true);
  const visible = useInView(mask);
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const { savedSchools } = useSavedSchools();
  const [schools, setSchools] = useState(initialSchools);
  const [loaded, setLoaded] = useState(false);
  const [paused, setPaused] = useState(false);
  const [first, setFirst] = useState(0);
  const position = useRef(0);
  const drag = useRef<{ x: number; start: number; width: number } | null>(null);
  const dragged = useRef(false);
  const load = near || savedSchools.length > 0;

  useEffect(() => {
    if (!load) return;
    import("@/data/school-index.generated")
      .then(({ schoolCards }) => {
        setSchools(schoolCards);
        setLoaded(true);
      })
      .catch(() => {
        // Keep the server-rendered cards and Browse all link usable if the chunk fails.
      });
  }, [load]);

  // A position is measured in cards. Only change React's window when a card leaves the track.
  const total = schools.length;
  const looping = !reducedMotion && total > initialSchools.length;
  const shown = looping ? initialSchools.map((_, i) => schools[(first + i) % total]) : schools;

  const move = useCallback(
    (next: number) => {
      if (total === 0) return;
      position.current = ((next % total) + total) % total;
      const index = Math.floor(position.current);
      if (index !== first) setFirst(index);
      else if (track.current) {
        track.current.style.transform = translateTrack(position.current - index, shown.length);
      }
    },
    [total, first, shown.length],
  );

  useIsomorphicLayoutEffect(() => {
    if (!track.current) return;
    if (!looping) {
      track.current.style.transform = "";
      position.current = 0;
      setFirst(0);
      return;
    }
    track.current.style.transform = translateTrack(position.current - first, shown.length);
  }, [first, looping, shown.length]);

  useEffect(() => {
    if (!looping || !visible || paused) return;
    let previous: number | undefined;
    let frame: number;
    function step(now: number) {
      const elapsed = Math.min(64, now - (previous ?? now));
      previous = now;
      if (!drag.current) move(position.current + (elapsed * total) / LOOP_DURATION_MS);
      frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [looping, visible, paused, total, move]);

  function handlePointerDown(e: React.PointerEvent<HTMLElement>) {
    dragged.current = false;
    if (!looping || !track.current || !e.isPrimary || e.button !== 0) return;
    const width = track.current.offsetWidth / shown.length;
    drag.current = { x: e.clientX, start: position.current, width };
  }

  function handlePointerMove(e: React.PointerEvent<HTMLElement>) {
    if (!drag.current || !e.isPrimary || !e.buttons) return;
    const dx = drag.current.x - e.clientX;
    if (!dragged.current && Math.abs(dx) <= 3) return;
    if (!dragged.current) {
      e.currentTarget.setPointerCapture(e.pointerId);
      dragged.current = true;
    }
    move(drag.current.start + dx / drag.current.width);
  }

  function endDrag() {
    drag.current = null;
  }

  return (
    <>
      {loaded && <HomeSavedSchools schools={schools} />}
      <div className="pt-4 pb-8 overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 flex items-baseline justify-between mb-5">
          <h2 className="section-label">All {count} schools</h2>
          <Link href="/schools" className="browse-all-btn">
            Browse all
            <span aria-hidden>&rarr;</span>
          </Link>
        </div>

        <div className="max-w-6xl mx-auto px-4">
          <section
            aria-label="School carousel"
            ref={mask}
            className="marquee-mask"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={(e) => setPaused(!!e.currentTarget.querySelector(":focus-visible"))}
            onFocus={() => setPaused(true)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) {
                if (looping) e.currentTarget.scrollLeft = 0;
                setPaused(e.currentTarget.matches(":hover"));
              }
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onLostPointerCapture={endDrag}
            onPointerLeave={() => {
              if (!dragged.current) endDrag();
            }}
            onClickCapture={(e) => {
              if (dragged.current && e.detail) {
                e.preventDefault();
                e.stopPropagation();
              }
            }}
            onDragStart={(e) => e.preventDefault()}
          >
            <div ref={track} className="marquee-track">
              {shown.map((school) => (
                <div key={school.slug} className="w-[calc(100vw-3rem)] max-w-80 flex-shrink-0 mr-4">
                  <SchoolCard school={school} />
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
