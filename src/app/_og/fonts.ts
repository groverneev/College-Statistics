import { readFile } from "node:fs/promises";
import { join } from "node:path";

const dir = join(process.cwd(), "src/app/_og");

const [regular, bold] = await Promise.all([
  readFile(join(dir, "Geist-Regular.ttf")),
  readFile(join(dir, "Geist-Bold.ttf")),
]);

export const ogFonts = [
  { name: "Geist", data: regular, weight: 400 as const, style: "normal" as const },
  { name: "Geist", data: bold, weight: 700 as const, style: "normal" as const },
];
