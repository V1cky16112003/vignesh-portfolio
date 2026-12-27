import type { ReactNode } from "react";
import type { ChatPassage, View } from "../../lib/chats";
import { paragraphsOf } from "../../lib/text";
import CopyEmail from "../CopyEmail";
import Prose from "../Prose";

// Passages that are rows of a list share one wrapper with their neighbours.
const wrap = (type: View["type"], count: number, key: number, rows: ReactNode) => {
    switch (type) {
        case "job":
            return (
                <ol key={key} className="career">
                    {rows}
                </ol>
            );
        case "skill":
            return (
                <div key={key} className="skills">
                    {rows}
                </div>
            );
        case "outcome":
            return (
                <dl key={key} className={count > 1 ? "nums four" : "nums"}>
                    {rows}
                </dl>
            );
        case "way":
            return (
                <dl key={key} className="ways">
                    {rows}
                </dl>
            );
        default:
            return rows;
    }
};

const Row = ({ id, view }: { id?: number; view: View }) => {
    switch (view.type) {
        case "prose":
            return <Prose text={view.prose} passage={id} />;
        case "email":
            return <CopyEmail email={view.email} passage={id} />;
        case "tools":
            return (
                <div className="tech" data-passage={id}>
                    <h4>Built with</h4>
                    <p>{view.tech}</p>
                </div>
            );
        case "outcome":
            return (
                <div data-passage={id}>
                    <dt>{view.outcome.figure.trim()}</dt>
                    <dd>{view.outcome.text}</dd>
                </div>
            );
        case "job":
            return (
                <li data-passage={id}>
                    <p className="yr">{view.job.year}</p>
                    <div>
                        <h3>{view.job.role}</h3>
                        <p className="meta">{view.job.company}</p>
                        {paragraphsOf(view.job.description).map((paragraph, i) => (
                            <p key={i}>{paragraph}</p>
                        ))}
                    </div>
                </li>
            );
        case "skill":
            return (
                <div data-passage={id}>
                    <h3>{view.skill.area}</h3>
                    <p>{view.skill.items}</p>
                </div>
            );
        case "way":
            return (
                <div data-passage={id}>
                    <dt>{view.way.name}</dt>
                    <dd>
                        {view.way.lines.map(({ text, href }) =>
                            href ? (
                                <a key={text} href={href}>
                                    {text}
                                </a>
                            ) : (
                                <span key={text}>{text}</span>
                            ),
                        )}
                    </dd>
                </div>
            );
    }
};

// "linked" marks passages so that a search result can point at them.
const Passages = ({ passages, linked = false }: { passages: ChatPassage[]; linked?: boolean }) => {
    const groups: ChatPassage[][] = [];
    for (const passage of passages) {
        const group = groups[groups.length - 1] as ChatPassage[] | undefined;
        if (group?.[0].view.type === passage.view.type) group.push(passage);
        else groups.push([passage]);
    }
    return (
        <>
            {groups.map((group) =>
                wrap(
                    group[0].view.type,
                    group.length,
                    group[0].id,
                    group.map(({ id, view }) => <Row key={id} id={linked ? id : undefined} view={view} />),
                ),
            )}
        </>
    );
};

export default Passages;
