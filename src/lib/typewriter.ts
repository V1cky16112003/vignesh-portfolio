import { isCalm } from "./motion";

const NAME = "unwritten";
const SKIP_ON = ["pointerdown", "keydown", "wheel", "touchmove"];
let finishCurrent = () => {};

// Shows the words of an element one after another. The text is in the page from the start and only its colour changes,
// so screen readers and React are not disturbed. Any key, click or scroll shows the rest at once.
// Returns how long the writing takes, in milliseconds.
export const write = (element: Element | null, longest = 1700) => {
    finishCurrent();
    if (!element || isCalm() || !("highlights" in CSS)) return 0;

    const words: Range[] = [];
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
        const node = walker.currentNode as Text;
        if (node.parentElement?.closest(".side, .btn, .vh")) continue;
        for (const match of node.data.matchAll(/\S+/g)) {
            const range = new Range();
            range.setStart(node, match.index);
            range.setEnd(node, match.index + match[0].length);
            words.push(range);
        }
    }
    if (!words.length) return 0;

    const step = Math.min(38, longest / words.length);
    const hidden = new Highlight(...words);
    CSS.highlights.set(NAME, hidden);

    const started = performance.now();
    let shown = 0;
    let frame = 0;
    const finish = () => {
        cancelAnimationFrame(frame);
        clearTimeout(listen);
        if (CSS.highlights.get(NAME) === hidden) CSS.highlights.delete(NAME);
        for (const type of SKIP_ON) window.removeEventListener(type, finish, true);
        finishCurrent = () => {};
    };
    const tick = () => {
        const due = Math.min(words.length, Math.floor((performance.now() - started) / step) + 1);
        while (shown < due) hidden.delete(words[shown++]);
        if (shown < words.length) frame = requestAnimationFrame(tick);
        else finish();
    };
    // The click or key that started the writing must not end it.
    const listen = setTimeout(() => {
        for (const type of SKIP_ON) window.addEventListener(type, finish, { capture: true, passive: true });
    }, 60);
    finishCurrent = finish;
    tick();
    return words.length * step;
};
