const SEGMENTS = [
    "SPACEX",
    "SPCX-PERP",
    "PRE-IPO",
    "POWERED BY GOLDRUSH",
    "HIP-3 ON HYPERLIQUID",
    "10× LEVERAGE",
    "REAL-TIME ORDER BOOK",
];

/** Thin scrolling marquee at the very top — pure CSS animation, seamless loop. */
export function TapeTicker() {
    const run = [...SEGMENTS, ...SEGMENTS];
    return (
        <div className="tape">
            <div className="tape-track">
                {[0, 1].map((dup) => (
                    <div className="tape-group" key={dup} aria-hidden={dup === 1}>
                        {run.map((s, i) => (
                            <span className="tape-seg" key={`${dup}-${i}`}>
                                <span className="tape-star">✦</span>
                                {s}
                            </span>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}
