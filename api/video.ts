import { get, issueSignedToken } from "@vercel/blob";
import { handleUploadPresigned, type HandleUploadPresignedBody } from "@vercel/blob/client";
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

const TYPES = ["video/mp4", "video/webm", "video/quicktime"];

// POST: presigned URL for direct browser-to-Blob uploads (videos exceed the 4.5 MB function body limit).
// Presigned, not handleUpload: the store authenticates with OIDC and has no read-write token to sign client tokens.
export async function POST(request: Request) {
    const body = (await request.json()) as HandleUploadPresignedBody;
    // Completion callbacks come from Vercel and are signature-checked; URL requests must come from /admin.
    if (body.type === "blob.generate-presigned-url" && !isAuthed(request)) return unauthorized();

    try {
        return json(
            await handleUploadPresigned({
                body,
                request,
                getSignedToken: async (pathname) => {
                    if (!pathname.startsWith(PREFIX) || pathname.includes("..")) throw new Error("Invalid path");
                    const token = await issueSignedToken({
                        pathname,
                        operations: ["put"],
                        allowedContentTypes: TYPES,
                        maximumSizeInBytes: MAX_BYTES,
                    });
                    return {
                        token,
                        urlOptions: { allowedContentTypes: TYPES, maximumSizeInBytes: MAX_BYTES },
                    };
                },
            }),
        );
    } catch (error) {
        return json({ error: (error as Error).message }, 400);
    }
}
