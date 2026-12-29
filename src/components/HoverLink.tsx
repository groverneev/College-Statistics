"use client";

import Link from "next/link";
import { type ComponentProps, useEffect, useRef, useState } from "react";

// Long enough that a pointer passing over a grid of cards does not prefetch each one.
const HOVER_DELAY_MS = 150;

/**
 * `next/link` that prefetches when a mouse rests on it or the keyboard focuses it, instead of when
 * it scrolls into view. Viewport prefetching fetched every school page shown in the carousel and
 * directory, which made each visit cost dozens of page reads on Vercel. Touch never prefetches:
 * scrolling starts with a touch too, and a tap navigates before the prefetch can finish, so the
 * page would be read twice.
 */
export default function HoverLink({
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onClick,
  ...props
}: Omit<ComponentProps<typeof Link>, "prefetch">) {
  const [intent, setIntent] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const cancel = () => clearTimeout(timer.current);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <Link
      {...props}
      prefetch={intent ? null : false}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") {
          cancel();
          timer.current = setTimeout(() => setIntent(true), HOVER_DELAY_MS);
        }
        onPointerEnter?.(e);
      }}
      onPointerLeave={(e) => {
        cancel();
        onPointerLeave?.(e);
      }}
      onFocus={(e) => {
        if (e.currentTarget.matches(":focus-visible")) setIntent(true);
        onFocus?.(e);
      }}
      onClick={(e) => {
        cancel();
        onClick?.(e);
      }}
    />
  );
}
