import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import { ogFonts } from "@/app/_og/fonts";
import { trends } from "@/data/trends/index";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

export const alt = "College Statistics trend story";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Unknown slugs get the static 404 page instead of an on-demand render.
export const dynamicParams = false;

export function generateStaticParams() {
  return trends.map(({ slug }) => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const story = trends.find((t) => t.slug === slug);
  if (!story) notFound();

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px",
        background: "linear-gradient(90deg, #1f2937 0%, #111827 100%)",
        color: "white",
        fontFamily: "Geist",
      }}
    >
      <div style={{ fontSize: 30, fontWeight: 700, color: "#d1d5db" }}>{SITE_NAME}</div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: 60, fontWeight: 700, lineHeight: 1.12, letterSpacing: -1.2 }}>
          {story.title}
        </div>
        <div style={{ fontSize: 30, lineHeight: 1.35, color: "#d1d5db", marginTop: 26 }}>
          {story.subtitle}
        </div>
      </div>
      <div style={{ fontSize: 26, color: "#9ca3af" }}>{`${new URL(SITE_URL).host}/trends`}</div>
    </div>,
    { ...size, fonts: ogFonts },
  );
}
