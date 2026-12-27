import { useContent } from "../../content";
import type { Chat } from "../../lib/chats";
import { HOME_PROJECTS } from "../../lib/names";
import { availabilityOf, chatLink } from "../../lib/places";
import Icon from "../Icon";
import Menu from "./Menu";

// Below the message box on the home screen: shortcuts and three questions to start with.
const Starters = ({ chats }: { chats: Chat[] }) => {
    const content = useContent();
    const projects = chats.filter((chat) => chat.work);
    const chosen = HOME_PROJECTS.flatMap((id) => projects.filter((chat) => chat.work?.id === id));
    const starters = [...chosen, ...[...projects, ...chats].filter((chat) => !chosen.includes(chat))];

    return (
        <div className="under">
            <div className="picks">
                {projects.length > 0 && (
                    <Menu
                        button={
                            <>
                                <Icon name="book" />
                                All projects
                                <Icon name="down" />
                            </>
                        }
                    >
                        {projects.map((chat) => (
                            <a key={chat.id} href={`#${chat.id}`}>
                                {chat.name}
                            </a>
                        ))}
                    </Menu>
                )}
                {content.contact.location && (
                    <span className="at">
                        <Icon name="pin" />
                        {content.contact.location}
                    </span>
                )}
                {availabilityOf(content).immediate && (
                    <a className="join" href={`#${chatLink("contact")}`}>
                        Immediate joiner
                    </a>
                )}
            </div>
            <ul className="asks">
                {starters.slice(0, 3).map((chat) => (
                    <li key={chat.id}>
                        <a href={`#${chat.id}`}>
                            <Icon name="chatDots" />
                            <span>
                                <b>Ask</b> {chat.ask}
                            </span>
                        </a>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default Starters;
