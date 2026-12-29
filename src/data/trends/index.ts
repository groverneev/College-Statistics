export interface TrendMeta {
  slug: string;
  title: string;
  /** Search result title. Keep under 60 characters. */
  seoTitle: string;
  /** Search result description, for previews over 160 characters. */
  seoDescription?: string;
  subtitle: string;
  date: string;
  tags: string[];
  preview: string;
}

export const trends: TrendMeta[] = [
  {
    slug: "common-app-december-2026",
    seoTitle: "Common App Applications Up 5% for 2026–27, Applicants Flat",
    title: "Common App applications are up 5%. The number of applicants is flat.",
    subtitle:
      "Students are each applying to more colleges, and the most selective ones are growing fastest.",
    date: "2026-12-28",
    tags: ["Common App", "Applications", "2026–27"],
    preview:
      "Colleges received 320,799 more applications by December 1 from almost the same number of students. See where the extra applications went.",
  },
  {
    slug: "uc-computer-science-admissions",
    seoTitle: "UC Computer Science Acceptance Rates by Campus, 2025",
    title: "Why UC Irvine’s computer science acceptance rate rose with the same number of offers",
    subtitle:
      "First-year CS admission rates rose at all eight UC campuses reporting the field in 2024 and 2025.",
    date: "2026-12-18",
    tags: ["UC", "Computer Science", "Admissions"],
    preview:
      "Irvine made 1,874 offers two years in a row. A drop of 2,393 applications lifted its admit rate by 7.2 percentage points.",
  },
  {
    slug: "acceptance-rate-declines",
    seoTitle: "Biggest College Acceptance Rate Drops, 2016 to 2025",
    title: "Which colleges saw the largest acceptance rate drops from 2016 to 2025?",
    subtitle:
      "Florida State, Auburn and Tennessee each saw declines of more than 33 percentage points.",
    date: "2026-12-18",
    tags: ["Selectivity", "Applications"],
    preview:
      "Florida State admitted thousands more students as its admit rate fell. Compare the changes at colleges with declining acceptance rates.",
  },
  {
    slug: "international-enrollment-exposure",
    seoTitle: "International Student Share at Top Colleges, 2024–25",
    seoDescription:
      "30 of 58 colleges reported at least 10% international undergraduates in 2024–25. See the highest shares and how they have changed over time.",
    title:
      "International Students Make Up More Than 10% of Undergraduates at Half of Leading Colleges",
    subtitle:
      "30 of 58 schools reported double-digit international enrollment in 2024–25; long-term trends split in both directions",
    date: "2026-09-06",
    tags: ["International Students", "Enrollment", "Admissions", "Common Data Set"],
    preview:
      "30 of 58 schools in the 2024–25 comparison reported international undergraduates at 10% or more. Across 40 schools with endpoint data, 24 gained share and 13 declined.",
  },
  {
    slug: "cs-enrollment-reversal",
    seoTitle: "Computer Science Enrollment Decline, 2024–2026",
    seoDescription:
      "Computer science interest is falling: AP CS A exams are down 17% from their 2024 peak and UC majors are down 9%. See the data at every level.",
    title: "Computer Science Interest Turns Down Across Every Level, 2024–2026",
    subtitle: "AP exams, the UC system, elite privates, and national counts all reversed together",
    date: "2026-07-07",
    tags: ["Computer Science", "Enrollment", "AP Exams", "AI"],
    preview:
      "After two decades as the fastest-growing field in American education, CS interest turned down everywhere at once: AP CS A down 17% from its 2024 peak, UC majors down 9%, and national enrollment posting the steepest drop of any field, right as GenAI coding tools arrived.",
  },
  {
    slug: "common-app-2026",
    seoTitle: "Common App 2025–26 Trends: Who Applied and Where",
    seoDescription:
      "Common App applications reached 9.2 million by February 2026. See growth by student group, country, test scores and college selectivity.",
    title: "2026 Application Season: Five Fault Lines",
    subtitle: "Record totals mask growing divides in who's applying, and where",
    date: "2026-03-07",
    tags: ["Common App", "Applications", "2026", "Admissions"],
    preview:
      "1.4 million applicants, 9.2 million applications, but the aggregate surge hides five sharp divergences: a first-gen boom, a 9% international cliff, the return of test scores, and why the most selective schools are the slowest-growing.",
  },
  {
    slug: "uc-2026-applications",
    seoTitle: "UC Application Numbers for Fall 2026 by Campus",
    seoDescription:
      "UC first-year applications rose just 0.1% for fall 2026, but Santa Cruz jumped 19%. Compare first-year and transfer applications by campus.",
    title: "UC Applications in 2026: Santa Cruz Surges, System Stays Flat",
    subtitle: "Campus-level divergence hidden beneath a near-flat system total",
    date: "2026-03-01",
    tags: ["UC System", "Applications", "2026"],
    preview:
      "System-wide UC first-year applications barely moved (+0.1%), but Santa Cruz jumped 19% and Merced transfers spiked 73%: a story of uneven growth across campuses.",
  },
];
