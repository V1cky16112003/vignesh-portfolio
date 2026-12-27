import type { Prose as ProseText } from "../lib/text";

// A paragraph with its lead phrase in bold and any list items below it.
const Prose = ({ text: { lead, body, items }, passage }: { text: ProseText; passage?: number }) => (
    <div data-passage={passage}>
        <p>
            {lead && <b>{lead}</b>}
            {lead && body && " "}
            {body}
        </p>
        {items.length > 0 && (
            <ul>
                {items.map((item, i) => (
                    <li key={i}>{item}</li>
                ))}
            </ul>
        )}
    </div>
);

export default Prose;
