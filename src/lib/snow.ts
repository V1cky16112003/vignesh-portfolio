// Sparse snow on a coarse grid, falling one cell at a time and staying off the text.

type Flake = { x: number; y: number; speed: number; sway: number; big: boolean };
type Box = { left: number; top: number; right: number; bottom: number };

export type SnowPlace = {
    // "page" follows the scrolling front page. "pane" fills its parent and keeps clear of the open chat's column.
    kind: "page" | "pane";
    // Selector for the text that flakes must not cross.
    avoid: string;
};

const CELL = 8.5;
const AREA_PER_FLAKE = 6900;
const FRAME_MS = 90;
const COLUMN = 752;
const BAR = 44;

export const startSnow = (canvas: HTMLCanvasElement, { kind, avoid }: SnowPlace) => {
    const host = canvas.parentElement as HTMLElement;
    const context = canvas.getContext("2d") as CanvasRenderingContext2D;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onPage = kind === "page";
    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    let texts: Box[] = [];
    let falling = true;
    let last = 0;
    let frame = 0;

    const newFlake = (y: number): Flake => ({
        x: Math.floor((Math.random() * width) / CELL),
        y,
        speed: 1.1 + Math.random() * 2.6,
        sway: Math.random() * 9,
        big: Math.random() < 0.22,
    });

    const measure = () => {
        const origin = host.getBoundingClientRect();
        texts = [...host.querySelectorAll(avoid)]
            .map((element) => element.getBoundingClientRect())
            .filter((r) => r.width)
            .map((r) => ({
                left: r.left - origin.left - 8,
                top: r.top - origin.top - 5,
                right: r.right - origin.left + 8,
                bottom: r.bottom - origin.top + 5,
            }));
    };

    const overText = (x: number, y: number) => {
        if (host.closest("[data-view=chat]")) return Math.abs(x - width / 2) < Math.min(COLUMN, width - 20) / 2 + 18;
        const pageY = y + (onPage ? window.scrollY : 0);
        return texts.some((t) => x > t.left && x < t.right && pageY > t.top && pageY < t.bottom);
    };

    const draw = () => {
        context.clearRect(0, 0, width, height);
        if (!falling) return;
        for (const flake of flakes) {
            const x = (flake.x + Math.round(Math.sin(flake.y / 7 + flake.sway) * 1.2)) * CELL;
            const y = Math.floor(flake.y) * CELL;
            if ((!onPage && y < BAR) || overText(x, y)) continue;
            context.fillStyle = flake.big ? "#74736d" : "#5d5c57";
            const side = flake.big ? 3 : 2;
            context.fillRect(x, y, side, side);
        }
    };

    const refresh = () => {
        const w = onPage ? document.documentElement.clientWidth : host.clientWidth;
        const h = onPage ? window.innerHeight : host.clientHeight;
        // Nothing to draw while the parent is hidden.
        if (!host.clientWidth || !w || !h) return;
        if (w !== width || h !== height) {
            [width, height] = [w, h];
            const density = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = width * density;
            canvas.height = height * density;
            context.setTransform(density, 0, 0, density, 0, 0);
            const count = Math.round((width * height) / AREA_PER_FLAKE);
            flakes = Array.from({ length: count }, () => newFlake((Math.random() * height) / CELL));
        }
        measure();
        draw();
    };

    const tick = (now: number) => {
        frame = requestAnimationFrame(tick);
        if (now - last < FRAME_MS || document.hidden || !falling || !host.clientWidth) return;
        const seconds = Math.min(0.3, (now - last) / 1000);
        last = now;
        flakes.forEach((flake, i) => {
            flake.y += flake.speed * seconds;
            if (flake.y * CELL > height) flakes[i] = newFlake(onPage ? 0 : 5);
        });
        draw();
    };

    const observer = new ResizeObserver(refresh);
    observer.observe(host);
    window.addEventListener("resize", refresh);
    if (onPage) window.addEventListener("scroll", draw, { passive: true });
    if (!calm.matches) frame = requestAnimationFrame(tick);
    document.fonts?.ready.then(refresh);
    refresh();

    return {
        refresh,
        set: (on: boolean) => {
            falling = on;
            draw();
        },
        stop: () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
            window.removeEventListener("resize", refresh);
            window.removeEventListener("scroll", draw);
        },
    };
};
