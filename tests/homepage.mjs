// Run against the original public site with npm run dev, then node --test tests/homepage.mjs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";

test("Public routes, old bookmarks, responsive navigation and directory interactions", async (t) => {
  const browser = await chromium.launch({ channel: process.env.CDC_BROWSER || "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ reducedMotion: "reduce", colorScheme: "light" });
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const base = process.env.CDC_WEB_URL ?? "http://localhost:3000/";
  const visit = async (path) => page.goto(new URL(path, base).href, { timeout: 30000 });
  const checkRoute = async (path, heading) => {
    await page.waitForURL((url) => url.pathname === path);
    await page.getByRole("heading", { level: 1, name: heading, exact: true }).waitFor();
    assert.equal(await page.locator("h1").count(), 1);
    await page
      .locator(`#main-nav a[href="${path}"][aria-current="page"]`)
      .waitFor({ state: "attached" });
    assert.match(await page.title(), /RGIPT/);
  };
  await visit("/");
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
  await checkRoute("/", "Career Development Cell");
  assert.equal(
    await page
      .locator(
        "#past-recruiters, #student-coordinators, #placement-highlights, #team, #placement-summary, #facilities",
      )
      .count(),
    0,
  );
  assert.equal(await page.locator("#selected-recruiters li").count(), 12);
  assert.equal(await page.locator('#selected-recruiters img[alt="KnowBe4"]').count(), 1);
  for (const id of ["about", "chairperson", "why-rgipt", "why-hire", "achievements"]) {
    assert.equal(await page.locator("#" + id).count(), 1);
  }

  await page.locator('.hero a[href="/students"]').click();
  await checkRoute("/students", "Prepare for placements");
  assert.equal(await page.locator('a[href="#student-coordinators"]').count(), 1);
  assert.equal(await page.locator('a[href$="/Placement-Policy.pdf"]').count(), 1);
  await page.locator('a[href="#student-coordinators"]').click();
  const firstEmail = await page
    .locator('#coordinator-results a[href^="mailto:"]')
    .first()
    .innerText();
  await page.locator("#student-coordinators").getByRole("searchbox").fill(firstEmail);
  assert.equal(await page.locator("#coordinator-results li").count(), 1);
  await page.locator('a[href="/team#jais-internships"]').click();
  await checkRoute("/team", "Meet the CDC team");
  const jais = page.locator("#jais-internships");
  assert.match(await jais.innerText(), /first-, second- and third-year B\.Tech students at Jais/);
  assert.equal(await jais.locator('a[href^="mailto:"]').count(), 7);
  assert.equal(await page.locator(".staff li").count(), 5);
  await page.locator('#main-nav a[href="/#about"]').click();
  await page.waitForURL(new URL("/#about", base).href);
  await page.locator('#main-nav a[href="/#about"][aria-current="location"]').waitFor();
  assert.equal(await page.locator("h2#about-title").innerText(), "What is the CDC?");
  assert.doesNotMatch(
    await page.locator("#achievements").textContent(),
    /\bCSE\b|computer science|placement brochure/i,
  );
  await brand.click();
  await checkRoute("/", "Career Development Cell");
  await page.locator('.hero a[href="/recruiters"]').click();
  await checkRoute("/recruiters", "Hire from RGIPT");
  assert.equal(await page.locator("#facilities li").count(), 3);
  await page.locator('a[href="#facilities"]').click();
  assert.ok(
    await page
      .locator("#facilities")
      .evaluate((el) => el.getBoundingClientRect().top < innerHeight),
  );
  const directory = page.locator("#past-recruiters");
  assert.doesNotMatch(
    await directory.textContent(),
    /\bCSE\b|computer science|placement brochure/i,
  );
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
  for (const width of [320, 390, 768, 991, 1280, 1440, 1850]) {
    await page.setViewportSize({ width, height: 820 });
    await checkRecruiterStyles();
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      String(width),
    );
  }
  await directory.scrollIntoViewIfNeeded();
  await page.locator(".site-header[data-pinned]").waitFor();
  assert.equal(await crest.evaluate((img) => getComputedStyle(img).opacity), "1");
  await page.setViewportSize({ width: 390, height: 820 });
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.locator('#main-nav a[href="/placements"]').click();
  await checkRoute("/placements", "Placement statistics");
  await page.waitForFunction(() => scrollY === 0);
  await page.getByRole("button", { name: "Open menu" }).waitFor();
  await page.locator("#placement-highlights").waitFor();
  assert.equal(await page.locator('#placements li a[href*=".pdf"]').count(), 6);
  assert.equal(await page.locator('#placements a[href*="Annual-Reports"]').count(), 0);
  assert.equal(await page.getByRole("link", { name: "RGIPT archive" }).count(), 1);
  await page.locator('header a[href="/#contact"]').click();
  await page.locator('header a[href="/#contact"][aria-current]').waitFor();
  for (const inbox of ["cdc_office", "chairman_cdc", "vicechairperson_cdc"]) {
    assert.equal(await page.locator(`#contact a[href="mailto:${inbox}@rgipt.ac.in"]`).count(), 1);
  }
  const arjun = page.locator('#contact a[href="tel:+918929521609"]');
  const karan = page.locator('#contact a[href="tel:+915352704811"]');
  assert.match(await arjun.innerText(), /Mobile[\s\S]*\(Dr\. Arjun Deo\)/);
  assert.match(await karan.innerText(), /Faculty office[\s\S]*\(Dr\. Karan Malik\)/);
  await brand.click();
  await page.waitForFunction(() => scrollY === 0 && location.hash === "");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("switch", { name: "Dark mode" }).click();
  await page.locator('#main-nav a[href="/students"]').click();
  await checkRoute("/students", "Prepare for placements");
  assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
  const shortcut = page.locator('a[href="#student-coordinators"]');
  assert.ok(
    (await shortcut.boundingBox()).y < (await page.locator(".students img").boundingBox()).y,
  );
  await shortcut.click();
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.locator('#main-nav a[href="/students"]').click();
  await page.waitForFunction(() => scrollY === 0 && location.hash === "");
  const footer = page.getByRole("contentinfo");
  assert.equal(await footer.getByRole("link", { name: "Campus map" }).count(), 1);
  await footer.getByRole("link", { name: "Back to top" }).click();
  await page.waitForFunction(() => scrollY === 0);
  await visit("/about");
  await page.waitForURL(new URL("/#about", base).href);
  for (const [bookmark, destination] of [
    ["recruiters", "/recruiters"],
    ["facilities", "/recruiters#facilities"],
    ["past-recruiters", "/recruiters#past-recruiters"],
    ["placements", "/placements"],
    ["placement-highlights", "/placements#placement-highlights"],
    ["students", "/students"],
    ["student-coordinators", "/students#student-coordinators"],
    ["team", "/team"],
    ["jais-internships", "/team#jais-internships"],
  ]) {
    await visit("/#" + bookmark);
    await page.waitForURL(new URL(destination, base).href);
    if (destination.includes("#")) {
      await page.waitForFunction((id) => {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        return top >= document.querySelector(".site-header").offsetHeight - 1 && top < innerHeight;
      }, bookmark);
    }
  }
  assert.deepEqual(errors, []);
});
