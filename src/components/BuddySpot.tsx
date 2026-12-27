import { useLayoutEffect, useRef } from "react";
import { buddy } from "../lib/buddy";

// A place where the dinosaur can sit. Only one spot is active at a time.
const BuddySpot = ({ active }: { active: boolean }) => {
    const spot = useRef<HTMLDivElement>(null);
    useLayoutEffect(() => {
        if (active && spot.current) buddy.sit(spot.current);
    }, [active]);
    return <div ref={spot} className="buddy-spot" />;
};

export default BuddySpot;
