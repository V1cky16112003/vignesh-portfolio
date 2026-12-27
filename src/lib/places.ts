import { type Content, toTel } from "../content";

// Every place on the site has a link: "" is the top of the front page, "chat" is the chat's home screen,
// "chat-…" is one chat, "work-…" is one project's window, and anything else is a section of the front page.
export const CHAT = "chat";
export const isChat = (id: string) => id === CHAT || id.startsWith("chat-");
export const isWork = (id: string) => id.startsWith("work-");
export const workLink = (id: string) => `work-${id}`;
export const chatLink = (id: string) => `chat-${id}`;

export type OpenPlace = (id: string, options?: { passage?: number }) => void;

export const phonesOf = (content: Content) =>
    content.contact.phone
        .split(",")
        .map((phone) => phone.trim())
        .filter(Boolean)
        .map((label) => ({ label, href: toTel(label) }));

// The wording on two small labels follows the status line saved in /admin, so neither outlives the job search.
export const availabilityOf = ({ landing }: Content) => ({
    immediate: /immediate joiner/i.test(landing.status),
    open: /immediate|available|open to/i.test(landing.status),
});
