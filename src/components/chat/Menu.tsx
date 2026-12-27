import { type ReactNode, useEffect, useId, useRef, useState } from "react";

type Props = {
    // Needed when the button itself has no text.
    label?: string;
    button: ReactNode;
    buttonClass?: string;
    className?: string;
    up?: boolean;
    children: ReactNode;
};

// A button that opens a short list of links. A click elsewhere, a choice or Escape closes it.
const Menu = ({ label, button, buttonClass, className = "", up, children }: Props) => {
    const id = useId();
    const root = useRef<HTMLDivElement>(null);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (!open) return;
        const onPress = (event: PointerEvent) => {
            if (!root.current?.contains(event.target as Node)) setOpen(false);
        };
        // Runs before the chat's own Escape, which would close the sidebar as well.
        const onKey = (event: KeyboardEvent) => {
            if (event.key !== "Escape") return;
            event.preventDefault();
            setOpen(false);
            root.current?.querySelector("button")?.focus();
        };
        document.addEventListener("pointerdown", onPress);
        document.addEventListener("keydown", onKey, true);
        return () => {
            document.removeEventListener("pointerdown", onPress);
            document.removeEventListener("keydown", onKey, true);
        };
    }, [open]);

    return (
        <div ref={root} className={`pop ${className}`}>
            <button
                type="button"
                className={buttonClass}
                aria-expanded={open}
                aria-controls={id}
                aria-label={label}
                onClick={() => setOpen(!open)}
            >
                {button}
            </button>
            <div className={up ? "menu up" : "menu"} id={id} hidden={!open} onClick={() => setOpen(false)}>
                {children}
            </div>
        </div>
    );
};

export default Menu;
