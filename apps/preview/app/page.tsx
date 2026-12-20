import { connection } from "next/server";
import { readRelease, root } from "@cdc/delivery";
import View from "./view";
export default async function Page() {
  await connection();
  const initial = await readRelease(root()).catch(() => null);
  return <View initial={initial} />;
}
