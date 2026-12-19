export const ivy = [
  "brown",
  "columbia",
  "cornell",
  "dartmouth",
  "harvard",
  "princeton",
  "upenn",
  "yale",
];

export const featuredPairs = [
  "ucla-vs-ucberkeley",
  "harvard-vs-yale",
  "mit-vs-stanford",
  "ucla-vs-usc",
  "ucsandiego-vs-uci",
  "brown-vs-dartmouth",
  "princeton-vs-harvard",
  "duke-vs-northwestern",
  "mit-vs-caltech",
  "cornell-vs-upenn",
  "harvard-vs-stanford",
  "yale-vs-princeton",
  "columbia-vs-nyu",
  "columbia-vs-upenn",
  "ucberkeley-vs-stanford",
  "umich-vs-uva",
  "georgiatech-vs-uiuc",
  "ucsb-vs-ucdavis",
  "bostoncollege-vs-bostonuniversity",
  "amherstcollege-vs-williamscollege",
];

export const featuredPairSet = new Set(featuredPairs);

export function pairSlug(a: string, b: string) {
  const featured = featuredPairs.find((pair) => pair === `${a}-vs-${b}` || pair === `${b}-vs-${a}`);
  return featured ?? [a, b].sort().join("-vs-");
}

const aliases: Record<string, string> = {
  bostonuniversity: "Boston University",
  caltech: "Caltech",
  casewesternreserve: "Case Western",
  cmu: "Carnegie Mellon",
  coloradoboulder: "CU Boulder",
  dartmouth: "Dartmouth",
  georgiatech: "Georgia Tech",
  gwu: "George Washington",
  indianabloomington: "Indiana",
  lsu: "LSU",
  miami: "Miami",
  mit: "MIT",
  ncstate: "NC State",
  notredame: "Notre Dame",
  nyu: "NYU",
  oberlincollege: "Oberlin",
  ohiostate: "Ohio State",
  pennstate: "Penn State",
  rensselaer: "RPI",
  rit: "RIT",
  rochester: "Rochester",
  rutgersnewbrunswick: "Rutgers",
  smu: "SMU",
  stevens: "Stevens",
  tcu: "TCU",
  ucberkeley: "UC Berkeley",
  uchicago: "UChicago",
  uci: "UC Irvine",
  uconn: "UConn",
  ucsandiego: "UC San Diego",
  uflorida: "Florida",
  uiuc: "UIUC",
  umassamherst: "UMass Amherst",
  umd: "Maryland",
  umich: "Michigan",
  uncchapelhill: "UNC Chapel Hill",
  universityofalabama: "Alabama",
  universityofarizona: "Arizona",
  universityofarkansas: "Arkansas",
  universityofdelaware: "Delaware",
  universityofdenver: "Denver",
  universityofgeorgia: "Georgia",
  universityofiowa: "Iowa",
  universityofkansas: "Kansas",
  universityofkentucky: "Kentucky",
  universityofminnesota: "Minnesota",
  universityofmissouri: "Missouri",
  universityofnebraskalincoln: "Nebraska",
  universityofnewhampshire: "New Hampshire",
  universityofoklahoma: "Oklahoma",
  universityoforegon: "Oregon",
  universityofrichmond: "Richmond",
  universityofsouthcarolina: "South Carolina",
  universityoftennessee: "Tennessee",
  universityofutah: "Utah",
  universityofvermont: "Vermont",
  universitypittsburgh: "Pitt",
  upenn: "Penn",
  usc: "USC",
  utexasaustin: "UT Austin",
  uva: "Virginia",
  uwashington: "Washington",
  uwmadison: "UW–Madison",
  washu: "WashU",
  wpi: "WPI",
};

export function shortName(school: { slug: string; name: string }) {
  return (
    aliases[school.slug] ??
    school.name
      .replace(/^University of California, /, "UC ")
      .replace(/ (University|College)$/, (match, word) =>
        word === "College" && /^(Boston|Colorado) College$/.test(school.name) ? match : "",
      )
  );
}

export const rankingLinks = [
  { href: "/rankings/acceptance-rate", label: "Lowest acceptance rates" },
  { href: "/rankings/sat", label: "Highest median SAT scores" },
  { href: "/early-decision", label: "Early decision rates" },
  { href: "/ivy-league", label: "Ivy League admissions" },
];

function parseHex(hex: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = Number.parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function colorDistance(a: [number, number, number], b: [number, number, number]) {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

function luminance([r, g, b]: [number, number, number]) {
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

/**
 * Use each school's brand color when both read clearly on white and differ visually;
 * fall back to a high-contrast accent for the second school when two colors collide
 * (e.g., two crimson or two navy schools).
 */
export function resolvePairColors(colorA: string, colorB: string): [string, string] {
  const fallbackA = "#1d4ed8";
  const fallbackB = "#d97706";
  const altB = "#0f766e";

  const rgbA = parseHex(colorA);
  const rgbB = parseHex(colorB);
  const safeA = rgbA && luminance(rgbA) < 0.72 ? colorA : fallbackA;
  const safeRgbA = parseHex(safeA)!;

  if (rgbB && luminance(rgbB) < 0.72 && colorDistance(safeRgbA, rgbB) >= 135) {
    return [safeA, colorB];
  }

  const fbRgbB = parseHex(fallbackB)!;
  const safeB = colorDistance(safeRgbA, fbRgbB) >= 135 ? fallbackB : altB;
  return [safeA, safeB];
}
