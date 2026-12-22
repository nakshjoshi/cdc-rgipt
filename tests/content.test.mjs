import { strict as assert } from "node:assert";
import { existsSync } from "node:fs";
import test from "node:test";
import {
  bengaluruReport,
  chairMailbox,
  jaisDepartmentCoordinators,
  staff,
  viceChairMailbox,
} from "../apps/web/content/campus.ts";
import { branchNames, coordinators, departmentNames } from "../apps/web/content/coordinators.ts";
import { highlights } from "../apps/web/content/highlights.ts";
import { percentage, placementReports } from "../apps/web/content/placements.ts";

test("Placement fields reconcile with each published student cohort", () => {
  assert.equal(new Set(placementReports.map((r) => r.season)).size, placementReports.length);
  assert.equal(new Set(placementReports.map((r) => r.pdf)).size, placementReports.length);
  for (const report of placementReports) {
    assert.match(report.pdf, /^https:\/\/(www\.)?rgipt\.ac\.in\/.+\.pdf$/i);
    const { fields, season } = report;
    assert.equal(new Set(fields.map((row) => row.field)).size, fields.length, season);
    if (report.basis === "Employer rows") {
      assert.equal(report.cohort, undefined, season);
      for (const row of fields) {
        if (row.placed < 10) {
          assert.equal(row.averageCTC, undefined, season);
          assert.equal(row.medianCTC, undefined, season);
        }
      }
    } else {
      assert(
        fields.every((row) => row.placed >= 0 && row.placed <= row.cohort),
        season,
      );
      assert.equal(
        fields.reduce((sum, row) => sum + row.placed, 0),
        report.placed,
        season,
      );
      assert.equal(
        fields.reduce((sum, row) => sum + row.cohort, 0),
        report.cohort,
        season,
      );
    }
  }
});

test("The 2024–25 PDF rate stays distinct from the calculated rate and Bengaluru report", () => {
  const report = placementReports.find((r) => r.season === "2024–25");
  assert.equal(report.publishedRate, 74);
  assert.equal(percentage(report.placed, report.cohort), "73.4%");
  assert.equal(percentage(0, 0), "—");
  if (bengaluruReport.season === report.season) {
    assert.equal(percentage(bengaluruReport.placed, bengaluruReport.eligible), "64.2%");
  }
});

test("Historic field totals match the employer rows in the original reports", () => {
  for (const [season, expected] of [
    ["2021–22", 104],
    ["2022–23", 97],
    ["2023–24", 82],
  ]) {
    const report = placementReports.find((r) => r.season === season);
    assert.equal(report.basis, "Employer rows");
    assert.equal(
      report.fields.reduce((sum, row) => sum + row.placed, 0),
      expected,
      season,
    );
  }
});

test("Each placement announcement has its own poster, thumbnail and alternative text", () => {
  assert(highlights.length);
  assert.equal(new Set(highlights.map((item) => item.id)).size, highlights.length);
  for (const item of highlights) {
    assert(item.alt.trim() && item.programme.trim());
    for (const suffix of [".jpg", "-thumb.webp"]) {
      const path = `../apps/web/public/images/placements/${item.id}${suffix}`;
      assert(existsSync(new URL(path, import.meta.url)), path);
    }
  }
});

test("CDC leadership uses role mailboxes while Jais retains its department contact", () => {
  const recipients = (email) =>
    staff.filter((person) => person.email === email).map((person) => person.name);
  assert.deepEqual(recipients(chairMailbox), ["Dr. Jaya Srivastava"]);
  assert.deepEqual(recipients(viceChairMailbox), ["Dr. Arjun Deo", "Dr. Karan Malik"]);
  assert.equal(
    jaisDepartmentCoordinators.find((person) => person.role === "Chemical Engineering")?.email,
    "kmallik@rgipt.ac.in",
  );
});

test("The directory has usable public contact routes and local portraits", () => {
  const people = [...staff, ...coordinators];
  assert.equal(new Set(staff.map((person) => person.name)).size, staff.length);
  const emails = people.map((person) => person.email);
  const duplicates = emails.filter((email, index) => emails.indexOf(email) !== index);
  assert.deepEqual(duplicates, [viceChairMailbox]);
  for (const person of people) {
    assert.match(person.email, /^[^\s@]+@rgipt\.ac\.in$/);
    if (person.photo) {
      assert(
        existsSync(new URL(`../apps/web/public/images/${person.photo}.webp`, import.meta.url)),
      );
    }
  }
  for (const coordinator of coordinators) {
    assert.match(coordinator.phone.replaceAll(" ", ""), /^\+91\d{10}$/);
    assert(departmentNames[coordinator.department]);
    assert(branchNames[coordinator.branch]);
    if (coordinator.department === "CE") {
      assert.equal(branchNames[coordinator.branch], "Chemical Engineering");
    }
  }
});
