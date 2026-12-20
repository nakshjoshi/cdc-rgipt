import { storeRelease } from "../packages/delivery/index.ts";
import { mkdir, access } from "node:fs/promises";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

export async function fixture(dir) {
  const folder = join(dir, "objects");
  await mkdir(folder, { recursive: true });
  const posts = [];
  for (const [id, programme, color] of [
    ["orbit-design", "Design Engineering", "#184ed4"],
    ["orbit-energy", "Energy Systems", "#04765b"],
  ]) {
    const svg = `<svg width="800" height="800" xmlns="http://www.w3.org/2000/svg"><rect fill="${color}" width="800" height="800"/><g fill="none" stroke="white" stroke-opacity=".23" stroke-width="4">${Array.from({ length: 10 }, (_, i) => `<ellipse cx="660" cy="150" rx="310" ry="146" transform="rotate(${i * 12} 660 150)"/>`).join("")}</g><g fill="white" font-family="sans-serif"><text x="60" y="95" font-size="28" letter-spacing="4">CDC / SAMPLE</text><text x="56" y="427" font-weight="bold" font-size="76">Orbit Works</text><text x="60" y="506" font-size="46">${programme}</text><text x="60" y="701" font-size="28">Placement announcement · Test data</text></g></svg>`;
    const original = id + ".jpg",
      thumb = id + "-thumb.webp";
    await sharp(Buffer.from(svg)).jpeg().toFile(join(folder, original));
    await sharp(Buffer.from(svg))
      .resize(144)
      .webp()
      .toFile(join(folder, thumb));
    posts.push({
      id,
      company: "Orbit Works",
      programme,
      alt: "Orbit Works · " + programme,
      original,
      thumb,
    });
  }
  await storeRelease(dir, {
    schema: 1,
    id: "sample-v1",
    posts,
    contacts: [
      {
        id: "demo",
        name: "Demo Coordinator",
        email: "demo@example.invalid",
        phone: "+1 202 555 0101",
        privatePhone: "PRIVATE-101",
      },
    ],
  });
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dir = resolve(process.env.CDC_ROOT || ".cdc-preview");
  try {
    await access(join(dir, "active.json"));
    await mkdir(join(dir, "restored"), { recursive: true, mode: 0o700 });
    console.log("Keeping the existing preview and its withdrawals.");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    await fixture(dir);
  }
}
