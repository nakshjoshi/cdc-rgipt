import { readFile } from "node:fs/promises";
import { mediaFile, root, headers } from "@cdc/delivery";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ key: string }> },
) {
  try {
    const { key } = await params;
    const path = await mediaFile(root(), key);
    if (!path) return new Response(null, { status: 404, headers });
    const type = key.endsWith(".webp") ? "image/webp" : "image/jpeg";
    return new Response(new Uint8Array(await readFile(path)), {
      headers: { ...headers, "Content-Type": type },
    });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
