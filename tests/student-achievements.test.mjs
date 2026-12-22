import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { fileURLToPath } from "node:url";
import { achievements } from "../apps/web/content/student-achievements.ts";

test("The CSE brochure counts distinguish students, teams and startups", () => {
  assert.deepEqual(
    achievements.highlights.map(({ count, unit }) => [count, unit]),
    [
      [8, "teams"],
      [9, "students"],
      [4, "teams"],
      [4, "startups"],
    ],
  );
  const details = achievements.topics.flatMap(({ points }) => points).join(" ");
  for (const name of ["Kanpur", "Amritapuri", "XROS", "MITACS", "Harvard", "Flipkart"]) {
    assert.ok(details.includes(name), name);
  }
});

test("All four photos from the achievement pages are distinct, locally available WebPs", async () => {
  const { photos } = achievements;
  assert.equal(photos.length, 4);
  assert.equal(new Set(photos.map((photo) => photo.src)).size, photos.length);
  for (const photo of photos) {
    assert.match(photo.src, /^\/images\/achievements\/[a-z0-9-]+\.webp$/);
    assert.ok(photo.alt.trim());
    const file = new URL("../apps/web/public" + photo.src, import.meta.url);
    const { format, width, height } = await sharp(fileURLToPath(file)).metadata();
    assert.equal(format, "webp");
    assert.deepEqual([width, height], [photo.width, photo.height]);
  }
});
