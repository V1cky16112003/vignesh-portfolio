// Text typed into /admin arrives with stray line breaks and spaces. These helpers settle it before it is shown.

// Joins wrapped lines into one, but keeps each "- " item on its own line.
export const tidy = (text: string) =>
    text
        .replace(/[ \t]*\n(?!\s*-)\s*/g, " ")
        .replace(/ {2,}(?!-)/g, " ")
        .trim();

export const paragraphsOf = (text: string) =>
    text
        .split(/\n\s*\n/)
        .map(tidy)
        .filter(Boolean);

export const slug = (text: string) =>
    text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

export type Prose = { lead: string; body: string; items: string[] };

// Splits a paragraph into a lead phrase (shown in bold), the rest, and any "- " lines as a list.
export const parseProse = (raw: string): Prose => {
    const [head, ...items] = tidy(raw).split(/\n\s*- /);
    const match = head.match(/^([^.:]{4,90}[.:])\s+(.+)$/s);
    if (match) return { lead: match[1], body: match[2], items };
    return items.length ? { lead: head, body: "", items } : { lead: "", body: head, items };
};

export const proseText = ({ lead, body, items }: Prose) => [lead, body, ...items].filter(Boolean).join(" ");
