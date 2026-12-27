import { type ReactNode, type RefObject, useState } from "react";
import { CV_URL, useContent } from "../../content";
import type { Chat } from "../../lib/chats";
import { availabilityOf, CHAT, chatLink, phonesOf } from "../../lib/places";
import Icon from "../Icon";
import Menu from "./Menu";

type Props = {
    chats: Chat[];
    asked: { id: string; name: string }[];
    current: string;
    opened: ReadonlySet<string>;
    canGoBack: boolean;
    canGoForward: boolean;
    hideButton: RefObject<HTMLButtonElement>;
    onHide: () => void;
    onFind: () => void;
};

const Group = ({ id, name, children }: { id: string; name: string; children: ReactNode }) => {
    const [open, setOpen] = useState(true);
    return (
        <div className="group" id={id}>
            <button type="button" className="label" aria-expanded={open} onClick={() => setOpen(!open)}>
                {name}
                <Icon name="down" />
            </button>
            <div hidden={!open}>{children}</div>
        </div>
    );
};

const Sidebar = (props: Props) => {
    const { chats, asked, current, opened, canGoBack, canGoForward, hideButton, onHide, onFind } = props;
    const content = useContent();
    const row = ({ id, name }: { id: string; name: string }) => (
        <a
            key={id}
            className={opened.has(id) ? "row seen" : "row"}
            href={`#${id}`}
            aria-current={id === current ? "page" : undefined}
        >
            <span>{name}</span>
            <i className="dot" title="Not opened yet" />
        </a>
    );

    return (
        <nav id="nav" aria-label="Chats">
            <div className="bar">
                <button ref={hideButton} type="button" className="ic" aria-label="Hide sidebar" onClick={onHide}>
                    <Icon name="left" />
                </button>
                <button
                    type="button"
                    className="ic"
                    id="back"
                    aria-label="Back"
                    disabled={!canGoBack}
                    onClick={() => window.history.back()}
                >
                    <Icon name="back" />
                </button>
                <button
                    type="button"
                    className="ic"
                    id="fwd"
                    aria-label="Forward"
                    disabled={!canGoForward}
                    onClick={() => window.history.forward()}
                >
                    <Icon name="forward" />
                </button>
                <div className="switch">
                    <span className="on" title="Chat">
                        <Icon name="chat" />
                    </span>
                    <a href="#" id="v-page" aria-label="Portfolio page" title="Portfolio page">
                        <Icon name="page" />
                    </a>
                </div>
            </div>
            <div className="list">
                <a
                    className="row top-row"
                    href={`#${CHAT}`}
                    id="new"
                    aria-current={current === CHAT ? "page" : undefined}
                >
                    <Icon name="plus" />
                    <span>New</span>
                </a>
                <button type="button" className="row top-row" id="find" onClick={onFind}>
                    <Icon name="search" />
                    <span>Search</span>
                </button>
                <a
                    className="row top-row"
                    href={`#${chatLink("library")}`}
                    aria-current={current === chatLink("library") ? "page" : undefined}
                >
                    <Icon name="library" />
                    <span>Your library</span>
                </a>
                {chats.some((chat) => chat.work) && (
                    <Group id="g-projects" name="Projects">
                        {chats.filter((chat) => chat.work).map(row)}
                    </Group>
                )}
                <Group id="g-about" name="About Vignesh">
                    {chats.filter((chat) => !chat.work).map(row)}
                </Group>
                {asked.length > 0 && (
                    <Group id="g-recents" name="Your questions">
                        {asked.map(row)}
                    </Group>
                )}
            </div>
            <Menu
                className="me"
                up
                button={
                    <>
                        <span className="face" aria-hidden="true">
                            V
                        </span>
                        <span>
                            Vignesh
                            {availabilityOf(content).open && <small> · Open to work</small>}
                        </span>
                        <Icon name="down" />
                    </>
                }
            >
                <a href={CV_URL}>Download CV</a>
                <a href={`mailto:${content.contact.email}`}>Email {content.contact.email}</a>
                {phonesOf(content).map(({ label, href }) => (
                    <a key={label} href={href}>
                        Call {label}
                    </a>
                ))}
            </Menu>
        </nav>
    );
};

export default Sidebar;
