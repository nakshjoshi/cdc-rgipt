import { test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { chromium } from "playwright";
import { init, preview } from "./helpers.mjs";
import { createApp } from "../apps/api/server.ts";
import { publishDue } from "../apps/api/worker.ts";
test("desktop and mobile private workflow and signed-out public page", async (t) => {
  const { root, pool, password, close } = await init();
  t.after(close);
  const origin = "http://127.0.0.1:3296";
  const host = await preview(t, root, 3195);
  const api = createApp(pool, root, origin).listen(3296, "127.0.0.1");
  await once(api, "listening");
  t.after(() => api.close());
  const browser = await chromium.launch({
    channel: process.env.CDC_BROWSER || "chrome",
    headless: true,
  });
  t.after(() => browser.close());
  const failures = [];
  async function open(username, width) {
    const page = await browser.newPage({ viewport: { width, height: 870 } });
    page.setDefaultTimeout(6000);
    page.on("pageerror", (e) => failures.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error" && !m.text().includes("401"))
        failures.push(m.text());
    });
    await page.goto(origin);
    await page.getByLabel("Username").fill(username);
    await page.getByLabel("Password").fill(password);
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.getByRole("heading", { name: "Content" }).waitFor();
    return page;
  }
  const fit = async (p) =>
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      "no horizontal overflow on " + p.viewportSize().width,
    );
  const student = await open("student", 360);
  await student.getByRole("button", { name: "New draft" }).click();
  await student.getByLabel("Record ID").fill("sample-notice");
  await student.getByLabel("Title", { exact: true }).fill("Interview practice");
  await student
    .getByLabel("Registration or information link")
    .fill("https://www.rgipt.ac.in/");
  await student.getByLabel("Remove notice").fill("2099-06-21T10:00");
  await fit(student);
  await student.getByText("Save draft").click();
  await student.locator("summary").first().click();
  await student.getByText("Submit for review").click();
  await student.getByText("Submitted for review.").waitFor();
  const staff = await open("staff", 1280);
  await staff.locator("summary").first().click();
  await staff.getByText("Approve & Publish now").click();
  await staff.getByText("Queued for publication.").waitFor();
  assert.ok(await publishDue(pool, root));
  const page = await browser.newPage({ viewport: { width: 360, height: 820 } });
  await page.goto(host);
  await page.getByText("Interview practice").waitFor();
  await fit(page);
  assert.equal(await page.locator("input[type=password]").count(), 0);
  await staff.getByRole("button", { name: "Files" }).click();
  await staff.getByLabel("Record ID").fill("summer");
  await staff.locator("[type=file]").setInputFiles("apps/cms/public/rgipt.png");
  await staff.getByText("Upload privately").click();
  await staff
    .getByLabel("Private permission reference")
    .fill("File permission");
  await staff.getByRole("checkbox").check();
  await staff.getByText("Record clearance").click();
  await staff.getByText("Permission recorded for this version.").waitFor();
  await staff.getByRole("button", { name: "New draft" }).click();
  await staff.getByLabel("Content type").selectOption("posts");
  await staff.getByLabel("Record ID").fill("summer");
  await staff.getByLabel("Company").fill("Example");
  await staff.getByLabel("Programme").fill("Chemical Engineering");
  await staff.getByLabel("Approved file").selectOption({ index: 1 });
  await staff.getByLabel("Alternative text").fill("Class of 2027");
  await staff.getByText("Save draft").click();
  await staff.locator("summary").filter({ hasText: "Example" }).click();
  await staff.getByText("Submit for review").click();
  await staff.getByText("Submitted for review.").waitFor();
  const lead = await open("leadership", 390);
  await lead.locator("summary").filter({ hasText: "Example" }).click();
  await fit(lead);
  if (process.env.CDC_CAPTURE)
    await lead.screenshot({ path: "/tmp/cdc-review.png", fullPage: true });
  await lead.getByText("Approve & Publish now").click();
  await lead.getByText("Queued for publication.").waitFor();
  assert.ok(await publishDue(pool, root));
  await page.reload();
  await page.getByRole("heading", { name: "Example" }).waitFor();
  await staff.getByRole("button", { name: "New draft" }).click();
  for (const width of [360, 768, 1280]) {
    await staff.setViewportSize({ width, height: 880 });
    await staff.getByLabel("Content type").selectOption("coordinators");
    await fit(staff);
    if (process.env.CDC_CAPTURE && width === 1280)
      await staff.screenshot({
        path: "/tmp/cdc-workspace.png",
        fullPage: true,
      });
  }
  assert.deepEqual(failures, []);
});
