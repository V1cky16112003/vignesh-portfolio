import { useCallback, useState, useSyncExternalStore } from "react";

export const useMedia = (query: string) =>
    useSyncExternalStore(
        useCallback(
            (changed) => {
                const media = window.matchMedia(query);
                media.addEventListener("change", changed);
                return () => media.removeEventListener("change", changed);
            },
            [query],
        ),
        () => window.matchMedia(query).matches,
    );

// An on/off choice remembered for the next visit. Storage can be blocked, so every access is guarded.
export const useSavedSwitch = (key: string): [boolean, () => void] => {
    const [on, setOn] = useState(() => {
        try {
            return localStorage.getItem(key) !== "off";
        } catch {
            return true;
        }
    });
    const toggle = () => {
        setOn(!on);
        try {
            localStorage.setItem(key, on ? "off" : "on");
        } catch {
            // The choice still holds for this visit.
        }
    };
    return [on, toggle];
};
