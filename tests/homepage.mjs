// Run against the original public site with npm run dev, then node --test tests/homepage.mjs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";

test("Bilingual homepage, campus media, section links and placement archive", async (t) => {
  const browser = await chromium.launch({ channel: process.env.CDC_BROWSER || "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ reducedMotion: "reduce", colorScheme: "light" });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(process.env.CDC_WEB_URL ?? "http://localhost:3000/", { timeout: 30000 });
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator('[lang="hi"]').count(), 1);
  const brand = page.getByRole("link", { name: "RGIPT Career Development Cell home" });
  const crest = brand.locator('img[src="/images/rgipt.png"]');
  assert.equal(await brand.innerText(), "CDC");
  await crest.waitFor({ state: "attached" });
  assert.equal(await crest.evaluate((img) => getComputedStyle(img).opacity), "0");
  assert.equal(
    await page.getByRole("heading", { level: 1, name: "Career Development Cell" }).count(),
    1,
  );
  const gallery = page.locator(".hero figure");
  if (await gallery.locator("video").count()) {
    assert.ok(await gallery.locator("video").getAttribute("poster"));
    assert.ok(await gallery.locator("video").evaluate((v) => v.paused && v.muted));
  } else if ((await gallery.locator("img").count()) > 1) {
    await gallery.getByRole("button", { name: "Play slideshow" }).waitFor();
    const active = gallery.locator('img[aria-hidden="false"]');
    const sources = await gallery
      .locator("img")
      .evaluateAll((photos) => photos.map((photo) => photo.src));
    assert.equal(new Set(sources).size, sources.length);
    const next = gallery.getByRole("button", { name: "Next campus photo" });
    for (const src of sources) {
      assert.equal(await active.evaluate((photo) => photo.src), src);
      await active.evaluate((photo) => photo.decode());
      await next.click();
    }
    assert.equal(await active.evaluate((photo) => photo.src), sources[0]);
    await next.press("ArrowLeft");
    assert.equal(await active.evaluate((photo) => photo.src), sources.at(-1));
    await gallery.getByRole("button", { name: "Play slideshow" }).click();
    await gallery.getByRole("button", { name: "Pause slideshow" }).click();
  }
  assert.equal(await page.locator('a[href="#student-coordinators"]').count(), 1);
  assert.equal(await page.locator('a[href$="/Placement-Policy.pdf"]').count(), 1);
  const jais = page.locator("#jais-internships");
  assert.match(await jais.innerText(), /first-, second- and third-year B\.Tech students at Jais/);
  assert.equal(await jais.locator('a[href^="mailto:"]').count(), 7);
  const directory = page.locator("#past-recruiters");
  for (const section of [page.locator("#achievements"), directory]) {
    assert.doesNotMatch(
      await section.textContent(),
      /\bCSE\b|computer science|placement brochure/i,
    );
  }
  const sector = (name) => directory.getByRole("button", { name, exact: true });
  const season = directory.getByRole("combobox", { name: "Recruiter placement season" });
  const search = directory.getByRole("searchbox");
  const items = directory.getByRole("listitem");
  const nextPage = sector("Next recruiters");
  const featured = async () => items.evaluateAll((tiles) => tiles.map((tile) => tile.title));
  const checkRecruiterStyles = async () => {
    assert.ok((await search.boundingBox()).height >= 44);
    assert.ok((await season.boundingBox()).height >= 44);
    assert.ok((await sector("Technology").boundingBox()).height >= 44);
    assert.equal(
      await directory
        .getByRole("group", { name: "Recruiter sector" })
        .evaluate((group) => getComputedStyle(group).display),
      "flex",
    );
    assert.equal(
      await directory
        .getByRole("group", { name: "Recruiter logos" })
        .evaluate((group) => getComputedStyle(group).overflowX),
      "auto",
    );
  };
  assert.ok((await featured()).includes("KnowBe4"));
  const readAll = async () => {
    const result = [];
    do {
      result.push(...(await featured()));
      if (!(await nextPage.count()) || (await nextPage.isDisabled())) break;
      const first = await items.first().getAttribute("title");
      await nextPage.click();
      await directory
        .locator('ul[aria-hidden="false"] li')
        .first()
        .and(directory.locator(`li:not([title="${first}"])`))
        .waitFor();
    } while (result.length < 200);
    assert.equal(new Set(result).size, result.length);
    return result;
  };
  await sector("Technology").click();
  const opening = await featured();
  assert.equal(opening[11], "KnowBe4");
  assert.ok(opening.includes("Tata Consultancy Services") && opening.includes("Flipkart"));
  assert.ok(!opening.includes("Clarity"));
  const track = directory.getByRole("group", { name: "Recruiter logos" });
  await track.press("ArrowRight");
  await sector("Previous recruiters").waitFor();
  await page.waitForFunction(() =>
    document.querySelector('[aria-label="Previous recruiters"]:enabled'),
  );
  await track.press("Home");
  await page.waitForFunction(() =>
    document.querySelector('[aria-label="Previous recruiters"]:disabled'),
  );
  const tech = await readAll();
  assert.ok(tech.includes("Clarity") && tech.includes("KnowBe4") && tech.includes("Algo8"));
  assert.ok(!tech.includes("HPCL"));
  await season.selectOption("2026–27");
  assert.equal(await sector("Technology").getAttribute("aria-pressed"), "true");
  await search.fill("KnowBe4");
  assert.equal(await items.count(), 1);
  await season.selectOption("2025–26");
  assert.equal(await items.count(), 0);
  await directory.getByRole("button", { name: "Reset filters" }).click();
  assert.equal(await season.inputValue(), "");
  assert.equal(await search.inputValue(), "");
  await sector("Public sector").click();
  await search.fill("IOCL");
  assert.equal(await items.count(), 1);
  assert.equal(await items.first().getAttribute("title"), "IndianOil");
  await sector("Clear recruiter search").click();
  await season.selectOption("2026–27");
  assert.deepEqual(await readAll(), ["HPCL"]);
  await sector("All").click();
  assert.equal((await readAll()).length, 38);
  await season.selectOption("2025–26");
  assert.equal((await readAll()).length, 61);
  await season.selectOption("");
  await checkRecruiterStyles();
  await track.press("End");
  await directory.locator('[aria-label="Next recruiters"]:disabled').waitFor();
  await checkRecruiterStyles();
  await track.press("Home");
  await directory.locator('[aria-label="Previous recruiters"]:disabled').waitFor();
  await page.locator(".brand").click();
  for (const width of [320, 390, 768, 991, 1280, 1440, 1850]) {
    await page.setViewportSize({ width, height: 820 });
    await checkRecruiterStyles();
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      String(width),
    );
    const menu = page.getByRole("button", { name: "Open menu" });
    if (await menu.isVisible()) await menu.click();
    await page.locator('#main-nav a[href="#placements"]').click();
    await page
      .locator('#main-nav a[href="#placements"][aria-current]')
      .waitFor({ state: "attached" });
    assert.equal(await crest.evaluate((img) => getComputedStyle(img).opacity), "1");
    await page.locator(".brand").click();
    await page.waitForFunction(() => scrollY === 0);
    await page.locator(".site-header:not([data-pinned])").waitFor();
  }
  assert.equal(await page.locator('#placements li a[href*=".pdf"]').count(), 6);
  assert.equal(await page.locator('#placements a[href*="Annual-Reports"]').count(), 0);
  assert.equal(await page.getByRole("link", { name: "RGIPT archive" }).count(), 1);
  await page.locator('header a[href="#contact"]').click();
  await page.locator('header a[href="#contact"][aria-current]').waitFor();
  for (const inbox of ["cdc_office", "chairman_cdc", "vicechairperson_cdc"]) {
    assert.equal(await page.locator(`#contact a[href="mailto:${inbox}@rgipt.ac.in"]`).count(), 1);
  }
  const footer = page.getByRole("contentinfo");
  assert.equal(await footer.getByRole("link", { name: "Campus map" }).count(), 1);
  await footer.getByRole("link", { name: "Back to top" }).click();
  await page.waitForFunction(() => scrollY === 0);
  assert.deepEqual(errors, []);
});
