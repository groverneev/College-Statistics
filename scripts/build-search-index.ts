import { join } from "node:path";
import { searchableSchools } from "@/data/schools";

// The search box loads this file on first use instead of every page embedding the full list.
await Bun.write(
  join(import.meta.dir, "../public/search-index.json"),
  JSON.stringify(searchableSchools),
);
