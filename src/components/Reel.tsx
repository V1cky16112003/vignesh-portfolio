import { type CSSProperties, useEffect, useRef, useState } from "react";
import type { Clip } from "../lib/clips";
import { isCalm } from "../lib/motion";
import Icon from "./Icon";

type Props = {
    name: string;
    clip: Clip;
    // The browser's own controls, for the library, where clips do not play by themselves.
    controls?: boolean;
    // Any value that changes when the clip moves to another part of the page.
    place?: unknown;
    onPicture?: (image: HTMLVideoElement) => void;
};

// A muted demo that plays while it is on screen. It downloads nothing but its still image until then.
const Reel = ({ name, clip, controls = false, place, onPicture }: Props) => {
    const box = useRef<HTMLDivElement>(null);
    const video = useRef<HTMLVideoElement>(null);
    const [playing, setPlaying] = useState(false);
    const [near, setNear] = useState(Boolean(clip.still));
    const [ratio, setRatio] = useState(clip.ratio);
    // Once someone pauses, scrolling back must not restart it.
    const stopped = useRef(isCalm());

    // A clip without a still shows its first frame instead, fetched when it comes close.
    useEffect(() => {
        if (near || !box.current) return;
        const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), {
            rootMargin: "300px",
        });
        observer.observe(box.current);
        return () => observer.disconnect();
    }, [near]);

    useEffect(() => {
        const element = video.current;
        if (controls || !near || !box.current || !element) return;
        const observer = new IntersectionObserver(
            ([{ intersectionRatio }]) => {
                if (intersectionRatio > 0.5 && !stopped.current) element.play().catch(() => undefined);
                else if (intersectionRatio < 0.3) element.pause();
            },
            { threshold: [0, 0.3, 0.51] },
        );
        observer.observe(box.current);
        return () => observer.disconnect();
    }, [controls, near, place]);

    const toggle = () => {
        const element = video.current;
        if (!element) return;
        stopped.current = !element.paused;
        if (element.paused) element.play().catch(() => undefined);
        else element.pause();
    };

    const style = {
        "--ratio": ratio,
        backgroundImage: clip.still && !controls ? `url(${clip.still})` : undefined,
    } as CSSProperties;

    return (
        <div ref={box} className="reel" style={style}>
            <video
                ref={video}
                src={near ? (clip.still ? clip.src : `${clip.src}#t=0.1`) : undefined}
                poster={clip.still}
                preload={clip.still ? "none" : "metadata"}
                muted
                loop
                playsInline
                controls={controls}
                aria-label={`Demo of ${name}`}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onLoadedMetadata={({ currentTarget: { videoWidth, videoHeight } }) => {
                    if (!clip.ratio && videoWidth && videoHeight) setRatio(videoWidth / videoHeight);
                }}
                onLoadedData={({ currentTarget }) => onPicture?.(currentTarget)}
            />
            {!controls && (
                <button
                    type="button"
                    className="pp"
                    onClick={toggle}
                    aria-label={`${playing ? "Pause" : "Play"} the ${name} demo`}
                >
                    <Icon name={playing ? "pause" : "play"} />
                </button>
            )}
        </div>
    );
};

export default Reel;
