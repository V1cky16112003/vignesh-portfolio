import { type ReactNode, type RefObject, useEffect, useLayoutEffect, useRef } from "react";
import type { Chat, ChatPassage } from "../../lib/chats";
import { isCalm } from "../../lib/motion";
import type { Result } from "../../lib/search";
import { write } from "../../lib/typewriter";
import Answer from "./Answer";
import Passages from "./Passages";

export type Exchange = { key: number; question: string; result: Result | null };

type Props = {
    id: string;
    name: string;
    // Missing in a chat that a typed question started.
    chat?: Chat;
    following?: Chat;
    suggestions: string[];
    // Questions that always have an answer, offered when a typed one has none.
    helpful: string[];
    exchanges: Exchange[];
    chats: Chat[];
    scroller: RefObject<HTMLDivElement>;
    details: ReactNode;
    // True the first time this chat is opened, when its answer writes itself out.
    fresh: boolean;
    focus: boolean;
    visit: number;
    onAsk: (question: string) => void;
};

const Conversation = (props: Props) => {
    const { id, name, chat, following, suggestions, helpful, exchanges, chats, scroller, details } = props;
    const { fresh, focus, visit, onAsk } = props;
    const section = useRef<HTMLElement>(null);
    const more = useRef<HTMLDivElement>(null);
    const latest = exchanges[exchanges.length - 1] as Exchange | undefined;

    // Opening a chat starts at its top.
    useLayoutEffect(() => {
        if (scroller.current) scroller.current.scrollTop = 0;
        if (!fresh) return;
        const duration = write(section.current?.querySelector(".ans") ?? null);
        if (duration)
            more.current?.animate([{ opacity: 0 }, { opacity: 1 }], {
                duration: 350,
                delay: duration * 0.7,
                fill: "backwards",
            });
        // Only on arrival: "fresh" turns false as soon as the chat has been opened.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (focus) section.current?.focus({ preventScroll: true });
    }, [focus, visit]);

    // A new question moves to the top of the view, and its answer is written out below it.
    // Reopening a chat leaves its earlier answers alone.
    const handled = useRef(latest);
    useLayoutEffect(() => {
        if (!latest || latest === handled.current) return;
        handled.current = latest;
        const block = section.current?.querySelector<HTMLElement>(`[data-exchange="${latest.key}"]`);
        if (!block) return;
        scroller.current?.scrollTo({ top: block.offsetTop - 24, behavior: isCalm() ? "auto" : "smooth" });
        if (latest.result) write(block.querySelector(".ans > :first-child"), 900);
    }, [latest, scroller]);

    const chatOf = (passage: { chat: string }) => chats.find((c) => c.id === passage.chat);
    const passagesOf = (result: Result) => result.hits.map((hit) => ({ ...hit, passage: hit.passage as ChatPassage }));

    return (
        <section
            ref={section}
            className={`chat${chat ? "" : " asked"}${chat?.work ? " project" : ""}`}
            id={id}
            tabIndex={-1}
            aria-label={name}
        >
            {chat && (
                <>
                    <h2 className="vh">{name}</h2>
                    <p className="you">
                        <span>{chat.ask}</span>
                    </p>
                    <div className="ans">
                        {chat.work && (
                            <>
                                <h3>{chat.work.title}</h3>
                                <p className="meta">
                                    {[...chat.work.project.kind, chat.work.project.date].filter(Boolean).join(" · ")}
                                </p>
                                {details}
                            </>
                        )}
                        <Passages passages={chat.passages.filter(({ view }) => view.type !== "tools")} linked />
                    </div>
                </>
            )}
            {exchanges.map((exchange) => (
                <div key={exchange.key} className="exchange" data-exchange={exchange.key}>
                    <p className="you">
                        <span>{exchange.question}</span>
                    </p>
                    <Answer
                        question={exchange.question}
                        result={exchange.result && { ...exchange.result, hits: passagesOf(exchange.result) }}
                        here={id}
                        chatOf={chatOf}
                        helpful={helpful}
                        onAsk={onAsk}
                    />
                </div>
            ))}
            {chat && !exchanges.length && (
                <div className="more" ref={more}>
                    {suggestions.map((question) => (
                        <button key={question} type="button" className="chip" data-ask onClick={() => onAsk(question)}>
                            {question}
                        </button>
                    ))}
                    {following && following.id !== id && (
                        <a className="chip go" href={`#${following.id}`}>
                            Next: {following.name}
                        </a>
                    )}
                </div>
            )}
        </section>
    );
};

export default Conversation;
