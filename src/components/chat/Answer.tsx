import { useContent } from "../../content";
import type { Chat, ChatPassage } from "../../lib/chats";
import type { Result } from "../../lib/search";
import Passages from "./Passages";

type Found = Omit<Result, "hits"> & { hits: { passage: ChatPassage; keyword: number }[] };

type Props = {
    question: string;
    result: Found | null;
    here: string;
    chatOf: (passage: ChatPassage) => Chat | undefined;
    helpful: string[];
    onAsk: (question: string) => void;
};

const ROWS = ["job", "skill", "outcome", "way"];
// A second passage is shown only if it matched nearly as well as the first.
const CLOSE_SECOND = 0.6;

// The words that this site never mentions, spelled as they were typed.
const unknownWords = (question: string, missing: string[]) =>
    missing
        .slice(0, 2)
        .map((word) => {
            const at = question.toLowerCase().indexOf(word);
            return `“${at < 0 ? word : question.slice(at, at + word.length)}”`;
        })
        .join(" or ");

const Answer = ({ question, result, here, chatOf, helpful, onAsk }: Props) => {
    const { contact } = useContent();
    if (!result)
        return (
            <div className="ans" role="status">
                <p className="wait" />
            </div>
        );

    const [best] = result.hits;
    const close = (hit: Found["hits"][number]) => hit === best || hit.keyword >= CLOSE_SECOND * best.keyword;

    const sources: { chat: Chat; passage: number }[] = [];
    if (result.ok || result.coverage >= 0.2)
        for (const hit of result.hits.slice(0, 3)) {
            const chat = chatOf(hit.passage);
            if (!chat || chat.id === here || !close(hit) || sources.length > 1) continue;
            if (!sources.some((source) => source.chat === chat)) sources.push({ chat, passage: hit.passage.id });
        }

    const rows =
        result.ok && ROWS.includes(best.passage.view.type)
            ? result.hits
                  .filter((hit) => hit.passage.view.type === best.passage.view.type && close(hit))
                  .filter((hit) => hit.passage.label === best.passage.label)
                  .slice(0, 2)
            : [];
    const unknown = unknownWords(question, result.missing);
    const others = helpful.filter((suggestion) => suggestion !== question);

    return (
        <div className="ans" role="status">
            {rows.length > 0 ? (
                <div className="laid">
                    <Passages passages={rows.map(({ passage }) => passage)} />
                </div>
            ) : result.ok ? (
                <p>{result.answer.replace(/^Built with /, `${chatOf(best.passage)?.name} is built with `)}</p>
            ) : (
                <p>
                    {unknown
                        ? `I haven’t written about ${unknown} here, so I won’t guess. `
                        : "I can’t find that here, so I won’t guess. "}
                    Ask me directly: <a href={`mailto:${contact.email}`}>{contact.email}</a>
                </p>
            )}
            {sources.length > 0 && (
                <p className="src">
                    {sources.map(({ chat, passage }) => (
                        <a key={chat.id} className="btn" href={`#${chat.id}`} data-passage-link={passage}>
                            Open {chat.name}
                        </a>
                    ))}
                </p>
            )}
            {!result.ok && (
                <div className="more">
                    {others.map((suggestion) => (
                        <button key={suggestion} type="button" className="chip" onClick={() => onAsk(suggestion)}>
                            {suggestion}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Answer;
