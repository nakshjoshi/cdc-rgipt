import { office } from "./campus";

const roleTemplate = [
  "Organisation",
  "Role",
  "Internship or full-time",
  "Location",
  "Compensation",
  "Eligible campuses and programmes",
  "Preferred dates",
  "Contact",
]
  .map((field) => field + ": ")
  .join("\n");

export const hiringEmail =
  "mailto:" +
  office +
  "?subject=" +
  encodeURIComponent("Recruitment at RGIPT") +
  "&body=" +
  encodeURIComponent(roleTemplate);
