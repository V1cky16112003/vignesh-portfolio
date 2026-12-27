import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import type { Chat } from "../../lib/chats";
import type { Search } from "../../lib/search";
import Icon from "../Icon";

type Named = { id: string; name: string };
type Props = { open: boolean; chats: Chat[]; others: Named[]; search: Search; onClose: () => void };
type Hit = Named & { passage?: number; note?: string };

// Search across every chat, opened from the sidebar or with Ctrl+K.
const Finder = ({ open, chats, others, search, onClose }: Props) => {
    const dialog = useRef<HTMLDialogElement>(null);
    const input = useRef<HTMLInputElement>(null);
    const list = useRef<HTMLDivElement>(null);
    const [text, setText] = useState("");

    useEffect(() => {
        if (open && !dialog.current?.open) {
            setText("");
            dialog.current?.showModal();
            input.current?.focus();
        } else if (!open) dialog.current?.close();
    }, [open]);

    const wanted = text.trim().toLowerCase();
    const hits: Hit[] = open
        ? [...chats, ...others]
              .filter(({ name }) => name.toLowerCase().includes(wanted))
              .map(({ id, name }) => ({ id, name }))
        : [];
    if (open && wanted.length > 1) {
        const passages = chats.flatMap((chat) => chat.passages);
        const exact = passages.filter((p) => p.text.toLowerCase().includes(wanted)).slice(0, 6);
        const similar = search(wanted);
        const found = new Set([...exact, ...(similar.ok ? similar.hits.map((hit) => hit.passage) : [])]);
        for (const { id, chat, text: full } of [...found].slice(0, 7)) {
            const start = Math.max(0, full.toLowerCase().indexOf(wanted) - 24);
            hits.push({
                id: chat,
                name: chats.find((c) => c.id === chat)?.name ?? "",
                passage: id,
                note: (start ? "…" : "") + full.slice(start, start + 110),
            });
        }
    }

    const onInputKey = (event: KeyboardEvent) => {
        const first = list.current?.querySelector("a");
        if (event.key === "Enter") {
            event.preventDefault();
            first?.click();
        } else if (event.key === "ArrowDown") {
            event.preventDefault();
            first?.focus();
        }
    };
    const onListKey = (event: KeyboardEvent) => {
        const from = document.activeElement;
        const to =
            event.key === "ArrowDown"
                ? from?.nextElementSibling
                : event.key === "ArrowUp"
                  ? from?.previousElementSibling
                  : undefined;
        if (to === undefined) return;
        event.preventDefault();
        ((to as HTMLElement | null) ?? input.current)?.focus();
    };

    return (
        <dialog
            id="palette"
            ref={dialog}
            aria-label="Search"
            onClose={onClose}
            onClick={(event) => event.target === dialog.current && onClose()}
        >
            <form method="dialog">
                <label className="vh" htmlFor="find-q">
                    Search chats
                </label>
                <Icon name="search" />
                <input
                    id="find-q"
                    ref={input}
                    type="text"
                    autoComplete="off"
                    placeholder="Search chats"
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                    onKeyDown={onInputKey}
                />
                <button className="ic" aria-label="Close search">
                    <Icon name="close" />
                </button>
            </form>
            <div
                id="hits"
                ref={list}
                onKeyDown={onListKey}
                onClick={(event) => (event.target as Element).closest("a") && onClose()}
            >
                {hits.map(({ id, name, passage, note }) => (
                    <a key={`${id} ${passage ?? ""}`} href={`#${id}`} data-passage-link={passage}>
                        {name}
                        {note && <small>{note}</small>}
                    </a>
                ))}
                {open && !hits.length && <p>Nothing here matches that.</p>}
            </div>
        </dialog>
    );
};

export default Finder;
