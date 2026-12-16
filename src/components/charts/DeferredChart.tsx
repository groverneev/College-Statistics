"use client";

import { lazy, Suspense, useRef } from "react";
import useInView from "@/components/useInView";
import type { ChartContent } from "./ChartRenderer";

const ChartRenderer = lazy(() => import("./ChartRenderer"));

// Reserve the plot's exact space while keeping the surrounding text and tables server-rendered.
export default function DeferredChart({
  height,
  children,
}: {
  height?: number;
  children: ChartContent;
}) {
  const plot = useRef<HTMLDivElement>(null);
  const ready = useInView(plot, 240, true);

  return (
    <div ref={plot} style={{ height: height ?? "100%" }}>
      {ready && (
        <Suspense fallback={null}>
          <ChartRenderer>{children}</ChartRenderer>
        </Suspense>
      )}
    </div>
  );
}
