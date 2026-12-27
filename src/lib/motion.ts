// Shared movement: the door and the project tiles open into the thing behind them.

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
export const isCalm = () => reduced.matches;

export const SWING = "cubic-bezier(.5, .05, .15, 1)";
const TILE_CORNER = "16px";
const OPEN_MS = 640;
const CLOSE_MS = 340;

const cut = (outer: DOMRect, inner: DOMRect, corner: string) =>
    `inset(${inner.top - outer.top}px ${outer.right - inner.right}px ${outer.bottom - inner.bottom}px ${inner.left - outer.left}px round ${corner})`;

// A visible edge that travels from one rectangle to the other.
const frame = (from: DOMRect, to: DOMRect, host: Element, duration: number, fill: string, corner: string) => {
    const width = document.documentElement.clientWidth;
    const at = (r: DOMRect) => ({
        inset: `${r.top}px ${width - r.right}px ${window.innerHeight - r.bottom}px ${r.left}px`,
    });
    const edge = document.createElement("div");
    edge.className = "frame";
    host.append(edge);
    edge.animate(
        [
            { ...at(from), borderRadius: TILE_CORNER, background: fill },
            { background: "transparent", offset: 0.45 },
            { ...at(to), borderRadius: corner, background: "transparent" },
        ],
        { duration, easing: SWING },
    )
        .finished.catch(() => undefined)
        .finally(() => edge.remove());
};

// Opens an element up from where the thing that was clicked stands.
export const openFrom = (element: Element, from: DOMRect, host: Element, fill = "transparent") => {
    const to = element.getBoundingClientRect();
    const corner = getComputedStyle(element).borderTopLeftRadius;
    frame(from, to, host, OPEN_MS, fill, corner);
    return element.animate([{ clipPath: cut(to, from, TILE_CORNER) }, { clipPath: cut(to, to, corner) }], {
        duration: OPEN_MS,
        easing: SWING,
    }).finished;
};

export const closeInto = (from: DOMRect, to: DOMRect) =>
    frame(from, to, document.body, CLOSE_MS, "#191919", TILE_CORNER);

// Moves an element from its old rectangle to its new one, scaling its picture on the way.
export const carry = (element: Element, from: DOMRect) => {
    const to = element.getBoundingClientRect();
    if (!to.width || !to.height) return;
    element.animate(
        [
            {
                transformOrigin: "0 0",
                transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`,
            },
            { transformOrigin: "0 0", transform: "none" },
        ],
        { duration: OPEN_MS, easing: SWING },
    );
};

export const onScreen = (r: DOMRect) => r.bottom > 0 && r.top < window.innerHeight;
