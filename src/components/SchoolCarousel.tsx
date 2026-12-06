"use client";

import { useEffect, useRef, useState } from "react";
import Link from "@/components/HoverLink";
import SchoolCard from "@/components/SchoolCard";
import type { SchoolCardData } from "@/data/schools";

const LOOP_DURATION_MS = 430_000;
const INITIAL_CARDS = 6;

interface SchoolCarouselProps {
  schools: SchoolCardData[];
}

export default function SchoolCarousel({ schools }: SchoolCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const positionRef = useRef(0);
  const singleWidthRef = useRef(0);
  const isHoveredRef = useRef(false);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartPositionRef = useRef(0);
  const draggedRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);
  // Only the first few cards are on screen at load, so the rest of the list and the second copy
  // (which only makes the loop seamless) are added after hydration to keep the HTML small.
  const [mounted, setMounted] = useState(false);
  const [looping, setLooping] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setLooping(true);
  }, []);

  const shown = mounted ? schools : schools.slice(0, INITIAL_CARDS);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || !looping) return;

    singleWidthRef.current = track.scrollWidth / 2;
    const speed = singleWidthRef.current / LOOP_DURATION_MS;

    const applyTransform = () => {
      track.style.transform = `translateX(-${positionRef.current}px)`;
    };

    const wrapPosition = () => {
      const w = singleWidthRef.current;
      if (w > 0) {
        positionRef.current = ((positionRef.current % w) + w) % w;
      }
    };

    let lastTime: number | null = null;
    let rafId: number;

    const step = (time: number) => {
      if (lastTime === null) lastTime = time;
      const dt = time - lastTime;
      lastTime = time;

      if (!isHoveredRef.current && !isDraggingRef.current) {
        positionRef.current += speed * dt;
        wrapPosition();
        applyTransform();
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [looping]);

  const handlePointerMoveWindow = (e: PointerEvent) => {
    const dx = e.clientX - dragStartXRef.current;
    if (Math.abs(dx) > 3) draggedRef.current = true;

    const w = singleWidthRef.current;
    let newPos = dragStartPositionRef.current - dx;
    newPos = ((newPos % w) + w) % w;
    positionRef.current = newPos;
    if (trackRef.current) {
      trackRef.current.style.transform = `translateX(-${newPos}px)`;
    }
  };

  const handlePointerUpWindow = () => {
    isDraggingRef.current = false;
    setIsDragging(false);
    window.removeEventListener("pointermove", handlePointerMoveWindow);
    window.removeEventListener("pointerup", handlePointerUpWindow);
    window.removeEventListener("pointercancel", handlePointerUpWindow);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (singleWidthRef.current <= 0) return;
    isDraggingRef.current = true;
    draggedRef.current = false;
    dragStartXRef.current = e.clientX;
    dragStartPositionRef.current = positionRef.current;
    setIsDragging(true);
    window.addEventListener("pointermove", handlePointerMoveWindow);
    window.addEventListener("pointerup", handlePointerUpWindow);
    window.addEventListener("pointercancel", handlePointerUpWindow);
  };

  const handleClickCapture = (e: React.MouseEvent) => {
    if (draggedRef.current) {
      e.preventDefault();
      e.stopPropagation();
      draggedRef.current = false;
    }
  };

  return (
    <div className="pt-4 pb-8 overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 flex items-baseline justify-between mb-5">
        <h2 className="section-label">All {schools.length} schools</h2>
        <Link href="/schools" className="browse-all-btn">
          Browse all
          <span aria-hidden>&rarr;</span>
        </Link>
      </div>

      <div className="max-w-6xl mx-auto px-4">
        <div
          className={`marquee-mask${isDragging ? " marquee-dragging" : ""}`}
          onMouseEnter={() => {
            isHoveredRef.current = true;
          }}
          onMouseLeave={() => {
            isHoveredRef.current = false;
          }}
          onPointerDown={handlePointerDown}
          onClickCapture={handleClickCapture}
          onDragStart={(e) => e.preventDefault()}
        >
          <div ref={trackRef} className="marquee-track">
            {(looping ? [0, 1] : [0]).map((copy) => (
              <div
                key={copy}
                className="flex"
                aria-hidden={copy === 1 || undefined}
                inert={copy === 1 || undefined}
              >
                {shown.map((school) => (
                  <div
                    key={`${copy}-${school.slug}`}
                    className="w-[calc(100vw-3rem)] max-w-80 flex-shrink-0 mr-4"
                  >
                    <SchoolCard school={school} showSaveButton />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
