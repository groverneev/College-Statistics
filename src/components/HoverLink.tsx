"use client";

import Link from "next/link";
import { type ComponentProps, useState } from "react";

/**
 * `next/link` that prefetches on hover, touch, or focus instead of when it scrolls into view.
 * Viewport prefetching fetched every school page shown in the carousel and directory, which
 * made each visit cost dozens of page reads on Vercel.
 */
export default function HoverLink({
  onMouseEnter,
  onTouchStart,
  onFocus,
  ...props
}: Omit<ComponentProps<typeof Link>, "prefetch">) {
  const [intent, setIntent] = useState(false);

  return (
    <Link
      {...props}
      prefetch={intent ? null : false}
      onMouseEnter={(e) => {
        setIntent(true);
        onMouseEnter?.(e);
      }}
      onTouchStart={(e) => {
        setIntent(true);
        onTouchStart?.(e);
      }}
      onFocus={(e) => {
        setIntent(true);
        onFocus?.(e);
      }}
    />
  );
}
