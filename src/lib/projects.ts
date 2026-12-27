import type { Content, Outcome, Project } from "../content";
import { type Clip, clipFor } from "./clips";
import { PROJECT_WORDS } from "./names";
import { slug, tidy } from "./text";

export type Work = {
    id: string;
    name: string;
    ask: string;
    next: string[] | null;
    project: Project;
    title: string;
    clip: Clip | null;
    // Results from the About section that belong to this project.
    outcomes: Outcome[];
};

const escaped = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const nameFrom = (title: string) =>
    tidy(title)
        .split(/:| [—–-] /)[0]
        .trim() || "Untitled project";

// A result belongs to a project when it names the project or its figure appears in the project's text.
const outcomesOf = (name: string, project: Project, outcomes: Outcome[]) => {
    const text = project.description.join(" ");
    return outcomes.filter(({ figure, text: about }) => {
        const shown = figure.trim();
        if (!shown) return false;
        return about.includes(name) || new RegExp(`(^|[^\\d.])${escaped(shown)}(?!\\d)`).test(text);
    });
};

// The first project with a video leads, because it takes the large tile. The rest keep their order from /admin.
export const worksFrom = (content: Content): Work[] => {
    const used = new Set<string>();
    const works = content.projects.map((project): Work => {
        const words = PROJECT_WORDS[project.link?.replace(/\/+$/, "").split("/").pop() ?? ""];
        const name = words?.name ?? nameFrom(project.title);
        const base = words?.id ?? (slug(name) || "project");
        let id = base;
        for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
        used.add(id);
        return {
            id,
            name,
            ask: words?.ask ?? `What is ${name}?`,
            next: words?.next ?? null,
            project,
            title: tidy(project.title),
            clip: project.video ? clipFor(project.video) : null,
            outcomes: outcomesOf(name, project, content.about.outcomes),
        };
    });
    const lead = works.findIndex((work) => work.clip);
    if (lead > 0) works.unshift(...works.splice(lead, 1));
    return works;
};
