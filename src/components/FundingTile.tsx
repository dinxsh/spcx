import { useEffect, useState } from "react";

/** Seconds until the top of the next hour (HL funding accrues hourly). */
function secsToNextHour(): number {
    const now = new Date();
    return 3600 - (now.getMinutes() * 60 + now.getSeconds());
}

/** Funding rate (per hour) + a live countdown to the next funding tick. */
export function FundingTile({ rate }: { rate: number }) {
    const [left, setLeft] = useState(secsToNextHour());
    useEffect(() => {
        const id = setInterval(() => setLeft(secsToNextHour()), 1000);
        return () => clearInterval(id);
    }, []);

    const pos = rate >= 0;
    const mm = String(Math.floor(left / 60)).padStart(2, "0");
    const ss = String(left % 60).padStart(2, "0");

    return (
        <div className="funding-tile">
            <span className={`funding-rate ${pos ? "is-up" : "is-down"}`}>
                {pos ? "+" : ""}
                {(rate * 100).toFixed(4)}%
            </span>
            <span className="funding-countdown">
                <span className="funding-dot" /> next in {mm}:{ss}
            </span>
        </div>
    );
}
