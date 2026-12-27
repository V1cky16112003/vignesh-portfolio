import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import "../../styles/chat.css";
import { useContent } from "../../content";
import { buddy } from "../../lib/buddy";
import { chatsFrom } from "../../lib/chats";
import { useMedia } from "../../lib/hooks";
import { isCalm } from "../../lib/motion";
import { GENERAL_QUESTIONS } from "../../lib/names";
import { CHAT, chatLink, type OpenPlace } from "../../lib/places";
import type { Work } from "../../lib/projects";
import { createSearch } from "../../lib/search";
import { write } from "../../lib/typewriter";
import Snow from "../Snow";
import Conversation, { type Exchange } from "./Conversation";
import Finder from "./Finder";
import Library from "./Library";
import MessageBox from "./MessageBox";
import ProjectDetails from "./ProjectDetails";
import Sidebar from "./Sidebar";
import Starters from "./Starters";
import TopBar from "./TopBar";
import Icon from "../Icon";

export type ChatProps = {
    works: Work[];
    place: { id: string; passage?: number; focus: boolean; visit: number; canGoBack: boolean; canGoForward: boolean };
    active: boolean;
    snowing: boolean;
    onSnow: () => void;
    onOpen: OpenPlace;
};

const LIBRARY = chatLink("library");
const THINKING_MS = 520;
const SNOW_AVOIDS = ".hello h1, .hello p, .picks, .asks a > span, .bar .where, .bar .cv, #note";

const greeting = () => {
    const hour = new Date().getHours();
    const part = hour < 5 || hour >= 17 ? "evening" : hour < 12 ? "morning" : "afternoon";
    return `Good ${part}, I’m\u00a0Vignesh.`;
};

