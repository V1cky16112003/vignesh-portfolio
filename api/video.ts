import { get } from "@vercel/blob";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { isAuthed, json, unauthorized } from "./_auth.js";

const PREFIX = "videos/";
const MAX_BYTES = 500 * 1024 * 1024;

// GET ?p=videos/…: stream a project video. Range is forwarded so Safari can play and seek.
export async function GET(request: Request) {
    const path = new URL(request.url).searchParams.get("p") ?? "";
    if (!path.startsWith(PREFIX) || path.includes("..")) return json({ error: "Not found" }, 404);

    const range = request.headers.get("range");
    const result = await get(path, { access: "private", headers: range ? { range } : {} }).catch((error) => {
        console.error("Blob read failed", error);
        return null;
    });
    if (!result || result.statusCode !== 200) return json({ error: "Not found" }, 404);

    const headers = new Headers({
        "Content-Type": result.blob.contentType ?? "video/mp4",
        "Accept-Ranges": "bytes",
        // Each upload gets a unique pathname, so the bytes behind one never change.
        "Cache-Control": "public, max-age=31536000, immutable",
    });
    for (const name of ["content-length", "content-range", "etag"]) {
        const value = result.headers.get(name);
        if (value) headers.set(name, value);
    }
    return new Response(result.stream, { status: headers.has("content-range") ? 206 : 200, headers });
}

// POST: token exchange for direct browser-to-Blob uploads (videos exceed the 4.5 MB function body limit).
export async function POST(request: Request) {
    const body = (await request.json()) as HandleUploadBody;
    // The completion callback comes from Vercel and is verified by handleUpload; token requests must come from /admin.
    if (body.type === "blob.generate-client-token" && !isAuthed(request)) return unauthorized();

    try {
        return json(
            await handleUpload({
                body,
                request,
                onBeforeGenerateToken: async (pathname) => {
                    if (!pathname.startsWith(PREFIX)) throw new Error("Invalid path");
                    return {
                        allowedContentTypes: ["video/mp4", "video/webm", "video/quicktime"],
                        maximumSizeInBytes: MAX_BYTES,
                        addRandomSuffix: true,
                    };
                },
                onUploadCompleted: async () => {},
            }),
        );
    } catch (error) {
        return json({ error: (error as Error).message }, 400);
    }
}
