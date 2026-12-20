import { readRelease, root, headers } from "@cdc/delivery";
export async function GET() {
  try {
    return Response.json(await readRelease(root()), { headers });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
