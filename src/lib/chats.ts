import { type CareerItem, type Content, CV_URL, type Outcome, type Skill } from "../content";
import { GENERAL_QUESTIONS, PAGE_WORDS } from "./names";
import { chatLink, phonesOf } from "./places";
import type { Work } from "./projects";
import type { Passage } from "./search";
import { paragraphsOf, parseProse, type Prose, proseText, tidy } from "./text";

export type Way = { name: string; lines: { text: string; href?: string }[] };

// How a passage looks on the page. The search only reads its text.
export type View =
    | { type: "prose"; prose: Prose }
    | { type: "tools"; tech: string }
    | { type: "email"; email: string }
    | { type: "outcome"; outcome: Outcome }
    | { type: "job"; job: CareerItem }
    | { type: "skill"; skill: Skill }
    | { type: "way"; way: Way };

export type ChatPassage = Passage & { view: View };

export type Chat = {
    id: string;
    name: string;
    ask: string;
    next: string[];
    work?: Work;
    passages: ChatPassage[];
};

const plain = (text: string): View => ({ type: "prose", prose: { lead: "", body: tidy(text), items: [] } });

const textOf = (view: View): string => {
    switch (view.type) {
        case "prose":
            return proseText(view.prose);
        case "tools":
            return `Built with ${view.tech}`;
        case "email":
            return `Email: ${view.email}`;
        case "outcome":
            return `${view.outcome.figure.trim()} ${view.outcome.text}`;
        case "job":
            return [view.job.year, view.job.role, view.job.company, ...paragraphsOf(view.job.description)].join(" ");
        case "skill":
            return `${view.skill.area} ${view.skill.items}`;
        case "way":
            return [view.way.name, ...view.way.lines.map(({ text }) => text)].join(" ");
    }
};

const waysOf = (content: Content): Way[] => {
    const { contact } = content;
    const ways: Way[] = [
        { name: "Phone", lines: phonesOf(content).map(({ label, href }) => ({ text: label, href })) },
        { name: "Location", lines: [{ text: contact.location }] },
        {
            name: "Profiles",
            lines: [
                { text: "GitHub", href: contact.github },
                { text: "LinkedIn", href: contact.linkedin },
                { text: "CV (PDF)", href: CV_URL },
            ].filter(({ href }) => href),
        },
        { name: "Certifications", lines: contact.certifications.map((text) => ({ text })) },
        {
            name: "Publication",
            lines: contact.publications.flatMap(({ title, url, year }) => [{ text: title, href: url }, { text: year }]),
        },
    ];
    return ways.filter(({ lines }) => lines.some(({ text }) => text));
};

// Every chat, with its text cut into the passages that the search can answer from.
export const chatsFrom = (content: Content, works: Work[]): Chat[] => {
    const { landing, about, career, skills, sections, contact } = content;
    const chats: Chat[] = [];
    let id = 0;

    const add = (chat: Omit<Chat, "id" | "passages"> & { slug: string }, views: [label: string, view: View][]) => {
        const { slug: name, ...rest } = chat;
        const link = chatLink(name);
        const passages = views
            .map(([label, view]) => ({ id: 0, chat: link, label, text: textOf(view), view }))
            .filter(({ text }) => text.trim());
        if (!passages.length) return;
        for (const passage of passages) passage.id = id++;
        chats.push({ ...rest, id: link, passages });
    };

    for (const work of works)
        add({ slug: work.id, name: work.name, ask: work.ask, next: work.next ?? GENERAL_QUESTIONS.slice(0, 2), work }, [
            ...(work.project.tech.length
                ? ([[work.name, { type: "tools", tech: work.project.tech.join(", ") }]] as [string, View][])
                : []),
            ...work.project.description.map((text): [string, View] => [
                work.name,
                { type: "prose", prose: parseProse(text) },
            ]),
        ]);

    add({ slug: "about-me", ...PAGE_WORDS.about }, [
        ["Introduction", plain(landing.intro)],
        ...about.paragraphs.map((text): [string, View] => ["About", plain(text)]),
        ...about.outcomes.map((outcome): [string, View] => ["Results", { type: "outcome", outcome }]),
        ["Availability", plain(landing.status)],
    ]);
    add(
        { slug: "experience", ...PAGE_WORDS.experience },
        career.map((job) => ["Experience", { type: "job", job: { ...job, year: job.year.replace("-", "–") } }]),
    );
    add(
        { slug: "skills", ...PAGE_WORDS.skills },
        skills.map((skill) => [
            "Skills",
            { type: "skill", skill: { ...skill, items: skill.items.replace(/\s+/g, " ") } },
        ]),
    );
    add({ slug: "contact", ...PAGE_WORDS.contact }, [
        ["Contact", plain(contact.lead)],
        ["Contact", { type: "email", email: contact.email }],
        ...waysOf(content).map((way): [string, View] => [
            way.name === "Certifications" || way.name === "Publication" ? way.name : "Contact",
            { type: "way", way },
        ]),
    ]);
    // Sections added in /admin come before Contact in the list, as they do on the front page.
    const last = chats.pop();
    for (const section of sections)
        add(
            {
                slug: section.id,
                name: section.title,
                ask: `Tell me about “${section.title}”.`,
                next: GENERAL_QUESTIONS.slice(0, 2),
            },
            section.paragraphs.map((text) => [section.title, { type: "prose", prose: parseProse(text) }]),
        );
    if (last) chats.push(last);
    return chats;
};
