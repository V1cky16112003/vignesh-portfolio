import { useCallback, useMemo, useRef } from "react";
import { workLink } from "../../lib/places";
import type { Work } from "../../lib/projects";
import ProjectWindow from "./ProjectWindow";
import Tile from "./Tile";

type Props = { works: Work[]; openWork: string | null; onTurn: (step: number) => void; onClose: () => void };

// One wide tile, then pairs. The last tile is wide too when it would otherwise stand alone.
const Gallery = ({ works, openWork, onTurn, onClose }: Props) => {
    const grid = useRef<HTMLDivElement>(null);
    const pictures = useMemo(
        () =>
            works.map(() => {
                const node = document.createElement("div");
                node.className = "picture";
                return node;
            }),
        [works],
    );
    const tileOf = useCallback(
        (id: string) =>
            grid.current?.querySelector(`a[href="#${workLink(id)}"]`)?.closest<HTMLElement>(".tile") ?? null,
        [],
    );
    const standsAlone = (i: number) => i === works.length - 1 && i % 2 === 1;

    return (
        <section className="sec full-width" id="work" tabIndex={-1} aria-labelledby="h-work">
            <h2 id="h-work">Projects</h2>
            <div className="body">
                <div className="tiles" ref={grid}>
                    {works.map((work, i) => (
                        <Tile
                            key={work.id}
                            work={work}
                            picture={pictures[i]}
                            wide={i === 0 || standsAlone(i)}
                            open={openWork === work.id}
                        />
                    ))}
                </div>
            </div>
            <ProjectWindow
                works={works}
                pictures={pictures}
                openWork={openWork}
                tileOf={tileOf}
                onTurn={onTurn}
                onClose={onClose}
            />
        </section>
    );
};

export default Gallery;
