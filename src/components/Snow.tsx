import { useEffect, useRef } from "react";
import { type SnowPlace, startSnow } from "../lib/snow";
import Icon from "./Icon";

// "refresh" is any value that changes when the text around the snow moves.
const Snow = ({ on, kind, avoid, refresh }: SnowPlace & { on: boolean; refresh: unknown }) => {
    const canvas = useRef<HTMLCanvasElement>(null);
    const scene = useRef<ReturnType<typeof startSnow> | null>(null);

    useEffect(() => {
        if (!canvas.current) return;
        const started = startSnow(canvas.current, { kind, avoid });
        scene.current = started;
        return started.stop;
    }, [kind, avoid]);

    useEffect(() => scene.current?.set(on), [on]);
    useEffect(() => scene.current?.refresh(), [refresh]);

    return <canvas ref={canvas} className="snow" aria-hidden="true" />;
};

export const SnowButton = ({ on, onToggle }: { on: boolean; onToggle: () => void }) => (
    <button
        type="button"
        className="ic snow-button"
        aria-pressed={on}
        aria-label="Snow"
        title="Snow"
        onClick={onToggle}
    >
        <Icon name="snow" />
    </button>
);

export default Snow;
