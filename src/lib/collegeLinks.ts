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
