import type { PointerEventHandler } from "react";
import { CV_URL, useContent } from "../../content";
import { CHAT } from "../../lib/places";
import type { Work } from "../../lib/projects";
import Icon from "../Icon";
import Snow, { SnowButton } from "../Snow";
import Gallery from "./Gallery";
import Hero from "./Hero";
import Sections from "./Sections";

type Props = {
    works: Work[];
    hidden: boolean;
    // False once the chat is open, even while the front page is still visible behind it.
    active: boolean;
    openWork: string | null;
    snowing: boolean;
    onSnow: () => void;
    onTurn: (step: number) => void;
    onCloseWork: () => void;
    onNearChat: () => void;
};

const SNOW_AVOIDS = ".hero h1 .ln, .lead, .door, .sec";

const Front = ({ works, hidden, active, openWork, snowing, onSnow, onTurn, onCloseWork, onNearChat }: Props) => {
    const content = useContent();
    const nearChat: PointerEventHandler = () => onNearChat();

    return (
        <div id="front" hidden={hidden}>
            <a className="skip" href={works.length ? "#work" : "#about"}>
                Skip to {works.length ? "projects" : "content"}
            </a>
            <Snow on={snowing} kind="page" avoid={SNOW_AVOIDS} refresh={hidden} />
            <header className="top">
                <div className="wrap">
                    <a className="name" href="#">
                        Vignesh Ram Sivakumar
                    </a>
                    <nav aria-label="Main">
                        {works.length > 0 && <a href="#work">Work</a>}
                        {content.career.length > 0 && <a href="#experience">Experience</a>}
                        <a href="#contact">Contact</a>
                    </nav>
                    <SnowButton on={snowing} onToggle={onSnow} />
                    <a className="cv" href={CV_URL}>
                        <span>Download </span>CV
                    </a>
                    <div className="switch">
                        <span className="on" title="Portfolio page">
                            <Icon name="page" />
                        </span>
                        <a
                            href={`#${CHAT}`}
                            aria-label="Chat with my portfolio"
                            title="Chat with my portfolio"
                            onPointerEnter={nearChat}
                            onFocus={onNearChat}
                        >
                            <Icon name="chat" />
                        </a>
                    </div>
                </div>
            </header>
            <main>
                <Hero readFrom={works.length ? "work" : "about"} buddyHere={active} onNearChat={onNearChat} />
                <div className="wrap">
                    {works.length > 0 && (
                        <Gallery works={works} openWork={openWork} onTurn={onTurn} onClose={onCloseWork} />
                    )}
                    <Sections />
                </div>
            </main>
            <footer className="wrap">
                <p>Vignesh Ram Sivakumar, {new Date().getFullYear()}. Designed and built by me.</p>
                <a href={`#${CHAT}`} onPointerEnter={nearChat} onFocus={onNearChat}>
                    Chat with my portfolio
                </a>
            </footer>
        </div>
    );
};

export default Front;
