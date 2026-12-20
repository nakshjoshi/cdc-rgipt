import { inbox, notice, type Release } from "@cdc/delivery";
import { Problem } from "./policy.ts";
import type { Client } from "./db.ts";
export type Item = {
  section: string;
  key: string;
  data: Record<string, unknown>;
};
export function routine(item: Item) {
  return (
    item.section === "notices" &&
    notice.omit({ id: true }).safeParse(item.data).success
  );
}
export function validate(item: Item, at: Date) {
  const { section, data } = item;
  if (section === "notices") {
    const n = notice.omit({ id: true }).parse(data);
    if (n.deadline && Date.parse(n.deadline) > Date.parse(n.expires))
      throw new Problem(422, "The deadline must be before expiry.");
    if (Date.parse(n.deadline || n.expires) <= at.getTime())
      throw new Problem(422, "This notice has expired.");
    return;
  }
  if (section === "contact") {
    inbox.omit({ id: true }).parse(data);
    return;
  }
  throw new Problem(422, "This content type is not available.");
}
export async function project(
  db: Client,
  root: string,
  release: Release,
  item: Item,
) {
  const { section, key, data } = item;
  if (section === "notices")
    release.notices = [
      notice.parse({ ...data, id: key }),
      ...release.notices.filter((n) => n.id !== key),
    ];
  else if (section === "contact")
    release.inboxes = [
      inbox.parse({ ...data, id: key }),
      ...release.inboxes.filter((n) => n.id !== key),
    ];
  else throw new Problem(422, "Invalid section.");
}