const Chat = ({ works, place, active, snowing, onSnow, onOpen }: ChatProps) => {
    const content = useContent();
    const chats = useMemo(() => chatsFrom(content, works), [content, works]);
    const search = useMemo(() => createSearch(chats.flatMap((chat) => chat.passages)), [chats]);
    // Only questions that the search can answer are ever suggested.
    const answerable = useCallback((questions: string[]) => questions.filter((q) => search(q).ok), [search]);

    const small = useMedia("(max-width: 860px)");
    const wide = useMedia("(min-width: 1200px)");
    const [sideOpen, setSideOpen] = useState(!small);
    const [panelOpen, setPanelOpen] = useState(true);
    const [finding, setFinding] = useState(false);
    const [opened, setOpened] = useState<ReadonlySet<string>>(new Set());
    const [asked, setAsked] = useState<{ id: string; name: string }[]>([]);
    const [threads, setThreads] = useState<Record<string, Exchange[]>>({});
    const questions = useRef(0);
    const hello = useRef<HTMLHeadingElement>(null);
    const greeted = useRef(false);
    const scroller = useRef<HTMLDivElement>(null);
    const showSide = useRef<HTMLButtonElement>(null);
    const hideSide = useRef<HTMLButtonElement>(null);
    const showPanel = useRef<HTMLButtonElement>(null);

    // While the front page is showing, keep what the chat last showed.
    const lastShown = useRef(place);
    if (active) lastShown.current = place;
    const { id, passage, focus, visit } = lastShown.current;

    const chat = chats.find((c) => c.id === id);
    const question = asked.find((a) => a.id === id);
    const library = id === LIBRARY;
    const name = chat?.name ?? question?.name ?? (library ? "Your library" : "");
    const view = name ? "chat" : "home";
    const canShowPanel = Boolean(chat?.work) && wide;
    const inPanel = canShowPanel && panelOpen;

    useEffect(() => setSideOpen(!small), [small]);

    useLayoutEffect(() => {
        if (!active) return;
        if (small) setSideOpen(false);
        setOpened((before) => (before.has(id) ? before : new Set(before).add(id)));
        if (view === "home" && !greeted.current) {
            greeted.current = true;
            write(hello.current, 620);
        }
    }, [active, id, visit, view, small]);

    // A search result points at one passage: bring it into view and mark it.
    useEffect(() => {
        if (!active || passage === undefined) return;
        const target = document.querySelector(`#app [data-passage="${passage}"]`);
        if (!target) return;
        target.scrollIntoView({ block: "center", behavior: isCalm() ? "auto" : "smooth" });
        target.classList.add("found");
        const timer = setTimeout(() => target.classList.remove("found"), 2600);
        return () => {
            clearTimeout(timer);
            target.classList.remove("found");
        };
    }, [active, passage, visit]);

    const setSide = (show: boolean) => {
        setSideOpen(show);
        // The button that was pressed goes away, so focus moves to the one that undoes it.
        requestAnimationFrame(() => (show ? hideSide : showSide).current?.focus());
    };

    useEffect(() => {
        if (!active) return;
        const onKey = (event: KeyboardEvent) => {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
                event.preventDefault();
                setFinding(true);
            } else if (event.key === "Escape" && !event.defaultPrevented && small && sideOpen) setSide(false);
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [active, small, sideOpen]);

    const ask = async (text: string) => {
        const exchange: Exchange = { key: ++questions.current, question: text, result: null };
        const add = (thread: string) =>
            setThreads((before) => ({ ...before, [thread]: [...(before[thread] ?? []), exchange] }));
        let thread = chat?.id ?? question?.id;
        if (thread) add(thread);
        else {
            // A question from the home screen or the library starts a chat of its own.
            const started = chatLink(`question-${exchange.key}`);
            thread = started;
            setAsked((before) => [{ id: started, name: text }, ...before]);
            add(started);
            onOpen(started);
        }
        buddy.cheer();
        if (!isCalm()) await new Promise((done) => setTimeout(done, THINKING_MS));
        const result = search(text);
        const target = thread;
        setThreads((before) => ({
            ...before,
            [target]: before[target].map((e) => (e.key === exchange.key ? { ...e, result } : e)),
        }));
    };

    const openFinder = () => {
        if (small) setSideOpen(false);
        setFinding(true);
    };
    const position = chats.findIndex((c) => c.id === chat?.id);
    const following = chat && chats[(position + 1) % chats.length];

    return (
        <div id="app" className={sideOpen ? undefined : "noside"} data-view={view} hidden={!active}>
            <a
                className="skip"
                href="#q"
                onClick={(event) => {
                    event.preventDefault();
                    document.getElementById("q")?.focus();
                }}
            >
                Skip to the message box
            </a>
            <Sidebar
                chats={chats}
                asked={asked}
                current={name ? id : CHAT}
                opened={opened}
                canGoBack={place.canGoBack}
                canGoForward={place.canGoForward}
                hideButton={hideSide}
                onHide={() => setSide(false)}
                onFind={openFinder}
            />
            {small && sideOpen && <div id="scrim" onClick={() => setSideOpen(false)} />}

            <main id="main">
                <Snow on={snowing} kind="pane" avoid={SNOW_AVOIDS} refresh={`${active}${view}${sideOpen}`} />
                <TopBar
                    name={name}
                    snowing={snowing}
                    onSnow={onSnow}
                    showButton={showSide}
                    onShowSide={() => setSide(true)}
                    panelButton={showPanel}
                    panel={canShowPanel ? panelOpen : null}
                    onPanel={() => setPanelOpen(!panelOpen)}
                />
                <div className="hello">
                    <h1 ref={hello}>{greeting()}</h1>
                    <p>{content.landing.headline.join(" ")}</p>
                </div>
                <div id="scroll" ref={scroller}>
                    {library && <Library works={works} focus={focus} />}
                    {(chat || question) && (
                        <Conversation
                            key={id}
                            id={id}
                            name={name}
                            chat={chat}
                            following={following}
                            suggestions={chat ? answerable(chat.next) : []}
                            helpful={answerable(GENERAL_QUESTIONS)}
                            exchanges={threads[id] ?? []}
                            chats={chats}
                            scroller={scroller}
                            details={chat?.work && !inPanel ? <ProjectDetails chat={chat} work={chat.work} /> : null}
                            fresh={!opened.has(id) && !question && passage === undefined}
                            focus={focus && passage === undefined}
                            visit={visit}
                            onAsk={ask}
                        />
                    )}
                </div>
                <MessageBox active={active} view={view} onAsk={ask} />
                <Starters chats={chats} />
                <p id="note">Answers are quoted from my own write-ups. No AI model is used.</p>
            </main>

            {inPanel && chat?.work && (
                <aside id="panel" aria-label="Project details">
                    <div className="bar">
                        <p>Project details</p>
                        <button
                            type="button"
                            className="ic"
                            id="p-close"
                            aria-label="Close panel"
                            onClick={() => {
                                setPanelOpen(false);
                                showPanel.current?.focus();
                            }}
                        >
                            <Icon name="close" />
                        </button>
                    </div>
                    <div className="in" key={id}>
                        <ProjectDetails chat={chat} work={chat.work} />
                    </div>
                </aside>
            )}
            <Finder
                open={finding && active}
                chats={chats}
                others={[...asked, { id: LIBRARY, name: "Your library" }]}
                search={search}
                onClose={() => setFinding(false)}
            />
        </div>
    );
};

export default Chat;
