import { animate } from "framer-motion";
import { useEffect, useRef, useState } from "react";

interface CountUpProps {
    value: number;
    format: (n: number) => string;
    className?: string;
    duration?: number;
}

/** Smoothly tweens the displayed number toward `value` (cinematic count-up). */
export function CountUp({ value, format, className, duration = 0.6 }: CountUpProps) {
    const [display, setDisplay] = useState(value);
    const prev = useRef(value);

    useEffect(() => {
        const from = prev.current;
        prev.current = value;
        if (from === value) return;
        const controls = animate(from, value, {
            duration,
            ease: [0.16, 1, 0.3, 1],
            onUpdate: (v) => setDisplay(v),
        });
        return () => controls.stop();
    }, [value, duration]);

    return <span className={className}>{format(display)}</span>;
}
