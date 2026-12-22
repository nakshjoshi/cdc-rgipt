import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { campuses, chairMessage, reasons } from "../apps/web/content/about.ts";
import { campusMedia, navigation } from "../apps/web/content/campus.ts";

test("About appears between the welcome and recruiter sections", () => {
  assert.deepEqual(
    navigation.slice(0, 3).map(({ id }) => id),
    ["home", "about", "recruiters"],
  );
});

test("The proposed Chairperson’s message is marked for review", () => {
  assert.equal(chairMessage.status, "Draft for review");
  assert.ok(chairMessage.paragraphs.length > 0);
  assert.ok(chairMessage.paragraphs.every((text) => text.trim()));
});

test("The campus backdrop has a local photo even when a video cannot play", () => {
  const photos = campusMedia.kind === "slideshow" ? campusMedia.photos : [campusMedia.poster];
  assert.ok(photos.length);
  for (const photo of photos) {
    assert.ok(photo.alt && photo.caption);
    assert.ok(existsSync(new URL("../apps/web/public" + photo.src, import.meta.url)));
  }
});

test("Hiring covers energy and CSE, with campus-specific facilities", () => {
  const text = reasons.map(({ title, detail }) => title + " " + detail).join(" ");
  for (const subject of ["energy", "chemical", "petroleum", "CSE"]) {
    assert.match(text, new RegExp(subject, "i"));
  }
  assert.match(campuses.find((site) => site.name === "Jais").description, /programming/i);
  assert.match(campuses.find((site) => site.name === "Bengaluru").description, /IT lab/i);
});

test("Campus facilities have distinct local photographs and official source links", () => {
  assert.deepEqual(campuses.map((campus) => campus.name).sort(), [
    "Bengaluru",
    "Jais",
    "Sivasagar",
  ]);
  assert.equal(new Set(campuses.map((campus) => campus.photo)).size, campuses.length);
  for (const campus of campuses) {
    assert.ok(campus.alt && campus.description);
    assert.ok(existsSync(new URL("../apps/web/public" + campus.photo, import.meta.url)));
    assert.match(campus.link, /^https:\/\/(www\.)?rgipt\.ac\.in\//);
  }
});
