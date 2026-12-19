"use client";

import { useEffect, useRef, useState } from "react";

const lightButton =
  "inline-flex min-h-11 items-center rounded-lg bg-white px-3 py-2 text-sm font-medium text-slate-700 ring-1 ring-inset ring-slate-200 hover:bg-slate-50 transition-colors";

const darkButton =
  "inline-flex min-h-11 items-center rounded-lg bg-white/10 border border-white/30 px-4 py-2 text-sm font-medium text-white hover:bg-white/20 transition-colors";

export function CopyLink({
  path,
  label = "Copy link",
  variant = "light",
}: {
  path?: string;
  label?: string;
  variant?: "light" | "dark";
}) {
  const [status, setStatus] = useState("");
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current != null) window.clearTimeout(timerRef.current);
    };
  }, []);

  async function copy() {
    const url = path ? new URL(path, location.origin).href : location.href;
    try {
      await navigator.clipboard.writeText(url);
      setStatus("Link copied");
      if (timerRef.current != null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setStatus(""), 2000);
    } catch {
      window.prompt("Copy this link", url);
    }
  }
  return (
    <button
      type="button"
      className={variant === "dark" ? darkButton : lightButton}
      onClick={copy}
      aria-live="polite"
    >
      {status || label}
    </button>
  );
}

interface Bar {
  label: string;
  value: number;
  display: string;
}
export function DownloadChart({
  title,
  bars,
  color = "#2563eb",
  limited = false,
  max,
}: {
  title: string;
  bars: Bar[];
  color?: string;
  limited?: boolean;
  max?: number;
}) {
  if (!bars.length) return null;
  function download() {
    const canvas = document.createElement("canvas");
    canvas.width = 1440;
    canvas.height = 220 + bars.length * 76;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, canvas.width, 12);
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 44px Arial";
    ctx.fillText(title, 54, 86, 1330);
    const scaleMax = max && max > 0 ? max : Math.max(...bars.map((b) => b.value)) || 1;
    bars.forEach(({ label, value, display }, i) => {
      const y = 140 + i * 76;
      ctx.fillStyle = "#334155";
      ctx.font = "28px Arial";
      ctx.fillText(label, 54, y + 26, 530);
      ctx.fillStyle = "#f1f5f9";
      ctx.fillRect(610, y, 604, 32);
      ctx.fillStyle = color;
      ctx.fillRect(610, y, Math.max(0, Math.min(604, (604 * value) / scaleMax)), 32);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 28px Arial";
      ctx.fillText(display, 1240, y + 26, 155);
    });
    ctx.fillStyle = "#475569";
    ctx.font = "bold 26px Arial";
    ctx.fillText("collegestatistics.org", 54, canvas.height - 40);
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    link.download = `${slug || "chart"}.png`;
    link.click();
  }
  return (
    <button type="button" className={lightButton} onClick={download}>
      {limited ? "Download first 12 ↓" : "Download chart ↓"}
    </button>
  );
}
