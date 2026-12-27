import { useEffect, useState } from "react";
import "../styles/base.css";
import "../styles/front.css";
import { type Content, ContentContext, defaultContent, withDefaults } from "../content";
import Portfolio from "./Portfolio";

const MainContainer = () => {
    // Hold the page until saved content arrives so edited text never flashes over the defaults.
    const [content, setContent] = useState<Content | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 3000);
        fetch("/api/content", { signal: controller.signal })
            .then((res) => (res.ok ? res.json() : null))
            .then((saved) => setContent(saved ? withDefaults(saved) : defaultContent))
            .catch(() => setContent(defaultContent))
            .finally(() => clearTimeout(timeout));
        return () => controller.abort();
    }, []);

    if (!content) return null;

    return (
        <ContentContext.Provider value={content}>
            <Portfolio />
        </ContentContext.Provider>
    );
};

export default MainContainer;
