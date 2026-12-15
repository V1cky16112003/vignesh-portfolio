import { useEffect, useRef, useState } from "react";
import { videoUrl } from "../content";

// Apple-style showcase: plays muted while on screen, pauses when scrolled away, one round play/pause control.
const ProjectVideo = ({ path, title }: { path: string; title: string }) => {
    const frame = useRef<HTMLDivElement>(null);
    const video = useRef<HTMLVideoElement>(null);
    const [playing, setPlaying] = useState(false);
    const [shown, setShown] = useState(false);
    // Once someone pauses, scrolling back must not restart it.
    const userPaused = useRef(false);

    useEffect(() => {
        const el = frame.current;
        const v = video.current;
        if (!el || !v) return;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) setShown(true);
                if (entry.intersectionRatio >= 0.6 && !reduced && !userPaused.current) v.play().catch(() => {});
                else if (entry.intersectionRatio < 0.6) v.pause();
            },
            { threshold: [0, 0.6] },
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    const toggle = () => {
        const v = video.current;
        if (!v) return;
        if (v.paused) {
            userPaused.current = false;
            if (v.ended) v.currentTime = 0;
            v.play().catch(() => {});
        } else {
            userPaused.current = true;
            v.pause();
        }
    };

    return (
        <div ref={frame} className={shown ? "project-video is-shown" : "project-video"}>
            <video
                ref={video}
                src={`${videoUrl(path)}#t=0.1`}
                muted
                playsInline
                loop
                preload="metadata"
                aria-label={`Demo video of ${title}`}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onClick={toggle}
            />
            <button
                type="button"
                className="project-video-toggle"
                onClick={toggle}
                aria-label={playing ? `Pause ${title} demo` : `Play ${title} demo`}
            >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    {playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5.5v13l11-6.5z" />}
                </svg>
            </button>
        </div>
    );
};

export default ProjectVideo;
