// The dinosaur. It rolls three snowballs into a snowman, on top of the chat door or the message box.
// There is one of it for the whole site, so it can jump from one place to the other.

const WIDTH = 65;
const HEIGHT = 28;

// One letter is one pixel. K is the eye, which closes in a blink. It faces left, towards the snowman.
const COLOURS: Record<string, string> = {
    G: "#56b46a",
    S: "#2f7f49",
    L: "#d5efb4",
    K: "#10151c",
    n: "#2b6b3e",
};
const BODY = [
    "..GGGGGG.....",
    ".GGGGGGGGS...",
    ".GGKGGGGG....",
    "nGGGGGGGGGS..",
    "GGGGGGGGGG...",
    ".nnnnGGGGGS..",
    "....LLGGGG...",
    "..GGLLLGGGS..",
    "....LLLGGGG.S",
    "....LLLGGGGGG",
    "....LLLGGGGG.",
    "....GLLGGGG..",
];
const FEET = ["....GG..GG...", "...GG....GG.."];

const SNOWMAN_X = 33;
const BALLS = [
    { x: SNOWMAN_X, y: HEIGHT - 5, r: 5 },
    { x: SNOWMAN_X, y: HEIGHT - 11, r: 4 },
    { x: SNOWMAN_X, y: HEIGHT - 16, r: 3 },
];
const ROLL_MS = [1700, 1250, 1000];
const WORK_X = 41;
const REST_X = 39;

type Pose = {
    step?: number;
    flip?: boolean;
    blink?: boolean;
    // How far the dinosaur is off the ground, and how far the hat has lifted.
    hop?: number;
    hat?: number;
    ball?: { x: number; y: number; r: number };
};

const arc = (k: number) => Math.sin(k * Math.PI);

