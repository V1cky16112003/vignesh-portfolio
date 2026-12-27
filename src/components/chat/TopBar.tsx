import type { RefObject } from "react";
import { CV_URL } from "../../content";
import Icon from "../Icon";
import { SnowButton } from "../Snow";

type Props = {
    name: string;
    snowing: boolean;
    onSnow: () => void;
    showButton: RefObject<HTMLButtonElement>;
    onShowSide: () => void;
    panelButton: RefObject<HTMLButtonElement>;
    // Whether the project panel is open, or null when this view has none.
    panel: boolean | null;
    onPanel: () => void;
};

const TopBar = ({ name, snowing, onSnow, showButton, onShowSide, panelButton, panel, onPanel }: Props) => (
    <header className="bar">
        <button ref={showButton} type="button" className="ic" id="show" aria-label="Show sidebar" onClick={onShowSide}>
            <Icon name="left" />
        </button>
        <p className="where">
            <a href="#" title="Back to the portfolio page">
                <span className="full">Vignesh Ram Sivakumar</span>
                <span className="first" aria-hidden="true">
                    Vignesh
                </span>
            </a>
            <span id="where">{name}</span>
        </p>
        <SnowButton on={snowing} onToggle={onSnow} />
        <a className="cv" href={CV_URL}>
            <span>Download </span>CV
        </a>
        <button
            ref={panelButton}
            type="button"
            className="ic"
            id="p-toggle"
            aria-pressed={panel ?? false}
            aria-label="Project panel"
            title="Project panel"
            hidden={panel === null}
            onClick={onPanel}
        >
            <Icon name="right" />
        </button>
    </header>
);

export default TopBar;
