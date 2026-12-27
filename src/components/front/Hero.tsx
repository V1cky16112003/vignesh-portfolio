import { useContent } from "../../content";
import { buddy } from "../../lib/buddy";
import { CHAT } from "../../lib/places";
import BuddySpot from "../BuddySpot";
import Icon from "../Icon";

type Props = { readFrom: string; buddyHere: boolean; onNearChat: () => void };

const Hero = ({ readFrom, buddyHere, onNearChat }: Props) => {
    const { landing } = useContent();
    const lookAtChat = () => {
        buddy.cheer();
        onNearChat();
    };

    return (
        <section className="hero wrap" aria-labelledby="headline">
            <h1 id="headline">
                {landing.headline.map((line, i) => (
                    <span key={i} className="ln" style={{ animationDelay: `${i * 120}ms` }}>
                        {line}{" "}
                    </span>
                ))}
            </h1>
            <div className="lead">
                <p>{landing.intro}</p>
                {landing.status && (
                    <p className="status">
                        <i />
                        {landing.status}
                    </p>
                )}
            </div>
            <div className="doors">
                <a className="door read-door" href={`#${readFrom}`}>
                    <b>Read the portfolio</b>
                    <span>Projects, results and experience on one page</span>
                    <Icon name="arrowDown" />
                </a>
                <div className="house">
                    <BuddySpot active={buddyHere} />
                    <a
                        className="door chat-door"
                        href={`#${CHAT}`}
                        data-door
                        onPointerEnter={lookAtChat}
                        onFocus={onNearChat}
                    >
                        <b>Chat with my portfolio</b>
                        <span>Open it like an app and ask me questions</span>
                        <Icon name="arrowRight" />
                    </a>
                </div>
            </div>
        </section>
    );
};

export default Hero;