const createBuddy = () => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const element = document.createElement("button");
    element.type = "button";
    element.id = "buddy";
    element.setAttribute("aria-label", "Pet the dinosaur");
    const canvas = document.createElement("canvas");
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    element.append(canvas);
    const context = canvas.getContext("2d") as CanvasRenderingContext2D;

    let host: Element | null = null;
    let flight: Animation | null = null;
    // Snowballs placed so far. The fourth step is the face and hat.
    let built = 0;
    // Each act takes a new number, and an older act stops when it sees that.
    let act = 0;
    let busy = false;

    const pixel = (x: number, y: number, w: number, h: number, colour: string) => {
        context.fillStyle = colour;
        context.fillRect(Math.round(x), Math.round(y), w, h);
    };

    const drawBall = ({ x: cx, y: cy, r }: { x: number; y: number; r: number }) => {
        const reach = (r + 0.35) ** 2;
        for (let y = -Math.ceil(r); y <= r; y++)
            for (let x = -Math.ceil(r); x <= r; x++) {
                if (x * x + y * y > reach || cy + y >= HEIGHT) continue;
                pixel(cx + x, cy + y, 1, 1, x - y * 0.35 < -r * 0.38 ? "#c3d8ef" : "#edf3fb");
            }
    };

    const drawFace = (lift: number) => {
        pixel(SNOWMAN_X - 2, HEIGHT - 17, 1, 1, "#10151c");
        pixel(SNOWMAN_X + 1, HEIGHT - 17, 1, 1, "#10151c");
        pixel(SNOWMAN_X + 2, HEIGHT - 16, 3, 1, "#ef8a4a");
        pixel(SNOWMAN_X, HEIGHT - 11, 1, 1, "#5a6570");
        pixel(SNOWMAN_X, HEIGHT - 9, 1, 1, "#5a6570");
        pixel(SNOWMAN_X - 3, HEIGHT - 20 - lift, 7, 1, "#77776f");
        pixel(SNOWMAN_X - 2, HEIGHT - 24 - lift, 5, 4, "#55554d");
    };

    const draw = (x: number, { step = 0, flip, blink, hop = 0, hat = 0, ball }: Pose = {}) => {
        context.clearRect(0, 0, WIDTH, HEIGHT);
        BALLS.slice(0, built).forEach(drawBall);
        if (built > 3) drawFace(Math.min(3, hat));
        if (ball) drawBall(ball);
        [...BODY, FEET[step]].forEach((row, j) =>
            [...row].forEach((letter, i) => {
                if (letter === ".") return;
                const colour = COLOURS[blink && letter === "K" ? "G" : letter];
                pixel(x + (flip ? row.length - 1 - i : i), HEIGHT - 13 - hop + j, 1, 1, colour);
            }),
        );
    };

    const play = async (ms: number, id: number, paint: (k: number) => void) => {
        const started = performance.now();
        for (let k = 0; k < 1;) {
            await new Promise(requestAnimationFrame);
            if (id !== act) return false;
            k = Math.min(1, (performance.now() - started) / ms);
            paint(k);
        }
        return true;
    };
    const begin = () => {
        busy = true;
        return ++act;
    };
    const rest = (id: number) => {
        if (id !== act) return;
        busy = false;
        draw(REST_X);
    };

    const cheer = async (times = 1) => {
        if (built < 4) return;
        const id = begin();
        for (let i = 0; i < times && !calm.matches; i++)
            if (!(await play(330, id, (k) => draw(REST_X, { hop: Math.round(arc(k) * 4) })))) return;
        rest(id);
    };

    const build = async () => {
        const id = begin();
        if (calm.matches) {
            built = 4;
            rest(id);
            return;
        }
        for (const [n, { x, y, r }] of BALLS.entries()) {
            const start = WIDTH + 2;
            const back = (k: number) =>
                draw(WORK_X + k * (WIDTH - WORK_X), { step: Math.floor(k * 6) % 2, flip: true });
            if (n && !(await play(520, id, back))) return;

            const push = (k: number) => {
                const at = start + (WORK_X - start) * k;
                const size = Math.max(1, Math.round(r * Math.min(1, 0.25 + k * 0.8)));
                draw(at, {
                    step: Math.floor((k * ROLL_MS[n]) / 130) % 2,
                    ball: { x: Math.round(at - size - 1), y: HEIGHT - size, r: size },
                });
            };
            if (!(await play(ROLL_MS[n], id, push))) return;

            const x0 = Math.round(WORK_X - r - 1);
            const y0 = HEIGHT - r;
            const lift = (k: number) => {
                const hop = n ? arc(k) * 4 : 0;
                draw(WORK_X, {
                    hop,
                    ball: { x: Math.round(x0 + (x - x0) * k), y: Math.round(y0 + (y - y0) * k - hop), r },
                });
            };
            if (!(await play(n ? 300 : 120, id, lift))) return;
            built = n + 1;
            draw(WORK_X);
        }
        const step = (k: number) => draw(WORK_X - (WORK_X - REST_X) * k, { step: Math.floor(k * 4) % 2 });
        if (!(await play(420, id, step))) return;
        built = 4;
        cheer(2);
    };

    // Three stomps, each one bouncing the snowman's hat.
    const stomp = async () => {
        if (built < 4 || calm.matches) return;
        const id = begin();
        for (let i = 0; i < 3; i++) {
            const jump = (k: number) => draw(REST_X, { step: i % 2, hop: Math.round(arc(k) * 3) });
            const bounce = (k: number) => draw(REST_X, { hat: Math.round(arc(k) * 3) });
            if (!(await play(210, id, jump)) || !(await play(260, id, bounce))) return;
        }
        rest(id);
    };

    element.addEventListener("click", stomp);
    setInterval(() => {
        if (built < 4 || busy || calm.matches || document.hidden) return;
        draw(REST_X, { blink: true });
        setTimeout(() => busy || draw(REST_X), 130);
    }, 3400);

    const land = () => {
        flight = null;
        element.classList.remove("fly");
        element.removeAttribute("style");
        host?.append(element);
    };

    return {
        element,
        cheer,
        isResting: () => built === 4 && !busy,
        // Sits down in a new place. The first time, it also starts on the snowman.
        sit: (place: Element) => {
            const arrived = !host;
            host = place;
            flight?.cancel();
            land();
            if (arrived) build();
        },
        // Jumps to where it now sits from the place it was in before.
        jumpFrom: (from: DOMRect) => {
            const to = element.getBoundingClientRect();
            if (calm.matches || !from.width || !to.width) return;
            const x = to.left - from.left;
            const y = to.top - from.top;
            const scale = to.width / from.width;
            element.classList.add("fly");
            Object.assign(element.style, {
                left: `${from.left}px`,
                top: `${from.top}px`,
                width: `${from.width}px`,
                height: `${from.height}px`,
            });
            document.body.append(element);
            const jump = element.animate(
                [
                    { transform: "none", easing: "cubic-bezier(.2, .6, .5, 1)" },
                    {
                        transform: `translate(${x * 0.55}px, ${Math.min(0, y) - 70}px) scale(${(1 + scale) / 2})`,
                        offset: 0.5,
                        easing: "cubic-bezier(.5, 0, .8, .5)",
                    },
                    { transform: `translate(${x}px, ${y}px) scale(${scale})` },
                ],
                { duration: 720 },
            );
            flight = jump;
            jump.finished.then(
                () => {
                    if (flight !== jump) return;
                    land();
                    cheer();
                },
                () => undefined,
            );
        },
    };
};

export const buddy = createBuddy();
