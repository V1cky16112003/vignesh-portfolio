import { type CSSProperties, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { edgeGradients } from "../../lib/clips";
import { workLink } from "../../lib/places";
import type { Work } from "../../lib/projects";
import Icon from "../Icon";
import { Picture, PictureSlot } from "./Picture";

type Props = {
    work: Work;
    // The node that holds this project's picture (see Picture.tsx).
    picture: HTMLElement;
    wide: boolean;
    // True while the write-up is open and has borrowed the picture.
    open: boolean;
};

const Tile = ({ work, picture, wide, open }: Props) => {
    const { project, clip } = work;
    const still = clip?.still;

    // A wide tile is wider than its clip, so the clip's own edges are continued to both sides.
    const [edges, setEdges] = useState<ReturnType<typeof edgeGradients>>(null);
    useEffect(() => {
        if (!wide || !still) return;
        const image = new Image();
        image.onload = () => setEdges(edgeGradients(image, image.naturalWidth, image.naturalHeight));
        image.src = still;
        return () => {
            image.onload = null;
        };
    }, [wide, still]);
    const readEdges = (video: HTMLVideoElement) => {
        if (wide && !still) setEdges(edgeGradients(video, video.videoWidth, video.videoHeight));
    };

    return (
        <article className={`tile${wide ? " wide" : ""}${clip ? " has-clip" : ""}`}>
            <div
                className="pic"
                style={edges ? ({ "--left": edges.left, "--right": edges.right } as CSSProperties) : undefined}
            >
                <PictureSlot node={picture} active={!open} className="slot" />
            </div>
            <div className="tag">
                <h3>
                    <a href={`#${workLink(work.id)}`} aria-haspopup="dialog">
                        {work.name}
                    </a>
                </h3>
                <p className="meta">
                    {project.kind[0] && `${project.kind[0]} · `}
                    <span className="nb">{project.date}</span>
                </p>
                <Icon name="plus" />
            </div>
            {createPortal(<Picture work={work} place={open} onPicture={readEdges} />, picture)}
        </article>
    );
};

export default Tile;
