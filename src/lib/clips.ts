import { videoUrl } from "../content";

export type Clip = {
    src: string;
    // A still image shown until the video plays.
    still?: string;
    // Width divided by height, when known in advance.
    ratio?: number;
};

// Small copies of the 4K demos uploaded through /admin, which total 58 MB. Every upload gets a new pathname,
// so a replaced video stops matching here and plays from the upload instead.
const SMALL_COPIES: Record<string, { file: string; ratio: number }> = {
    "videos/1797338843940-pointwise-demo-v4-4k.mp4": { file: "pointwise", ratio: 16 / 10 },
    "videos/1797406607926-rag-agent-reel-4k.mp4": { file: "arxiv", ratio: 16 / 9 },
    "videos/1797338945440-kensal-house-demo-4k.mp4": { file: "chores", ratio: 16 / 10 },
    "videos/1797341390735-doomsday-demo-4k.mp4": { file: "doomsday", ratio: 16 / 9 },
};

export const clipFor = (path: string): Clip => {
    const small = SMALL_COPIES[path];
    if (!small) return { src: videoUrl(path) };
    return { src: `/media/${small.file}.mp4`, still: `/media/${small.file}.jpg`, ratio: small.ratio };
};

const STOPS = 8;

const columnColours = (image: CanvasImageSource, x: number, width: number, height: number) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = STOPS;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return null;
    context.drawImage(image, x, 0, width, height, 0, 0, 1, STOPS);
    const { data } = context.getImageData(0, 0, 1, STOPS);
    const colours = Array.from(
        { length: STOPS },
        (_, i) => `rgb(${data[i * 4]} ${data[i * 4 + 1]} ${data[i * 4 + 2]})`,
    );
    return `linear-gradient(${colours.join(", ")})`;
};

// Gradients that carry the picture's left and right edges on into the empty space beside it.
export const edgeGradients = (image: CanvasImageSource, width: number, height: number) => {
    const strip = Math.max(1, Math.round(width * 0.012));
    try {
        const left = columnColours(image, 0, strip, height);
        const right = columnColours(image, width - strip, strip, height);
        return left && right ? { left, right } : null;
    } catch {
        return null;
    }
};
