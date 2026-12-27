import type { ReactNode } from "react";

const PATHS = {
    left: (
        <>
            <rect x="1.75" y="2.75" width="12.5" height="10.5" rx="2" />
            <path d="M4.6 5.8v4.4" />
        </>
    ),
    right: (
        <>
            <rect x="1.75" y="2.75" width="12.5" height="10.5" rx="2" />
            <path d="M11.4 5.8v4.4" />
        </>
    ),
    back: <path d="M10 3.5 5.5 8l4.5 4.5" />,
    forward: <path d="M6 3.5 10.5 8 6 12.5" />,
    arrowRight: <path d="M3 8h10M9 4l4 4-4 4" />,
    arrowDown: <path d="M8 3v10M4 9l4 4 4-4" />,
    arrowUp: <path d="M8 13V3.2M3.8 7.2 8 3l4.2 4.2" />,
    down: <path d="m4.5 6.5 3.5 3.5 3.5-3.5" />,
    plus: <path d="M8 2.5v11M2.5 8h11" />,
    close: <path d="m3.5 3.5 9 9M12.5 3.5l-9 9" />,
    search: (
        <>
            <circle cx="7.2" cy="7.2" r="5" />
            <path d="m11 11 3.2 3.2" />
        </>
    ),
    library: <path d="M1.8 2.8h3.4v10.5H1.8zM5.2 2.8h3.4v10.5H5.2zM9.2 3.3l2.9-.7 2.3 10.1-2.9.7z" />,
    chat: (
        <path d="M13.9 7.7c0 3-2.6 5.3-5.9 5.3-.9 0-1.8-.2-2.6-.5L2.3 13.2l.8-2.6a5 5 0 0 1-1-2.9C2.1 4.7 4.7 2.4 8 2.4s5.9 2.3 5.9 5.3z" />
    ),
    chatDots: (
        <>
            <path d="M13.9 7.7c0 3-2.6 5.3-5.9 5.3-.9 0-1.8-.2-2.6-.5L2.3 13.2l.8-2.6a5 5 0 0 1-1-2.9C2.1 4.7 4.7 2.4 8 2.4s5.9 2.3 5.9 5.3z" />
            <path d="M5.4 7.7h.01M8 7.7h.01M10.6 7.7h.01" strokeWidth="1.7" />
        </>
    ),
    page: <path d="M3.5 1.8h9v12.4h-9zM5.8 5h4.4M5.8 8h4.4M5.8 11h2.6" />,
    snow: (
        <path
            d="M8 1.5v13M2.4 4.75l11.2 6.5M13.6 4.75 2.4 11.25M6.2 2.7 8 4.3l1.8-1.6M6.2 13.3 8 11.7l1.8 1.6M2.6 7.2l2.2-.8-.5-2.4M13.4 8.8l-2.2.8.5 2.4M13.4 7.2l-2.2-.8.5-2.4M2.6 8.8l2.2.8-.5 2.4"
            strokeWidth="1.15"
        />
    ),
    book: <path d="M3.2 12.3V3.4c0-.8.6-1.4 1.4-1.4h8.2v8.8H4.7a1.5 1.5 0 0 0 0 3h8.1" />,
    pin: (
        <>
            <path d="M8 14.3s4.7-4.2 4.7-7.7a4.7 4.7 0 0 0-9.4 0c0 3.5 4.7 7.7 4.7 7.7z" />
            <circle cx="8" cy="6.6" r="1.6" />
        </>
    ),
    play: <path d="M5 3.2v9.6L12.6 8z" fill="currentColor" />,
    pause: <path d="M5.3 3.5v9M10.7 3.5v9" strokeWidth="2.4" />,
    copy: (
        <>
            <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
            <path d="M10.5 3.3v-.1c0-.8-.6-1.4-1.4-1.4H3.9c-1.2 0-2.1.9-2.1 2.1v5.2c0 .8.6 1.4 1.4 1.4h.1" />
        </>
    ),
} satisfies Record<string, ReactNode>;

const Icon = ({ name }: { name: keyof typeof PATHS }) => (
    <svg className="i" viewBox="0 0 16 16" aria-hidden="true">
        {PATHS[name]}
    </svg>
);

export default Icon;
