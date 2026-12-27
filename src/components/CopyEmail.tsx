import { useRef, useState } from "react";
import Icon from "./Icon";

const CopyEmail = ({ email, passage }: { email: string; passage?: number }) => {
    const address = useRef<HTMLSpanElement>(null);
    const [label, setLabel] = useState("Copy");

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(email);
            setLabel("Copied");
        } catch {
            // Without clipboard access, select the address so it can be copied by hand.
            if (address.current) getSelection()?.selectAllChildren(address.current);
            setLabel("Selected");
        }
        setTimeout(() => setLabel("Copy"), 2000);
    };

    return (
        <p className="mail">
            <a href={`mailto:${email}`} data-passage={passage}>
                <span className="vh">Email: </span>
                <span ref={address}>{email}</span>
            </a>
            <button type="button" className="btn" onClick={copy}>
                <Icon name="copy" />
                <span>{label}</span>
            </button>
        </p>
    );
};

export default CopyEmail;
