import assert from "node:assert/strict";
import { test } from "node:test";
import sharp from "sharp";
import { fileURLToPath } from "node:url";
import { pastRecruiters } from "../apps/web/content/past-recruiters.ts";
import { placementReports } from "../apps/web/content/placements.ts";

test("The directory includes both recent season lists and groups shared employers", () => {
  for (const season of ["2026–27", "2025–26"]) {
    const report = placementReports.find((item) => item.season === season);
    const companies = pastRecruiters.filter((item) => item.seasons?.includes(season));
    assert.equal(companies.length, report.recruitersListed);
    assert.equal(companies.filter(({ logo }) => logo === "amazon").length, 1);
  }
  assert.equal(new Set(pastRecruiters.map(({ name }) => name)).size, pastRecruiters.length);
});

test("Public sector includes historical government employers and their verified logos", () => {
  const logos = pastRecruiters.filter((item) => item.publicSector).map(({ logo }) => logo);
  for (const logo of [
    "indianoil",
    "hpcl",
    "gail",
    "bpcl",
    "ongc",
    "oil-india",
    "mrpl",
    "gspc",
    "eil",
    "hrrl",
    "opal",
    "nrl",
    "bcpl",
  ]) {
    assert.ok(logos.includes(logo), logo);
  }
  assert.ok(!logos.includes("hmel"));
  assert.ok(!logos.includes("jio-bp"));
});

test("Technology brings software, data, platforms and IT services together across seasons", () => {
  const tech = pastRecruiters.filter((item) => item.technology);
  for (const logo of ["amazon", "adobe", "algo8", "knowbe4", "tcs", "sp-global", "tech-mahindra"]) {
    assert.ok(
      tech.some((item) => item.logo === logo),
      logo,
    );
  }
  for (const season of ["2026–27", "2025–26"]) {
    assert.ok(
      tech.some((item) => item.seasons?.includes(season)),
      season,
    );
  }
  assert.ok(!tech.some(({ logo }) => ["hpcl", "oil-india", "cipla"].includes(logo)));
});

test("Each recruiter has a name, and available marks are distinct local WebP files", async () => {
  const logos = new Set();
  for (const { logo, name } of pastRecruiters) {
    assert.ok(name.trim());
    if (!logo) continue;
    assert.match(logo, /^[a-z0-9-]+$/);
    assert.ok(!logos.has(logo), logo);
    logos.add(logo);
    const url = new URL(`../apps/web/public/images/recruiters/${logo}.webp`, import.meta.url);
    assert.equal((await sharp(fileURLToPath(url)).metadata()).format, "webp");
  }
});
