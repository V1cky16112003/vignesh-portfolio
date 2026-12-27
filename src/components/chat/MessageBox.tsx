import { type FormEvent, type KeyboardEvent, useLayoutEffect, useRef, useState } from "react";
import { CV_URL, useContent } from "../../content";
import { isCalm } from "../../lib/motion";
import BuddySpot from "../BuddySpot";
import Icon from "../Icon";
import Menu from "./Menu";

type Props = { active: boolean; view: "home" | "chat"; onAsk: (question: string) => void };

const MessageBox = ({ active, view, onAsk }: Props) => {
    const { contact } = useContent();
    const [text, setText] = useState("");
    const box = useRef<HTMLFormElement>(null);
    const input = useRef<HTMLTextAreaElement>(null);
    const before = useRef<{ view: string; rect: DOMRect; height: number } | null>(null);

    // The box glides between the middle of the home screen and the bottom of a chat.
    useLayoutEffect(() => {
        if (!box.current) return;
        const rect = box.current.getBoundingClientRect();
        const last = before.current;
        before.current = active ? { view, rect, height: window.innerHeight } : null;
        if (!active || !last || last.view === view || last.height !== window.innerHeight || isCalm()) return;
        box.current.animate(
            [
                { transform: `translateY(${last.rect.top - rect.top}px)`, width: `${last.rect.width}px` },
                { transform: "none", width: `${rect.width}px` },
            ],
            { duration: 480, easing: "cubic-bezier(.22, .8, .24, 1)" },
        );
    }, [active, view]);

    const submit = (event?: FormEvent) => {
        event?.preventDefault();
        const question = text.trim();
        if (!question) {
            input.current?.focus();
            return;
        }
        setText("");
        onAsk(question);
    };
    const onKeyDown = (event: KeyboardEvent) => {
        if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
        event.preventDefault();
        submit();
    };

    return (
        <form id="box" ref={box} className={text.trim() ? "ready" : undefined} onSubmit={submit}>
            <BuddySpot active={active} />
            <label className="vh" htmlFor="q">
                Ask about my work
            </label>
            <textarea
                id="q"
                ref={input}
                rows={1}
                maxLength={200}
                placeholder="Ask about my work"
                aria-describedby="note"
                enterKeyHint="send"
                value={text}
                onChange={(event) => setText(event.target.value)}
                onKeyDown={onKeyDown}
            />
            <div className="tools">
                <Menu up buttonClass="ic" label="CV, email and profiles" button={<Icon name="plus" />}>
                    <a href={CV_URL}>Download CV</a>
                    <a href={`mailto:${contact.email}`}>Email {contact.email}</a>
                    {contact.github && <a href={contact.github}>GitHub</a>}
                    {contact.linkedin && <a href={contact.linkedin}>LinkedIn</a>}
                </Menu>
                <button type="submit" id="send" aria-label="Ask">
                    <Icon name="arrowUp" />
                </button>
            </div>
        </form>
    );
};

export default MessageBox;
