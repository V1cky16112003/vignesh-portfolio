import { useLayoutEffect, useRef } from "react";
import type { Work } from "../../lib/projects";
import Reel from "../Reel";

type PictureProps = {
    work: Work;
    // Changes when the picture moves between its tile and its write-up.
    place: unknown;
    onPicture: (video: HTMLVideoElement) => void;
};

// What a project shows on its tile: the demo video, or the result it is known for, or its full title.
export const Picture = ({ work, place, onPicture }: PictureProps) => {
    if (work.clip) return <Reel name={work.name} clip={work.clip} place={place} onPicture={onPicture} />;
    const [outcome] = work.outcomes;
    return outcome ? (
        <div className="big">
            <p>{outcome.figure.trim()}</p>
            <p>{outcome.text}</p>
        </div>
    ) : (
        <div className="big titled">
            <p>{work.title}</p>
        </div>
    );
};

// Each picture is rendered once, into a node of its own, and that node moves between the tile and the write-up.
// A playing video carries on from the same moment that way, instead of loading a second copy.
export const PictureSlot = ({ node, active, className }: { node: HTMLElement; active: boolean; className: string }) => {
    const slot = useRef<HTMLDivElement>(null);
    useLayoutEffect(() => {
        if (active) slot.current?.append(node);
    }, [active, node]);
    return <div ref={slot} className={className} />;
};
