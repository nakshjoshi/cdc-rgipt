import { stat } from "node:fs/promises";
import { createReadStream } from "node:fs";
import { Readable } from "node:stream";
import { mediaFile, root, headers } from "@cdc/delivery";
export async function GET(
  request: Request,
  { params }: { params: Promise<{ key: string }> },
) {
  try {
    const { key } = await params;
    const path = await mediaFile(root(), key);
    if (!path) return new Response(null, { status: 404, headers });
    const { size } = await stat(path);
    const range = request.headers.get("range");
    const type = key.endsWith(".pdf")
      ? "application/pdf"
      : key.endsWith(".webp")
        ? "image/webp"
        : key.endsWith(".png")
          ? "image/png"
          : "image/jpeg";
    let start = 0,
      end = size - 1;
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (match?.[1]) {
        start = Number(match[1]);
        if (match[2]) end = Math.min(end, Number(match[2]));
      } else if (match?.[2]) start = Math.max(0, size - Number(match[2]));
      else start = size;
      if (start > end)
        return new Response(null, {
          status: 416,
          headers: { ...headers, "Content-Range": "bytes */" + size },
        });
    }
    const stream = Readable.toWeb(
      createReadStream(path, { start, end }),
    ) as ReadableStream;
    return new Response(stream, {
      status: range ? 206 : 200,
      headers: {
        ...headers,
        "Content-Type": type,
        "Accept-Ranges": "bytes",
        "Content-Length": String(end - start + 1),
        "Content-Disposition": 'inline; filename="' + key + '"',
        ...(range
          ? { "Content-Range": "bytes " + start + "-" + end + "/" + size }
          : {}),
      },
    });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
