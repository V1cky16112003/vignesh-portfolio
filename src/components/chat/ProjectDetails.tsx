import type { Chat } from "../../lib/chats";
import type { Work } from "../../lib/projects";
import ProjectLinks from "../ProjectLinks";
import Reel from "../Reel";
import Passages from "./Passages";

// A project's demo, results, links and tools. Shown in the side panel on wide screens and in the answer elsewhere.
const ProjectDetails = ({ chat, work }: { chat: Chat; work: Work }) => (
    <div className="side" data-of={chat.id}>
        {work.clip && <Reel name={work.name} clip={work.clip} />}
        {work.outcomes.length > 0 && (
            <dl className="nums">
                {work.outcomes.map(({ figure, text }) => (
                    <div key={figure + text}>
                        <dt>{figure.trim()}</dt>
                        <dd>{text}</dd>
                    </div>
                ))}
            </dl>
        )}
        <ProjectLinks work={work} />
        <Passages passages={chat.passages.filter(({ view }) => view.type === "tools")} linked />
    </div>
);

export default ProjectDetails;
