import { useEffect, useRef } from "react";
import { CV_URL, useContent } from "../../content";
import { chatLink } from "../../lib/places";
import type { Work } from "../../lib/projects";
import Reel from "../Reel";

const Library = ({ works, focus }: { works: Work[]; focus: boolean }) => {
    const { contact } = useContent();
    const section = useRef<HTMLElement>(null);
    const clips = works.filter((work) => work.clip);
    useEffect(() => {
        if (focus) section.current?.focus({ preventScroll: true });
    }, [focus]);

    return (
        <section ref={section} className="chat" id={chatLink("library")} tabIndex={-1} aria-labelledby="t-library">
            <h2 id="t-library">Your library</h2>
            <div className="ans">
                {clips.length > 0 && (
                    <div className="shelf">
                        {clips.map(
                            (work) =>
                                work.clip && (
                                    <div key={work.id}>
                                        <Reel name={work.name} clip={work.clip} controls />
                                        <p>
                                            <a href={`#${chatLink(work.id)}`}>{work.name}</a>
                                        </p>
                                    </div>
                                ),
                        )}
                    </div>
                )}
                <h3>Documents</h3>
                <ul className="docs">
                    <li>
                        <a href={CV_URL}>CV (PDF)</a>
                    </li>
                    {contact.publications.map(({ title, url, year }) => (
                        <li key={title}>
                            <a href={url}>{title}</a>, {year}
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
};

export default Library;
