import { schoolCardMap } from "@/data/schools";
import { featuredPairs, shortName } from "@/lib/collegeLinks";
import { Links } from "./Discovery";

export default function FeaturedPairs({ limit = featuredPairs.length }: { limit?: number }) {
  return (
    <Links
      items={featuredPairs.slice(0, limit).map((pair) => ({
        href: `/compare/${pair}`,
        label: pair
          .split("-vs-")
          .map((slug) => shortName(schoolCardMap[slug]))
          .join(" vs. "),
      }))}
    />
  );
}
