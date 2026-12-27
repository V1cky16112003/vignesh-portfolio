import {
    type ComponentType,
    type MouseEvent,
    useCallback,
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import { flushSync } from "react-dom";
import { useContent } from "../content";
import { buddy } from "../lib/buddy";
import { useSavedSwitch } from "../lib/hooks";
import { isCalm, openFrom } from "../lib/motion";
import { CHAT, isChat, isWork, type OpenPlace, workLink } from "../lib/places";
import { worksFrom } from "../lib/projects";
import type { ChatProps } from "./chat/Chat";
import Front from "./front/Front";

// Saved with each browser history entry.
type Entry = {
    // Position in this visit's trail, for the chat's own back and forward arrows.
    at: number;
    id: string;
    // This entry opened a project window over the front page, so closing the window goes back.
    over?: boolean;
    // How far the front page was scrolled.
    y?: number;
};

type Trip = {
    passage?: number;
    // The chat door that was clicked. The chat opens out of it.
    door?: Element;
    y?: number;
    first?: boolean;
    focus?: boolean;
};

const DOOR_FILL = "#303030";
const entry = () => window.history.state as Entry | null;
const linkedId = () => {
    try {
        return decodeURIComponent(window.location.hash.slice(1));
    } catch {
        return "";
    }
};
const urlFor = (id: string) => window.location.pathname + window.location.search + (id && `#${id}`);

const Portfolio = () => {
    const content = useContent();
    const works = useMemo(() => worksFrom(content), [content]);
    const [snowing, toggleSnow] = useSavedSwitch("snow");

    // Turns any link into a place that exists. Chats are checked by the chat itself.
    const known = useCallback(
        (id: string) => {
            if (isChat(id)) return id;
            if (isWork(id)) return works.some((work) => workLink(work.id) === id) ? id : works.length ? "work" : "";
            const fixed = ["about", "contact", ...(works.length ? ["work"] : [])];
            if (content.about.outcomes.length) fixed.push("results");
            if (content.career.length) fixed.push("experience");
            if (content.skills.length) fixed.push("skills");
            return fixed.includes(id) || content.sections.some((section) => section.id === id) ? id : "";
        },
        [content, works],
    );

    const [place, setPlace] = useState(() => ({
        id: known(entry()?.id ?? linkedId()),
        passage: undefined as number | undefined,
        focus: false,
        visit: 0,
        canGoBack: false,
        canGoForward: false,
    }));
    const inChat = isChat(place.id);
    // The front page stays visible behind the chat until the door has finished opening.
    const [covered, setCovered] = useState(inChat);
    const [Chat, setChat] = useState<ComponentType<ChatProps> | null>(null);

    const here = useRef(place.id);
    const trail = useRef({ at: 0, top: 0, frontY: 0, offsets: {} as Record<number, number> });
    const chatReady = useRef<Promise<void> | null>(null);
    const chatLoaded = useRef(false);
    const latestTrip = useRef(0);
    const leaving = useRef(false);

    // The chat's code is fetched when someone reaches for it.
    const loadChat = useCallback(() => {
        chatReady.current ??= import("./chat/Chat").then(
            (module) => {
                chatLoaded.current = true;
                setChat(() => module.default);
            },
            (error) => {
                chatReady.current = null;
                throw error;
            },
        );
        return chatReady.current;
    }, []);

    const travel = useCallback(
        (id: string, trip: Trip = {}) => {
            const number = ++latestTrip.current;
            const wasOnFront = !isChat(here.current);

            if (isChat(id) && !chatLoaded.current) {
                loadChat().then(
                    () => number === latestTrip.current && travel(id, trip),
                    // An old tab can ask for code that a newer release has replaced. Reloading fetches the new one.
                    () => (trip.first ? travel("", { first: true }) : window.location.reload()),
                );
                return;
            }
            // A window opens over the project gallery, so go there first.
            if (isWork(id) && (!wasOnFront || trip.first)) travel("work", { ...trip, focus: false });

            const doorway = trip.door?.getBoundingClientRect();
            const seat = buddy.element.getBoundingClientRect();
            here.current = id;
            // The first view is already on screen. Later ones must be drawn before anything is measured.
            const draw = trip.first ? (update: () => void) => update() : flushSync;
            draw(() => {
                setPlace(({ visit }) => ({
                    id,
                    passage: trip.passage,
                    focus: Boolean(trip.focus),
                    visit: visit + 1,
                    canGoBack: trail.current.at > 0,
                    canGoForward: trail.current.at < trail.current.top,
                }));
                if (!isChat(id)) setCovered(false);
            });

            if (isChat(id)) {
                if (!wasOnFront && !trip.first) return;
                const cover = () => isChat(here.current) && setCovered(true);
                const app = document.getElementById("app");
                if (!doorway || !app || isCalm()) return cover();
                openFrom(app, doorway, document.body, DOOR_FILL).then(cover, cover);
                buddy.jumpFrom(seat);
                return;
            }

            if (isWork(id)) return;
            const target = id ? document.getElementById(id) : null;
            const header = document.querySelector<HTMLElement>("#front .top")?.offsetHeight ?? 0;
            const arriving = !wasOnFront || trip.first;
            if (arriving && !trip.first && !isCalm())
                document.getElementById("front")?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240 });
            const top =
                trip.y ??
                (target
                    ? target.getBoundingClientRect().top + window.scrollY - (header - 1)
                    : arriving
                      ? trail.current.frontY
                      : 0);
            const smooth = !arriving && trip.y === undefined && !isCalm();
            window.scrollTo({ top, behavior: smooth ? "smooth" : "instant" });
            if (trip.focus) target?.focus({ preventScroll: true });
        },
        [loadChat],
    );

    const open = useCallback(
        (wanted: string, trip: Trip = {}) => {
            const id = known(wanted);
            if (id !== here.current || !entry()) {
                const steps = trail.current;
                steps.top = ++steps.at;
                delete steps.offsets[steps.at];
                const next: Entry = { at: steps.at, id, over: isWork(id) && !isChat(here.current) };
                window.history.pushState(next, "", urlFor(id));
            }
            travel(id, { ...trip, focus: true });
        },
        [known, travel],
    );

    const swapWork = (id: string, over: boolean | undefined) => {
        window.history.replaceState({ ...entry(), id, over }, "", urlFor(id));
        travel(id, { y: window.scrollY });
    };
    const openWork = isWork(place.id) ? place.id.slice("work-".length) : null;
    const turn = (step: number) => {
        const next = works.findIndex((work) => work.id === openWork) + step + works.length;
        swapWork(workLink(works[next % works.length].id), entry()?.over);
    };
    const closeWork = () => {
        if (leaving.current) return;
        if (entry()?.over) {
            leaving.current = true;
            window.history.back();
        } else swapWork("work", undefined);
    };

    // The first view, and the browser's own Back and Forward.
    useEffect(() => {
        window.history.scrollRestoration = "manual";
        const saved = entry();
        const start = here.current;
        const steps = trail.current;
        steps.at = steps.top = saved?.at ?? 0;
        window.history.replaceState({ ...saved, at: steps.at, id: start } satisfies Entry, "");
        travel(start, { first: true, y: isChat(start) ? undefined : saved?.y });
        // The headline's font can move the sections as it arrives.
        if (start && !isChat(start) && saved?.y === undefined)
            document.fonts?.ready.then(() => {
                if (here.current === start)
                    document.getElementById(isWork(start) ? "work" : start)?.scrollIntoView({ behavior: "instant" });
            });

        const onPop = (event: PopStateEvent) => {
            leaving.current = false;
            const state = event.state as Entry | null;
            steps.at = state?.at ?? 0;
            steps.top = Math.max(steps.top, steps.at);
            const id = known(state?.id ?? linkedId());
            travel(id, { y: isChat(id) ? undefined : (steps.offsets[steps.at] ?? state?.y) });
        };
        let saving = 0;
        const onScroll = () => {
            if (isChat(here.current)) return;
            steps.frontY = steps.offsets[steps.at] = window.scrollY;
            clearTimeout(saving);
            saving = window.setTimeout(() => {
                if (!isChat(here.current)) window.history.replaceState({ ...entry(), y: window.scrollY }, "");
            }, 250);
        };
        window.addEventListener("popstate", onPop);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            clearTimeout(saving);
            window.removeEventListener("popstate", onPop);
            window.removeEventListener("scroll", onScroll);
        };
    }, [known, travel]);

    useLayoutEffect(() => {
        document.documentElement.classList.toggle("in-chat", inChat);
    }, [inChat]);

    // Every link on the site is an ordinary "#place" link, handled here.
    const followLink = (event: MouseEvent) => {
        if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.button) return;
        const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
        if (!link) return;
        event.preventDefault();
        const passage = link.dataset.passageLink;
        open(link.hash.slice(1), {
            door: "door" in link.dataset ? link : undefined,
            passage: passage === undefined ? undefined : Number(passage),
        });
    };
    const openPlace: OpenPlace = open;
    const nearChat = () => void loadChat().catch(() => undefined);

    return (
        <div className="site" onClick={followLink}>
            <Front
                works={works}
                hidden={covered}
                active={!inChat}
                openWork={openWork}
                snowing={snowing}
                onSnow={toggleSnow}
                onTurn={turn}
                onCloseWork={closeWork}
                onNearChat={nearChat}
            />
            {Chat && (
                <Chat
                    works={works}
                    place={place}
                    active={inChat}
                    snowing={snowing}
                    onSnow={toggleSnow}
                    onOpen={openPlace}
                />
            )}
        </div>
    );
};

export default Portfolio;
