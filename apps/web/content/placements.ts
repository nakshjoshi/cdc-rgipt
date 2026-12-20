// Public aggregates only. See CDC-PLAN.md for the grouping rules and source checks.
export const placementIndex = "https://www.rgipt.ac.in/en/page/rgipt-placement-status";
const base = "https://www.rgipt.ac.in/site/writereaddata/siteContent/";

type Source = {
  season: string;
  pdf: string;
  sizeKB: number;
  date: string;
};

type CohortReport = Source & {
  basis: "Opted in" | "Eligible";
  cohort: number;
  placed: number;
  recruitersListed: number;
  multipleOffers: number;
  offCampusOffers?: number;
  publishedRate?: number;
  fields: { field: string; placed: number; cohort: number }[];
};

type BatchReport = Source & {
  basis: "Employer rows";
  fields: {
    field: string;
    placed: number;
    averageCTC?: number;
    medianCTC?: number;
  }[];
};

export type PlacementReport = CohortReport | BatchReport;

// Newest first. Count numbered recruiter entries, never employer placements or logos.
export const placementReports: PlacementReport[] = [
  {
    season: "2026–27",
    pdf: base + "202612140906483115RGIPT-PLACEMENT-DATA-AS-ON-12-12-2026.pdf",
    sizeKB: 73,
    date: "12 Dec 2026",
    basis: "Opted in",
    cohort: 345,
    placed: 114,
    recruitersListed: 38,
    multipleOffers: 4,
    offCampusOffers: 10,
    fields: [
      { field: "Computer science & IT", placed: 50, cohort: 142 },
      { field: "Petroleum engineering", placed: 16, cohort: 44 },
      { field: "Mathematics & computing", placed: 15, cohort: 51 },
      { field: "Chemical engineering", placed: 14, cohort: 48 },
      { field: "Electrical & electronics", placed: 11, cohort: 40 },
      { field: "MBA", placed: 8, cohort: 20 },
    ],
  },
  {
    season: "2025–26",
    pdf: base + "202606220940036102RGIPT%20-%20PLACEMENT%20DATA%20AS%20ON%2020-06-2026.pdf",
    sizeKB: 129,
    date: "20 Jun 2026",
    basis: "Eligible",
    cohort: 379,
    placed: 268,
    recruitersListed: 61,
    multipleOffers: 30,
    offCampusOffers: 50,
    fields: [
      { field: "Computer science & IT", placed: 109, cohort: 158 },
      { field: "Electrical & electronics", placed: 39, cohort: 59 },
      { field: "Chemical engineering", placed: 34, cohort: 50 },
      { field: "Mathematics & computing", placed: 32, cohort: 39 },
      { field: "MBA", placed: 29, cohort: 36 },
      { field: "Petroleum engineering", placed: 25, cohort: 37 },
    ],
  },
  {
    season: "2024–25",
    pdf: base + "202509161727502061PlacementData_16-09-2025.pdf",
    sizeKB: 81,
    date: "16 Sep 2025",
    basis: "Eligible",
    cohort: 184,
    placed: 135,
    publishedRate: 74,
    recruitersListed: 55,
    multipleOffers: 5 + 3 + 3 + 1 + 1, // The total cell is blank. Sum numeric rows only.
    fields: [
      { field: "Computer science & IT", placed: 47, cohort: 79 },
      { field: "MBA", placed: 31, cohort: 33 },
      { field: "Petroleum engineering", placed: 24, cohort: 26 },
      { field: "Mathematics & computing", placed: 14, cohort: 21 },
      { field: "Electronics engineering", placed: 10, cohort: 15 },
      { field: "Chemical engineering", placed: 9, cohort: 10 },
    ],
  },
  {
    season: "2023–24",
    pdf: base + "202408091153208336Status-2024.pdf",
    sizeKB: 107,
    date: "8 Aug 2024",
    basis: "Employer rows",
    fields: [
      { field: "MBA", placed: 30, averageCTC: 9.62, medianCTC: 7.38 },
      { field: "Petroleum engineering", placed: 22, averageCTC: 10.65, medianCTC: 7.98 },
      { field: "Computer science", placed: 13, averageCTC: 8.15, medianCTC: 9 },
      { field: "Chemical engineering", placed: 12, averageCTC: 10.92, medianCTC: 8 },
      { field: "Electronics engineering", placed: 5 },
    ],
  },
  {
    season: "2022–23",
    pdf: base + "202404291554271005Placement%20Status%202023.pdf",
    sizeKB: 487,
    date: "Graduating batch of 2023",
    basis: "Employer rows",
    fields: [
      { field: "Chemical engineering", placed: 49, averageCTC: 9.6 },
      { field: "Petroleum engineering", placed: 33, averageCTC: 11 },
      { field: "MBA", placed: 15, averageCTC: 9.21 },
    ],
  },
  {
    season: "2021–22",
    pdf: base + "202404291554271162Placement%20Status%202022.pdf",
    sizeKB: 516,
    date: "Graduating batch of 2022",
    basis: "Employer rows",
    fields: [
      // Placements combine B.Tech and M.Tech. Engineering CTC covers B.Tech only.
      { field: "Petroleum engineering", placed: 42 + 1, averageCTC: 8.11 },
      { field: "Chemical engineering", placed: 36 + 3, averageCTC: 9.9 },
      { field: "MBA", placed: 22, averageCTC: 8.11 },
    ],
  },
];

export function percentage(placed: number, total: number) {
  return total > 0 ? ((placed / total) * 100).toFixed(1) + "%" : "—";
}
