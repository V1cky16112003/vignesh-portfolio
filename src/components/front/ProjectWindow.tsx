import { useLayoutEffect, useRef } from "react";
import { carry, closeInto, isCalm, onScreen, openFrom } from "../../lib/motion";
import { workLink } from "../../lib/places";
import type { Work } from "../../lib/projects";
import { parseProse } from "../../lib/text";
import Icon from "../Icon";
import ProjectLinks from "../ProjectLinks";
import Prose from "../Prose";
import { PictureSlot } from "./Picture";

type Props = {
    works: Work[];
    pictures: HTMLElement[];
    openWork: string | null;
    tileOf: (id: string) => HTMLElement | null;
    onTurn: (step: number) => void;
    onClose: () => void;
};

// Stops the page behind from scrolling, without the jump when its scrollbar goes.
const lockPage = (locked: boolean) => {
    const root = document.documentElement;
    const bar = window.innerWidth - root.clientWidth;
    root.style.overflow = locked ? "hidden" : "";
    document.body.style.paddingRight = locked && bar ? `${bar}px` : "";
};

const ProjectWindow = ({ works, pictures, openWork, tileOf, onTurn, onClose }: Props) => {
    const dialog = useRef<HTMLDialogElement>(null);
    const sheet = useRef<HTMLDivElement>(null);
    const scroller = useRef<HTMLDivElement>(null);
    const shown = useRef<string | null>(null);
    const pressedOutside = useRef(false);
    const index = works.findIndex((work) => work.id === openWork);

    useLayoutEffect(() => {
        const was = shown.current;
        if (was === openWork || !dialog.current || !sheet.current) return;
        shown.current = openWork;

        if (!openWork) {
            const from = sheet.current.getBoundingClientRect();
            dialog.current.close();
            lockPage(false);
            const tile = was && tileOf(was);
            if (!tile) return;
            tile.querySelector("a")?.focus({ preventScroll: true });
            const to = tile.getBoundingClientRect();
            if (!isCalm() && to.width && onScreen(to)) closeInto(from, to);
            return;
        }

        if (!was) {
            lockPage(true);
            dialog.current.showModal();
        }
        const article = document.getElementById(workLink(openWork));
        if (scroller.current) scroller.current.scrollTop = 0;
        article?.focus({ preventScroll: true });
        if (isCalm()) return;

        const order = works.map((work) => work.id);
        if (was) {
            const side = Math.sign(order.indexOf(openWork) - order.indexOf(was)) * 28;
            article?.animate(
                [
                    { opacity: 0, transform: `translateX(${side}px)` },
                    { opacity: 1, transform: "none" },
                ],
                { duration: 260, easing: "ease-out" },
            );
            return;
        }
        const tile = tileOf(openWork);
        const from = tile?.getBoundingClientRect();
        const picture = tile?.querySelector(".pic")?.getBoundingClientRect();
        if (!from || !picture || !onScreen(from)) {
            sheet.current.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
            return;
        }
        openFrom(sheet.current, from, dialog.current).catch(() => undefined);
        carry(pictures[order.indexOf(openWork)], picture);
    }, [openWork, works, pictures, tileOf]);

    // The page must scroll again if the window goes away while it is open.
    useLayoutEffect(() => () => lockPage(false), []);

    return (
        <dialog
            id="works"
            ref={dialog}
            aria-labelledby={openWork ? `w-${openWork}` : undefined}
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
            onClose={() => shown.current && onClose()}
            onPointerDown={(event) => {
                pressedOutside.current = event.target === dialog.current;
            }}
            onClick={(event) => {
                if (event.target === dialog.current && pressedOutside.current) onClose();
            }}
        >
            <div className="sheet" ref={sheet}>
                <div className="bar">
                    <p id="nth" aria-live="polite">
                        {index >= 0 && `Project ${index + 1} of ${works.length}`}
                    </p>
                    {works.length > 1 && (
                        <>
                            <button
                                type="button"
                                className="btn"
                                id="w-prev"
                                aria-label="Previous project"
                                onClick={() => onTurn(-1)}
                            >
                                <Icon name="back" />
                                <span>Previous</span>
                            </button>
                            <button
                                type="button"
                                className="btn"
                                id="w-next"
                                aria-label="Next project"
                                onClick={() => onTurn(1)}
                            >
                                <span>Next</span>
                                <Icon name="forward" />
                            </button>
                        </>
                    )}
                    <button type="button" className="ic" id="w-close" aria-label="Close" onClick={onClose}>
                        <Icon name="close" />
                    </button>
                </div>
                <div className="in" ref={scroller}>
                    {works.map((work, i) => (
                        <article
                            key={work.id}
                            className="work"
                            id={workLink(work.id)}
                            tabIndex={-1}
                            aria-labelledby={`w-${work.id}`}
                            hidden={work.id !== openWork}
                        >
                            <header>
                                <p className="meta">
                                    {work.project.kind.map((kind) => `${kind} · `)}
                                    <span className="nb">{work.project.date}</span>
                                </p>
                                <h2 id={`w-${work.id}`}>{work.title}</h2>
                            </header>
                            <div className="fix">
                                <PictureSlot node={pictures[i]} active={work.id === openWork} className="slot" />
                                <ProjectLinks work={work} />
                                {work.project.tech.length > 0 && (
                                    <p className="built">
                                        <b>Built with</b> {work.project.tech.join(", ")}
                                    </p>
                                )}
                            </div>
                            <div className="copy">
                                {work.project.description.map((paragraph, n) => (
                                    <Prose key={n} text={parseProse(paragraph)} />
                                ))}
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </dialog>
    );
};

export default ProjectWindow;
