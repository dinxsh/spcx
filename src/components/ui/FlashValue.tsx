import { useEffect, useRef, useState } from "react";

interface FlashValueProps {
    value: number;
    children: React.ReactNode;
    className?: string;
}

/** Flashes green on an increase, red on a decrease — for live-ticking numbers. */
export function FlashValue({ value, children, className = "" }: FlashValueProps) {
    const prevRef = useRef(value);
    const [flash, setFlash] = useState<"" | "flash-value--up" | "flash-value--down">("");

    useEffect(() => {
        if (prevRef.current !== value) {
            setFlash(value > prevRef.current ? "flash-value--up" : "flash-value--down");
            prevRef.current = value;
            const timer = setTimeout(() => setFlash(""), 650);
            return () => clearTimeout(timer);
        }
    }, [value]);

    return <span className={`flash-value ${flash} ${className}`}>{children}</span>;
}
